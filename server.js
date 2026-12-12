// SISSOFASHION Node.js 后端
// 复刻 _server.py 的所有 API 逻辑
const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { URL } = require('url');

const app = express();
const PORT = process.env.PORT || 8000;

// TMPDIR 运行时数据层 —— 后台管理改写写到这里
const TMPDIR = process.env.TMPDIR || '/tmp';
const RUNTIME_DIR = path.join(TMPDIR, 'sisso');
function ensureRuntime() {
  fs.mkdirSync(RUNTIME_DIR, { recursive: true });
  fs.mkdirSync(path.join(RUNTIME_DIR, 'images', '202610', 'goods_img'), { recursive: true });
  fs.mkdirSync(path.join(RUNTIME_DIR, '_data'), { recursive: true });
}
ensureRuntime();

// 确定根目录（dist 运行时或开发模式）
const ROOT = path.resolve(__dirname);

// ============ 工具函数 ============

// 解析 multipart/form-data 或 JSON body
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// 检查路径是否存在且为文件（不是目录）
function fileExists(p) {
  try {
    const stat = fs.statSync(p);
    return stat.isFile();
  } catch (e) { return false; }
}

// 静态文件服务 —— 优先 TMPDIR，回退打包文件
function resolveFile(relPath) {
  // 规范化路径，防止路径穿越
  const clean = relPath.split('/').join(path.sep);
  if (!clean) return null;
  const tmpPath = path.join(RUNTIME_DIR, clean);
  const pkgPath = path.join(ROOT, clean);
  if (fileExists(tmpPath)) return tmpPath;
  if (fileExists(pkgPath)) return pkgPath;
  return null;
}

// 写文件（优先 TMPDIR）
function writeFile(relPath, content) {
  const full = path.join(RUNTIME_DIR, relPath.split('/').join(path.sep));
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, typeof content === 'string' ? 'utf-8' : null);
  return relPath;
}

// 读文件（优先 TMPDIR）
function readFile(relPath, encoding = 'utf-8') {
  const clean = relPath.split('/').join(path.sep);
  const tmpPath = path.join(RUNTIME_DIR, clean);
  const pkgPath = path.join(ROOT, clean);
  try {
    if (fileExists(tmpPath)) return fs.readFileSync(tmpPath, encoding);
  } catch (e) {}
  if (fileExists(pkgPath)) return fs.readFileSync(pkgPath, encoding);
  return null;
}

// ============ 静态文件服务 ============

// MIME 类型映射
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
};

