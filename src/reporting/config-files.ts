/** Configuration files analysed for §8.1 version-control depth and permission scope. */

export type ConfigFileCategory =
  | 'CI_CD_WORKFLOW'
  | 'COPILOT_INSTRUCTIONS'
  | 'CURSOR_RULES'
  | 'CLAUDE_CONFIG';

export const CONFIG_FILE_CATEGORY_LABELS: Record<ConfigFileCategory, string> = {
  CI_CD_WORKFLOW: 'GitHub Actions workflows (`.github/workflows/*.yml`)',
  COPILOT_INSTRUCTIONS: 'Copilot instructions (`.github/copilot-instructions.md`)',
  CURSOR_RULES: 'Cursor rules (`.cursor/rules/**`, `.cursorrules`)',
  CLAUDE_CONFIG: 'Claude config (`.claude/**`, `CLAUDE.md`)',
};

export const AI_AGENT_CONFIG_LABEL =
  'AI agent configs (Cursor, Claude, Copilot — excludes CI/CD workflows)';

const CATEGORY_PATTERNS: ReadonlyArray<{
  category: ConfigFileCategory;
  pattern: RegExp;
}> = [
  { category: 'CI_CD_WORKFLOW', pattern: /^\.github\/workflows\/.*\.ya?ml$/i },
  { category: 'COPILOT_INSTRUCTIONS', pattern: /^\.github\/copilot-instructions\.md$/ },
  { category: 'CURSOR_RULES', pattern: /^\.cursor\/rules\// },
  { category: 'CURSOR_RULES', pattern: /^\.cursorrules$/ },
  { category: 'CLAUDE_CONFIG', pattern: /^\.claude\// },
  { category: 'CLAUDE_CONFIG', pattern: /^CLAUDE\.md$/ },
];

export const CONFIG_FILE_PATTERN = new RegExp(
  CATEGORY_PATTERNS.map(({ pattern }) => pattern.source).join('|'),
  'i',
);

export function classifyConfigFile(filePath: string): ConfigFileCategory | null {
  for (const { category, pattern } of CATEGORY_PATTERNS) {
    if (pattern.test(filePath)) {
      return category;
    }
  }
  return null;
}

export function isConfigurationFile(filePath: string): boolean {
  return classifyConfigFile(filePath) !== null;
}

export function isCiCdWorkflow(filePath: string): boolean {
  return classifyConfigFile(filePath) === 'CI_CD_WORKFLOW';
}

export function isAiAgentConfig(filePath: string): boolean {
  const category = classifyConfigFile(filePath);
  return category !== null && category !== 'CI_CD_WORKFLOW';
}

export function repositoryOwner(fullName: string): string {
  return fullName.split('/')[0] ?? fullName;
}
