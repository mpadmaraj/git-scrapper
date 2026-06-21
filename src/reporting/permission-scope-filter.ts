/** Keys produced when the agent permission regex matches non-permission prose/YAML artifacts. */
const PARSER_ARTIFACT_KEYS = new Set([
  '-',
  'false',
  'true',
  'show',
  'hide',
  'none',
  'unknown',
]);

const MEANINGFUL_AGENT_SCOPE_KEY = /^[a-z][a-z0-9_.-]{1,48}$/i;

export interface PermissionScopeRecord {
  repositoryId: string;
  filePath: string;
  stratum: 'GITHUB_ACTIONS' | 'COPILOT_INSTRUCTIONS' | 'AI_AGENT_ADHOC';
  scopeKey: string;
  scopeValue: string | null;
}

export function isMeaningfulPermissionScope(scope: PermissionScopeRecord): boolean {
  if (scope.stratum === 'GITHUB_ACTIONS') {
    return scope.scopeKey.length > 0;
  }

  const key = scope.scopeKey.trim();
  if (key.length === 0 || PARSER_ARTIFACT_KEYS.has(key) || PARSER_ARTIFACT_KEYS.has(key.toLowerCase())) {
    return false;
  }

  return MEANINGFUL_AGENT_SCOPE_KEY.test(key);
}

export function partitionPermissionScopes<T extends PermissionScopeRecord>(
  scopes: T[],
): { meaningful: T[]; falsePositives: T[] } {
  const meaningful: T[] = [];
  const falsePositives: T[] = [];

  for (const scope of scopes) {
    if (isMeaningfulPermissionScope(scope)) {
      meaningful.push(scope);
    } else {
      falsePositives.push(scope);
    }
  }

  return { meaningful, falsePositives };
}
