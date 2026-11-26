import { getAnnouncement, publishAnnouncement } from '../../../lib/announcement';
import { validateAnnouncement } from '../../../lib/announcement-config.mjs';
import { getAnnouncementAdmin } from '../../../lib/admin';

export const dynamic = 'force-dynamic';
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });

export async function GET() {
  try { return json(await getAnnouncement()); }
  catch (error) { console.error('Announcement read failed', error); return json({ error: '目前無法讀取公告，請稍後再試。' }, 503); }
}

export async function POST(request: Request) {
  if (!await getAnnouncementAdmin()) return json({ error: '請使用管理者帳號登入後再發布。' }, 403);
  if (request.headers.get('origin') !== new URL(request.url).origin) return json({ error: '請從本站管理頁面發布。' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return json({ error: '公告格式不正確。' }, 415);
  let input;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 8192) return json({ error: '公告內容過長。' }, 413);
    input = JSON.parse(raw);
  } catch { return json({ error: '公告格式不正確。' }, 400); }
  const error = validateAnnouncement(input);
  if (error) return json({ error }, 400);
  try {
    const settings = await publishAnnouncement(input);
    if (!settings) return json({ error: '另一個頁面已更新公告。請先重新載入最新設定，再進行修改。' }, 409);
    return json(settings);
  } catch (error) {
    console.error('Announcement publish failed', error);
    return json({ error: '發布未成功，您的輸入仍保留在此頁，請稍後重試。' }, 503);
  }
}
