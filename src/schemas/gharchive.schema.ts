import { z } from 'zod';

const ghArchiveRepoSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  url: z.string(),
});

const ghArchiveActorSchema = z.object({
  id: z.number().int(),
  login: z.string(),
});

export const watchEventSchema = z.object({
  type: z.literal('WatchEvent'),
  id: z.string(),
  actor: ghArchiveActorSchema,
  repo: ghArchiveRepoSchema,
  created_at: z.string().datetime({ offset: true }),
});

export type WatchEvent = z.infer<typeof watchEventSchema>;

export const pushEventSchema = z.object({
  type: z.literal('PushEvent'),
  id: z.string(),
  actor: ghArchiveActorSchema,
  repo: ghArchiveRepoSchema,
  payload: z.object({
    push_id: z.number().int().optional(),
    size: z.number().int().min(0),
    ref: z.string(),
    commits: z
      .array(
        z.object({
          sha: z.string(),
          message: z.string(),
          author: z.object({ name: z.string() }),
        }),
      )
      .optional(),
  }),
  created_at: z.string().datetime({ offset: true }),
});

export type PushEvent = z.infer<typeof pushEventSchema>;

export const ghArchiveEventSchema = z.discriminatedUnion('type', [
  watchEventSchema,
  pushEventSchema,
]);

export type GhArchiveEvent = z.infer<typeof ghArchiveEventSchema>;

export const ghArchiveRawLineSchema = z.object({
  type: z.string(),
  repo: ghArchiveRepoSchema.optional(),
});

export type GhArchiveRawLine = z.infer<typeof ghArchiveRawLineSchema>;
