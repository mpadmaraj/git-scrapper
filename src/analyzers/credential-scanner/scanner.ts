import type { CredentialFinding, FileScanResult } from '../../types';
import { logger } from '../../lib/logger';
import { PATTERNS } from './patterns';

function isValidUtf8(content: string): boolean {
  const buf = Buffer.from(content, 'utf8');
  return buf.toString('utf8') === content && !content.includes('\0');
}

export function scanForCredentials(
  content: string,
  filePath: string,
  repositoryId: string,
): FileScanResult {
  if (!isValidUtf8(content)) {
    logger.debug({ filePath, repositoryId }, 'credential.scan.skip.binary');
    return { filePath, findings: [] };
  }

  const findings: CredentialFinding[] = [];
  const lines = content.split('\n');

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;

    for (const secretType of Object.keys(PATTERNS) as Array<
      CredentialFinding['secretType']
    >) {
      const patterns = PATTERNS[secretType];
      const matched = patterns.some((pattern) => pattern.test(line));

      if (matched) {
        const finding: CredentialFinding = {
          repositoryId,
          filePath,
          secretType,
          lineNumber: i + 1,
        };
        findings.push(finding);
        logger.warn(
          {
            repositoryId,
            filePath,
            secretType,
            lineNumber: finding.lineNumber,
          },
          'credential.scan.finding',
        );
      }
    }
  }

  return { filePath, findings };
}
