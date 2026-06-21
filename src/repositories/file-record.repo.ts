import type {
  FileRecord,
  MaintenanceCategory,
  PrismaClient,
} from '@prisma/client';

export interface FileRecordCreateInput {
  repositoryId: string;
  filePath: string;
  commitCount: number;
  fileCreatedAt: Date;
  lastModifiedAt: Date;
  maintenanceRatio: number;
  maintenanceCategory: string;
}

export class FileRecordRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async batchUpsert(
    records: FileRecordCreateInput[],
    batchSize = 200,
  ): Promise<void> {
    for (let i = 0; i < records.length; i += batchSize) {
      const chunk = records.slice(i, i + batchSize);
      await this.prisma.$transaction(
        chunk.map((record) =>
          this.prisma.fileRecord.upsert({
            where: {
              repositoryId_filePath: {
                repositoryId: record.repositoryId,
                filePath: record.filePath,
              },
            },
            create: {
              repositoryId: record.repositoryId,
              filePath: record.filePath,
              commitCount: record.commitCount,
              fileCreatedAt: record.fileCreatedAt,
              lastModifiedAt: record.lastModifiedAt,
              maintenanceRatio: record.maintenanceRatio,
              maintenanceCategory:
                record.maintenanceCategory as MaintenanceCategory,
            },
            update: {
              commitCount: record.commitCount,
              fileCreatedAt: record.fileCreatedAt,
              lastModifiedAt: record.lastModifiedAt,
              maintenanceRatio: record.maintenanceRatio,
              maintenanceCategory:
                record.maintenanceCategory as MaintenanceCategory,
            },
          }),
        ),
      );
    }
  }

  async findByRepoId(repositoryId: string): Promise<FileRecord[]> {
    return this.prisma.fileRecord.findMany({
      where: { repositoryId },
    });
  }

  async updateMaintenance(
    id: string,
    maintenanceRatio: number,
    maintenanceCategory: MaintenanceCategory,
  ): Promise<FileRecord> {
    return this.prisma.fileRecord.update({
      where: { id },
      data: { maintenanceRatio, maintenanceCategory },
    });
  }

  async updateHashAndSignature(
    id: string,
    sha256Hash: string,
    minhashSignature: string,
  ): Promise<FileRecord> {
    return this.prisma.fileRecord.update({
      where: { id },
      data: { sha256Hash, minhashSignature },
    });
  }

  async findBySha256(hash: string): Promise<FileRecord | null> {
    return this.prisma.fileRecord.findFirst({
      where: { sha256Hash: hash },
    });
  }
}
