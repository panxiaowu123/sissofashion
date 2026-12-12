// 生成 KV bulk upload jsonl (wrangler kv bulk put 格式)
// 每条: {"key":"xxx", "value":"字符串"}  ← value 必须是 STRING

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const productFiles = fs.readdirSync(ROOT).filter(f => /^product-\d+\.html$/.test(f)).sort();
const lines = [];

for (const file of productFiles) {
  const pid = file.match(/product-(\d+)/)[1];
  const html = fs.readFileSync(path.join(ROOT, file), 'utf-8');
  const m = html.match(/<!--\s*SISSO_DATA:\s*({[\s\S]*?})\s*-->/);
  if (!m) continue;
  let data;
  try { data = JSON.parse(m[1]); } catch(e) { continue; }
  // value 必须是 STRING！
  lines.push(JSON.stringify({ key: `product:${pid}`, value: JSON.stringify(data) }));
}

const catFiles = fs.readdirSync(ROOT).filter(f => /^category-\d+\.html$/.test(f));
const categories = catFiles.map(f => {
  const id = f.match(/category-(\d+)/)[1];
  const html = fs.readFileSync(path.join(ROOT, f), 'utf-8');
  const title = html.match(/<title>(.*?)<\/title>/);
  return { id, name: title ? title[1].replace(/ - SISSO.*$/, '') : `分类${id}`, url: f };
});
lines.push(JSON.stringify({ key: 'data:categories', value: JSON.stringify({ items: categories }) }));

fs.writeFileSync(path.join(ROOT, 'kv-products.jsonl'), lines.join('\n'), 'utf-8');
console.log(`生成 kv-products.jsonl: ${lines.length} 条`);
console.log(`第一条示例: ${lines[0].substring(0, 120)}...`);
