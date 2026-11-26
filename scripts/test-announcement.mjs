import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { build } from 'esbuild';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = await mkdtemp(path.join(tmpdir(), 'ogift-announcement-test-'));
const sqlite = new DatabaseSync(':memory:');
sqlite.exec(await readFile('drizzle/0000_safe_lizard.sql','utf8'));
function statement(sql, values = []) {
  const prepared = sqlite.prepare(sql);
  return {
    bind(...next) { return statement(sql, next); },
    async all() { return { results: prepared.all(...values), success: true, meta: {} }; },
    async raw() { return prepared.all(...values).map(row => Object.values(row)); },
    async run() { const result = prepared.run(...values); return { results: [], success: true, meta: { changes: Number(result.changes) } }; },
  };
}
globalThis.__testDb = { prepare: statement };
globalThis.__testHeaders = new Headers();
const testEmail = 'owner@sites.test';
try {
  await build({
    stdin: { contents: "export * as api from './app/api/announcement/route.ts'; export * as home from './app/route.ts';", resolveDir: process.cwd() },
    bundle: true, platform: 'node', format: 'esm', outfile: path.join(dir,'test-app.mjs'),
    plugins: [{ name: 'isolated-test-adapters', setup(builder) {
      builder.onResolve({filter:/^cloudflare:workers$/},() => ({path:'test-env',namespace:'test'}));
      builder.onResolve({filter:/^next\/headers$/},() => ({path:'test-headers',namespace:'test'}));
      builder.onLoad({filter:/.*/,namespace:'test'}, args => ({contents:args.path==='test-env'
        ? `export const env = {get DB(){return globalThis.__testDb}, ANNOUNCEMENT_ADMIN_EMAIL:${JSON.stringify(testEmail)}};`
        : 'export async function headers(){return globalThis.__testHeaders;}'}));
      builder.onResolve({filter:/\.html\?raw$/}, args => ({path:path.resolve(args.resolveDir,args.path.replace(/\?raw$/,'')),namespace:'raw'}));
      builder.onLoad({filter:/.*/,namespace:'raw'}, async args => ({contents:await readFile(args.path,'utf8'),loader:'text'}));
    }}],
  });
  const {api,home} = await import(pathToFileURL(path.join(dir,'test-app.mjs')));
  const initial = await (await api.GET()).json();
  assert.equal(initial.version,0); assert.equal(initial.mobileFontSize,15); assert.equal(initial.desktopFontSize,18);
  function publish(body, origin='https://example.test') {
    return api.POST(new Request('https://example.test/api/announcement',{method:'POST',headers:{'content-type':'application/json',origin},body:JSON.stringify(body)}));
  }
  assert.equal((await publish(initial)).status,403,'Anonymous writes must fail');
  globalThis.__testHeaders = new Headers({'oai-authenticated-user-id':'other-id','oai-authenticated-user-email':'other@sites.test'});
  assert.equal((await publish(initial)).status,403,'Other signed-in accounts must fail');
  globalThis.__testHeaders = new Headers({'oai-authenticated-user-id':'test-site-owner','oai-authenticated-user-email':testEmail});
  assert.equal((await publish(initial,'https://elsewhere.test')).status,403,'Cross-origin writes must fail');
  assert.equal((await publish({...initial,mobileFontSize:10})).status,400,'Out-of-range font size must fail');
  assert.equal((await publish({...initial,text:'字'.repeat(501)})).status,400,'Overlong text must fail');
  assert.equal((await publish({...initial,text:'   '})).status,400,'Blank text must fail');
  const firstResponse = await publish({...initial,text:'測試公告 $& <img src=x onerror=alert(1)>',mobileFontSize:16,desktopFontSize:24});
  assert.equal(firstResponse.status,200);
  const first = await firstResponse.json(); assert.equal(first.version,1); assert.ok(first.updatedAt);
  assert.deepEqual(await (await api.GET()).json(), first,'Published content must persist in SQLite');
  const html = await (await home.GET()).text();
  assert.ok(html.includes('$&amp;'),'Replacement patterns must remain literal');
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'),'Markup must remain escaped text');
  assert.ok(html.includes('--announcement-mobile-font:16px'));
  assert.ok(html.includes('--announcement-desktop-font:24px'));
  assert.equal((await publish(initial)).status,409,'An old editor must not overwrite a later publish');
  const disabled = await (await publish({...first,enabled:false})).json();
  assert.equal(disabled.text,first.text,'Disabling must retain content');
  assert.ok((await (await home.GET()).text()).includes('class="announcement" hidden'));
  const restored = await (await publish({...disabled,...initial,version:disabled.version})).json();
  assert.equal(restored.enabled,true); assert.equal(restored.text,initial.text);
  globalThis.__testDb = undefined;
  const expectedError = console.error; console.error = () => {};
  const unavailable = await api.GET(); const fallback = await home.GET();
  console.error = expectedError;
  assert.equal(unavailable.status,503); assert.equal(fallback.status,200);
  console.log('PASS: anonymous/other-account/cross-origin access, validation, persistence, escaped rendering, device font sizes, stale writes, disable/re-enable, and storage outage.');
} finally {
  sqlite.close(); await rm(dir,{recursive:true,force:true});
  delete globalThis.__testDb; delete globalThis.__testHeaders;
}
