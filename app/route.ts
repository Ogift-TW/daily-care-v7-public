import home from '../site-content/index.html?raw';
import { getAnnouncement, type Announcement } from '../lib/announcement';
import { DEFAULT_ANNOUNCEMENT } from '../lib/announcement-config.mjs';

export const dynamic = 'force-dynamic';
const escape = (value: string) => value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export async function GET() {
  let settings: Announcement = { ...DEFAULT_ANNOUNCEMENT };
  try { settings = await getAnnouncement(); }
  catch (error) { console.error('Unable to read public announcement', error); }
  const text = escape(settings.text);
  const html = home
    .replace('<html lang="zh-Hant">', `<html lang="zh-Hant" style="--announcement-mobile-font:${settings.mobileFontSize}px;--announcement-desktop-font:${settings.desktopFontSize}px">`)
    .replace('<div class="announcement"', `<div class="announcement"${settings.enabled ? '' : ' hidden'}`)
    .replace(/<div class="announcement-track" id="announcement-track">[\s\S]*?<\/div>/,
      () => `<div class="announcement-track" id="announcement-track"><span>${text}</span><span aria-hidden="true">${text}</span></div>`);
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}
