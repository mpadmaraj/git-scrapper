import type { PrismaClient, Repository, RepoStatus } from '@prisma/client';
import type { RepoMetadata } from '../types';

export class RepositoryRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async upsertFromMetadata(metadata: RepoMetadata): Promise<Repository> {
    return this.prisma.repository.upsert({
      where: { fullName: metadata.fullName },
      create: {
        githubId: metadata.githubId,
        fullName: metadata.fullName,
        stars: metadata.stars,
        forks: metadata.forks,
        isFork: metadata.isFork,
        parentFullName: metadata.parentFullName,
        primaryLanguage: metadata.primaryLanguage,
        lastCommitAt: metadata.lastCommitAt,
        sizeKb: metadata.sizeKb,
        repoAgeMonths: metadata.repoAgeMonths,
        status: 'PROCESSING',
      },
      update: {
        githubId: metadata.githubId,
        stars: metadata.stars,
        forks: metadata.forks,
        isFork: metadata.isFork,
        parentFullName: metadata.parentFullName,
        primaryLanguage: metadata.primaryLanguage,
        lastCommitAt: metadata.lastCommitAt,
        sizeKb: metadata.sizeKb,
        repoAgeMonths: metadata.repoAgeMonths,
        status: 'PROCESSING',
      },
    });
  }

  async setStatus(id: string, status: RepoStatus): Promise<Repository> {
    return this.prisma.repository.update({
      where: { id },
      data: { status },
    });
  }

  async updateStatus(id: string, status: RepoStatus): Promise<Repository> {
    return this.setStatus(id, status);
  }

  async findByFullName(fullName: string): Promise<Repository | null> {
    return this.prisma.repository.findUnique({ where: { fullName } });
  }

  async findByStatus(status: RepoStatus): Promise<Repository[]> {
    return this.prisma.repository.findMany({ where: { status } });
  }

  async findPending(): Promise<Repository[]> {
    return this.prisma.repository.findMany({
      where: { status: { in: ['PENDING', 'FAILED', 'PROCESSING'] } },
    });
  }

  async countByStatus(): Promise<Record<string, number>> {
    const groups = await this.prisma.repository.groupBy({
      by: ['status'],
      _count: { id: true },
    });

    const result: Record<string, number> = {};
    for (const group of groups) {
      result[group.status] = group._count.id;
    }
    return result;
  }
}
