// === SISSOFASHION 前台功能实现（产品详情页用） ===
if (typeof Ajax === 'undefined') {
    var Ajax = { call: function(){}, update: function(){} };
}
function changePrice() {}
function changePriceResponse() {}

// ========== 工具：读/写 localStorage ==========
function _readLocal(key, def) {
    try { var v = localStorage.getItem(key); return v == null ? def : JSON.parse(v); }
    catch(e) { return def; }
}
function _writeLocal(key, val) { localStorage.setItem(key, JSON.stringify(val)); }
function _authUser() {
    try { var r = localStorage.getItem('_auth_user'); return r ? JSON.parse(r) : null; }
    catch(e) { return null; }
}
function _ensureLogin() {
    if (_authUser()) return true;
    // 跳首页弹登录
    if (typeof top !== 'undefined' && top.location && top.location.pathname !== '/') {
        top.location.href = '/index.html?login=1';
    } else {
        location.href = 'index.html?login=1';
    }
    return false;
}
function _toast(msg, dur) {
    var el = document.createElement('div');
    el.style.cssText = 'position:fixed;top:30%;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.8);color:#fff;padding:10px 24px;border-radius:4px;z-index:99999;font-size:14px;';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function(){ el.remove(); }, dur || 1500);
}

// ========== 收藏 ==========
function collect(goodsId) {
    if (!_ensureLogin()) { _toast('请先登录再收藏'); return false; }
    var u = _authUser();
    var key = '_fav_' + (u.email || 'guest');
    var favs = _readLocal(key, []);
    // 从当前页面拿商品名/图
    var nameEl = document.querySelector('.goods-title, h1, .detail-title');
    var imgEl  = document.querySelector('.main-img img, .goods-img img, .product-main img');
    var href   = 'product-' + goodsId + '.html';
    var item = {
        goodsId: goodsId,
        name: nameEl ? nameEl.textContent.trim() : ('商品#' + goodsId),
        image: imgEl ? (imgEl.getAttribute('src') || imgEl.src) : '',
        href: href,
        time: new Date().toISOString()
    };
    var exists = favs.some(function(x){ return String(x.goodsId) === String(goodsId); });
    if (exists) {
        _toast('已在收藏夹中');
    } else {
        favs.unshift(item);
        _writeLocal(key, favs);
        // 更新"加入收藏夹"按钮样式
        var btn = document.querySelector('.btn-like');
        if (btn) { btn.classList.add('active'); btn.innerHTML = '✓ 已收藏'; }
        _toast('收藏成功');
    }
    return false;
}

// ========== 加入购物车（统一格式，cart.html 直接可读） ==========
function addToCart(goodsId) {
    if (!_ensureLogin()) { _toast('请先登录再加入购物车'); return false; }
    var u = _authUser();
    var cartKey = '_cart_' + (u.email || 'guest');
    var cart = _readLocal(cartKey, []);
    
    // —— 智能提取商品信息（适配 ECShop 风格 product 详情页）——
    var name = '', price = 0, img = '';
    
    // 1. 商品名：.pro-info 里的 h2.fnt28（注意去掉里面 span 的文本）
    var nameH2 = document.querySelector('.pro-info h2.fnt28, .pro-info h2');
    if (nameH2) {
        // 克隆一个副本，去掉 span 后取 textContent
        var clone = nameH2.cloneNode(true);
        clone.querySelectorAll('span, i').forEach(function(el){ el.remove(); });
        name = clone.textContent.trim();
    }
    if (!name) nameH2 = document.querySelector('.detail-box h2.fnt28');
    if (nameH2 && !name) name = nameH2.textContent.trim();
    if (!name) name = '商品 #' + goodsId;
    
    // 2. 价格：#ECS_GOODS_AMOUNT 是 ECShop 的标准 ID
    var priceEl = document.getElementById('ECS_GOODS_AMOUNT');
    if (!priceEl) priceEl = document.querySelector('.pro-info .price, .shop-price, .goods-price');
    if (priceEl) price = parseFloat((priceEl.textContent || '').replace(/[^0-9.]/g, '')) || 0;
    
    // 3. 主图：只在主商品 gallery 区域内找
    var img = '';
    var thumbs = document.querySelector('.galleryThumbs .swiper-slide:first-child img');
    if (thumbs) img = thumbs.getAttribute('src') || thumbs.src || '';
    if (!img) {
        var bigLink = document.querySelector('.galleryImg .swiper-slide:first-child a[href*="goods_img"][href*="_P_"]');
        if (bigLink) img = bigLink.getAttribute('href') || '';
    }
    if (!img) {
        var bigImg = document.querySelector('.galleryImg .swiper-slide:first-child img');
        if (bigImg) img = bigImg.getAttribute('src') || bigImg.src || '';
    }
    
    // 4. 规格（颜色选择器）
    var specName = '默认规格';
    var checkedColor = document.querySelector('.Specifications li.active input[type=radio]:checked, .Specifications li.active input:checked');
    if (checkedColor) {
        specName = checkedColor.title || checkedColor.name || '默认规格';
    } else {
        var checkedRadio = document.querySelector('.Specifications input[type=radio]:checked');
        if (checkedRadio) {
            var parentLi = checkedRadio.closest('li');
            if (parentLi) specName = parentLi.getAttribute('title') || parentLi.querySelector('span')?.textContent || '默认规格';
        }
    }
    
    // 5. 数量
    var qty = 1;
    var qtyEl = document.querySelector('input[name=number], input[name=goods_number], #ECS_GOODS_NUMBER, #number');
    if (qtyEl) qty = parseInt(qtyEl.value) || 1;

    // 统一格式：和 cart.html / user.html / _cartAdd 输出一致
    var key = String(goodsId) + '_' + specName;
    var item = {
        key: key,
        goodsId: goodsId,
        specId: 0,
        specName: specName,
        name: name,
        img: img,
        price: price,
        file: 'product-' + goodsId + '.html',
        qty: qty,
        checked: true
    };
    // 同款同规格就 +qty
    var exist = cart.find(function(x){ return x.key === key; });
    if (exist) { exist.qty += qty; }
    else { cart.push(item); }
    _writeLocal(cartKey, cart);
    _toast('已加入购物车 ✓', 1200);
    // 触发购物车角标更新
    try { if (window._updateCartBadge) window._updateCartBadge(); } catch(e){}
    return false;
}
function addToCart2(goodsId) {
    addToCart(goodsId);
    setTimeout(function(){ location.href = 'cart.html'; }, 1000);
    return false;
}