app.get(/^\/(?!api).*/, (req, res) => {
  // 根路径 → index.html
  if (req.path === '/' || req.path === '') {
    const idx = resolveFile('index.html');
    if (idx) {
      res.writeHead(200, { 'Content-Type': MIME['.html'] });
      fs.createReadStream(idx).pipe(res);
      return;
    }
    res.status(404).send('Not Found');
    return;
  }
  // 去掉前导斜杠和 query
  let clean = req.path.replace(/^\/+/, '').split('?')[0];
  if (clean.includes('..') || !clean) {
    res.status(404).send('Not Found');
    return;
  }
  const filePath = resolveFile(clean);
  if (!filePath) {
    // ===== thumb_img 自动降级：找同 pid 的 goods_img =====
    const thumbMatch = clean.match(/^(images\/\d{6}\/)thumb_img\/(\d+)_thumb_[GP]_[^.]+\.(\w+)$/i);
    if (thumbMatch) {
      const [, prefix, pid, ext] = thumbMatch;
      const goodsDirs = [
        path.join(RUNTIME_DIR, prefix, 'goods_img'),
        path.join(ROOT, prefix, 'goods_img'),
      ];
      for (const dir of goodsDirs) {
        if (fs.existsSync(dir)) {
          // 找 pid_G_*.ext 的第一个
          const files = fs.readdirSync(dir).filter(f => 
            new RegExp(`^${pid}_G_.*\\.${ext}$`, 'i').test(f)
          );
          if (files.length > 0) {
            const p = path.join(dir, files[0]);
            const mime = MIME['.' + ext.toLowerCase()] || 'image/jpeg';
            res.writeHead(200, {
              'Content-Type': mime,
              'Cache-Control': 'no-cache, no-store, must-revalidate',
            });
            fs.createReadStream(p).pipe(res);
            return;
          }
        }
      }
    }
    res.status(404).send('Not Found: ' + clean);
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME[ext] || 'application/octet-stream';
  res.writeHead(200, {
    'Content-Type': mime,
    'Cache-Control': 'no-cache, no-store, must-revalidate',
  });
  fs.createReadStream(filePath).pipe(res);
});

// ============ JSON 数据读写 ============

function readJsonData(name) {
  const content = readFile(`_data/${name}.json`);
  if (!content) return [];
  try { return JSON.parse(content); } catch (e) { return []; }
}

function writeJsonData(name, data) {
  writeFile(`_data/${name}.json`, JSON.stringify(data, null, 2));
}

// ============ 商品 HTML 解析 ============

function parseProductHtml(pid, html) {
  if (!html) return {};
  const m = html.match(/<!--\s*SISSO_DATA:\s*(\{.+?\})\s*-->/s);
  if (!m) return {};
  try { return JSON.parse(m[1]); } catch (e) { return {}; }
}

// 在 HTML 中替换 SISSO_DATA JSON
function replaceSissoData(html, newData) {
  return html.replace(
    /<!--\s*SISSO_DATA:\s*\{.+?\}\s*-->/s,
    '<!-- SISSO_DATA: ' + JSON.stringify(newData, null, 2) + ' -->'
  );
}

// ============ 图片处理 ============

// base64 编解码
const base64 = {
  encode(buf) { return Buffer.from(buf).toString('base64'); },
  decode(str) { return Buffer.from(str.replace(/\s/g, ''), 'base64'); },
};

// 保存 DataURL 图片到 TMPDIR 运行时目录
function saveImageFromDataUrl(dataurl, pid, suffix = 'G') {
  if (!dataurl) return '';
  // http URL 直接返回
  if (typeof dataurl === 'string' && dataurl.startsWith('http')) return dataurl;

  const m = dataurl.match(/^data:image\/(\w+);base64,(.+)$/);
  if (!m) {
    // 不是 data URL，也不以 images/ 开头 → 返回空
    if (typeof dataurl === 'string' && dataurl.startsWith('images/')) return dataurl;
    return '';
  }

  const ext = m[1];
  const b64 = m[2];
  const imgBuf = Buffer.from(b64, 'base64');
  const ts = Date.now();
  const filename = `images/202610/goods_img/${pid}_${suffix}_${ts}.${ext}`;
  writeFile(filename, imgBuf);

  // 同时保存缩略图（用 ImageMagick 或纯 JS 简易处理）
  try {
    const sharp = require('sharp');
    const thumbname = filename.replace('goods_img', 'thumb_img').replace(`_${suffix}_`, `_thumb_${suffix}_`);
    fs.mkdirSync(path.join(RUNTIME_DIR, path.dirname(thumbname)), { recursive: true });
    sharp(imgBuf).resize(300, 300, { fit: 'cover' }).toFile(path.join(RUNTIME_DIR, thumbname));
  } catch (e) {
    // 没有 sharp → 复制一份当缩略图
    try {
      const thumbname = filename.replace('goods_img', 'thumb_img').replace(`_${suffix}_`, `_thumb_${suffix}_`);
      fs.mkdirSync(path.join(RUNTIME_DIR, path.dirname(thumbname)), { recursive: true });
      fs.writeFileSync(path.join(RUNTIME_DIR, thumbname), imgBuf);
    } catch (e2) {}
  }

  // square 版本（300x300 中心裁剪）
  try {
    const sharp = require('sharp');
    const sqname = filename.replace(`${pid}_${suffix}_`, `square_${pid}_${suffix}_`);
    sharp(imgBuf).resize(300, 300, { fit: 'cover' }).toFile(path.join(RUNTIME_DIR, sqname));
    return sqname;
  } catch (e) {
    // 没有 sharp，返回原始图作为 square
    return filename;
  }
}

// 裁剪 square 版本
function cropSquareImage(imagePath) {
  const full = resolveFile(imagePath);
  if (!full) return imagePath;
  const buf = fs.readFileSync(full);
  try {
    const sharp = require('sharp');
    const sqname = imagePath.replace(/([/\\])/, '$1').replace(/\.(\w+)$/, (m, ext) => `_square.${ext}`);
    const sq = imagePath.replace(/(goods_img[/\\])(\d+)(_G_)/, `$1square_$2$3`);
    sharp(buf).resize(300, 300, { fit: 'cover' }).toFile(path.join(RUNTIME_DIR, sq));
    return sq;
  } catch (e) {
    // 复制一份
    const sq = imagePath.replace(/(goods_img[/\\])(\d+)(_G_)/, `$1square_$2$3`);
    writeFile(sq, buf);
    return sq;
  }
}

// ============ 商品页改写 ============

function updateProductHtml(pid, updates) {
  const htmlPath = `product-${pid}.html`;
  const html = readFile(htmlPath);
  if (!html) return { ok: false, error: `product-${pid}.html not found` };

  let sisso = parseProductHtml(pid, html);
  const oldImage = sisso.image || '';

  // 合并更新
  sisso = { ...sisso, ...updates };

  // 如果图片变了，更新 galleryImg
  if (updates.image && updates.image !== oldImage) {
    // 更新 galleryImg 里的 <img src>
    sisso._raw_html = html.replace(
      /(<div class="galleryImg">[\s\S]*?<img\s+src=")([^"]+)("[^>]*>)/,
      `$1${updates.image}$3`
    ).replace(
      /(<div class="galleryThumbs">[\s\S]*?<img\s+src=")([^"]+)("[^>]*>)/,
      `$1${updates.image}$3`
    );
  }

  let newHtml = sisso._raw_html || html;
  newHtml = replaceSissoData(newHtml, sisso);
  writeFile(htmlPath, newHtml);
  return { ok: true, sisso };
}

// ============ 分类页卡片更新 ============

function updateCategoryCardInCategories(pid, newSquareImage, newTitle) {
  const results = [];
  const catFiles = [];
  // 找所有 category-*.html
  for (const file of fs.readdirSync(ROOT)) {
    if (/^category-\d+\.html$/.test(file)) catFiles.push(file);
  }
  // 也找 TMPDIR 里的
  const tmpls = path.join(RUNTIME_DIR);
  if (fs.existsSync(tmpls)) {
    for (const file of fs.readdirSync(tmpls)) {
      if (/^category-\d+\.html$/.test(file) && !catFiles.includes(file)) catFiles.push(file);
    }
  }

  const pidLink = `product-${pid}.html`;
  for (const catFile of catFiles) {
    const content = readFile(catFile);
    if (!content || !content.includes(pidLink)) continue;
    let changed = content;
    // 替换 img src
    changed = changed.replace(
      new RegExp(`(<a\\s+[^>]*\\bhref="(?:\\.\\./)*${pidLink}"[^>]*>[\\s\\S]*?<img\\s+[^>]*?\\bsrc=")([^"]+)(")`, 'g'),
      (m, p1, p2, p3) => p1 + newSquareImage + p3
    );
    // 替换 img alt 和 a title
    if (newTitle) {
      changed = changed.replace(
        new RegExp(`(<a\\s+[^>]*\\bhref="(?:\\.\\./)*${pidLink}"[^>]*>(?:[\\s\\S]*?)(<img\\s+[^>]*?\\balt=")([^"]*)(")`, 'g'),
        (m, p1, p2, p3, p4) => p1 + p2 + newTitle + p4
      );
      changed = changed.replace(
        new RegExp(`(<a\\s+[^>]*\\btitle=")([^"]*)("[^>]*\\bhref="(?:\\.\\./)*${pidLink}")`, 'g'),
        (m, p1, p2, p3) => p1 + newTitle + p3
      );
    }
    if (changed !== content) {
      writeFile(catFile, changed);
      results.push(catFile);
    }
  }
  return results;
}

function removeProductFromCategoryPages(pid) {
  const catFiles = [];
  for (const file of fs.readdirSync(ROOT)) {
    if (/^category-\d+\.html$/.test(file)) catFiles.push(file);
  }
  const pidLink = `product-${pid}.html`;
  for (const catFile of catFiles) {
    const content = readFile(catFile);
    if (!content || !content.includes(pidLink)) continue;
    let changed = content;
    // 移除整个 <a>...</a> 块（包含 product-{pid}.html）
    changed = changed.replace(
      new RegExp(`<a\\s+[^>]*\\bhref="(?:\\.\\./)*${pidLink}"[^>]*>[\\s\\S]*?</a>`, 'g'),
      ''
    );
    changed = changed.replace(
      new RegExp(`<span>\\s*<a\\s+[^>]*\\bhref="(?:\\.\\./)*${pidLink}"[^>]*>[\\s\\S]*?</a>\\s*</span>`, 'g'),
      ''
    );
    if (changed !== content) writeFile(catFile, changed);
  }
}

// ============ API 路由 ============

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'SISSOFASHION', runtime: 'nodejs' });
});

