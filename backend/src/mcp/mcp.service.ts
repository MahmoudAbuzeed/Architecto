import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { z } from 'zod';
import { GalleryService } from '../gallery/gallery.service';
import { TemplateService } from '../template/template.service';
import { PrismaService } from '../prisma/prisma.service';

// The @modelcontextprotocol/sdk package is ESM-only; the backend is CommonJS.
// Dynamic import is the only way to load it — it's cached by Node after first call.
type McpServer = {
  tool: (
    name: string,
    desc: string,
    schema: Record<string, unknown>,
    handler: (args: any) => Promise<any>,
  ) => void;
  connect: (transport: unknown) => Promise<void>;
  close: () => void;
};

let McpServerCtor: new (info: { name: string; version: string }) => McpServer;

async function loadMcpServerCtor() {
  if (!McpServerCtor) {
    const mod = await import('@modelcontextprotocol/sdk/server/mcp.js');
    McpServerCtor = mod.McpServer as typeof McpServerCtor;
  }
  return McpServerCtor;
}

const PRICING_TIERS = [
  {
    id: 'free',
    name: 'Free',
    priceUsd: 0,
    description: '50,000 credits, 3 design sessions, basic learning access.',
  },
  {
    id: 'pro',
    name: 'PRO',
    priceUsd: 19,
    description: 'Unlimited learning, unlimited mock interviews, priority AI.',
  },
  {
    id: 'pro_plus',
    name: 'PRO+',
    priceUsd: 39,
    description: 'PRO plus advanced analytics and extended credit pools.',
  },
  {
    id: 'team',
    name: 'Team',
    priceUsd: 79,
    description:
      'PRO+ plus team collaboration, shared whiteboards, admin controls. Per-seat.',
  },
];

@Injectable()
export class McpService {
  private readonly logger = new Logger(McpService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly gallery: GalleryService,
    private readonly templates: TemplateService,
    private readonly prisma: PrismaService,
  ) {}

  async createServer(): Promise<McpServer> {
    const Ctor = await loadMcpServerCtor();
    const server = new Ctor({ name: 'architecto', version: '1.0.0' });

    server.tool(
      'search_gallery',
      'Browse and search the Architecto public design gallery.',
      {
        search: z.string().optional().describe('Free-text search query'),
        category: z.string().optional().describe('Category slug filter'),
        sort: z.enum(['popular', 'recent', 'most-forked']).optional(),
        page: z.number().int().positive().optional(),
        limit: z.number().int().positive().max(100).optional(),
      },
      async (args: Parameters<GalleryService['browse']>[0]) => {
        const result = await this.gallery.browse(args);
        return { content: [{ type: 'text', text: JSON.stringify(result) }] };
      },
    );

    server.tool(
      'get_design',
      'Get a single published design by slug.',
      { slug: z.string().describe('URL-safe design identifier') },
      async ({ slug }: { slug: string }) => {
        const result = await this.gallery.getBySlug(slug);
        return { content: [{ type: 'text', text: JSON.stringify(result) }] };
      },
    );

    server.tool(
      'list_templates',
      'List curated public system design templates.',
      {
        category: z.string().optional(),
        tag: z.string().optional(),
      },
      async ({ category, tag }: { category?: string; tag?: string }) => {
        const result = await this.templates.findAll(category, tag);
        return { content: [{ type: 'text', text: JSON.stringify(result) }] };
      },
    );

    server.tool(
      'health_check',
      'Check Architecto service and database availability.',
      {},
      async () => {
        let dbStatus = 'ok';
        try {
          await this.prisma.$queryRaw`SELECT 1`;
        } catch {
          dbStatus = 'error';
        }
        const status = dbStatus === 'ok' ? 'ok' : 'degraded';
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                status,
                database: dbStatus,
                timestamp: new Date().toISOString(),
              }),
            },
          ],
        };
      },
    );

    server.tool(
      'get_pricing_tiers',
      'Return the list of Architecto pricing tiers.',
      {},
      () =>
        Promise.resolve({
          content: [{ type: 'text', text: JSON.stringify(PRICING_TIERS) }],
        }),
    );

    return server;
  }
}
