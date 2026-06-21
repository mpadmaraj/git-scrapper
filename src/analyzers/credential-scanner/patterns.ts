import type { CredentialFinding } from '../../types';

export type SecretType = CredentialFinding['secretType'];

export const PATTERNS: Record<SecretType, RegExp[]> = {
  API_KEY: [
    /api[_-]?key\s*[:=]\s*['"]?[a-zA-Z0-9_\-]{16,}/i,
    /AKIA[0-9A-Z]{16}/,
    /AIza[0-9A-Za-z\-_]{35}/,
  ],
  PASSWORD: [
    /password\s*[:=]\s*['"]?[^\s'"]{6,}/i,
    /passwd\s*[:=]\s*['"]?[^\s'"]{6,}/i,
  ],
  TOKEN: [
    /token\s*[:=]\s*['"]?[a-zA-Z0-9_\-\.]{16,}/i,
    /ghp_[a-zA-Z0-9]{36,}/,
    /gho_[a-zA-Z0-9]{36,}/,
    /xox[baprs]-[0-9a-zA-Z\-]+/,
  ],
  CERTIFICATE: [
    /-----BEGIN (RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/,
    /-----BEGIN CERTIFICATE-----/,
  ],
  CONNECTION_STRING: [
    /mongodb(\+srv)?:\/\/[^\s'"]+/i,
    /postgres(ql)?:\/\/[^\s'"]+/i,
    /mysql:\/\/[^\s'"]+/i,
    /redis:\/\/[^\s'"]+/i,
  ],
};
