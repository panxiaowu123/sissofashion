// 分批上传 kv-import.jsonl 到 Cloudflare KV
const fs = require('fs');
const { execSync } = require('child_process');

const NAMESPACE_ID = '1503be1d418846ae8c8a7d8d61b82af4';
const CHUNK_MB = 10; // 每批 10MB

const all = fs.readFileSync('kv-import.jsonl', 'utf8').split('\n').filter(Boolean);
console.log(`总记录: ${all.length}`);

let chunk = [];
let chunkSize = 0;
let fileIdx = 0;

function flush() {
  if (chunk.length === 0) return;
  const fname = `kv-chunk-${String(fileIdx).padStart(3,'0')}.jsonl`;
  fs.writeFileSync(fname, chunk.join('\n'), 'utf8');
  console.log(`上传 ${fname} (${chunk.length} 条, ${(chunkSize/1024/1024).toFixed(1)} MB)...`);
  try {
    execSync(`wrangler kv:bulk put --namespace-id=${NAMESPACE_ID} "${fname}"`, { stdio: 'inherit', timeout: 300000 });
  } catch(e) {
    console.error(`❌ ${fname} 失败: ${e.message}`);
  }
  fs.unlinkSync(fname);
  chunk = [];
  chunkSize = 0;
  fileIdx++;
}

for (const line of all) {
  const sz = Buffer.byteLength(line);
  if (chunkSize + sz > CHUNK_MB * 1024 * 1024) flush();
  chunk.push(line);
  chunkSize += sz;
}
flush();

console.log(`✅ 全部完成，共 ${fileIdx} 批`);
