// 把 _data/*.json 全部同步到 Cloudflare KV (key: data:<filename>)
// 用法: node sync-data.js
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = __dirname;
const NS_ID = '1503be1d418846ae8c8a7d8d61b82af4';
const DATA_DIR = path.join(ROOT, '_data');

// 生成 JSONL 文件 (wrangler bulk put 格式)
const jsonlPath = path.join(ROOT, '_kv_data.jsonl');
const files = fs.readdirSync(DATA_DIR).filter(f => 
  f.endsWith('.json') && !f.startsWith('.') && f !== '.init.json'
).sort();

console.log(`=== 准备同步 ${files.length} 个 _data/*.json 文件到 KV ===`);

const lines = [];
for (const f of files) {
  const name = f.replace('.json', '');
  const content = fs.readFileSync(path.join(DATA_DIR, f), 'utf-8');
  const key = `data:${name}`;
  // 验证是有效 JSON
  try { JSON.parse(content); } catch(e) {
    console.log(`  SKIP ${f}: 不是有效 JSON`);
    continue;
  }
  // JSONL 每行: {"key":"...", "value":"..."}
  lines.push(JSON.stringify({ key, value: content }));
  console.log(`  准备: ${key} (${content.length} bytes)`);
}

fs.writeFileSync(jsonlPath, lines.join('\n'), 'utf-8');
console.log(`\nJSONL 文件已生成: ${jsonlPath} (${lines.length} 条)`);

// 用 wrangler bulk put 批量写入
try {
  console.log('\n=== 执行 wrangler kv bulk put --remote ===');
  const result = execSync(
    `wrangler kv bulk put --remote --namespace-id=${NS_ID} "${jsonlPath}"`,
    { timeout: 120000, stdio: 'inherit', maxBuffer: 50*1024*1024, cwd: ROOT }
  );
  console.log('\n✅ 同步完成！');
} catch(e) {
  console.error('\n❌ bulk put 失败，逐条写入...');
  
  // 回退：逐条写入 (用 stdin 避免 shell 转义)
  let ok = 0, fail = 0;
  for (const f of files) {
    const name = f.replace('.json', '');
    const content = fs.readFileSync(path.join(DATA_DIR, f), 'utf-8');
    const key = `data:${name}`;
    try {
      // 用 PowerShell 把内容管道传给 wrangler
      const tmpFile = path.join(ROOT, `_tmp_val_${name}.txt`);
      fs.writeFileSync(tmpFile, content, 'utf-8');
      execSync(
        `powershell -Command "Get-Content '${tmpFile}' -Raw | wrangler kv key put --remote --namespace-id=${NS_ID} '${key}' -"`,
        { timeout: 15000, stdio: ['pipe', 'pipe', 'pipe'], cwd: ROOT }
      );
      ok++;
      fs.unlinkSync(tmpFile);
      console.log(`  ✅ ${key}`);
    } catch(err) {
      fail++;
      console.log(`  ❌ ${key}: ${err.message.substring(0, 80)}`);
    }
  }
  console.log(`\n逐条写入完成: 成功 ${ok}, 失败 ${fail}`);
}

// 清理临时文件
try { fs.unlinkSync(jsonlPath); } catch {}
