import { z } from 'zod';
import { resolve, relative } from 'path';

const safeLocalPath = z.string().transform((raw, ctx) => {
  const abs = resolve(process.cwd(), raw);
  if (relative(process.cwd(), abs).startsWith('..')) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `Path "${raw}" resolves outside the current working directory`,
    });
    return z.NEVER;
  }
  return abs;
});

export const analyzeArgsSchema = z
  .object({
    discover: z.enum(['gharchive', 'github-search', 'file'], {
      errorMap: () => ({
        message: 'Invalid --discover value. Use: gharchive | github-search | file',
      }),
    }),
    query: z.string().min(1).optional(),
    dateRange: z
      .string()
      .regex(
        /^\d{4}-\d{2}-\d{2}:\d{4}-\d{2}-\d{2}$/,
        '--date-range must be in "YYYY-MM-DD:YYYY-MM-DD" format',
      )
      .optional(),
    input: safeLocalPath.optional(),
    limit: z.coerce.number().int().min(1).default(500),
    batchSize: z.coerce.number().int().min(1).max(10).default(5),
    outputDir: safeLocalPath.default('./output'),
    enableCloneDetection: z.coerce.boolean().default(true),
    enableCredentialScan: z.coerce.boolean().default(true),
    enablePermissionScan: z.coerce.boolean().default(true),
    jaccardThreshold: z.coerce
      .number()
      .min(0.0, '--jaccard-threshold must be ≥ 0.0')
      .max(1.0, '--jaccard-threshold must be ≤ 1.0')
      .default(0.8),
    resume: z.boolean().default(false),
    configOnly: z.boolean().default(false),
    maxFilesPerRepo: z.coerce.number().int().positive().optional(),
    preferSmallRepos: z.boolean().default(false),
  })
  .superRefine((args, ctx) => {
    if (args.discover === 'github-search' && !args.query) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['query'],
        message: '--query is required when --discover=github-search',
      });
    }
    if (args.discover === 'gharchive' && !args.dateRange) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['dateRange'],
        message: '--date-range is required when --discover=gharchive',
      });
    }
    if (args.discover === 'gharchive' && args.dateRange) {
      const parts = args.dateRange.split(':');
      const startStr = parts[0];
      const endStr = parts[1];
      if (startStr && endStr && new Date(startStr) > new Date(endStr)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['dateRange'],
          message: '--date-range start must be ≤ end date',
        });
      }
    }
    if (args.discover === 'file' && !args.input) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['input'],
        message: '--input is required when --discover=file',
      });
    }
  });

export type AnalyzeArgs = z.infer<typeof analyzeArgsSchema>;

export const reportArgsSchema = z.object({
  db: safeLocalPath.default('./output/analysis.db'),
  output: safeLocalPath.default('./output/report.json'),
  format: z
    .enum(['json', 'pretty-json', 'markdown', 'html', 'csv-summary'])
    .default('json'),
});

export type ReportArgs = z.infer<typeof reportArgsSchema>;

export const exportArgsSchema = z.object({
  db: safeLocalPath.default('./output/analysis.db'),
  outputDir: safeLocalPath.default('./output'),
  tables: z
    .string()
    .default('all')
    .transform((val) =>
      val === 'all'
        ? [
            'repositories',
            'file_records',
            'clone_pairs',
            'credential_findings',
            'permission_scopes',
          ]
        : val.split(',').map((t) => t.trim()),
    )
    .pipe(
      z.array(
        z.enum([
          'repositories',
          'file_records',
          'clone_pairs',
          'credential_findings',
          'permission_scopes',
        ]),
      ),
    ),
});

export type ExportArgs = z.infer<typeof exportArgsSchema>;
