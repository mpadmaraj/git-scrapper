import { z } from 'zod';

export const githubRepoSchema = z.object({
  id: z.number().int().positive(),
  full_name: z.string(),
  stargazers_count: z.number().int().min(0),
  forks_count: z.number().int().min(0),
  fork: z.boolean().default(false),
  parent: z
    .object({
      full_name: z.string(),
    })
    .nullable()
    .optional(),
  language: z.string().nullable(),
  pushed_at: z.string().datetime({ offset: true }).nullable(),
  created_at: z.string().datetime({ offset: true }),
  size: z.number().int().min(0),
  default_branch: z.string().default('main'),
  private: z.boolean(),
});

export type GitHubRepo = z.infer<typeof githubRepoSchema>;

export const githubCommitSchema = z.object({
  sha: z.string(),
  commit: z.object({
    author: z
      .object({
        date: z.string().datetime({ offset: true }).nullable(),
      })
      .nullable(),
    committer: z
      .object({
        date: z.string().datetime({ offset: true }).nullable(),
      })
      .nullable(),
  }),
});

export type GitHubCommit = z.infer<typeof githubCommitSchema>;

export const githubTreeItemSchema = z.object({
  path: z.string(),
  type: z.enum(['blob', 'tree']),
  sha: z.string().nullable(),
  size: z.number().int().min(0).optional(),
  url: z.string().url(),
});

export type GitHubTreeItem = z.infer<typeof githubTreeItemSchema>;

export const githubTreeResponseSchema = z.object({
  sha: z.string(),
  truncated: z.boolean(),
  tree: z.array(githubTreeItemSchema),
});

export type GitHubTreeResponse = z.infer<typeof githubTreeResponseSchema>;

export const githubSearchItemSchema = z.object({
  id: z.number().int().positive(),
  full_name: z.string(),
  stargazers_count: z.number().int().min(0),
  forks_count: z.number().int().min(0),
  language: z.string().nullable(),
  pushed_at: z.string().datetime({ offset: true }).nullable(),
  created_at: z.string().datetime({ offset: true }),
  size: z.number().int().min(0),
});

export type GitHubSearchItem = z.infer<typeof githubSearchItemSchema>;

export const githubSearchResponseSchema = z.object({
  total_count: z.number().int().min(0),
  incomplete_results: z.boolean(),
  items: z.array(githubSearchItemSchema),
});

export type GitHubSearchResponse = z.infer<typeof githubSearchResponseSchema>;
