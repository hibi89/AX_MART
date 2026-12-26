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
assert.match(src,/L4 후보/);
assert.match(src,/L5 연구/);
assert.match(src,/판매·다운로드는 아직 지원하지 않습니다/);
assert.match(src,/id="search-dialog"/);
assert.match(src,/id="matchdesk"/);
for(const bad of ['블로그 자동 생성 에이전트','회의록 정리 에이전트','데이터 리서치 에이전트','SNS 콘텐츠 자동화','웹 앱 생성 에이전트','id="open-cart"','id="cart-dialog"','id="login-button"','₩49,000','예시 상품']) assert.equal(src.includes(bad),false,bad);
assert.doesNotMatch(src,/href=["'][^"']+\.(?:zip|exe|msi)/i);
});
test('Autonomy storefront excludes legacy products in markup, search, metadata and navigation',async()=>{
const html=await readFile(join(root,'index.html'),'utf8');
assert.match(html,/<title>AXMART³ \(AXMART CUBE\)/);
assert.match(html,/aria-label="AXMART CUBE 홈"/);
assert.doesNotMatch(html,/pc[- _]*care|care-concept|PC 관리|PC 진단|Windows 실기기|블루스크린|43131173581|제품 상세|product-dialog|피드백|#steps|#feedback|renderProducts/i);
const nav=html.match(/<div class="nav-links"[^>]*>(.*?)<\/div>/)[1];
assert.deepEqual([...nav.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]),['market','features','modules','updates']);
assert.equal((html.match(/<section\b/g)||[]).length,5);
});

import {Script,runInNewContext} from 'node:vm';

test('All page anchors resolve once, with no enabled commerce or collection',async()=>{
  const html=await readFile(join(root,'index.html'),'utf8');
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const [,id] of html.split("<script>")[0].matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(id),id);
  for(const id of ['market','matchdesk','features','modules','updates']){
    assert.ok(ids.includes(id),id);
  }
  for(const term of ['L4 후보','합성 데이터','미측정','미부여','L5 연구','배포 보류','43240934297']){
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

test('Search offers only the four autonomy destinations and no archived tools',async()=>{
  const html=await readFile(join(root,'index.html'),'utf8');
  const code=html.slice(html.indexOf('const destinations='),html.indexOf('function renderSearch'));
  const find=runInNewContext(code+'\nsearchDestinations',{}, {timeout:500});
  const ids=q=>Array.from(find(q),item=>item.id);
  assert.deepEqual(ids(''),['matchdesk','features','modules','updates']);
  for(const term of ['pc care','PC 진단','PC','블루스크린','피드백','Windows','USB'])assert.deepEqual(ids(term),[]);
  for(const [q,id] of [['L4 정산','matchdesk'],['검증소','features'],['AXNODE','modules'],['L5 업데이트','updates']]){
    assert.deepEqual(ids(q),[id]);
  }
});
