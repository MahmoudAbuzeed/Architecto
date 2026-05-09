import { Test, TestingModule } from '@nestjs/testing';
import { ContactService } from './contact.service';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';

describe('ContactService', () => {
  let service: ContactService;
  let prisma: {
    contactInquiry: {
      create: jest.Mock;
      findMany: jest.Mock;
      count: jest.Mock;
      update: jest.Mock;
    };
    user: {
      findUniqueOrThrow: jest.Mock;
    };
  };
  let mail: {
    sendContactInquiryEmail: jest.Mock;
    sendContactAutoReplyEmail: jest.Mock;
    sendFeedbackEmail: jest.Mock;
  };

  beforeEach(async () => {
    prisma = {
      contactInquiry: {
        create: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
        update: jest.fn(),
      },
      user: {
        findUniqueOrThrow: jest.fn(),
      },
    };

    mail = {
      sendContactInquiryEmail: jest.fn().mockResolvedValue(undefined),
      sendContactAutoReplyEmail: jest.fn().mockResolvedValue(undefined),
      sendFeedbackEmail: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ContactService,
        { provide: PrismaService, useValue: prisma },
        { provide: MailService, useValue: mail },
      ],
    }).compile();

    service = module.get<ContactService>(ContactService);
  });

  describe('submitInquiry', () => {
    const dto = {
      name: 'John Doe',
      email: 'john@example.com',
      company: 'Acme',
      teamSize: '10-50',
      message: 'I want to learn more',
    };

    it('should create inquiry, send emails, and return ok', async () => {
      const created = { id: 'inq-1', ...dto, createdAt: new Date() };
      prisma.contactInquiry.create.mockResolvedValue(created);

      const result = await service.submitInquiry(dto);

      expect(result).toEqual({ ok: true });
      expect(prisma.contactInquiry.create).toHaveBeenCalledWith({
        data: {
          name: dto.name,
          email: dto.email,
          company: dto.company,
          teamSize: dto.teamSize,
          message: dto.message,
        },
      });
      expect(mail.sendContactInquiryEmail).toHaveBeenCalledWith({
        id: 'inq-1',
        name: dto.name,
        email: dto.email,
        company: dto.company,
        teamSize: dto.teamSize,
        message: dto.message,
        createdAt: created.createdAt,
      });
      expect(mail.sendContactAutoReplyEmail).toHaveBeenCalledWith(
        dto.email,
        dto.name,
      );
    });

    it('should not fail if auto-reply email fails', async () => {
      prisma.contactInquiry.create.mockResolvedValue({
        id: 'inq-2',
        createdAt: new Date(),
      });
      mail.sendContactAutoReplyEmail.mockRejectedValue(new Error('SMTP error'));

      const result = await service.submitInquiry(dto);

      expect(result).toEqual({ ok: true });
    });

    it('should propagate error if inquiry creation fails', async () => {
      prisma.contactInquiry.create.mockRejectedValue(new Error('DB error'));

      await expect(service.submitInquiry(dto)).rejects.toThrow('DB error');
    });
  });

  describe('submitFeedback', () => {
    const feedbackDto = {
      type: 'bug_report',
      message: 'Found a bug',
      page: '/dashboard',
    };

    it('should create feedback inquiry and send email', async () => {
      const user = { name: 'Jane', email: 'jane@example.com' };
      prisma.user.findUniqueOrThrow.mockResolvedValue(user);
      const created = { id: 'inq-3', createdAt: new Date() };
      prisma.contactInquiry.create.mockResolvedValue(created);

      const result = await service.submitFeedback('user-1', feedbackDto);

      expect(result).toEqual({ ok: true });
      expect(prisma.user.findUniqueOrThrow).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        select: { name: true, email: true },
      });
      expect(prisma.contactInquiry.create).toHaveBeenCalledWith({
        data: {
          name: user.name,
          email: user.email,
          message: feedbackDto.message,
          type: feedbackDto.type,
          source: 'feedback',
          userId: 'user-1',
          page: feedbackDto.page,
        },
      });
      expect(mail.sendFeedbackEmail).toHaveBeenCalledWith({
        id: 'inq-3',
        name: user.name,
        email: user.email,
        type: feedbackDto.type,
        message: feedbackDto.message,
        page: feedbackDto.page,
        createdAt: created.createdAt,
      });
    });

    it('should throw when user is not found', async () => {
      prisma.user.findUniqueOrThrow.mockRejectedValue(
        new Error('No User found'),
      );

      await expect(
        service.submitFeedback('nonexistent', feedbackDto),
      ).rejects.toThrow('No User found');
    });
  });

  describe('getInquiries', () => {
    it('should return paginated inquiries with defaults', async () => {
      const items = [{ id: 'inq-1' }];
      prisma.contactInquiry.findMany.mockResolvedValue(items);
      prisma.contactInquiry.count.mockResolvedValue(1);

      const result = await service.getInquiries();

      expect(result).toEqual({
        items,
        total: 1,
        page: 1,
        limit: 20,
        totalPages: 1,
      });
      expect(prisma.contactInquiry.findMany).toHaveBeenCalledWith({
        where: {},
        orderBy: { createdAt: 'desc' },
        skip: 0,
        take: 20,
      });
    });

    it('should apply status and source filters', async () => {
      prisma.contactInquiry.findMany.mockResolvedValue([]);
      prisma.contactInquiry.count.mockResolvedValue(0);

      await service.getInquiries(1, 10, 'open', 'feedback');

      expect(prisma.contactInquiry.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { status: 'open', source: 'feedback' },
        }),
      );
    });

    it('should calculate pagination correctly', async () => {
      prisma.contactInquiry.findMany.mockResolvedValue([]);
      prisma.contactInquiry.count.mockResolvedValue(55);

      const result = await service.getInquiries(3, 10);

      expect(prisma.contactInquiry.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 20, take: 10 }),
      );
      expect(result.totalPages).toBe(6);
    });

    it('should return totalPages as 1 when no items exist', async () => {
      prisma.contactInquiry.findMany.mockResolvedValue([]);
      prisma.contactInquiry.count.mockResolvedValue(0);

      const result = await service.getInquiries();

      expect(result.totalPages).toBe(1);
    });
  });

  describe('updateStatus', () => {
    it('should update the status of an inquiry', async () => {
      const updated = { id: 'inq-1', status: 'resolved' };
      prisma.contactInquiry.update.mockResolvedValue(updated);

      const result = await service.updateStatus('inq-1', 'resolved');

      expect(result).toEqual(updated);
      expect(prisma.contactInquiry.update).toHaveBeenCalledWith({
        where: { id: 'inq-1' },
        data: { status: 'resolved' },
      });
    });

    it('should propagate error when inquiry not found', async () => {
      prisma.contactInquiry.update.mockRejectedValue(
        new Error('Record not found'),
      );

      await expect(
        service.updateStatus('nonexistent', 'resolved'),
      ).rejects.toThrow('Record not found');
    });
  });
});
