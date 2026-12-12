// 修复 admin 通用格式化函数的内部变量 bug
// 函数签名 function Fxxx(r) 但函数体里写的是 v → 全部改成 r
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'admin', 'pages');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

let totalFixed = 0;
for (const f of files) {
  const p = path.join(dir, f);
  let c = fs.readFileSync(p, 'utf-8');
  const orig = c;

  // 找到所有 function Fxxx(r){...} 的定义
  // 把函数体里的 v 改成 r（但小心不要改参数名和其他函数）
  c = c.replace(/function\s+(F\w+)\(r\)\{([^}]*)\}/g, function(m, fname, body) {
    // 只改函数体里的 v
    let newBody = body
      .replace(/\(\s*v\s*==\s*null/g, '(r==null')
      .replace(/\(\s*v\s*===\s*'/g, "(r==='")
      .replace(/\+\s*v\s*\+/g, '+r+')
      .replace(/v\s*\?\s*'/g, "r?'")
      .replace(/v\s*\?\s*"/g, 'r?"')
      .replace(/':\s*'-'\)/g, "':'-')")
      .replace(/v\s*\)/g, 'r)')
      .replace(/v\s*\+/g, 'r+')
      .replace(/'位置'\s*\+\s*v/g, "'位置'+r")
      .replace(/\[v\]/g, '[r]')
      .replace(/indexOf\(v\)/g, 'indexOf(r)')
      .replace(/var\s+s\s*=\s*v/g, 'var s=r')
      .replace(/var\s+t\s*=\s*v/g, 'var t=r')
      .replace(/\bm\[v\]/g, 'm[r]')
      .replace(/\bm\[r\]\s*\|\|\s*v/g, 'm[r]||r');
    return 'function ' + fname + '(r){' + newBody + '}';
  });

  if (c !== orig) {
    fs.writeFileSync(p, c, 'utf-8');
    console.log('Fixed:', f);
    totalFixed++;
  }
}
console.log('\nTotal function bodies fixed:', totalFixed);
