import { createHash } from 'crypto';
import type { CloneCandidate } from '../../types';

export function computeSha256(content: string): string {
  return createHash('sha256').update(content, 'utf8').digest('hex');
}

export function findExactClones(
  fileId: string,
  hash: string,
  hashMap: Map<string, string>,
): CloneCandidate | null {
  const existingId = hashMap.get(hash);
  if (existingId && existingId !== fileId) {
    return {
      sourceFileId: existingId,
      targetFileId: fileId,
      cloneTier: 'EXACT',
      similarityScore: null,
    };
  }

  hashMap.set(hash, fileId);
  return null;
}