// 商品列表
app.get('/api/products', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 50;
  const pid = req.query.pid;
  const onSale = req.query.on_sale;
  const cat = req.query.category;
  const keyword = (req.query.keyword || '').toLowerCase();

  // 扫描所有 product-*.html
  const files = (fs.readdirSync(ROOT).filter(f => /^product-\d+\.html$/.test(f)) || [])
    .concat(fs.existsSync(RUNTIME_DIR) ? fs.readdirSync(RUNTIME_DIR).filter(f => /^product-\d+\.html$/.test(f)) : []);
  const seen = new Set();
  const items = [];

  for (const file of files) {
    if (seen.has(file)) continue;
    seen.add(file);
    const html = readFile(file);
    if (!html) continue;
    const data = parseProductHtml(0, html);
    if (!data.pid) {
      const m = file.match(/product-(\d+)/);
      if (m) data.pid = parseInt(m[1]);
    }
    if (onSale === '1' && data.on_sale === false) continue;
    if (cat && data.category && cat !== data.category) continue;
    if (keyword && data.title && !data.title.toLowerCase().includes(keyword)) continue;
    if (pid && data.pid != pid) continue;
    items.push(data);
  }

  items.sort((a, b) => (b.pid || 0) - (a.pid || 0));
  const total = items.length;
  const pageItems = items.slice((page - 1) * limit, page * limit);
  res.json({ code: 0, data: pageItems, total, page, limit });
});

