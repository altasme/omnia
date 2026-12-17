export interface Env {
  DB: D1Database;
  MEDIA: R2Bucket;
  ASSETS?: Fetcher; // Workers static assets (git deploys)
  SITE?: KVNamespace; // static files in KV (API-only deploys)
  SESSION_SECRET: string; // secret, set in the dashboard. Never committed.
  ENV_MODE?: string; // "preview" allows sample products and shows preview data
}
