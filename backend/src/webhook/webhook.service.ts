import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { randomBytes, createHmac } from 'crypto';
import axios from 'axios';

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);

  constructor(private prisma: PrismaService) {}

  async createEndpoint(userId: string, url: string, events: string[]) {
    const secret = randomBytes(32).toString('hex');

    const endpoint = await this.prisma.webhookEndpoint.create({
      data: {
        userId,
        url,
        secret,
        events,
      },
    });

    return {
      id: endpoint.id,
      url: endpoint.url,
      secret: endpoint.secret,
      events: endpoint.events,
      isActive: endpoint.isActive,
      createdAt: endpoint.createdAt,
    };
  }

  async listEndpoints(userId: string) {
    return this.prisma.webhookEndpoint.findMany({
      where: { userId },
      select: {
        id: true,
        url: true,
        events: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async deleteEndpoint(userId: string, endpointId: string) {
    const endpoint = await this.prisma.webhookEndpoint.findFirst({
      where: { id: endpointId, userId },
    });

    if (!endpoint) {
      throw new NotFoundException('Webhook endpoint not found');
    }

    await this.prisma.webhookEndpoint.delete({
      where: { id: endpointId },
    });

    return { message: 'Webhook endpoint deleted successfully' };
  }

  async dispatchEvent(event: string, payload: Prisma.InputJsonValue) {
    const endpoints = await this.prisma.webhookEndpoint.findMany({
      where: {
        isActive: true,
        events: { has: event },
      },
    });

    const deliveryPromises = endpoints.map(async (endpoint) => {
      const delivery = await this.prisma.webhookDelivery.create({
        data: {
          endpointId: endpoint.id,
          event,
          payload,
        },
      });

      const timestamp = Date.now().toString();
      const body = JSON.stringify(payload);
      const signature = createHmac('sha256', endpoint.secret)
        .update(`${timestamp}.${body}`)
        .digest('hex');

      try {
        const response = await axios.post(endpoint.url, payload, {
          headers: {
            'Content-Type': 'application/json',
            'X-Webhook-Event': event,
            'X-Webhook-Timestamp': timestamp,
            'X-Webhook-Signature': `sha256=${signature}`,
          },
          timeout: 10000,
        });

        await this.prisma.webhookDelivery.update({
          where: { id: delivery.id },
          data: {
            statusCode: response.status,
            response: JSON.stringify(response.data).slice(0, 1000),
            attempts: 1,
            deliveredAt: new Date(),
          },
        });
      } catch (err: unknown) {
        const error = err as {
          response?: { status?: number; data?: unknown };
          message?: string;
        };
        const statusCode = error.response?.status ?? null;
        const responseText = error.response?.data
          ? JSON.stringify(error.response.data).slice(0, 1000)
          : (error.message ?? null);

        await this.prisma.webhookDelivery.update({
          where: { id: delivery.id },
          data: {
            statusCode,
            response: responseText,
            attempts: 1,
          },
        });

        this.logger.warn(
          `Webhook delivery failed for endpoint ${endpoint.id}: ${error.message}`,
        );
      }
    });

    await Promise.allSettled(deliveryPromises);
  }

  async getDeliveries(endpointId: string, limit = 20) {
    return this.prisma.webhookDelivery.findMany({
      where: { endpointId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }
}
