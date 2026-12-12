// 逐个写入 KV（wrangler 4.x 默认本地！必须加 --remote）
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = __dirname;
const NS_ID = '1503be1d418846ae8c8a7d8d61b82af4';

const productFiles = fs.readdirSync(ROOT).filter(f => /^product-\d+\.html$/.test(f)).sort();
console.log(`=== 写入 ${productFiles.length} 个商品到 Cloudflare KV ===`);

let ok = 0, fail = 0;

for (const file of productFiles) {
  const pid = file.match(/product-(\d+)/)[1];
  const html = fs.readFileSync(path.join(ROOT, file), 'utf-8');
  const m = html.match(/<!--\s*SISSO_DATA:\s*({[\s\S]*?})\s*-->/);
  if (!m) { fail++; continue; }
  let data;
  try { data = JSON.parse(m[1]); } catch(e) { fail++; continue; }

  const key = `product:${pid}`;
  const value = JSON.stringify(data);

  try {
    execSync(`wrangler kv key put --remote --namespace-id=${NS_ID} "${key}" "${value.replace(/"/g, '\\"').replace(/`/g, '\\`')}"`, {
      timeout: 15000,
      stdio: ['pipe', 'pipe', 'pipe'],
      maxBuffer: 10*1024*1024
    });
    ok++;
    if (ok % 20 === 0) console.log(`  进度: ${ok}/${productFiles.length}`);
  } catch(e) {
    fail++;
    const out = (e.stdout || '').toString() + (e.stderr || '').toString();
    console.log(`  FAIL ${pid}: ${out.split('\n').pop().substring(0,100)}`);
  }
}

// 写 categories
const catFiles = fs.readdirSync(ROOT).filter(f => /^category-\d+\.html$/.test(f));
const categories = catFiles.map(f => {
  const id = f.match(/category-(\d+)/)[1];
  const html = fs.readFileSync(path.join(ROOT, f), 'utf-8');
  const title = html.match(/<title>(.*?)<\/title>/);
  return { id, name: title ? title[1].replace(/ - SISSO.*$/, '') : `分类${id}`, url: f };
});
try {
  const catVal = JSON.stringify({ items: categories }).replace(/"/g, '\\"');
  execSync(`wrangler kv key put --remote --namespace-id=${NS_ID} "data:categories" "${catVal}"`, { timeout: 15000 });
  ok++;
  console.log(`  categories 写入成功 (${categories.length} 个)`);
} catch(e) { fail++; console.log(`  categories FAIL`); }

console.log(`\n=== 完成: 成功 ${ok}, 失败 ${fail} ===`);
