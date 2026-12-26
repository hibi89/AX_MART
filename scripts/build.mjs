// Dependency-free Cloudflare Pages static build. Never embeds credentials.
import { copyFile, mkdir, readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join } from 'node:path';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const html = await readFile(join(root, 'index.html'), 'utf8');
if (!html.toLowerCase().includes('<!doctype html>') || !html.includes('AXMART³')) throw new Error('AXMART index.html missing');
for (const label of ['판매·다운로드는 아직 지원하지 않습니다','L4 후보','합성 데이터','L5 연구','배포 보류']) {
  if (!html.includes(label)) throw new Error('Missing preview disclosure: '+label);
}
if (/pc[- _]*care|care-concept|PC 관리|Windows 실기기|블루스크린|43131173581|#feedback|#steps/i.test(html)) {
  throw new Error('Legacy PC content is excluded from the autonomy storefront');
}
const out = join(root, 'dist');
await mkdir(out, { recursive: true });
await copyFile(join(root, 'index.html'), join(out, 'index.html'));
await copyFile(join(root, 'cloudflare', '_headers'), join(out, '_headers'));
console.log(`Pages static output: dist/index.html (${(await stat(join(out, 'index.html'))).size} bytes)`);
