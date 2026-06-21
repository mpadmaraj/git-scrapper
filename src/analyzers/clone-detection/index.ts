import type { CloneCandidate } from '../../types';
import { computeSha256, findExactClones } from './sha256';
import { tokenize, computeJaccard } from './jaccard';
import {
  createMinHashIndex,
  findTemplateClones,
  type MinHashIndex,
} from './minhash';

export interface CloneDetectionState {
  sha256Map: Map<string, string>;
  jaccardIndex: Map<string, Set<string>>;
  minHashIndex: MinHashIndex;
}

export function createCloneDetectionState(): CloneDetectionState {
  return {
    sha256Map: new Map(),
    jaccardIndex: new Map(),
    minHashIndex: createMinHashIndex(),
  };
}

export interface FileForCloneDetection {
  fileId: string;
  content: string;
}

export function detectClones(
  file: FileForCloneDetection,
  state: CloneDetectionState,
  jaccardThreshold: number,
): CloneCandidate[] {
  const candidates: CloneCandidate[] = [];

  const hash = computeSha256(file.content);
  const exact = findExactClones(file.fileId, hash, state.sha256Map);
  if (exact) {
    candidates.push(exact);
    return candidates;
  }

  const tokens = tokenize(file.content);
  const nearClones = computeJaccard(
    file.fileId,
    tokens,
    state.jaccardIndex,
    jaccardThreshold,
  );
  candidates.push(...nearClones);

  state.minHashIndex.add(file.fileId, tokens);
  const templateClones = findTemplateClones(
    file.fileId,
    tokens,
    state.minHashIndex,
    0.5,
  );
  candidates.push(...templateClones);

  return candidates;
}

export function getMinHashSignature(
  state: CloneDetectionState,
  fileId: string,
): string {
  return state.minHashIndex.getSignature(fileId).toString('base64');
}
