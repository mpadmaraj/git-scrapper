import type { CloneCandidate } from '../../types';

export function tokenize(content: string): Set<string> {
  const tokens = content
    .toLowerCase()
    .split(/[\s\W_]+/)
    .filter((t) => t.length > 0);
  return new Set(tokens);
}

export function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) {
    return 1;
  }
  if (a.size === 0 || b.size === 0) {
    return 0;
  }

  let intersection = 0;
  for (const token of a) {
    if (b.has(token)) {
      intersection++;
    }
  }

  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function computeJaccard(
  fileId: string,
  tokens: Set<string>,
  index: Map<string, Set<string>>,
  threshold: number,
): CloneCandidate[] {
  const candidates: CloneCandidate[] = [];

  for (const [otherId, otherTokens] of index) {
    if (otherId === fileId) {
      continue;
    }

    const similarity = jaccardSimilarity(tokens, otherTokens);
    if (similarity >= threshold) {
      candidates.push({
        sourceFileId: otherId,
        targetFileId: fileId,
        cloneTier: 'NEAR',
        similarityScore: similarity,
      });
    }
  }

  index.set(fileId, tokens);
  return candidates;
}
