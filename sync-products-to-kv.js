// 从本地 HTML 提取商品数据，写入 KV
// 运行: node sync-products-to-kv.js
// 依赖: wrangler 已登录 + CLOUDFLARE_API_TOKEN 已设

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = __dirname;

// 1. 扫描所有 product-*.html
const productFiles = fs.readdirSync(ROOT)
  .filter(f => /^product-\d+\.html$/.test(f))
  .sort();

console.log(`=== 扫描到 ${productFiles.length} 个商品文件 ===`);

// 2. 提取 SISSO_DATA + 用 wrangler kv key put 写入
let count = 0;
let fail = 0;

for (const file of productFiles) {
  const pid = file.match(/product-(\d+)/)[1];
  const html = fs.readFileSync(path.join(ROOT, file), 'utf-8');
  
  // 提取 <!-- SISSO_DATA: {...} -->
  const m = html.match(/<!--\s*SISSO_DATA:\s*({[\s\S]*?})\s*-->/);
  if (!m) { console.log(`  SKIP ${pid}: 无 SISSO_DATA`); continue; }
  
  let data;
  try { data = JSON.parse(m[1]); } catch(e) { console.log(`  SKIP ${pid}: JSON 无效`); continue; }
  
  // 写入 KV: key=product:{pid}, value=完整JSON
  const key = `product:${pid}`;
  const value = JSON.stringify(data);
  
  try {
    const result = execSync(`wrangler kv key put --namespace-id=1503be1d418846ae8c8a7d8d61b82af4 "${key}" "${value.replace(/"/g, '\\"')}"`, {
      cwd: ROOT,
      timeout: 10000,
      stdio: ['pipe', 'pipe', 'pipe']
    });
    count++;
    if (count % 50 === 0) console.log(`  进度: ${count}/${productFiles.length}`);
  } catch(e) {
    fail++;
    console.log(`  FAIL ${pid}: ${e.message.substring(0,80)}`);
  }
}

console.log(`\n=== 完成: 成功 ${count}, 失败 ${fail} ===`);
