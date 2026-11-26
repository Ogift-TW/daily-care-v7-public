'use client';

import { useEffect, useState } from 'react';
import type { Announcement } from '../../lib/announcement';
import { validateAnnouncement } from '../../lib/announcement-config.mjs';

const timestamp = (date: string | null) => date ? new Date(date).toLocaleString('zh-TW', { timeZone: 'Asia/Taipei', hour12: false }) : '尚未從後台發布，目前使用原始公告';

export default function Editor({ initial, email, signOutPath }: { initial: Announcement; email: string; signOutPath: string }) {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [previewPaused, setPreviewPaused] = useState(false);
  const dirty = ['text', 'mobileFontSize', 'desktopFontSize', 'enabled'].some(key => draft[key as keyof Announcement] !== saved[key as keyof Announcement]);
  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => { if (dirty) { event.preventDefault(); event.returnValue = ''; } };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);
  function change(key: string, value: string | number | boolean) {
    setDraft(current => ({ ...current, [key]: value }));
    setNotice(''); setError('');
  }
  async function publish(event: React.FormEvent) {
    event.preventDefault();
    const problem = validateAnnouncement(draft);
    if (problem) { setError(problem); return; }
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/announcement', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(draft), signal: AbortSignal.timeout(15000) });
      const result = await response.json() as Announcement & { error?: string };
      if (!response.ok) throw new Error(result.error || '發布未成功，請重試。');
      setSaved(result); setDraft(result);
      setNotice('已儲存並發布。重新整理首頁即可看到最新公告；已開啟的頁面會在 60 秒內自動更新。');
    } catch (err) { setError(err instanceof Error && err.name !== 'TimeoutError' ? err.message : '連線逾時。請重新載入確認發布狀態；您的輸入仍保留在此頁。'); }
    finally { setBusy(false); }
  }
  function reset() {
    if (dirty && !window.confirm('要還原成上次發布的設定嗎？尚未發布的修改將會清除。')) return;
    setDraft(saved); setNotice(''); setError('');
  }
  return <main className="admin-shell">
    <header className="admin-header">
      <a className="brand" href="/"><img src="/assets/logo.webp" width="44" height="52" alt="" />湧健康<span>網站管理</span></a>
      <div className="account"><span>{email}</span><a href={signOutPath} target="_top">登出</a></div>
    </header>
    <div className="title-row"><div><p className="eyebrow">靈芝漱口水・日常口腔清潔</p><h1>跑馬燈管理</h1><p className="intro">更新一段文字，讓來到網站的人看見最新消息。</p></div><a className="secondary action" href="/" target="_blank" rel="noopener noreferrer">開啟正式網站</a></div>
    <div className="editor-grid">
      <form className="panel settings-panel" onSubmit={publish}>
        <div className="panel-heading"><h2>公告設定</h2><span className={dirty ? 'badge pending' : 'badge'}>{dirty ? '有尚未發布的修改' : '目前已發布設定'}</span></div>
        <fieldset disabled={busy}>
          <div className="toggle-row"><div><label htmlFor="enabled">顯示跑馬燈</label><p className="hint">關閉後會保留公告內容，方便下次使用。</p></div><input id="enabled" className="switch" type="checkbox" checked={draft.enabled} onChange={e => change('enabled', e.target.checked)} /></div>
          <label htmlFor="announcement-text">公告文字</label>
          <textarea id="announcement-text" value={draft.text} onChange={e => change('text', e.target.value)} rows={5} required aria-describedby="text-hint" />
          <p id="text-hint" className="hint count">輸入純文字，最多 500 字。<span>{[...draft.text].length} / 500</span></p>
          <div className="font-grid">{(['mobileFontSize', 'desktopFontSize'] as const).map((key, index) => <div key={key}>
            <label htmlFor={key}>{index === 0 ? '手機字體大小' : '電腦字體大小'}</label>
            <div className="number-field"><input id={key} type="number" min="11" max="32" step="1" required value={Number.isNaN(draft[key]) ? '' : draft[key]} onChange={e => change(key, e.target.value === '' ? NaN : Number(e.target.value))} /><span>px</span></div>
            <div className="presets" aria-label={index === 0 ? '手機常用字級' : '電腦常用字級'}>{[11,12,13,14,15,16,18].map(size => <button key={size} type="button" aria-pressed={draft[key] === size} onClick={() => change(key, size)}>{size}</button>)}</div>
          </div>)}</div>
          <p className="hint">字級可輸入 11～32 的整數。原始設定：手機 15px、電腦 18px。</p>
          <div className="publish-actions"><button className="primary" type="submit" disabled={!dirty || busy}>{busy ? '正在發布…' : '儲存並發布'}</button><button className="secondary" type="button" onClick={reset} disabled={!dirty || busy}>還原上次設定</button></div>
        </fieldset>
        {error && <p className="message error" role="alert">{error}</p>}
        {notice && <p className="message success" role="status">{notice}</p>}
        <div className="last-published"><span>上次發布時間（台灣時間）</span><strong>{timestamp(saved.updatedAt)}</strong></div>
      </form>
      <aside className="preview-column">
        <section className="panel preview-panel"><div className="panel-heading"><h2>即時預覽</h2><button type="button" className="preview-control" onClick={() => setPreviewPaused(!previewPaused)}>{previewPaused ? '播放預覽' : '暫停預覽'}</button></div><p className="hint">隨輸入即時變化；按下「儲存並發布」才會更新正式網站。</p>
          {[false,true].map(mobile => <div className="preview-item" key={String(mobile)}><h3>{mobile ? '手機' : '電腦'}字級 <span>{draft[mobile ? 'mobileFontSize' : 'desktopFontSize'] || '—'}px</span></h3><div className={mobile ? 'preview-frame phone' : 'preview-frame'}><div className="preview-caption"><img src="/assets/logo.webp" width="22" height="26" alt="" />湧健康</div>{draft.enabled ? <div className="preview-ticker" style={{ fontSize: `${draft[mobile ? 'mobileFontSize' : 'desktopFontSize'] || 12}px` }}><div className="preview-track" style={{ animationPlayState: previewPaused ? 'paused' : 'running' }}><span>{draft.text.trim() || '請輸入公告文字'}</span><span aria-hidden="true">{draft.text.trim() || '請輸入公告文字'}</span></div></div> : <div className="preview-off">跑馬燈已關閉</div>}<div className="preview-placeholder"><span></span><span></span><span></span></div></div></div>)}
          <p className="hint preview-note">預覽呈現字級與捲動效果；實際寬度會依訪客裝置調整。</p>
        </section>
        <section className="help-card"><h2>日後只要三個步驟</h2><ol><li>輸入公告文字與字級。</li><li>在右側確認預覽效果。</li><li>按下「儲存並發布」。</li></ol><p>重新整理正式網站即可查看最新公告，不需要操作 GitHub。</p></section>
      </aside>
    </div>
    <footer className="admin-footer">湧健康 Ogift · 網站公告管理</footer>
  </main>;
}