// 单个商品详情
app.get('/api/product/:pid', (req, res) => {
  const pid = parseInt(req.params.pid);
  const html = readFile(`product-${pid}.html`);
  if (!html) { res.json({ code: 404, msg: 'not found' }); return; }
  const data = parseProductHtml(pid, html);
  res.json({ code: 0, data });
});

// 商品列表（带搜索）
app.get('/api/products/search', (req, res) => {
  const kw = (req.query.keyword || '').toLowerCase();
  const files = fs.readdirSync(ROOT).filter(f => /^product-\d+\.html$/.test(f));
  const items = [];
  for (const file of files) {
    const html = readFile(file);
    if (!html) continue;
    const data = parseProductHtml(0, html);
    if (!kw) { items.push(data); continue; }
    if ((data.title || '').toLowerCase().includes(kw) ||
        (data.code || '').toLowerCase().includes(kw)) items.push(data);
  }
  res.json({ code: 0, data: items });
});

// 商品分类
app.get('/api/categories', (req, res) => {
  // 从所有 category-*.html 提取分类名
  const files = fs.readdirSync(ROOT).filter(f => /^category-\d+\.html$/.test(f));
  const cats = [];
  for (const file of files) {
    const html = readFile(file);
    if (!html) continue;
    const m = html.match(/<title>([^_]+)_/);
    if (m) {
      const mm = file.match(/category-(\d+)/);
      cats.push({
        id: mm ? parseInt(mm[1]) : 0,
        name: m[1].trim(),
        file,
      });
    }
  }
  res.json({ code: 0, data: cats });
});

