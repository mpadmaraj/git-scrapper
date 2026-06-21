import type { PermissionStratum, PrismaClient } from '@prisma/client';
import type { PermissionScopeEntry } from '../types';

export class PermissionScopeRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async batchCreate(scopes: PermissionScopeEntry[]): Promise<void> {
    if (scopes.length === 0) {
      return;
    }

    const batchSize = 200;
    for (let i = 0; i < scopes.length; i += batchSize) {
      const chunk = scopes.slice(i, i + batchSize);
      await this.prisma.permissionScope.createMany({
        data: chunk.map((s) => ({
          repositoryId: s.repositoryId,
          filePath: s.filePath,
          stratum: s.stratum as PermissionStratum,
          scopeKey: s.scopeKey,
          scopeValue: s.scopeValue,
        })),
      });
    }
  }
}
