import type { Metadata } from 'next';
import { getChatGPTUser, chatGPTSignInPath, chatGPTSignOutPath } from '../chatgpt-auth';
import { getAnnouncementAdmin } from '../../lib/admin';
import { getAnnouncement } from '../../lib/announcement';
import Editor from './editor';
import './admin.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: '跑馬燈管理｜湧健康', robots: { index: false, follow: false } };

export default async function AdminPage() {
  const user = await getChatGPTUser();
  const admin = await getAnnouncementAdmin();
  if (!admin) return <main className="admin-shell auth-shell">
    <a className="brand" href="/"><img src="/assets/logo.webp" alt="" width="44" height="52" />湧健康<span>網站管理</span></a>
    <section className="auth-card"><p className="eyebrow">靈芝漱口水・日常口腔清潔</p>
      <h1>跑馬燈管理</h1>
      <p>{user ? '目前登入的帳號沒有公告管理權限。請切換至網站管理者的 ChatGPT 帳號。' : '登入管理者的 ChatGPT 帳號，即可修改公告文字與字級。'}</p>
      <a className="primary action" href={user ? chatGPTSignOutPath('/admin') : chatGPTSignInPath('/admin')} target="_top">{user ? '登出並切換帳號' : '使用 ChatGPT 帳號登入'}</a>
      <a className="text-link" href="/">返回網站首頁</a>
    </section>
  </main>;
  try {
    const settings = await getAnnouncement();
    return <Editor initial={settings} email={admin.email} signOutPath={chatGPTSignOutPath('/admin')} />;
  } catch (error) {
    console.error('Admin announcement read failed', error);
    return <main className="admin-shell auth-shell"><section className="auth-card"><h1>暫時無法讀取設定</h1><p>請稍後重新整理頁面，原有公告仍會保留。</p><a className="primary action" href="/admin">重新載入</a></section></main>;
  }
}