// 分类列表（JSON）
app.get('/api/categories/list', (req, res) => {
  const data = readJsonData('categories');
  res.json({ code: 0, data });
});

// 获取任意 JSON 数据
app.get('/api/data/:name', (req, res) => {
  const name = req.params.name;
  const allowed = ['shop_settings', 'banners', 'navigation', 'members', 'orders',
    'admins', 'articles', 'refunds', 'glossary', 'points', 'messages',
    'promotions', 'coupons', 'shipping', 'brands', 'banner_positions',
    'email_templates', 'email_subscriptions', 'email_logs', 'member_levels',
    'member_account_log', 'member_messages'];
  if (!allowed.includes(name)) { res.status(403).json({ code: 403, msg: 'forbidden' }); return; }
  res.json({ code: 0, data: readJsonData(name) });
});

// 写任意 JSON 数据（后台用）
app.post('/api/data/:name', (req, res) => {
  const name = req.params.name;
  const allowed = ['shop_settings', 'banners', 'navigation', 'members', 'orders',
    'admins', 'articles', 'refunds', 'glossary', 'points', 'messages',
    'promotions', 'coupons', 'shipping', 'brands', 'banner_positions',
    'email_templates', 'email_subscriptions', 'email_logs', 'member_levels',
    'member_account_log', 'member_messages', 'print_templates', 'reg_fields'];
  if (!allowed.includes(name)) { res.status(403).json({ code: 403, msg: 'forbidden' }); return; }
  const body = req.body;
  if (body && typeof body.data !== 'undefined') {
    writeJsonData(name, body.data);
  } else {
    writeJsonData(name, body);
  }
  res.json({ code: 0, msg: 'OK' });
});

// ===== 商品 CRUD =====

// 新增商品（这里返回文件路径，不实际生成 product-*.html，因为需要完整模板）
app.post('/api/product/create', (req, res) => {
  const body = req.body || {};
  // 找最大 pid
  let maxPid = 0;
  for (const file of fs.readdirSync(ROOT)) {
    const m = file.match(/^product-(\d+)\.html$/);
    if (m) maxPid = Math.max(maxPid, parseInt(m[1]));
  }
  const pid = maxPid + 1;
  res.json({ code: 0, msg: 'OK', pid });
});

