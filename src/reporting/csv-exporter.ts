import { createWriteStream } from 'fs';
import { mkdir } from 'fs/promises';
import { join } from 'path';
import {
  getPrisma,
  initializePrisma,
  setDatabaseUrl,
} from '../lib/prisma';
import { IoError } from '../types/errors';

type ExportTable =
  | 'repositories'
  | 'file_records'
  | 'clone_pairs'
  | 'credential_findings'
  | 'permission_scopes';

function escapeCsv(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

async function writeRows(
  filePath: string,
  headers: string[],
  rows: Array<Record<string, unknown>>,
): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const stream = createWriteStream(filePath, { encoding: 'utf-8' });
    stream.on('error', reject);
    stream.on('finish', resolve);

    stream.write(headers.join(',') + '\n');
    for (const row of rows) {
      const line = headers.map((h) => escapeCsv(row[h])).join(',');
      stream.write(line + '\n');
    }
    stream.end();
  });
}

export async function exportToCsv(
  dbPath: string,
  outputDir: string,
  tables: string[],
): Promise<void> {
  setDatabaseUrl(dbPath);
  await initializePrisma();
  const prisma = getPrisma();

  try {
    await mkdir(outputDir, { recursive: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new IoError(`Failed to create output directory: ${message}`);
  }

  for (const table of tables as ExportTable[]) {
    switch (table) {
      case 'repositories': {
        const rows = await prisma.repository.findMany();
        await writeRows(join(outputDir, 'repositories.csv'), [
          'id',
          'githubId',
          'fullName',
          'stars',
          'forks',
          'primaryLanguage',
          'lastCommitAt',
          'sizeKb',
          'repoAgeMonths',
          'status',
          'createdAt',
          'updatedAt',
        ], rows as unknown as Array<Record<string, unknown>>);
        break;
      }
      case 'file_records': {
        const rows = await prisma.fileRecord.findMany();
        await writeRows(join(outputDir, 'file_records.csv'), [
          'id',
          'repositoryId',
          'filePath',
          'commitCount',
          'fileCreatedAt',
          'lastModifiedAt',
          'maintenanceRatio',
          'maintenanceCategory',
          'sha256Hash',
          'minhashSignature',
        ], rows as unknown as Array<Record<string, unknown>>);
        break;
      }
      case 'clone_pairs': {
        const rows = await prisma.clonePair.findMany();
        await writeRows(join(outputDir, 'clone_pairs.csv'), [
          'id',
          'sourceFileId',
          'targetFileId',
          'cloneTier',
          'similarityScore',
          'detectedAt',
        ], rows as unknown as Array<Record<string, unknown>>);
        break;
      }
      case 'credential_findings': {
        const rows = await prisma.credentialFinding.findMany();
        await writeRows(join(outputDir, 'credential_findings.csv'), [
          'id',
          'repositoryId',
          'filePath',
          'secretType',
          'lineNumber',
          'detectedAt',
        ], rows as unknown as Array<Record<string, unknown>>);
        break;
      }
      case 'permission_scopes': {
        const rows = await prisma.permissionScope.findMany();
        await writeRows(join(outputDir, 'permission_scopes.csv'), [
          'id',
          'repositoryId',
          'filePath',
          'stratum',
          'scopeKey',
          'scopeValue',
          'detectedAt',
        ], rows as unknown as Array<Record<string, unknown>>);
        break;
      }
      default:
        throw new IoError(`Unknown export table: ${table}`);
    }
  }
}
