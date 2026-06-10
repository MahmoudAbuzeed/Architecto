import { Test, TestingModule } from '@nestjs/testing';
import {
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { GalleryService } from './gallery.service';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';

describe('GalleryService', () => {
  let service: GalleryService;
  let prisma: Record<string, any>;
  let mailService: Record<string, any>;

  beforeEach(async () => {
    prisma = {
      publishedDesign: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      designSession: {
        findUnique: jest.fn(),
        create: jest.fn(),
      },
      designLike: {
        findUnique: jest.fn(),
        create: jest.fn(),
        delete: jest.fn(),
      },
      designComment: {
        findMany: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
        findUnique: jest.fn(),
        delete: jest.fn(),
      },
      user: {
        findUnique: jest.fn(),
      },
    };

    mailService = {
      sendDesignPublishedEmail: jest.fn().mockResolvedValue(undefined),
      sendDesignLikedEmail: jest.fn().mockResolvedValue(undefined),
      sendCommentNotificationEmail: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GalleryService,
        { provide: PrismaService, useValue: prisma },
        { provide: MailService, useValue: mailService },
      ],
    }).compile();

    service = module.get<GalleryService>(GalleryService);
  });

  describe('browse', () => {
    it('should return paginated public designs with defaults', async () => {
      const designs = [{ id: 'pd-1', title: 'Chat App' }];
      prisma.publishedDesign.findMany.mockResolvedValue(designs);
      prisma.publishedDesign.count.mockResolvedValue(1);

      const result = await service.browse({});

      expect(result).toEqual({
        // Unscored designs get a null AI-grade badge appended
        designs: designs.map((d) => ({ ...d, score: null })),
        total: 1,
        page: 1,
        limit: 12,
        totalPages: 1,
      });
      expect(prisma.publishedDesign.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { isPublic: true },
          orderBy: { createdAt: 'desc' },
          skip: 0,
          take: 12,
        }),
      );
    });

    it('should filter by category', async () => {
      prisma.publishedDesign.findMany.mockResolvedValue([]);
      prisma.publishedDesign.count.mockResolvedValue(0);

      await service.browse({ category: 'SaaS' });

      expect(prisma.publishedDesign.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { isPublic: true, category: 'SaaS' },
        }),
      );
    });

    it('should filter by search term', async () => {
      prisma.publishedDesign.findMany.mockResolvedValue([]);
      prisma.publishedDesign.count.mockResolvedValue(0);

      await service.browse({ search: 'chat' });

      expect(prisma.publishedDesign.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: [
              { title: { contains: 'chat', mode: 'insensitive' } },
              { description: { contains: 'chat', mode: 'insensitive' } },
            ],
          }),
        }),
      );
    });

    it('should sort by popular', async () => {
      prisma.publishedDesign.findMany.mockResolvedValue([]);
      prisma.publishedDesign.count.mockResolvedValue(0);

      await service.browse({ sort: 'popular' });

      expect(prisma.publishedDesign.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ orderBy: { viewCount: 'desc' } }),
      );
    });

    it('should sort by most-forked', async () => {
      prisma.publishedDesign.findMany.mockResolvedValue([]);
      prisma.publishedDesign.count.mockResolvedValue(0);

      await service.browse({ sort: 'most-forked' });

      expect(prisma.publishedDesign.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ orderBy: { forkCount: 'desc' } }),
      );
    });

    it('should handle pagination correctly', async () => {
      prisma.publishedDesign.findMany.mockResolvedValue([]);
      prisma.publishedDesign.count.mockResolvedValue(50);

      const result = await service.browse({ page: 3, limit: 10 });

      expect(result.totalPages).toBe(5);
      expect(prisma.publishedDesign.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 20, take: 10 }),
      );
    });
  });

  describe('getBySlug', () => {
    it('should return design and increment view count', async () => {
      const design = {
        id: 'pd-1',
        slug: 'test-design',
        viewCount: 10,
        author: { id: 'u1', name: 'Author' },
      };
      prisma.publishedDesign.findUnique.mockResolvedValue(design);
      prisma.publishedDesign.update.mockResolvedValue({});

      const result = await service.getBySlug('test-design');

      expect(result.viewCount).toBe(11);
      expect(prisma.publishedDesign.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { slug: 'test-design' },
          data: { viewCount: { increment: 1 } },
        }),
      );
    });

    it('should throw NotFoundException when slug not found', async () => {
      prisma.publishedDesign.findUnique.mockResolvedValue(null);

      await expect(service.getBySlug('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('publish', () => {
    const publishDto = {
      sessionId: 'session-1',
      title: 'My Chat App',
      description: 'A real-time chat',
      category: 'SaaS',
      tags: ['chat', 'realtime'],
    };

    const mockSessionWithDesign = {
      id: 'session-1',
      userId: 'user-1',
      design: {
        summary: 'Chat app design',
        components: [],
        diagrams: {},
        databaseDesign: {},
        apiContracts: [],
        scalingNotes: {},
        tradeoffs: [],
        techStack: {},
      },
    };

    it('should publish a design successfully', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSessionWithDesign);
      prisma.publishedDesign.findUnique.mockResolvedValue(null);
      const published = {
        id: 'pd-1',
        ...publishDto,
        slug: 'my-chat-app-abc1',
        author: { id: 'user-1', name: 'Author', email: 'author@test.com' },
      };
      prisma.publishedDesign.create.mockResolvedValue(published);

      const result = await service.publish(publishDto, 'user-1');

      expect(result).toEqual(published);
      expect(mailService.sendDesignPublishedEmail).toHaveBeenCalled();
    });

    it('should throw NotFoundException when session not found', async () => {
      prisma.designSession.findUnique.mockResolvedValue(null);

      await expect(service.publish(publishDto, 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException when user does not own session', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSessionWithDesign);

      await expect(service.publish(publishDto, 'other-user')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should throw NotFoundException when design not generated', async () => {
      prisma.designSession.findUnique.mockResolvedValue({
        ...mockSessionWithDesign,
        design: null,
      });

      await expect(service.publish(publishDto, 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ConflictException when already published', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSessionWithDesign);
      prisma.publishedDesign.findUnique.mockResolvedValue({ id: 'existing' });

      await expect(service.publish(publishDto, 'user-1')).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('fork', () => {
    const mockPublished = {
      id: 'pd-1',
      slug: 'test-slug',
      title: 'Original Design',
      description: 'Original desc',
      designJson: {
        summary: 'Summary',
        components: {},
        diagrams: {},
        databaseDesign: {},
        apiContracts: {},
        scalingNotes: {},
        tradeoffs: {},
        techStack: {},
      },
    };

    it('should fork a design and increment fork count', async () => {
      prisma.publishedDesign.findUnique.mockResolvedValue(mockPublished);
      prisma.designSession.create.mockResolvedValue({ id: 'new-session' });
      prisma.publishedDesign.update.mockResolvedValue({});

      const result = await service.fork('test-slug', 'user-2');

      expect(result).toEqual({ sessionId: 'new-session' });
      expect(prisma.designSession.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            title: 'Fork of Original Design',
            userId: 'user-2',
          }),
        }),
      );
      expect(prisma.publishedDesign.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { forkCount: { increment: 1 } },
        }),
      );
    });

    it('should throw NotFoundException when design not found', async () => {
      prisma.publishedDesign.findUnique.mockResolvedValue(null);

      await expect(service.fork('nonexistent', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('like', () => {
    const mockPublished = {
      id: 'pd-1',
      slug: 'test-slug',
      authorId: 'author-1',
    };

    it('should like a design and notify author', async () => {
      prisma.publishedDesign.findUnique.mockResolvedValue(mockPublished);
      prisma.designLike.findUnique.mockResolvedValue(null);
      prisma.designLike.create.mockResolvedValue({});
      prisma.publishedDesign.update.mockResolvedValue({
        title: 'Design',
        likeCount: 5,
        authorId: 'author-1',
      });
      prisma.user.findUnique
        .mockResolvedValueOnce({ email: 'author@test.com', name: 'Author' })
        .mockResolvedValueOnce({ name: 'Liker' });

      const result = await service.like('test-slug', 'user-2');

      expect(result).toEqual({ liked: true });
      expect(mailService.sendDesignLikedEmail).toHaveBeenCalled();
    });

    it('should return liked=true without creating duplicate like', async () => {
      prisma.publishedDesign.findUnique.mockResolvedValue(mockPublished);
      prisma.designLike.findUnique.mockResolvedValue({ id: 'like-1' });

      const result = await service.like('test-slug', 'user-2');

      expect(result).toEqual({ liked: true });
      expect(prisma.designLike.create).not.toHaveBeenCalled();
    });

    it('should not notify author when liking own design', async () => {
      prisma.publishedDesign.findUnique.mockResolvedValue(mockPublished);
      prisma.designLike.findUnique.mockResolvedValue(null);
      prisma.designLike.create.mockResolvedValue({});
      prisma.publishedDesign.update.mockResolvedValue({
        title: 'Design',
        likeCount: 5,
        authorId: 'author-1',
      });

      await service.like('test-slug', 'author-1');

      expect(mailService.sendDesignLikedEmail).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when design not found', async () => {
      prisma.publishedDesign.findUnique.mockResolvedValue(null);

      await expect(service.like('nonexistent', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('unlike', () => {
    const mockPublished = { id: 'pd-1', slug: 'test-slug' };

    it('should unlike a previously liked design', async () => {
      prisma.publishedDesign.findUnique.mockResolvedValue(mockPublished);
      prisma.designLike.findUnique.mockResolvedValue({ id: 'like-1' });
      prisma.designLike.delete.mockResolvedValue({});
      prisma.publishedDesign.update.mockResolvedValue({});

      const result = await service.unlike('test-slug', 'user-1');

      expect(result).toEqual({ liked: false });
      expect(prisma.designLike.delete).toHaveBeenCalled();
    });

    it('should return liked=false when not previously liked', async () => {
      prisma.publishedDesign.findUnique.mockResolvedValue(mockPublished);
      prisma.designLike.findUnique.mockResolvedValue(null);

      const result = await service.unlike('test-slug', 'user-1');

      expect(result).toEqual({ liked: false });
      expect(prisma.designLike.delete).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when design not found', async () => {
      prisma.publishedDesign.findUnique.mockResolvedValue(null);

      await expect(service.unlike('nonexistent', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('isLiked', () => {
    it('should return liked=true when user has liked', async () => {
      prisma.publishedDesign.findUnique.mockResolvedValue({ id: 'pd-1' });
      prisma.designLike.findUnique.mockResolvedValue({ id: 'like-1' });

      const result = await service.isLiked('slug', 'user-1');

      expect(result).toEqual({ liked: true });
    });

    it('should return liked=false when user has not liked', async () => {
      prisma.publishedDesign.findUnique.mockResolvedValue({ id: 'pd-1' });
      prisma.designLike.findUnique.mockResolvedValue(null);

      const result = await service.isLiked('slug', 'user-1');

      expect(result).toEqual({ liked: false });
    });

    it('should throw NotFoundException when design not found', async () => {
      prisma.publishedDesign.findUnique.mockResolvedValue(null);

      await expect(service.isLiked('nonexistent', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('getComments', () => {
    it('should return comments for a published design', async () => {
      prisma.publishedDesign.findUnique.mockResolvedValue({
        sessionId: 'sess-1',
      });
      const comments = [{ id: 'c-1', content: 'Great design!' }];
      prisma.designComment.findMany.mockResolvedValue(comments);

      const result = await service.getComments('slug');

      expect(result).toEqual(comments);
      expect(prisma.designComment.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { sessionId: 'sess-1', parentId: null },
        }),
      );
    });

    it('should throw NotFoundException when design not found', async () => {
      prisma.publishedDesign.findUnique.mockResolvedValue(null);

      await expect(service.getComments('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('getCommentCount', () => {
    it('should return comment count', async () => {
      prisma.publishedDesign.findUnique.mockResolvedValue({
        sessionId: 'sess-1',
      });
      prisma.designComment.count.mockResolvedValue(5);

      const result = await service.getCommentCount('slug');

      expect(result).toEqual({ count: 5 });
    });

    it('should return zero when design not found', async () => {
      prisma.publishedDesign.findUnique.mockResolvedValue(null);

      const result = await service.getCommentCount('nonexistent');

      expect(result).toEqual({ count: 0 });
    });
  });

  describe('addComment', () => {
    it('should add a comment and notify author', async () => {
      prisma.publishedDesign.findUnique.mockResolvedValue({
        sessionId: 'sess-1',
        authorId: 'author-1',
        title: 'Design',
      });
      const comment = {
        id: 'c-1',
        content: 'Nice!',
        user: { id: 'user-2', name: 'Commenter' },
      };
      prisma.designComment.create.mockResolvedValue(comment);
      prisma.user.findUnique.mockResolvedValue({
        email: 'author@test.com',
        name: 'Author',
      });

      const result = await service.addComment('slug', 'user-2', 'Nice!');

      expect(result).toEqual(comment);
      expect(mailService.sendCommentNotificationEmail).toHaveBeenCalled();
    });

    it('should not notify when commenting on own design', async () => {
      prisma.publishedDesign.findUnique.mockResolvedValue({
        sessionId: 'sess-1',
        authorId: 'author-1',
        title: 'Design',
      });
      prisma.designComment.create.mockResolvedValue({
        id: 'c-1',
        user: { id: 'author-1', name: 'Author' },
      });

      await service.addComment('slug', 'author-1', 'Self comment');

      expect(mailService.sendCommentNotificationEmail).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when design not found', async () => {
      prisma.publishedDesign.findUnique.mockResolvedValue(null);

      await expect(
        service.addComment('nonexistent', 'user-1', 'Hi'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should support reply comments with parentId', async () => {
      prisma.publishedDesign.findUnique.mockResolvedValue({
        sessionId: 'sess-1',
        authorId: 'author-1',
        title: 'Design',
      });
      prisma.designComment.create.mockResolvedValue({ id: 'c-2' });

      await service.addComment(
        'slug',
        'author-1',
        'Reply',
        'parent-comment-id',
      );

      expect(prisma.designComment.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ parentId: 'parent-comment-id' }),
        }),
      );
    });
  });

  describe('deleteComment', () => {
    it('should delete comment owned by user', async () => {
      prisma.designComment.findUnique.mockResolvedValue({
        id: 'c-1',
        userId: 'user-1',
      });
      prisma.designComment.delete.mockResolvedValue({});

      const result = await service.deleteComment('c-1', 'user-1');

      expect(result).toEqual({ message: 'Comment deleted' });
    });

    it('should throw ForbiddenException when comment not found', async () => {
      prisma.designComment.findUnique.mockResolvedValue(null);

      await expect(
        service.deleteComment('nonexistent', 'user-1'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw ForbiddenException when user does not own comment', async () => {
      prisma.designComment.findUnique.mockResolvedValue({
        id: 'c-1',
        userId: 'other-user',
      });

      await expect(service.deleteComment('c-1', 'user-1')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });
});
