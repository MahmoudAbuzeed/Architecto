import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { TemplateService } from './template.service';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';

describe('TemplateService', () => {
  let service: TemplateService;
  let prisma: Record<string, any>;
  let aiService: Record<string, any>;
  let creditsService: Record<string, any>;

  const mockTemplate = {
    id: 'tpl-1',
    name: 'Chat App',
    description: 'Real-time chat',
    category: 'SaaS',
    icon: 'chat',
    difficulty: 'intermediate',
    tags: ['chat', 'realtime'],
    isFeatured: true,
    usageCount: 42,
    isPublic: true,
    designJson: { summary: 'A chat app architecture' },
    createdAt: new Date(),
  };

  beforeEach(async () => {
    prisma = {
      template: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        create: jest.fn(),
      },
    };

    aiService = {
      chatWithCustomPrompt: jest.fn(),
    };

    creditsService = {
      checkBalance: jest.fn().mockResolvedValue(undefined),
      deductCredits: jest.fn().mockResolvedValue(100),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TemplateService,
        { provide: PrismaService, useValue: prisma },
        { provide: AiService, useValue: aiService },
        { provide: CreditsService, useValue: creditsService },
      ],
    }).compile();

    service = module.get<TemplateService>(TemplateService);
  });

  describe('findAll', () => {
    it('should return all public templates', async () => {
      prisma.template.findMany.mockResolvedValue([mockTemplate]);

      const result = await service.findAll();

      expect(result).toEqual([mockTemplate]);
      expect(prisma.template.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { isPublic: true },
          orderBy: [{ isFeatured: 'desc' }, { usageCount: 'desc' }],
        }),
      );
    });

    it('should filter by category', async () => {
      prisma.template.findMany.mockResolvedValue([]);

      await service.findAll('SaaS');

      expect(prisma.template.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { isPublic: true, category: 'SaaS' },
        }),
      );
    });

    it('should filter by tag', async () => {
      prisma.template.findMany.mockResolvedValue([]);

      await service.findAll(undefined, 'chat');

      expect(prisma.template.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { isPublic: true, tags: { has: 'chat' } },
        }),
      );
    });

    it('should filter by both category and tag', async () => {
      prisma.template.findMany.mockResolvedValue([]);

      await service.findAll('SaaS', 'chat');

      expect(prisma.template.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { isPublic: true, category: 'SaaS', tags: { has: 'chat' } },
        }),
      );
    });
  });

  describe('findFeatured', () => {
    it('should return featured public templates', async () => {
      prisma.template.findMany.mockResolvedValue([mockTemplate]);

      const result = await service.findFeatured();

      expect(result).toEqual([mockTemplate]);
      expect(prisma.template.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { isPublic: true, isFeatured: true },
          orderBy: { usageCount: 'desc' },
        }),
      );
    });
  });

  describe('findById', () => {
    it('should return a template by id', async () => {
      prisma.template.findUnique.mockResolvedValue(mockTemplate);

      const result = await service.findById('tpl-1');

      expect(result).toEqual(mockTemplate);
    });

    it('should throw NotFoundException when template not found', async () => {
      prisma.template.findUnique.mockResolvedValue(null);

      await expect(service.findById('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('useTemplate', () => {
    it('should return template data and increment usage count', async () => {
      prisma.template.findUnique.mockResolvedValue(mockTemplate);
      prisma.template.update.mockResolvedValue({});

      const result = await service.useTemplate('tpl-1');

      expect(result).toEqual({
        name: 'Chat App',
        designJson: mockTemplate.designJson,
      });
      expect(prisma.template.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'tpl-1' },
          data: { usageCount: { increment: 1 } },
        }),
      );
    });

    it('should throw NotFoundException when template not found', async () => {
      prisma.template.findUnique.mockResolvedValue(null);

      await expect(service.useTemplate('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('create', () => {
    it('should create a new template', async () => {
      const dto = {
        name: 'New Template',
        description: 'A new template',
        category: 'SaaS',
        icon: 'star',
        difficulty: 'beginner',
        tags: ['new'],
        designJson: { summary: 'New' },
        isPublic: true,
        isFeatured: false,
      };
      prisma.template.create.mockResolvedValue({ id: 'tpl-2', ...dto });

      const result = await service.create(dto, 'author-1');

      expect(result).toBeDefined();
      expect(prisma.template.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            name: 'New Template',
            authorId: 'author-1',
          }),
        }),
      );
    });

    it('should use defaults for optional fields', async () => {
      const dto = {
        name: 'Minimal',
        description: 'Minimal template',
        category: 'SaaS',
        designJson: { summary: 'Minimal' },
      } as any;
      prisma.template.create.mockResolvedValue({ id: 'tpl-3' });

      await service.create(dto);

      expect(prisma.template.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            difficulty: 'intermediate',
            tags: [],
            isPublic: true,
            isFeatured: false,
            authorId: undefined,
          }),
        }),
      );
    });
  });

  describe('generateTemplate', () => {
    it('should generate a template from description', async () => {
      const generatedData = {
        name: 'E-commerce Platform',
        description: 'An e-commerce system',
        category: 'E-commerce',
        difficulty: 'advanced',
        tags: ['ecommerce', 'payments'],
        designJson: { summary: 'E-commerce architecture' },
      };
      aiService.chatWithCustomPrompt.mockResolvedValue({
        text: '```json\n' + JSON.stringify(generatedData) + '\n```',
        usage: {
          creditsUsed: 50,
          inputTokens: 100,
          outputTokens: 200,
          model: 'claude',
          creditMultiplier: 1,
        },
      });

      const result = await service.generateTemplate(
        'user-1',
        'Build an e-commerce platform',
      );

      expect(result).toEqual(generatedData);
      expect(creditsService.checkBalance).toHaveBeenCalledWith('user-1');
      expect(creditsService.deductCredits).toHaveBeenCalled();
    });

    it('should throw BadRequestException for empty description', async () => {
      await expect(service.generateTemplate('user-1', '')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException for too short description', async () => {
      await expect(service.generateTemplate('user-1', 'abc')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException when AI returns no JSON block', async () => {
      aiService.chatWithCustomPrompt.mockResolvedValue({
        text: 'Here is your template without json fences',
        usage: {
          creditsUsed: 50,
          inputTokens: 100,
          outputTokens: 200,
          model: 'claude',
          creditMultiplier: 1,
        },
      });

      await expect(
        service.generateTemplate('user-1', 'Build a chat application'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when generated data is missing required fields', async () => {
      aiService.chatWithCustomPrompt.mockResolvedValue({
        text: '```json\n{"description": "missing name and designJson"}\n```',
        usage: {
          creditsUsed: 50,
          inputTokens: 100,
          outputTokens: 200,
          model: 'claude',
          creditMultiplier: 1,
        },
      });

      await expect(
        service.generateTemplate('user-1', 'Build a chat application'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should not deduct credits when usage is null', async () => {
      const generatedData = {
        name: 'Test',
        designJson: { summary: 'Test' },
      };
      aiService.chatWithCustomPrompt.mockResolvedValue({
        text: '```json\n' + JSON.stringify(generatedData) + '\n```',
        usage: null,
      });

      await service.generateTemplate('user-1', 'Build a test app');

      expect(creditsService.deductCredits).not.toHaveBeenCalled();
    });

    it('should use default values for missing optional fields in generated data', async () => {
      const generatedData = {
        name: 'Minimal',
        designJson: { summary: 'Minimal' },
      };
      aiService.chatWithCustomPrompt.mockResolvedValue({
        text: '```json\n' + JSON.stringify(generatedData) + '\n```',
        usage: null,
      });

      const result = await service.generateTemplate(
        'user-1',
        'Build a minimal app',
      );

      expect(result.description).toBe('');
      expect(result.category).toBe('SaaS');
      expect(result.difficulty).toBe('intermediate');
      expect(result.tags).toEqual([]);
    });
  });

  describe('saveGeneratedTemplate', () => {
    it('should save a generated template for a user', async () => {
      const templateData = {
        name: 'Generated Template',
        description: 'AI-generated',
        category: 'SaaS',
        difficulty: 'intermediate',
        tags: ['ai'],
        designJson: { summary: 'Generated' },
      };
      prisma.template.create.mockResolvedValue({
        id: 'tpl-4',
        ...templateData,
      });

      const result = await service.saveGeneratedTemplate(
        'user-1',
        templateData,
      );

      expect(result).toBeDefined();
      expect(prisma.template.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            name: 'Generated Template',
            isPublic: false,
            isFeatured: false,
            authorId: 'user-1',
          }),
        }),
      );
    });
  });
});
