import type { IncomingMessage, ServerResponse } from 'node:http';

/** What Vercel adds to a function's request and response, as far as `_api/` uses it. */
export type VercelRequest = IncomingMessage & {
  query: Partial<Record<string, string | string[]>>;
};

export type VercelResponse = ServerResponse & {
  status(code: number): VercelResponse;
  json(body: unknown): VercelResponse;
};
