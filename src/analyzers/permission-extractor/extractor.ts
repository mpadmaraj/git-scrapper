import yaml from 'js-yaml';
import type { PermissionScopeEntry } from '../../types';
import { logger } from '../../lib/logger';
import { isMeaningfulPermissionScope } from '../../reporting/permission-scope-filter';

export interface RepoFile {
  filePath: string;
  content: string;
}

function classifyStratum(filePath: string): PermissionScopeEntry['stratum'] | null {
  if (filePath.startsWith('.github/workflows/') && /\.ya?ml$/i.test(filePath)) {
    return 'GITHUB_ACTIONS';
  }
  if (filePath === '.github/copilot-instructions.md') {
    return 'COPILOT_INSTRUCTIONS';
  }
  if (
    filePath.startsWith('.cursor/rules/') ||
    filePath === '.cursorrules' ||
    filePath.startsWith('.claude/') ||
    filePath === 'CLAUDE.md'
  ) {
    return 'AI_AGENT_ADHOC';
  }
  return null;
}

function extractWorkflowPermissions(
  content: string,
  filePath: string,
  repositoryId: string,
): PermissionScopeEntry[] {
  const entries: PermissionScopeEntry[] = [];

  try {
    const doc = yaml.load(content) as Record<string, unknown> | undefined;
    if (!doc || typeof doc !== 'object') {
      return entries;
    }

    const permissions = doc['permissions'];
    if (!permissions) {
      return entries;
    }

    if (typeof permissions === 'string') {
      entries.push({
        repositoryId,
        filePath,
        stratum: 'GITHUB_ACTIONS',
        scopeKey: 'permissions',
        scopeValue: permissions,
      });
      return entries;
    }

    if (typeof permissions === 'object' && permissions !== null) {
      for (const [key, value] of Object.entries(permissions)) {
        entries.push({
          repositoryId,
          filePath,
          stratum: 'GITHUB_ACTIONS',
          scopeKey: key,
          scopeValue: typeof value === 'string' ? value : String(value),
        });
      }
    }
  } catch (error) {
    logger.warn({ filePath, error }, 'permission.extract.yaml_error');
  }

  return entries;
}

const AGENT_PERMISSION_PATTERN =
  /(?:permission|allow|access|grant)[s]?\s*[:=]\s*['"]?([a-zA-Z0-9_\-./]+)['"]?(?:\s*[:=]\s*['"]?([a-zA-Z0-9_\-./]+)['"]?)?/gi;

function extractAgentPermissions(
  content: string,
  filePath: string,
  repositoryId: string,
  stratum: PermissionScopeEntry['stratum'],
): PermissionScopeEntry[] {
  const entries: PermissionScopeEntry[] = [];
  let match: RegExpExecArray | null;

  while ((match = AGENT_PERMISSION_PATTERN.exec(content)) !== null) {
    const scopeKey = match[1] ?? 'unknown';
    const scopeValue = match[2] ?? null;
    const candidate = {
      repositoryId,
      filePath,
      stratum,
      scopeKey,
      scopeValue,
    };
    if (isMeaningfulPermissionScope(candidate)) {
      entries.push(candidate);
    }
  }

  return entries;
}

export async function extractPermissions(
  repoFiles: RepoFile[],
  repositoryId: string,
): Promise<PermissionScopeEntry[]> {
  const allEntries: PermissionScopeEntry[] = [];

  for (const file of repoFiles) {
    const stratum = classifyStratum(file.filePath);
    if (!stratum) {
      continue;
    }

    if (stratum === 'GITHUB_ACTIONS') {
      allEntries.push(
        ...extractWorkflowPermissions(file.content, file.filePath, repositoryId),
      );
    } else {
      allEntries.push(
        ...extractAgentPermissions(
          file.content,
          file.filePath,
          repositoryId,
          stratum,
        ),
      );
    }
  }

  return allEntries;
}