// ========== 立即购买 ==========
function buyNow(goodsId) {
    addToCart(goodsId);
    setTimeout(function(){ location.href = 'cart.html'; }, 800);
    return false;
}

// ========== 订阅/留言占位 ==========
function add_email_list() { _toast('已订阅'); }
function rep_add_email_list() {}
function rep_cancel_email_list() {}
function submitMsgBoard() { _toast('留言已提交'); return false; }
function gosubmit() {}
function selectPage() {}
function checkSearchForm() {
    var kw = document.querySelector('input[name=keyword], input[name=q]');
    if (kw && kw.value.trim()) { location.href = 'search.html?k=' + encodeURIComponent(kw.value.trim()); }
    return false;
}

// ========== 页面加载时：收藏按钮显示已收藏状态 + 修复失效链接 ==========
(function(){
    var u = _authUser();
    if (u) {
        var m = location.href.match(/product-(\d+)\.html/);
        if (m) {
            var gid = m[1];
            var favs = _readLocal('_fav_' + u.email, []);
            var btn = document.querySelector('.btn-like');
            if (btn && favs.some(function(x){ return String(x.goodsId) === gid; })) {
                btn.classList.add('active');
                btn.innerHTML = '✓ 已收藏';
            }
        }
    }

    // === 修复失效链接（远程 ECShop PHP → 本地静态页）===
    var LINK_MAP = {
        'user.php':                          'user.html',
        'user.php?act=collection_list':      'user.html?tab=fav',
        'user.php?act=register':             'user.html',
        'user.php?act=login':                'index.html',
        'flow.php':                          'cart.html',
        'flow.php?step=cart':                'cart.html',
        'goods.php':                         '',   // 空 href 不要
        'tansuo.php':                        'tansuo.html',
        'songli.php':                        'songli.html',
        'vip.php':                           'vip.html',
        'contactus.php':                     'contactus.html',
        'message.php':                       'user.html?tab=msg',
        'brand.php':                         'category-18.html',
        'order.php':                         'user.html',
        'joinus.php':                        'joinus.html',
        'bussniss.php':                      'bussniss.html',
        'category.php':                      'category-18.html',
        'index.php':                         'index.html'
    };
    document.addEventListener('DOMContentLoaded', function(){
        document.querySelectorAll('a[href], button[onclick]').forEach(function(a){
            var href = a.getAttribute('href') || '';
            var ocl  = a.getAttribute('onclick') || '';
            // href 修复
            if (LINK_MAP.hasOwnProperty(href)) {
                var tgt = LINK_MAP[href];
                if (tgt) { a.href = tgt; }
                else { a.removeAttribute('href'); a.style.cursor='default'; a.onclick=function(){return false;}; }
            }
            // onclick 里 user.php?act=xxx → 跳本地
            if (ocl.indexOf('user.php') !== -1 || ocl.indexOf('flow.php') !== -1) {
                a.removeAttribute('onclick');
                a.onclick = function(e){ e.preventDefault(); _toast('功能开发中', 1000); return false; };
            }
        });
    });
})();

