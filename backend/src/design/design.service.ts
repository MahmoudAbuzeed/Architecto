import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DesignService {
  constructor(private prisma: PrismaService) {}

  async getDesign(sessionId: string, userId: string) {
    const session = await this.prisma.designSession.findUnique({
      where: { id: sessionId },
      include: { design: true },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    if (session.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    if (!session.design) {
      throw new NotFoundException('Design not yet generated for this session');
    }

    return session.design;
  }

  async getUserDesigns(userId: string) {
    return this.prisma.design.findMany({
      where: {
        session: { userId },
      },
      include: {
        session: {
          select: {
            id: true,
            title: true,
            description: true,
            status: true,
            createdAt: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getVersions(sessionId: string, userId: string) {
    const design = await this.getDesign(sessionId, userId);

    return this.prisma.designVersion.findMany({
      where: { designId: design.id },
      orderBy: { version: 'desc' },
      select: {
        id: true,
        version: true,
        label: true,
        changeNote: true,
        createdAt: true,
      },
    });
  }

  async getVersion(sessionId: string, versionId: string, userId: string) {
    const design = await this.getDesign(sessionId, userId);

    const version = await this.prisma.designVersion.findFirst({
      where: { id: versionId, designId: design.id },
    });

    if (!version) {
      throw new NotFoundException('Version not found');
    }

    return version;
  }

  async restoreVersion(sessionId: string, versionId: string, userId: string) {
    const design = await this.getDesign(sessionId, userId);

    const version = await this.prisma.designVersion.findFirst({
      where: { id: versionId, designId: design.id },
    });

    if (!version) {
      throw new NotFoundException('Version not found');
    }

    const versionData = version.designJson as Record<string, unknown>;

    // Update the current design with the version data
    await this.prisma.design.update({
      where: { id: design.id },
      data: {
        summary: (versionData.summary as string) || '',
        components: versionData.components || [],
        diagrams: versionData.diagrams || {},
        databaseDesign: versionData.databaseDesign || {},
        apiContracts: versionData.apiContracts || [],
        scalingNotes: versionData.scalingNotes || {},
        tradeoffs: versionData.tradeoffs || [],
        techStack: versionData.techStack || {},
      },
    });

    // Create a new version recording the restore
    const lastVersion = await this.prisma.designVersion.findFirst({
      where: { designId: design.id },
      orderBy: { version: 'desc' },
    });

    await this.prisma.designVersion.create({
      data: {
        designId: design.id,
        version: (lastVersion?.version ?? 0) + 1,
        label: `Restored from v${version.version}`,
        designJson: version.designJson as object,
        changeNote: `Restored to version ${version.version}: ${version.label || ''}`,
      },
    });

    return { message: `Restored to version ${version.version}` };
  }
}
