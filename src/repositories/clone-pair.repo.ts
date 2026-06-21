import type { CloneTier, PrismaClient } from '@prisma/client';
import type { CloneCandidate } from '../types';

export class ClonePairRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async batchCreate(candidates: CloneCandidate[]): Promise<void> {
    if (candidates.length === 0) {
      return;
    }

    const seen = new Set<string>();
    const unique = candidates.filter((c) => {
      const key = `${c.sourceFileId}:${c.targetFileId}:${c.cloneTier}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });

    const batchSize = 200;
    for (let i = 0; i < unique.length; i += batchSize) {
      const chunk = unique.slice(i, i + batchSize);
      await this.prisma.clonePair.createMany({
        data: chunk.map((c) => ({
          sourceFileId: c.sourceFileId,
          targetFileId: c.targetFileId,
          cloneTier: c.cloneTier as CloneTier,
          similarityScore: c.similarityScore,
        })),
      });
    }
  }
}
