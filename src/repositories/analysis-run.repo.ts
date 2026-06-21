import type { AnalysisRun, PrismaClient } from '@prisma/client';

export class AnalysisRunRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(repositoryId?: string): Promise<AnalysisRun> {
    return this.prisma.analysisRun.create({
      data: {
        repositoryId: repositoryId ?? null,
        status: 'PROCESSING',
        startedAt: new Date(),
      },
    });
  }

  async updateStatus(
    id: string,
    status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED',
  ): Promise<AnalysisRun> {
    return this.prisma.analysisRun.update({
      where: { id },
      data: { status },
    });
  }

  async updateProgress(id: string, progressPct: number): Promise<AnalysisRun> {
    return this.prisma.analysisRun.update({
      where: { id },
      data: { progressPct },
    });
  }

  async markCompleted(id: string): Promise<AnalysisRun> {
    return this.prisma.analysisRun.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        progressPct: 100,
        completedAt: new Date(),
      },
    });
  }

  async markFailed(id: string, errorMessage: string): Promise<AnalysisRun> {
    return this.prisma.analysisRun.update({
      where: { id },
      data: {
        status: 'FAILED',
        errorMessage,
        completedAt: new Date(),
      },
    });
  }

  async findByRepo(repositoryId: string): Promise<AnalysisRun[]> {
    return this.prisma.analysisRun.findMany({
      where: { repositoryId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
