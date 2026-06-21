import type { GitHubClient } from '../lib/github-client';
import {
  createCloneDetectionState,
  type CloneDetectionState,
} from '../analyzers/clone-detection';

let githubClient: GitHubClient | null = null;
let cloneState: CloneDetectionState | null = null;

export function initPipelineDeps(client: GitHubClient): void {
  githubClient = client;
  cloneState = createCloneDetectionState();
}

export function getGitHubClient(): GitHubClient {
  if (!githubClient) {
    throw new Error('Pipeline dependencies not initialized');
  }
  return githubClient;
}

export function getCloneState(): CloneDetectionState {
  if (!cloneState) {
    throw new Error('Pipeline dependencies not initialized');
  }
  return cloneState;
}

export function resetPipelineDeps(): void {
  githubClient = null;
  cloneState = null;
}