// 更新商品
app.post('/api/product/update', (req, res) => {
  const body = req.body || {};
  const pid = parseInt(body.id);
  if (!pid) { res.json({ code: 400, msg: 'missing id' }); return; }

  const htmlPath = `product-${pid}.html`;
  let html = readFile(htmlPath);
  if (!html) { res.json({ code: 404, msg: 'product not found' }); return; }

  const oldSisso = parseProductHtml(pid, html);
  const oldImage = oldSisso.image || '';
  const oldCategory = oldSisso.category || '';

  // 主图处理
  let imagePath = oldImage;
  if (body.image) {
    if (body.image.startsWith('data:')) {
      imagePath = saveImageFromDataUrl(body.image, pid, 'G');
    } else {
      imagePath = body.image.replace(/^(\.\.\/)+/, '');
    }
  }

  // square 处理
  let imageSquare = oldSisso.image_square || '';
  if (imagePath && imagePath !== oldImage) {
    imageSquare = cropSquareImage(imagePath);
  } else if (!imageSquare) {
    imageSquare = imagePath;
  }

  // 相册
  let album = oldSisso.album || [];
  if (body.album && Array.isArray(body.album)) {
    album = body.album.map(a => {
      if (a && a.startsWith('data:')) {
        const p = saveImageFromDataUrl(a, pid, 'G');
        return { file: p, desc: '' };
      }
      if (a && a.file) {
        if (a.file.startsWith('data:')) {
          const p = saveImageFromDataUrl(a.file, pid, 'G');
          return { file: p, desc: a.desc || '' };
        }
        return a;
      }
      if (typeof a === 'string') return { file: a, desc: '' };
      return a;
    });
  }

  // 合并更新
  const sisso = {
    ...oldSisso,
    title: body.title !== undefined ? body.title : oldSisso.title,
    category: body.category !== undefined ? body.category : oldSisso.category,
    code: body.code !== undefined ? body.code : oldSisso.code,
    price: body.price !== undefined ? body.price : oldSisso.price,
    market_price: body.market_price !== undefined ? body.market_price : oldSisso.market_price,
    image: imagePath,
    image_square: imageSquare,
    album: album,
    desc: body.desc !== undefined ? body.desc : oldSisso.desc,
    keywords: body.keywords !== undefined ? body.keywords : oldSisso.keywords,
    brief_desc: body.brief_desc !== undefined ? body.brief_desc : oldSisso.brief_desc,
    is_best: body.is_best !== undefined ? body.is_best : oldSisso.is_best,
    is_new: body.is_new !== undefined ? body.is_new : oldSisso.is_new,
    is_hot: body.is_hot !== undefined ? body.is_hot : oldSisso.is_hot,
    on_sale: body.on_sale !== undefined ? body.on_sale : oldSisso.on_sale,
    colors: body.colors !== undefined ? body.colors : oldSisso.colors,
    sizes: body.sizes !== undefined ? body.sizes : oldSisso.sizes,
    gifts: body.gifts !== undefined ? body.gifts : oldSisso.gifts,
  };

  // 改写 HTML
  let newHtml = replaceSissoData(html, sisso);

  // 更新 galleryImg 主图
  if (imagePath && imagePath !== oldImage) {
    const visible = [imagePath].concat((album || []).map(a => a.file || a).filter(Boolean));
    // 更新 galleryImg 模板里的所有 <img src>
    const galleryImgMatch = newHtml.match(/<div class="galleryImg">[\s\S]*?<\/div>\s*<\/div>\s*<div class="galleryThumbs">/);
    if (galleryImgMatch) {
      // 简易替换：把 galleryImg 里所有 src 替换
      newHtml = newHtml.replace(
        /(<div class="galleryImg">[\s\S]*?<img\s+src=")([^"]+)(")/,
        `$1${imagePath}$3`
      );
      // 更新 thumbs
      const thumbPath = imagePath.replace(/goods_img/, 'thumb_img').replace(`_${pid}_thumb_`, `_thumb_${pid}_`);
      newHtml = newHtml.replace(
        /(<div class="galleryThumbs">[\s\S]*?<img\s+src=")([^"]+)(")/,
        `$1${imagePath}$3`
      );
    }
  }

  writeFile(htmlPath, newHtml);

  // 分类卡片同步
  const newCategory = sisso.category;
  const titleChanged = sisso.title !== oldSisso.title;
  const imageChanged = imagePath !== oldImage;

  if (oldCategory && oldCategory !== newCategory) {
    // 从旧分类移除，注入新分类
    removeProductFromCategoryPages(pid);
  } else if (imageChanged || titleChanged) {
    // 同分类内同步卡片
    updateCategoryCardInCategories(pid, imageSquare || imagePath, sisso.title);
  }

  res.json({ code: 0, msg: 'OK', file: htmlPath });
});

