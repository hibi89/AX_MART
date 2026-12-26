import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {dirname,resolve,join} from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
test('Cloudflare build and real-catalog protections',async()=>{
execFileSync(process.execPath,[join(root,'scripts/build.mjs')],{cwd:root});
const src=await readFile(join(root,'index.html'),'utf8');
const built=await readFile(join(root,'dist/index.html'),'utf8');
assert.equal(src,built);
assert.match(src,/data:image\/webp;base64/);
assert.match(src,/name:'AXMART PC CARE'/);
assert.match(src,/Windows 실기기 미검증/);
assert.match(src,/판매·다운로드는 아직 지원하지 않습니다/);
assert.match(src,/id="search-dialog"/);
assert.match(src,/id="market-list"/);
for(const bad of ['블로그 자동 생성 에이전트','회의록 정리 에이전트','데이터 리서치 에이전트','SNS 콘텐츠 자동화','웹 앱 생성 에이전트','id="open-cart"','id="cart-dialog"','id="login-button"','₩49,000','예시 상품']) assert.equal(src.includes(bad),false,bad);
assert.doesNotMatch(src,/href=["'][^"']+\.(?:zip|exe|msi)/i);
});
test('AXMART CUBE brand and truthful PC CARE preview',async()=>{
const html=await readFile(join(root,'index.html'),'utf8');
assert.match(html,/<title>AXMART³ \(AXMART CUBE\)/);
assert.match(html,/aria-label="AXMART CUBE 홈"/);
assert.match(html,/id="care-concept"/);
assert.match(html,/디자인 시안입니다/);
assert.match(html,/name:'AXMART PC CARE'/);
assert.doesNotMatch(html,/name:'AXMART PC CARE USB'/);
assert.doesNotMatch(html,/AXMART³ PC CARE/);
assert.match(html,/Windows 실기기 미검증/);
});

import {Script,runInNewContext} from 'node:vm';

test('All page anchors resolve once, with no enabled commerce or collection',async()=>{
  const html=await readFile(join(root,'index.html'),'utf8');
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const [,id] of html.split("<script>")[0].matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(id),id);
  for(const id of ['market','matchdesk','features','modules','updates','pc-care','steps','feedback']){
    assert.ok(ids.includes(id),id);
  }
  for(const term of ['L4 후보','합성 데이터','미측정','미부여','L5 연구','배포 보류','43240934297','43131173581']){
    assert.ok(html.includes(term),term);
  }
  assert.doesNotMatch(html,/fetch\(|XMLHttpRequest|sendBeacon|<form[^>]+action=|<input[^>]+type="file"|<script[^>]+src=/i);
});

test('MatchDesk walkthrough distinguishes evidence from arithmetic and never authorizes payment',async()=>{
  const html=await readFile(join(root,'index.html'),'utf8');
  const script=html.match(/<script>([\s\S]+?)<\/script>/)[1];
  new Script(script);
  const model=script.slice(script.indexOf('const scenarios'),script.indexOf('function selectCase'));
  const results=runInNewContext(model+'\nObject.entries(scenarios).map(([key,doc])=>[key,reconcile(doc)])',{}, {timeout:500});
  const expected={
    over:[120000,'보류 · 과다 청구'],
    credit:[0,'대조 완료 · 지급 승인 대기'],
    missing:[0,'보류 · 증빙 누락'],
    altered:[0,'보류 · 원본 변경'],
    absent:[null,'계산 대기']
  };
  assert.deepEqual([...html.matchAll(/data-case="(\w+)"/g)].map(m=>m[1]),Object.keys(expected));
  assert.deepEqual(Array.from(results,([key])=>key),Object.keys(expected));
  for(const [key,item] of results)assert.deepEqual([item.gap,item.decision],expected[key]);
});