// === DYNAMIC NAV: 从 /api/categories 读取并渲染导航栏 ===
// admin 里增删分类后，前台刷新立即反映
(function(){
    function renderNav2(container, tree) {
        if (!container || !tree) return;
        // 清空原 dl 硬编码内容（保留外部结构）
        container.querySelectorAll('dl').forEach(function(dl){ dl.remove(); });

        // 虚拟父分类作为分组（即使没有 children 也显示为组头）
        var groups = tree.filter(function(c){ return c.virtual; });
        // 顶级实体分类（不在任何父分类下的）
        var standalone = tree.filter(function(c){ return !c.virtual; });

        // 先渲染虚拟父分类
        groups.forEach(function(parent){
            var dl = document.createElement('dl');
            var dt = document.createElement('dt');
            var p = document.createElement('p');
            p.style.fontWeight = 'bold';
            p.textContent = parent.name;
            dt.appendChild(p);
            dl.appendChild(dt);

            var dd = document.createElement('dd');
            parent.children.forEach(function(child){
                if (child.show === 0 || child.enabled === false) return;
                var a = document.createElement('a');
                a.href = 'category-' + (child.sort || child.id) + '.html';
                a.textContent = child.name;
                dd.appendChild(a);
                dd.appendChild(document.createTextNode('  '));
            });
            dl.appendChild(dd);
            container.appendChild(dl);
        });

        // 再渲染顶级实体分类
        standalone.forEach(function(c){
            if (c.show === 0 || c.enabled === false) return;
            var dl = document.createElement('dl');
            var dt = document.createElement('dt');
            var p = document.createElement('p');
            p.style.fontWeight = 'bold';
            p.textContent = c.name;
            dt.appendChild(p);
            dl.appendChild(dt);
            var dd = document.createElement('dd');
            var a = document.createElement('a');
            a.href = 'category-' + (c.sort || c.id) + '.html';
            a.textContent = c.name;
            dd.appendChild(a);
            dl.appendChild(dd);
            container.appendChild(dl);
        });
    }

    function loadDynamicNav() {
        fetch('/api/categories')
            .then(function(r){ return r.json(); })
            .then(function(res){
                if (!res || res.code !== 0 || !res.data) return;
                var tree = res.data;
                // 找所有 .nav2 容器（顶部 dropdown + 侧边栏）
                document.querySelectorAll('.nav2').forEach(function(n){ renderNav2(n, tree); });
            })
            .catch(function(e){ /* 静默失败，保留硬编码 */ });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadDynamicNav);
    } else {
        loadDynamicNav();
    }
})();

// === DYNAMIC PRODUCT DETAIL: 从 /api/product/:id 读取并更新详情页 ===
// admin 改了商品名称/价格后，详情页刷新立即反映
(function(){
    // 从 URL 提取 pid（支持 /product-165 和 /product-165.html）
    var m = location.pathname.match(/product-(\d+)/);
    if (!m) return; // 不是商品详情页
    var pid = m[1];

    function updateProductDetail(p) {
        if (!p) return;
        // 商品名称
        if (p.title) {
            // 找页面上所有 h2/h3 里含商品名的（通用匹配，不依赖固定 class）
            document.querySelectorAll('h2, h3').forEach(function(h){
                if (h.textContent && h.textContent.length < 80) {
                    h.textContent = p.title;
                }
            });
            // breadcrumb 最后一个商品名
            var lastCrumb = document.querySelector('.crumbs > *:last-child, .goods-crumbs > *:last-child, .goods-info .crumbs *:last-child');
            if (lastCrumb && lastCrumb.textContent.trim().length > 0 && lastCrumb.textContent.trim().length < 40) {
                lastCrumb.textContent = p.title;
            }
            // meta title
            if (document.title) {
                var parts = document.title.split('_');
                if (parts.length >= 3) document.title = p.title + '_' + parts.slice(1).join('_');
            }
            var metaKw = document.querySelector('meta[name="Keywords"]');
            if (metaKw) metaKw.content = p.title;
        }
        // 价格
        if (p.price != null) {
            var priceEl = document.getElementById('ECS_GOODS_AMOUNT');
            if (priceEl) priceEl.textContent = p.price + ' CNY';
            var jifenEl = document.getElementById('ECS_GOODS_jifen');
            if (jifenEl) jifenEl.textContent = Math.round(p.price * 10);
        }
    }

    function loadProductDetail() {
        fetch('/api/product/' + pid)
            .then(function(r){ return r.json(); })
            .then(function(res){
                if (!res || res.code !== 0 || !res.data) return;
                updateProductDetail(res.data);
            })
            .catch(function(e){ /* 静默失败，保留硬编码 */ });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadProductDetail);
    } else {
        loadProductDetail();
    }
})();
