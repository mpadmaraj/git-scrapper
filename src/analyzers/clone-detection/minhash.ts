import { createHash } from 'crypto';
import type { CloneCandidate } from '../../types';
import { jaccardSimilarity } from './jaccard';

const NUM_HASHES = 128;
const NUM_BANDS = 16;
const ROWS_PER_BAND = NUM_HASHES / NUM_BANDS;

export interface MinHashIndex {
  add(fileId: string, tokens: ReadonlySet<string>): void;
  query(tokens: ReadonlySet<string>): readonly string[];
  getSignature(fileId: string): Buffer;
  findCandidates(id: string, threshold: number): string[];
}

function hashToken(token: string, seed: number): number {
  const hash = createHash('sha256')
    .update(`${seed}:${token}`)
    .digest();
  return hash.readUInt32BE(0);
}

function computeSignature(tokens: ReadonlySet<string>): Uint32Array {
  const signature = new Uint32Array(NUM_HASHES).fill(Number.MAX_SAFE_INTEGER);

  for (const token of tokens) {
    for (let i = 0; i < NUM_HASHES; i++) {
      const h = hashToken(token, i);
      if (h < signature[i]!) {
        signature[i] = h;
      }
    }
  }

  return signature;
}

function signatureToBuffer(signature: Uint32Array): Buffer {
  const buf = Buffer.alloc(NUM_HASHES * 4);
  for (let i = 0; i < NUM_HASHES; i++) {
    buf.writeUInt32BE(signature[i]!, i * 4);
  }
  return buf;
}

function bandKey(signature: Uint32Array, band: number): string {
  const start = band * ROWS_PER_BAND;
  const slice = signature.slice(start, start + ROWS_PER_BAND);
  return Buffer.from(slice.buffer, slice.byteOffset, slice.byteLength).toString('base64');
}

export class MinHashIndexImpl implements MinHashIndex {
  private readonly signatures = new Map<string, Uint32Array>();
  private readonly tokenSets = new Map<string, Set<string>>();
  private readonly bands = new Map<string, Set<string>>();

  add(fileId: string, tokens: ReadonlySet<string>): void {
    const signature = computeSignature(tokens);
    this.signatures.set(fileId, signature);
    this.tokenSets.set(fileId, new Set(tokens));

    for (let band = 0; band < NUM_BANDS; band++) {
      const key = bandKey(signature, band);
      let bucket = this.bands.get(key);
      if (!bucket) {
        bucket = new Set();
        this.bands.set(key, bucket);
      }
      bucket.add(fileId);
    }
  }

  query(tokens: ReadonlySet<string>): readonly string[] {
    const signature = computeSignature(tokens);
    const candidates = new Set<string>();

    for (let band = 0; band < NUM_BANDS; band++) {
      const key = bandKey(signature, band);
      const bucket = this.bands.get(key);
      if (bucket) {
        for (const id of bucket) {
          candidates.add(id);
        }
      }
    }

    return Array.from(candidates);
  }

  getSignature(fileId: string): Buffer {
    const sig = this.signatures.get(fileId);
    if (!sig) {
      return Buffer.alloc(NUM_HASHES * 4);
    }
    return signatureToBuffer(sig);
  }

  findCandidates(fileId: string, threshold: number): string[] {
    const tokens = this.tokenSets.get(fileId);
    if (!tokens) {
      return [];
    }

    const lshCandidates = this.query(tokens);
    const results: string[] = [];

    for (const candidateId of lshCandidates) {
      if (candidateId === fileId) {
        continue;
      }
      const candidateTokens = this.tokenSets.get(candidateId);
      if (!candidateTokens) {
        continue;
      }
      const similarity = jaccardSimilarity(tokens, candidateTokens);
      if (similarity >= threshold) {
        results.push(candidateId);
      }
    }

    return results;
  }
}

export function createMinHashIndex(): MinHashIndex {
  return new MinHashIndexImpl();
}

export function findTemplateClones(
  fileId: string,
  tokens: Set<string>,
  index: MinHashIndex,
  threshold = 0.5,
): CloneCandidate[] {
  const impl = index as MinHashIndexImpl;
  const candidates = impl.findCandidates(fileId, threshold);

  return candidates.map((targetId) => ({
    sourceFileId: targetId,
    targetFileId: fileId,
    cloneTier: 'TEMPLATE' as const,
    similarityScore: null,
  }));
}
