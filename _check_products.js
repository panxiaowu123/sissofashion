const fs = require('fs');
const path = require('path');
const dir = __dirname;
const files = fs.readdirSync(dir).filter(f => /^product-\d+\.html$/.test(f)).sort();

const stats = { total:0, hasPid:0, hasId:0, hasCode:0, hasPrice:0, hasTitle:0, hasCategory:0, hasOnSale:0, hasStock:0, missingSISSO:0 };
const bad = [];

for (const f of files) {
  const html = fs.readFileSync(path.join(dir, f), 'utf-8');
  const m = html.match(/<!--\s*SISSO_DATA:\s*(\{[\s\S]*?\})\s*-->/);
  stats.total++;
  if (!m) { stats.missingSISSO++; bad.push(f+':NO_SISSO'); continue; }
  try {
    const d = JSON.parse(m[1]);
    if (d.pid) stats.hasPid++;
    if (d.id) stats.hasId++;
    if (d.code != null) stats.hasCode++;
    if (d.price != null) stats.hasPrice++;
    if (d.title) stats.hasTitle++;
    if (d.category) stats.hasCategory++;
    if ('on_sale' in d) stats.hasOnSale++;
    if (d.stock != null) stats.hasStock++;
    if (!d.id) bad.push(f+':MISSING id(pid='+d.pid+')');
  } catch(e) { bad.push(f+':PARSE_ERROR '+e.message.substring(0,30)); }
}
console.log('=== SISSO_DATA 字段检查 ===');
console.log(JSON.stringify(stats, null, 2));
console.log('\n问题商品:');
bad.forEach(x => console.log(' ', x));
