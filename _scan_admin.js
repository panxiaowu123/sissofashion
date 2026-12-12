// 扫描 admin/pages/*.html — 找出哪些有 CRUD 按钮、真的调了 API
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'admin', 'pages');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

console.log('=== Admin 模块 CRUD 能力扫描 ===\n');

for (const f of files) {
  const html = fs.readFileSync(path.join(dir, f), 'utf-8');
  const pageName = html.match(/<title>(.*?)<\/title>/)?.[1]?.split(' - ')[0] || f;
  
  const hasFetch = /fetch\s*\(/.test(html);
  const hasApiPath = /\/api\/[a-z-]+/i.test(html);
  const hasApiField = /api\s*:\s*['"]\/api/i.test(html);
  
  // CRUD 动作
  const hasAddBtn = /\+.*新建|新建.*btn|btn.*新建|class="[^"]*add[^"]*"/i.test(html) || /add:function|add\s*\(/.test(html);
  const hasEditBtn = /编辑|ed:function|ed\s*\(/.test(html);
  const hasDelBtn = /删除|dl:function|dl\s*\(/.test(html);
  const hasAddApi = /\/(add|create)['"]?\s*\}/i.test(html) || /fetch.*\/(add|create)/i.test(html);
  const hasUpdateApi = /\/update['"]?\s*\}/i.test(html) || /fetch.*\/update/i.test(html);
  const hasDelApi = /\/delete['"]?\s*\}/i.test(html) || /fetch.*\/delete/i.test(html);
  
  // alert 占位符
  const hasAlertPlaceholder = /alert\s*\(\s*['"][^'"]*(需要|TODO|待实现|placeholder)/i.test(html);
  
  let status = '';
  if (!hasFetch && !hasApiPath && !hasApiField) {
    status = '💤 无 API 调用';
  } else if (hasAlertPlaceholder) {
    status = '⚠️ alert 占位符';
  } else {
    const crud = [];
    if (hasAddBtn && hasAddApi) crud.push('➕');
    else if (hasAddBtn) crud.push('➕❌');
    if (hasEditBtn && hasUpdateApi) crud.push('✏️');
    else if (hasEditBtn) crud.push('✏️❌');
    if (hasDelBtn && hasDelApi) crud.push('🗑️');
    else if (hasDelBtn) crud.push('🗑️❌');
    if (crud.length === 0 && (hasFetch || hasApiPath)) status = '📖 只读';
    else status = crud.join('');
  }
  
  console.log(`${f.padEnd(32)} ${pageName.padEnd(20)} → ${status}`);
}
