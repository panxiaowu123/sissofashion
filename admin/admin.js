/* ============ 后台管理系统核心逻辑 ============ */
(function() {
    'use strict';

    // 菜单配置 - icon 用简单文字/符号避免编码问题
    var MENU_CONFIG = [
        { icon: '[BOX]', label: '商品管理', children: [
            { label: '商品列表', page: 'pages/products.html' },
            { label: '添加商品', page: 'pages/product-edit.html' },
            { label: '分类管理', page: 'pages/categories.html' },
            { label: '品牌管理', page: 'pages/brands.html' },
        ]},
        { icon: '[GIFT]', label: '促销管理', children: [
            { label: '活动列表', page: 'pages/promotions.html' },
            { label: '优惠券', page: 'pages/coupons.html' },
        ]},
        { icon: '[CART]', label: '订单管理', children: [
            { label: '订单列表', page: 'pages/orders.html' },
            { label: '发货管理', page: 'pages/shipping.html' },
            { label: '退款管理', page: 'pages/refunds.html' },
        ]},
        { icon: '[AD]', label: '广告管理', children: [
            { label: 'Banner管理', page: 'pages/banners.html' },
            { label: '广告位', page: 'pages/adpositions.html' },
        ]},
        { icon: '[CHART]', label: '报表统计', children: [
            { label: '销售统计', page: 'pages/stats-sales.html' },
            { label: '流量分析', page: 'pages/stats-traffic.html' },
            { label: '热销商品', page: 'pages/stats-hot.html' },
        ]},
        { icon: '[DOC]', label: '内容管理', children: [
            { label: '文章列表', page: 'pages/articles.html' },
            { label: '留言管理', page: 'pages/messages.html' },
            { label: '评论管理', page: 'pages/reviews.html' },
        ]},
        { icon: '[USR]', label: '会员管理', children: [
            { label: '会员列表', page: 'pages/members.html' },
            { label: '会员等级', page: 'pages/member-levels.html' },
            { label: '积分管理', page: 'pages/points.html' },
        ]},
        { icon: '[GEAR]', label: '系统设置', children: [
            { label: '商店设置', page: 'pages/shop-settings.html' },
            { label: '导航管理', page: 'pages/navigation.html' },
            { label: '管理员', page: 'pages/admins.html' },
        ]},
        { icon: '[MAIL]', label: '邮件管理', children: [
            { label: '邮件模板', page: 'pages/email-templates.html' },
            { label: '发送记录', page: 'pages/email-logs.html' },
        ]},
    ];

    var DEFAULT_TAB = { id: 'dashboard', title: '起始页', page: 'pages/dashboard.html', closable: false };

    var openTabs = [];
    var activeTabId = null;

    function init() {
        renderMenu();
        addTab(DEFAULT_TAB, true);
        bindEvents();
    }

    function bindEvents() {
        // 侧边栏菜单点击展开/收起
        document.getElementById('navMenu').addEventListener('click', function(e) {
            var item = e.target.closest('.menu-item');
            if (item && this.contains(item)) {
                var group = item.parentElement;
                group.classList.toggle('open');
            }
        });

        // 子菜单点击打开新标签
        document.getElementById('navMenu').addEventListener('click', function(e) {
            var li = e.target.closest('.submenu li');
            if (li && this.contains(li)) {
                e.stopPropagation();
                var label = li.textContent.trim();
                var page = li.getAttribute('data-page') || '';
                if (page) {
                    openTab({ id: page, title: label, page: page, closable: true });
                    // 高亮
                    var allSubLis = document.querySelectorAll('#navMenu .submenu li');
                    for (var i = 0; i < allSubLis.length; i++) allSubLis[i].classList.remove('active');
                    li.classList.add('active');
                }
            }
        });
    }

    function renderMenu() {
        var menu = document.getElementById('navMenu');
        menu.innerHTML = '';
        for (var i = 0; i < MENU_CONFIG.length; i++) {
            var g = MENU_CONFIG[i];
            var group = document.createElement('div');
            group.className = 'menu-group';

            var header = document.createElement('div');
            header.className = 'menu-item';
            header.innerHTML = '<span><span class="menu-icon">' + g.icon + '</span><span class="menu-label">' + g.label + '</span></span><span class="menu-arrow">&#9654;</span>';
            group.appendChild(header);

            if (g.children && g.children.length > 0) {
                var sub = document.createElement('ul');
                sub.className = 'submenu';
                for (var j = 0; j < g.children.length; j++) {
                    var child = g.children[j];
                    var li = document.createElement('li');
                    li.setAttribute('data-page', child.page);
                    li.textContent = child.label;
                    sub.appendChild(li);
                }
                group.appendChild(sub);
            }
            menu.appendChild(group);
        }
    }

    function addTab(tab, switchNow) {
        for (var i = 0; i < openTabs.length; i++) {
            if (openTabs[i].id === tab.id) {
                switchTab(tab.id);
                return;
            }
        }
        openTabs.push(tab);
        renderTabs();
        switchTab(tab.id);
    }

    function switchTab(id) {
        activeTabId = id;
        renderTabs();
        var tab = null;
        for (var i = 0; i < openTabs.length; i++) {
            if (openTabs[i].id === id) { tab = openTabs[i]; break; }
        }
        if (tab) {
            document.getElementById('contentFrame').src = tab.page;
        }
    }

    function closeTab(id) {
        var idx = -1;
        for (var i = 0; i < openTabs.length; i++) {
            if (openTabs[i].id === id) { idx = i; break; }
        }
        if (idx < 0) return;
        var tab = openTabs[idx];
        if (!tab.closable) return;

        openTabs.splice(idx, 1);

        if (activeTabId === id) {
            var newIdx = Math.max(0, idx - 1);
            if (openTabs.length > 0) {
                switchTab(openTabs[newIdx].id);
            } else {
                switchTab(DEFAULT_TAB.id);
            }
        } else {
            renderTabs();
        }
    }

    function renderTabs() {
        var bar = document.getElementById('tabBar');
        bar.innerHTML = '';
        for (var i = 0; i < openTabs.length; i++) {
            var t = openTabs[i];
            var div = document.createElement('div');
            div.className = 'tab-item' + (t.id === activeTabId ? ' active' : '');
            div.setAttribute('data-id', t.id);

            var spanTitle = document.createElement('span');
            spanTitle.className = 'tab-title';
            spanTitle.textContent = t.title;
            div.appendChild(spanTitle);

            if (t.closable) {
                var spanClose = document.createElement('span');
                spanClose.className = 'tab-close';
                spanClose.setAttribute('title', '关闭');
                spanClose.textContent = '✕';
                div.appendChild(spanClose);
            }
            bar.appendChild(div);
        }

        // 标签点击事件（委托）
        bar.onclick = function(e) {
            var target = e.target;
            var tabEl = target.closest('.tab-item');
            if (!tabEl) return;
            var id = tabEl.getAttribute('data-id');
            if (target.classList.contains('tab-close')) {
                closeTab(id);
            } else {
                switchTab(id);
            }
        };
    }

    function clearCache() {
        if (confirm('确定要清除所有缓存吗？')) {
            try { localStorage.clear(); } catch(e) {}
            try { sessionStorage.clear(); } catch(e) {}
            alert('缓存已清除！');
        }
    }

    function logout() {
        if (confirm('确定要退出后台吗？')) {
            location.href = 'index.html';
        }
    }

    // 暴露到全局
    window.Admin = {
        init: init,
        openTab: addTab,
        switchTab: switchTab,
        closeTab: closeTab,
        clearCache: clearCache,
        logout: logout,
    };
})();
