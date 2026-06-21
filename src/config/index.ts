import { z } from 'zod';
import * as dotenv from 'dotenv';

dotenv.config();

export const envSchema = z.object({
  GITHUB_TOKEN: z.string().min(1, 'GITHUB_TOKEN is required'),
  DATABASE_URL: z
    .string()
    .default('file:./output/analysis.db')
    .refine(
      (v) => v.startsWith('file:'),
      'DATABASE_URL must start with "file:" for SQLite provider',
    ),
  JACCARD_THRESHOLD: z.coerce.number().min(0.0).max(1.0).default(0.8),
  MAX_CONCURRENCY: z.coerce.number().int().min(1).max(10).default(5),
  BATCH_SIZE: z.coerce.number().int().min(1).max(100).default(10),
  LOG_LEVEL: z
    .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace'])
    .default('info'),
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
});

export type Env = z.infer<typeof envSchema>;

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const missing = Object.keys(parsed.error.flatten().fieldErrors).join(', ');
  process.stderr.write(`[config] Invalid environment variables: ${missing}\n`);
  process.exit(1);
}

export const config = parsed.data;
export type Config = typeof config;