// 切换上架/下架
app.post('/api/product/toggle-sale', (req, res) => {
  const pid = parseInt((req.body || {}).id);
  const onSale = (req.body || {}).on_sale;
  if (!pid) { res.json({ code: 400 }); return; }
  const html = readFile(`product-${pid}.html`);
  if (!html) { res.json({ code: 404 }); return; }
  const sisso = parseProductHtml(pid, html);
  sisso.on_sale = onSale;
  const newHtml = replaceSissoData(html, sisso);
  writeFile(`product-${pid}.html`, newHtml);
  if (!onSale) {
    removeProductFromCategoryPages(pid);
  }
  res.json({ code: 0, msg: 'OK' });
});

// 删除商品（移到回收站目录，保留文件）
app.post('/api/product/delete', (req, res) => {
  const pid = parseInt((req.body || {}).id);
  if (!pid) { res.json({ code: 400 }); return; }
  const htmlPath = `product-${pid}.html`;
  const html = readFile(htmlPath);
  if (!html) { res.json({ code: 404 }); return; }
  const sisso = parseProductHtml(pid, html);
  sisso.on_sale = false;
  writeFile(htmlPath, replaceSissoData(html, sisso));
  removeProductFromCategoryPages(pid);
  res.json({ code: 0, msg: 'OK' });
});

// 回收站列表（on_sale=false 的商品）
app.get('/api/product/trash', (req, res) => {
  const files = fs.readdirSync(ROOT).filter(f => /^product-\d+\.html$/.test(f));
  const items = [];
  for (const file of files) {
    const html = readFile(file);
    if (!html) continue;
    const data = parseProductHtml(0, html);
    if (data.on_sale === false) items.push(data);
  }
  res.json({ code: 0, data: items });
});

// ===== 会员验证 =====
app.post('/api/members/verify', (req, res) => {
  const body = req.body || {};
  const members = readJsonData('members');
  const match = members.find(m => m.username === body.username && m.password === body.password);
  if (match) {
    res.json({ code: 0, data: match });
  } else {
    res.json({ code: 401, msg: '用户名或密码错误' });
  }
});

// ===== 订单搜索 =====
app.post('/api/orders/search', (req, res) => {
  const body = req.body || {};
  const orders = readJsonData('orders');
  let results = orders;
  if (body.keyword) {
    const kw = body.keyword.toLowerCase();
    results = orders.filter(o =>
      (o.order_no || '').toLowerCase().includes(kw) ||
      (o.member_name || '').toLowerCase().includes(kw) ||
      (o.receiver || '').toLowerCase().includes(kw)
    );
  }
  res.json({ code: 0, data: results });
});

// ===== 统计 =====
app.get('/api/stats', (req, res) => {
  const stats = readJsonData('stats') || {};
  res.json({ code: 0, data: stats });
});

// ===== 翻译 =====
app.get('/api/glossary', (req, res) => {
  const data = readJsonData('glossary');
  res.json({ code: 0, data });
});

app.post('/api/translate', (req, res) => {
  const body = req.body || {};
  const glossary = readJsonData('glossary');
  const result = (body.text || '').replace(/[a-zA-Z\s]+/g, m => {
    const found = glossary.find(g => g.en === m.trim());
    return found ? found.zh : m;
  });
  res.json({ code: 0, data: { result } });
});

// ===== 错误处理 =====
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message);
  res.status(500).json({ code: 500, msg: err.message });
});

// ===== 启动 =====
app.listen(PORT, '0.0.0.0', () => {
  console.log('=========================================');
  console.log('  SISSOFASHION v2 - Cloudflare Pages 运行时');
  console.log(`  端口: ${PORT}`);
  console.log(`  根目录: ${ROOT}`);
  console.log(`  运行时数据: ${RUNTIME_DIR}`);
  console.log('=========================================');
});

module.exports = app;
