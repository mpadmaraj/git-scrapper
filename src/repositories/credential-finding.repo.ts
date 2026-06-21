import type { PrismaClient, SecretType } from '@prisma/client';
import type { CredentialFinding } from '../types';

export class CredentialFindingRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async batchCreate(findings: CredentialFinding[]): Promise<void> {
    if (findings.length === 0) {
      return;
    }

    const batchSize = 200;
    for (let i = 0; i < findings.length; i += batchSize) {
      const chunk = findings.slice(i, i + batchSize);
      await this.prisma.credentialFinding.createMany({
        data: chunk.map((f) => ({
          repositoryId: f.repositoryId,
          filePath: f.filePath,
          secretType: f.secretType as SecretType,
          lineNumber: f.lineNumber,
        })),
      });
    }
  }
}
