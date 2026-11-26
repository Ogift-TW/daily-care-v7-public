declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    BUCKET?: R2Bucket;
    ANNOUNCEMENT_ADMIN_EMAIL?: string;
  }
}
