/* ============================================
   SISSOFASHION 全局登录弹窗脚本
   - 点击右上角用户图标弹出登录框
   - 登录 / 注册 / 忘记密码 三个表单互切
   - 纯前端演示版本（localStorage 存储）
============================================ */

(function() {
    // ========== 标准 MD5（纯 JS，参考 Joseph Myers 的 js-md5 算法）==========
    function _md5(s) {
        function safeAdd(x, y) {
            var lsw = (x & 0xFFFF) + (y & 0xFFFF);
            var msw = (x >> 16) + (y >> 16) + (lsw >> 16);
            return (msw << 16) | (lsw & 0xFFFF);
        }
        function bitRotateLeft(num, cnt) { return (num << cnt) | (num >>> (32 - cnt)); }
        function md5cmn(q, a, b, x, s, t) { return safeAdd(bitRotateLeft(safeAdd(safeAdd(a, q), safeAdd(x, t)), s), b); }
        function md5ff(a,b,c,d,x,s,t) { return md5cmn((b & c) | (~b & d), a, b, x, s, t); }
        function md5gg(a,b,c,d,x,s,t) { return md5cmn((b & d) | (c & ~d), a, b, x, s, t); }
        function md5hh(a,b,c,d,x,s,t) { return md5cmn(b ^ c ^ d, a, b, x, s, t); }
        function md5ii(a,b,c,d,x,s,t) { return md5cmn(c ^ (b | ~d), a, b, x, s, t); }
        function binlMD5(x, len) {
            x[len >> 5] |= 0x80 << (len % 32);
            x[(((len + 64) >>> 9) << 4) + 14] = len;
            var a=1732584193, b=-271733879, c=-1732584194, d=271733878;
            for (var i = 0; i < x.length; i += 16) {
                var olda=a, oldb=b, oldc=c, oldd=d;
                a=md5ff(a,b,c,d,x[i+0],7,-680876936);  d=md5ff(d,a,b,c,x[i+1],12,-389564586);
                c=md5ff(c,d,a,b,x[i+2],17,606105819); b=md5ff(b,c,d,a,x[i+3],22,-1044525330);
                a=md5ff(a,b,c,d,x[i+4],7,-176418897); d=md5ff(d,a,b,c,x[i+5],12,1200080426);
                c=md5ff(c,d,a,b,x[i+6],17,-1473231341); b=md5ff(b,c,d,a,x[i+7],22,-45705983);
                a=md5ff(a,b,c,d,x[i+8],7,1770035416); d=md5ff(d,a,b,c,x[i+9],12,-1958414417);
                c=md5ff(c,d,a,b,x[i+10],17,-42063); b=md5ff(b,c,d,a,x[i+11],22,-1990404162);
                a=md5ff(a,b,c,d,x[i+12],7,1804603682); d=md5ff(d,a,b,c,x[i+13],12,-40341101);
                c=md5ff(c,d,a,b,x[i+14],17,-1502002290); b=md5ff(b,c,d,a,x[i+15],22,1236535329);
                a=md5gg(a,b,c,d,x[i+1],5,-165796510); d=md5gg(d,a,b,c,x[i+6],9,-1069501632);
                c=md5gg(c,d,a,b,x[i+11],14,643717713); b=md5gg(b,c,d,a,x[i+0],20,-373897302);
                a=md5gg(a,b,c,d,x[i+5],5,-701558691); d=md5gg(d,a,b,c,x[i+10],9,38016083);
                c=md5gg(c,d,a,b,x[i+15],14,-660478335); b=md5gg(b,c,d,a,x[i+4],20,-405537848);
                a=md5gg(a,b,c,d,x[i+9],5,568446438); d=md5gg(d,a,b,c,x[i+14],9,-1019803690);
                c=md5gg(c,d,a,b,x[i+3],14,-187363961); b=md5gg(b,c,d,a,x[i+8],20,1163531501);
                a=md5gg(a,b,c,d,x[i+13],5,-1444681467); d=md5gg(d,a,b,c,x[i+2],9,-51403784);
                c=md5gg(c,d,a,b,x[i+7],14,1735328473); b=md5gg(b,c,d,a,x[i+12],20,-1926607734);
                a=md5hh(a,b,c,d,x[i+5],4,-378558); d=md5hh(d,a,b,c,x[i+8],11,-2022574463);
                c=md5hh(c,d,a,b,x[i+11],16,1839030562); b=md5hh(b,c,d,a,x[i+14],23,-35309556);
                a=md5hh(a,b,c,d,x[i+1],4,-1530992060); d=md5hh(d,a,b,c,x[i+4],11,1272893353);
                c=md5hh(c,d,a,b,x[i+7],16,-155497632); b=md5hh(b,c,d,a,x[i+10],23,-1094730640);
                a=md5hh(a,b,c,d,x[i+13],4,681279174); d=md5hh(d,a,b,c,x[i+0],11,-358537222);
                c=md5hh(c,d,a,b,x[i+3],16,-722521979); b=md5hh(b,c,d,a,x[i+6],23,76029189);
                a=md5hh(a,b,c,d,x[i+9],4,-640364487); d=md5hh(d,a,b,c,x[i+12],11,-421815835);
                c=md5hh(c,d,a,b,x[i+15],16,530742520); b=md5hh(b,c,d,a,x[i+2],23,-995338651);
                a=md5ii(a,b,c,d,x[i+0],6,-198630844); d=md5ii(d,a,b,c,x[i+7],10,1126891415);
                c=md5ii(c,d,a,b,x[i+14],15,-1416354905); b=md5ii(b,c,d,a,x[i+5],21,-57434055);
                a=md5ii(a,b,c,d,x[i+12],6,1700485571); d=md5ii(d,a,b,c,x[i+3],10,-1894986606);
                c=md5ii(c,d,a,b,x[i+10],15,-1051523); b=md5ii(b,c,d,a,x[i+1],21,-2054922799);
                a=md5ii(a,b,c,d,x[i+8],6,1873313359); d=md5ii(d,a,b,c,x[i+15],10,-30611744);
                c=md5ii(c,d,a,b,x[i+6],15,-1560198380); b=md5ii(b,c,d,a,x[i+13],21,1309151649);
                a=md5ii(a,b,c,d,x[i+4],6,-145523070); d=md5ii(d,a,b,c,x[i+11],10,-1120210379);
                c=md5ii(c,d,a,b,x[i+2],15,718787259); b=md5ii(b,c,d,a,x[i+9],21,-343485551);
                a=safeAdd(a, olda); b=safeAdd(b, oldb); c=safeAdd(c, oldc); d=safeAdd(d, oldd);
            }
            return [a, b, c, d];
        }
        function binl2rstr(input) {
            var output = '';
            for (var i = 0; i < input.length * 32; i += 8) output += String.fromCharCode((input[i >> 5] >>> (i % 32)) & 0xFF);
            return output;
        }
        function rstr2binl(input) {
            var output = [];
            for (var i = 0; i < input.length * 8; i += 8) output[i >> 5] |= (input.charCodeAt(i / 8) & 0xFF) << (i % 32);
            return output;
        }
        function rstrMD5(s) { return binl2rstr(binlMD5(rstr2binl(s), s.length * 8)); }
        function rstr2hex(input) {
            var hexTab = '0123456789abcdef', output = '';
            for (var i = 0; i < input.length; i++) {
                var x = input.charCodeAt(i);
                output += hexTab.charAt((x >>> 4) & 0x0F) + hexTab.charAt(x & 0x0F);
            }
            return output;
        }
        function str2rstrUTF8(input) { return unescape(encodeURIComponent(input)); }
        return rstr2hex(rstrMD5(str2rstrUTF8(s)));
    }

    // ========== HTML 模板 ==========
    var MODAL_HTML = [
        '<div id="_auth_modal" style="display:none;position:fixed;top:0;left:0;width:100%;height:100%;z-index:99999;">',
        '  <div id="_auth_overlay" style="position:absolute;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);"></div>',
        '  <div class="_auth_box" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;width:420px;max-width:92vw;border-radius:6px;overflow:hidden;box-shadow:0 8px 40px rgba(0,0,0,0.2);font-family:"Microsoft YaHei",sans-serif;">',
        '    <!-- 头部 -->',
        '    <div class="_auth_head" style="background:#B1945C;color:#fff;padding:16px 24px;display:flex;align-items:center;justify-content:space-between;">',
        '      <div class="_auth_tabs">',
        '        <span class="_auth_tab _auth_tab_login active" data-tab="login" style="cursor:pointer;font-size:17px;font-weight:500;margin-right:20px;">登录</span>',
        '        <span class="_auth_tab _auth_tab_register" data-tab="register" style="cursor:pointer;font-size:17px;opacity:0.7;">注册</span>',
        '      </div>',
        '      <span id="_auth_close" style="cursor:pointer;font-size:22px;line-height:1;opacity:0.8;">&times;</span>',
        '    </div>',
        '    <!-- 内容区 -->',
        '    <div class="_auth_body" style="padding:28px 32px;">',
        '',
        '      <!-- 登录表单 -->',
        '      <form class="_auth_form _auth_form_login" data-type="login">',
        '        <div class="_auth_row" style="margin-bottom:18px;">',
        '          <label style="display:block;font-size:13px;color:#666;margin-bottom:6px;">电子邮件地址</label>',
        '          <input type="email" name="email" required style="width:100%;padding:10px 12px;border:1px solid #ddd;border-radius:3px;font-size:14px;outline:none;box-sizing:border-box;transition:border-color 0.2s;" onfocus="this.style.borderColor=\'#B1945C\'" onblur="this.style.borderColor=\'#ddd\'" placeholder="请输入邮箱地址">',
        '        </div>',
        '        <div class="_auth_row" style="margin-bottom:18px;">',
        '          <label style="display:block;font-size:13px;color:#666;margin-bottom:6px;">密码</label>',
        '          <input type="password" name="password" required style="width:100%;padding:10px 12px;border:1px solid #ddd;border-radius:3px;font-size:14px;outline:none;box-sizing:border-box;transition:border-color 0.2s;" onfocus="this.style.borderColor=\'#B1945C\'" onblur="this.style.borderColor=\'#ddd\'" placeholder="请输入密码">',
        '        </div>',
        '        <div class="_auth_row" style="margin-bottom:20px;font-size:13px;color:#888;">',
        '          <label style="cursor:pointer;"><input type="checkbox" name="remember" style="margin-right:6px;"> 请保存我这次的登录信息。</label>',
        '        </div>',
        '        <button type="submit" style="width:100%;padding:11px;background:#B1945C;color:#fff;border:none;border-radius:3px;font-size:15px;cursor:pointer;letter-spacing:2px;transition:background 0.2s;" onmouseover="this.style.background=\'#9a7f4c\'" onmouseout="this.style.background=\'#B1945C\'">立即登陆</button>',
        '        <div style="text-align:center;margin-top:16px;font-size:13px;color:#999;">',
        '          <span style="cursor:pointer;color:#B1945C;" onclick="_authSwitch(\'register\')">注册会员</span>',
        '          <span style="margin:0 8px;color:#ddd;">|</span>',
        '          <span style="cursor:pointer;color:#B1945C;" onclick="_authSwitch(\'forgot\')">忘记密码</span>',
        '        </div>',
        '      </form>',
        '',
        '      <!-- 注册表单 -->',
        '      <form class="_auth_form _auth_form_register" data-type="register" style="display:none;">',
        '        <div class="_auth_row" style="margin-bottom:14px;">',
        '          <label style="display:block;font-size:13px;color:#666;margin-bottom:6px;">会员名</label>',
        '          <input type="text" name="username" required style="width:100%;padding:10px 12px;border:1px solid #ddd;border-radius:3px;font-size:14px;outline:none;box-sizing:border-box;" onfocus="this.style.borderColor=\'#B1945C\'" onblur="this.style.borderColor=\'#ddd\'" placeholder="4-16位字符">',
        '        </div>',
        '        <div class="_auth_row" style="margin-bottom:14px;">',
        '          <label style="display:block;font-size:13px;color:#666;margin-bottom:6px;">电子邮件地址</label>',
        '          <input type="email" name="email" required style="width:100%;padding:10px 12px;border:1px solid #ddd;border-radius:3px;font-size:14px;outline:none;box-sizing:border-box;" onfocus="this.style.borderColor=\'#B1945C\'" onblur="this.style.borderColor=\'#ddd\'" placeholder="用于接收验证邮件">',
        '        </div>',
        '        <div class="_auth_row" style="margin-bottom:14px;">',
        '          <label style="display:block;font-size:13px;color:#666;margin-bottom:6px;">密码</label>',
        '          <input type="password" name="password" required minlength="6" style="width:100%;padding:10px 12px;border:1px solid #ddd;border-radius:3px;font-size:14px;outline:none;box-sizing:border-box;" onfocus="this.style.borderColor=\'#B1945C\'" onblur="this.style.borderColor=\'#ddd\'" placeholder="至少6位">',
        '        </div>',
        '        <div class="_auth_row" style="margin-bottom:14px;">',
        '          <label style="display:block;font-size:13px;color:#666;margin-bottom:6px;">确认密码</label>',
        '          <input type="password" name="confirm" required style="width:100%;padding:10px 12px;border:1px solid #ddd;border-radius:3px;font-size:14px;outline:none;box-sizing:border-box;" onfocus="this.style.borderColor=\'#B1945C\'" onblur="this.style.borderColor=\'#ddd\'" placeholder="再次输入密码">',
        '        </div>',
        '        <div class="_auth_row" style="margin-bottom:18px;">',
        '          <label style="display:block;font-size:13px;color:#666;margin-bottom:6px;">手机号码</label>',
        '          <input type="tel" name="mobile" pattern="1[3-9]\\d{9}" style="width:100%;padding:10px 12px;border:1px solid #ddd;border-radius:3px;font-size:14px;outline:none;box-sizing:border-box;" onfocus="this.style.borderColor=\'#B1945C\'" onblur="this.style.borderColor=\'#ddd\'" placeholder="选填，用于找回密码">',
        '        </div>',
        '        <div style="font-size:12px;color:#999;margin-bottom:16px;line-height:1.6;">',
        '          注册即表示您同意 <a href="javascript:;" style="color:#B1945C;text-decoration:none;">《服务条款》</a> 和 <a href="javascript:;" style="color:#B1945C;text-decoration:none;">《隐私政策》</a>',
        '        </div>',
        '        <button type="submit" style="width:100%;padding:11px;background:#B1945C;color:#fff;border:none;border-radius:3px;font-size:15px;cursor:pointer;letter-spacing:2px;transition:background 0.2s;" onmouseover="this.style.background=\'#9a7f4c\'" onmouseout="this.style.background=\'#B1945C\'">立即注册</button>',
        '      </form>',
        '',
        '      <!-- 忘记密码表单 -->',
        '      <form class="_auth_form _auth_form_forgot" data-type="forgot" style="display:none;">',
        '        <div style="font-size:14px;color:#666;margin-bottom:18px;line-height:1.7;">',
        '          请输入您注册时使用的电子邮箱地址，系统将发送密码重置链接到您的邮箱。',
        '        </div>',
        '        <div class="_auth_row" style="margin-bottom:18px;">',
        '          <label style="display:block;font-size:13px;color:#666;margin-bottom:6px;">电子邮件地址</label>',
        '          <input type="email" name="email" required style="width:100%;padding:10px 12px;border:1px solid #ddd;border-radius:3px;font-size:14px;outline:none;box-sizing:border-box;" onfocus="this.style.borderColor=\'#B1945C\'" onblur="this.style.borderColor=\'#ddd\'" placeholder="请输入注册邮箱">',
        '        </div>',
        '        <button type="submit" style="width:100%;padding:11px;background:#B1945C;color:#fff;border:none;border-radius:3px;font-size:15px;cursor:pointer;letter-spacing:2px;transition:background 0.2s;" onmouseover="this.style.background=\'#9a7f4c\'" onmouseout="this.style.background=\'#B1945C\'">发送重置邮件</button>',
        '        <div style="text-align:center;margin-top:16px;font-size:13px;color:#999;">',
        '          <span style="cursor:pointer;color:#B1945C;" onclick="_authSwitch(\'login\')">返回登录</span>',
        '        </div>',
        '      </form>',
        '',
        '      <!-- 成功提示 -->',
        '      <div class="_auth_success" style="display:none;text-align:center;padding:20px 0;">',
        '        <div style="font-size:48px;margin-bottom:12px;">✓</div>',
        '        <div class="_auth_success_msg" style="font-size:16px;color:#333;margin-bottom:16px;">操作成功</div>',
        '        <button type="button" onclick="_authClose()" style="padding:9px 40px;background:#B1945C;color:#fff;border:none;border-radius:3px;font-size:14px;cursor:pointer;">好的</button>',
        '      </div>',
        '',
        '      <!-- 错误提示 -->',
        '      <div class="_auth_error" style="display:none;margin-top:14px;padding:10px 14px;background:#fff5f5;border:1px solid #ffd0d0;color:#c00;font-size:13px;border-radius:3px;"></div>',
        '',
        '    </div>',
        '  </div>',
        '</div>'
    ].join('\n');

    // ========== 注入 DOM ==========
    function injectModal() {
        if (document.getElementById('_auth_modal')) return;
        var div = document.createElement('div');
        div.innerHTML = MODAL_HTML;
        document.body.appendChild(div.firstElementChild);
        
        // 绑定事件
        var modal = document.getElementById('_auth_modal');
        
        // 关闭
        document.getElementById('_auth_close').onclick = _authClose;
        document.getElementById('_auth_overlay').onclick = _authClose;
        
        // ESC 关闭
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && modal.style.display !== 'none') _authClose();
        });
        
        // Tab 切换
        document.querySelectorAll('._auth_tab').forEach(function(tab) {
            tab.addEventListener('click', function() {
                _authSwitch(tab.dataset.tab);
            });
        });
        
        // 表单提交
        document.querySelectorAll('._auth_form').forEach(function(form) {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                handleSubmit(form);
            });
        });
    }

    // ========== 切换 ==========
    window._authSwitch = function(tab) {
        // 更新 tab 样式
        document.querySelectorAll('._auth_tab').forEach(function(t) {
            if (t.dataset.tab === tab) {
                t.classList.add('active');
                t.style.fontWeight = '500';
                t.style.opacity = '1';
            } else {
                t.classList.remove('active');
                t.style.opacity = '0.7';
            }
        });
        
        // 登录 tab 在登录态下显示用户信息
        var loggedIn = localStorage.getItem('_auth_user');
        if (tab === 'login' && loggedIn) {
            showLoggedUser();
            return;
        }
        
        // 切换表单
        document.querySelectorAll('._auth_form').forEach(function(f) {
            f.style.display = 'none';
        });
        document.querySelector('._auth_success').style.display = 'none';
        document.querySelector('._auth_error').style.display = 'none';
        
        if (tab === 'forgot') {
            document.querySelector('._auth_form_forgot').style.display = 'block';
        } else if (tab === 'register') {
            document.querySelector('._auth_form_register').style.display = 'block';
        } else {
            document.querySelector('._auth_form_login').style.display = 'block';
        }
    };

    // ========== 打开 ==========
    window._authOpen = function(tab) {
        // 已登录 → 直接跳会员中心
        if (isLoggedIn()) {
            location.href = 'user.html';
            return false;
        }
        injectModal();
        document.getElementById('_auth_modal').style.display = 'block';
        _authSwitch(tab || 'login');
        
        // 绑定用户图标（首次调用时）
        bindUserIcon();
        
        return false;
    };

    // ========== 关闭 ==========
    window._authClose = function() {
        var m = document.getElementById('_auth_modal');
        if (m) m.style.display = 'none';
    };

    // ========== 绑定用户图标 ==========
    function bindUserIcon() {
        var isLogged = !!localStorage.getItem('_auth_user');
        
        // 找所有用户图标链接
        var userLinks = document.querySelectorAll('a[href*="user"], a[href*="login"], a[href*="register"], .icon-user, [class*="user"] a');
        var topLinks = document.querySelectorAll('.top_r a');
        
        topLinks.forEach(function(a) {
            var text = a.textContent.trim();
            if (text === '登录' || text === '登陆') {
                a.onclick = function(e) { e.preventDefault(); _authOpen('login'); };
                a.href = 'javascript:;';
            } else if (text === '注册') {
                a.onclick = function(e) { e.preventDefault(); _authOpen('register'); };
                a.href = 'javascript:;';
            }
        });
        
        // 所有带 icon-user 的 a 标签（用户图标：未登录→弹登录；已登录→去 user.html）
        document.querySelectorAll('a .icon-user').forEach(function(el) {
            var parent = el.closest('a');
            if (!parent) return;
            parent.onclick = null;
            if (isLogged) {
                parent.href = 'user.html';
            } else {
                parent.onclick = function(e) { e.preventDefault(); _authOpen('login'); };
                parent.href = 'javascript:;';
            }
        });
        
        // 购物车 / 收藏按钮：只在未登录时才劫持弹提示，已登录让链接正常跳转
        document.querySelectorAll('a .icon-cart, a .icon-like').forEach(function(el) {
            var parent = el.closest('a');
            if (!parent) return;
            parent.onclick = null;
            if (!isLogged) {
                parent.onclick = function(e) { e.preventDefault(); e.stopPropagation(); _authToast('登录后才能使用此功能'); };
                parent.href = 'javascript:;';
            } else {
                // 已登录：确保 href 是有效链接（防止之前被改成 javascript:;）
                if (parent.href === 'javascript:;' || !parent.getAttribute('href')) {
                    if (el.classList.contains('icon-like')) {
                        parent.href = 'user.html?tab=fav';
                    } else if (el.classList.contains('icon-cart')) {
                        parent.href = 'cart.html';
                    }
                }
            }
        });
    }

    // ========== 表单处理 ==========
    function handleSubmit(form) {
        var type = form.dataset.type;
        var errorBox = document.querySelector('._auth_error');
        var successBox = document.querySelector('._auth_success');
        errorBox.style.display = 'none';
        successBox.style.display = 'none';
        
        var data = {};
        form.querySelectorAll('input').forEach(function(inp) {
            if (inp.type !== 'checkbox') data[inp.name] = inp.value.trim();
            else data[inp.name] = inp.checked;
        });
        
        if (type === 'login') {
            // 登录 → 查后端 members.json
            if (!data.email || !data.password) {
                showError('请填写邮箱和密码');
                return;
            }
            // 前端把明文密码 MD5 后再比对（后端也是 MD5 存储）
            var md5Input = _md5(data.password);
            fetch('/api/members').then(function(r){return r.json()}).then(function(d){
                var list = d.data || [];
                var match = list.find(function(u){
                    return u.email === data.email &&
                           (u.password === md5Input || u.password === data.password); // 兼容 MD5 和明文
                });
                if (match) {
                    var userName = match.user_name || match.username || data.email;
                    localStorage.setItem('_auth_user', JSON.stringify({
                        username: userName,
                        email: match.email,
                        password: match.password
                    }));
                    // 更新 last_login（兼容 user_id 和 id）
                    fetch('/api/members/update', {
                        method:'POST', headers:{'Content-Type':'application/json'},
                        body: JSON.stringify({
                            user_id: match.user_id || match.id,
                            last_login: new Date().toISOString().replace('T',' ').substring(0,19)
                        })
                    }).catch(function(){});
                    showSuccess('欢迎回来，' + userName);
                    setTimeout(function(){ location.href = 'user.html'; }, 1500);
                } else {
                    // 后端 members.json 是唯一真相！后台删了用户就彻底登不进去
                    // 不再 fallback localStorage（避免后台已删但前端还能登）
                    showError('邮箱或密码错误');
                }
            }).catch(function(){ showError('网络错误'); });
            return;
        } else if (type === 'register') {
            // 注册
            if (!data.username || !data.email || !data.password) {
                showError('请填写完整信息');
                return;
            }
            if (data.password !== data.confirm) {
                showError('两次输入的密码不一致');
                return;
            }
            if (data.password.length < 6) {
                showError('密码至少 6 位');
                return;
            }
            var users = JSON.parse(localStorage.getItem('_auth_users') || '[]');
            // ★ 以后端 members.json 为真相！localStorage 里可能留着后台已删的旧记录
            fetch('/api/members').then(function(r){return r.json()}).then(function(d){
                var backendList = d.data || [];
                var backendExists = backendList.some(function(m){ return m.email === data.email; });
                var localExists = users.some(function(u){ return u.email === data.email; });

                if (backendExists) { showError('该邮箱已注册'); return; }
                // localStorage 里有但后端没有 → 说明后台删了 → 把 localStorage 也清掉再允许注册
                if (localExists) {
                    users = users.filter(function(u){ return u.email !== data.email; });
                    localStorage.setItem('_auth_users', JSON.stringify(users));
                }

                // 用户名查重（以先有者为准，同时查后端和 localStorage）
                var nameTaken = backendList.some(function(m){ return m.user_name === data.username || m.username === data.username; });
                if (nameTaken) { showError('该用户名已被占用'); return; }

                var newUser = { username: data.username, email: data.email, password: data.password, mobile: data.mobile, regTime: new Date().toISOString() };
                users.push(newUser);
                localStorage.setItem('_auth_users', JSON.stringify(users));
                localStorage.setItem('_auth_user', JSON.stringify(newUser));
                // ★ 同步注册到后端（字段对齐 members.json）
                var backendPayload = {
                  user_name: data.username,
                  email: data.email,
                  password: _md5(data.password), // MD5 加密
                  is_validated: false,
                  available_amount: 0,
                  frozen_amount: 0,
                  rank_points: 0,
                  pay_points: 0,
                  reg_time: new Date().toISOString().replace('T',' ').substring(0,19)
                };
                fetch('/api/members/add', {
                  method: 'POST', headers: {'Content-Type': 'application/json'},
                  body: JSON.stringify(backendPayload)
                }).catch(function(){}); // 静默失败不影响用户体验
                showSuccess('注册成功！欢迎加入 SISSOFASHION');
                // 注册成功后跳转会员中心
                setTimeout(function() { location.href = 'user.html'; }, 1500);
            }).catch(function(){ showError('网络错误'); });
            
        } else if (type === 'forgot') {
            // 忘记密码
            if (!data.email) {
                showError('请输入邮箱地址');
                return;
            }
            var users = JSON.parse(localStorage.getItem('_auth_users') || '[]');
            if (!users.find(function(u) { return u.email === data.email; })) {
                showError('未找到该邮箱注册的账号');
                return;
            }
            showSuccess('重置密码链接已发送到你的邮箱\n（演示版本，邮件不会真的发送）');
        }
    }

    function showError(msg) {
        var box = document.querySelector('._auth_error');
        box.textContent = msg;
        box.style.display = 'block';
    }

    function showSuccess(msg) {
        document.querySelectorAll('._auth_form').forEach(function(f) { f.style.display = 'none'; });
        var sb = document.querySelector('._auth_success');
        sb.style.display = 'block';
        sb.querySelector('._auth_success_msg').textContent = msg;
        // 3秒后自动关闭
        setTimeout(_authClose, 3000);
    }

    function showLoggedUser() {
        var user = JSON.parse(localStorage.getItem('_auth_user') || 'null');
        if (!user) { _authSwitch('login'); return; }
        
        document.querySelectorAll('._auth_form').forEach(function(f) { f.style.display = 'none'; });
        var sb = document.querySelector('._auth_success');
        sb.style.display = 'block';
        sb.querySelector('._auth_success_msg').innerHTML = 
            '<div style="font-size:20px;">👋 你好，' + (user.username || user.email) + '</div>' +
            '<div style="font-size:13px;color:#999;margin-top:8px;">' + user.email + '</div>' +
            '<button onclick="localStorage.removeItem(\'_auth_user\');location.reload();" style="margin-top:18px;padding:8px 30px;background:#fff;color:#B1945C;border:1px solid #B1945C;border-radius:3px;font-size:13px;cursor:pointer;">退出登录</button>';
    }

    // ========== Toast ==========
    window._authToast = function(msg) {
        var t = document.createElement('div');
        t.id = '_auth_toast_elem';
        t.textContent = msg;
        // 用更醒目的样式
        t.style.cssText = 'position:fixed !important;top:50% !important;left:50% !important;margin-top:-30px !important;margin-left:-160px !important;width:320px !important;text-align:center !important;background:rgba(0,0,0,0.85) !important;color:#fff !important;padding:20px 30px !important;border-radius:6px !important;font-size:16px !important;z-index:2147483647 !important;pointer-events:none !important;line-height:1.6 !important;box-shadow:0 4px 20px rgba(0,0,0,0.4) !important;border:1px solid #B1945C !important;';
        document.body.appendChild(t);
        // 强制 reflow
        void t.offsetWidth;
        // 加金色文字
        t.style.color = '#fff';
        var timeout1 = setTimeout(function() { t.style.opacity = '0'; t.style.transition = 'opacity 0.4s'; }, 1500);
        var timeout2 = setTimeout(function() { if (t.parentNode) t.parentNode.removeChild(t); }, 2200);
        return true;
    };

    // ========== 拦截购物车/收藏/购买 ==========
    function isLoggedIn() {
        return !!localStorage.getItem('_auth_user');
    }

    // ========== 拦截购物车/收藏/购买 ==========

    // 产品映射表（不依赖 DOM，直接用数据库查）
    PRODUCT_DB = {
    "164": {
        "Name": "Acetate Jewelry 164",
        "Img": "images/202204/goods_img/164_P_1650394643362.jpg",
        "Price": "0.00",
        "File": "product-164.html"
    },
    "165": {
        "Name": "Acetate Jewelry 165",
        "Img": "images/202204/goods_img/165_P_1650066134040.jpg",
        "Price": "0.00",
        "File": "product-165.html"
    },
    "167": {
        "Name": "Acetate Jewelry 167",
        "Img": "images/202204/goods_img/167_P_1650064755331.jpg",
        "Price": "0.00",
        "File": "product-167.html"
    },
    "168": {
        "Name": "Acetate Jewelry 168",
        "Img": "images/202204/goods_img/168_P_1650064228157.jpg",
        "Price": "0.00",
        "File": "product-168.html"
    },
    "169": {
        "Name": "Acetate Jewelry 169",
        "Img": "images/202204/goods_img/169_P_1650063798262.jpg",
        "Price": "0.00",
        "File": "product-169.html"
    },
    "170": {
        "Name": "Acetate Jewelry 170",
        "Img": "images/202204/goods_img/170_P_1650061023232.jpg",
        "Price": "0.00",
        "File": "product-170.html"
    },
    "171": {
        "Name": "Acetate Jewelry 171",
        "Img": "images/202204/goods_img/171_P_1650052222308.jpg",
        "Price": "0.00",
        "File": "product-171.html"
    },
    "172": {
        "Name": "Acetate Jewelry 172",
        "Img": "images/202204/goods_img/172_P_1650048313565.jpg",
        "Price": "0.00",
        "File": "product-172.html"
    },
    "173": {
        "Name": "Acetate Jewelry 173",
        "Img": "images/202204/goods_img/173_P_1649964262870.jpg",
        "Price": "0.00",
        "File": "product-173.html"
    },
    "174": {
        "Name": "Acetate Jewelry 174",
        "Img": "images/202204/goods_img/174_P_1650045865312.jpg",
        "Price": "0.00",
        "File": "product-174.html"
    },
    "175": {
        "Name": "Acetate Jewelry 175",
        "Img": "images/202204/goods_img/175_P_1650044871394.jpg",
        "Price": "0.00",
        "File": "product-175.html"
    },
    "176": {
        "Name": "Acetate Jewelry 176",
        "Img": "images/202204/goods_img/176_P_1650070608414.jpg",
        "Price": "0.00",
        "File": "product-176.html"
    },
    "177": {
        "Name": "Acetate Jewelry 177",
        "Img": "images/202204/goods_img/177_P_1650246549408.jpg",
        "Price": "0.00",
        "File": "product-177.html"
    },
    "178": {
        "Name": "Acetate Jewelry 178",
        "Img": "images/202204/goods_img/178_P_1650071612852.jpg",
        "Price": "0.00",
        "File": "product-178.html"
    },
    "179": {
        "Name": "Acetate Jewelry 179",
        "Img": "images/202206/goods_img/179_G_1655949658197.jpg",
        "Price": "0.00",
        "File": "product-179.html"
    },
    "180": {
        "Name": "Acetate Jewelry 180",
        "Img": "images/202204/goods_img/180_P_1650239704571.jpg",
        "Price": "0.00",
        "File": "product-180.html"
    },
    "181": {
        "Name": "Acetate Jewelry 181",
        "Img": "images/202206/goods_img/181_G_1655951306923.jpg",
        "Price": "0.00",
        "File": "product-181.html"
    },
    "182": {
        "Name": "Acetate Jewelry 182",
        "Img": "images/202206/goods_img/182_G_1655951916607.jpg",
        "Price": "0.00",
        "File": "product-182.html"
    },
    "183": {
        "Name": "Acetate Jewelry 183",
        "Img": "images/202206/goods_img/183_G_1656003219177.jpg",
        "Price": "0.00",
        "File": "product-183.html"
    },
    "184": {
        "Name": "Acetate Jewelry 184",
        "Img": "images/202206/goods_img/184_G_1656006551346.jpg",
        "Price": "0.00",
        "File": "product-184.html"
    },
    "185": {
        "Name": "Acetate Jewelry 185",
        "Img": "images/202206/goods_img/185_G_1656007471587.jpg",
        "Price": "0.00",
        "File": "product-185.html"
    },
    "186": {
        "Name": "Acetate Jewelry 186",
        "Img": "images/202206/goods_img/186_G_1656010233976.jpg",
        "Price": "0.00",
        "File": "product-186.html"
    },
    "188": {
        "Name": "Acetate Jewelry 188",
        "Img": "images/202206/goods_img/188_G_1656011832514.jpg",
        "Price": "0.00",
        "File": "product-188.html"
    },
    "189": {
        "Name": "Acetate Jewelry 189",
        "Img": "images/202206/goods_img/189_P_1656013114623.jpg",
        "Price": "0.00",
        "File": "product-189.html"
    },
    "191": {
        "Name": "Acetate Jewelry 191",
        "Img": "images/202204/goods_img/191_P_1650911830427.jpg",
        "Price": "0.00",
        "File": "product-191.html"
    },
    "192": {
        "Name": "Acetate Jewelry 192",
        "Img": "images/202204/goods_img/192_P_1650913280066.jpg",
        "Price": "0.00",
        "File": "product-192.html"
    },
    "193": {
        "Name": "Acetate Jewelry 193",
        "Img": "images/202204/goods_img/193_P_1650913649549.jpg",
        "Price": "0.00",
        "File": "product-193.html"
    },
    "194": {
        "Name": "Acetate Jewelry 194",
        "Img": "images/202204/goods_img/194_P_1650914095298.jpg",
        "Price": "0.00",
        "File": "product-194.html"
    },
    "195": {
        "Name": "Acetate Jewelry 195",
        "Img": "images/202204/goods_img/195_P_1650915292994.jpg",
        "Price": "0.00",
        "File": "product-195.html"
    },
    "196": {
        "Name": "Acetate Jewelry 196",
        "Img": "images/202204/goods_img/196_P_1650915712431.jpg",
        "Price": "0.00",
        "File": "product-196.html"
    },
    "197": {
        "Name": "Acetate Jewelry 197",
        "Img": "images/202204/goods_img/197_P_1650915967947.jpg",
        "Price": "0.00",
        "File": "product-197.html"
    },
    "198": {
        "Name": "Acetate Jewelry 198",
        "Img": "images/202205/goods_img/198_P_1652749900227.jpg",
        "Price": "0.00",
        "File": "product-198.html"
    },
    "199": {
        "Name": "Acetate Jewelry 199",
        "Img": "images/202206/goods_img/199_P_1654908069045.jpg",
        "Price": "0.00",
        "File": "product-199.html"
    },
    "200": {
        "Name": "Acetate Jewelry 200",
        "Img": "images/202206/goods_img/200_P_1654910000020.jpg",
        "Price": "0.00",
        "File": "product-200.html"
    },
    "201": {
        "Name": "Acetate Jewelry 201",
        "Img": "images/202206/goods_img/201_P_1654912074254.jpg",
        "Price": "0.00",
        "File": "product-201.html"
    },
    "202": {
        "Name": "Acetate Jewelry 202",
        "Img": "images/202206/goods_img/202_P_1655053685523.jpg",
        "Price": "0.00",
        "File": "product-202.html"
    },
    "203": {
        "Name": "Acetate Jewelry 203",
        "Img": "images/202206/goods_img/203_P_1655056319175.jpg",
        "Price": "0.00",
        "File": "product-203.html"
    },
    "204": {
        "Name": "Acetate Jewelry 204",
        "Img": "images/202206/goods_img/204_P_1656111562079.jpg",
        "Price": "0.00",
        "File": "product-204.html"
    },
    "205": {
        "Name": "Acetate Jewelry 205",
        "Img": "images/202206/goods_img/205_P_1656120812480.jpg",
        "Price": "0.00",
        "File": "product-205.html"
    },
    "206": {
        "Name": "Acetate Jewelry 206",
        "Img": "images/202206/goods_img/206_P_1656121805288.jpg",
        "Price": "0.00",
        "File": "product-206.html"
    },
    "207": {
        "Name": "Acetate Jewelry 207",
        "Img": "images/202207/goods_img/207_P_1656631059129.jpg",
        "Price": "0.00",
        "File": "product-207.html"
    },
    "208": {
        "Name": "Acetate Jewelry 208",
        "Img": "images/202207/goods_img/208_P_1656633241238.jpg",
        "Price": "0.00",
        "File": "product-208.html"
    },
    "209": {
        "Name": "Acetate Jewelry 209",
        "Img": "images/202210/goods_img/209_P_1665622975339.jpg",
        "Price": "0.00",
        "File": "product-209.html"
    },
    "210": {
        "Name": "Acetate Jewelry 210",
        "Img": "images/202210/goods_img/210_P_1665623798315.jpg",
        "Price": "0.00",
        "File": "product-210.html"
    },
    "211": {
        "Name": "Acetate Jewelry 211",
        "Img": "images/202210/goods_img/211_P_1665626294295.jpg",
        "Price": "0.00",
        "File": "product-211.html"
    },
    "212": {
        "Name": "Acetate Jewelry 212",
        "Img": "images/202210/goods_img/212_P_1665683226514.jpg",
        "Price": "0.00",
        "File": "product-212.html"
    },
    "213": {
        "Name": "Acetate Jewelry 213",
        "Img": "images/202210/goods_img/213_P_1665685960820.jpg",
        "Price": "0.00",
        "File": "product-213.html"
    },
    "214": {
        "Name": "Acetate Jewelry 214",
        "Img": "images/202210/goods_img/214_P_1665688426924.jpg",
        "Price": "0.00",
        "File": "product-214.html"
    },
    "215": {
        "Name": "Acetate Jewelry 215",
        "Img": "images/202210/goods_img/215_G_1665690147461.jpg",
        "Price": "0.00",
        "File": "product-215.html"
    },
    "216": {
        "Name": "Acetate Jewelry 216",
        "Img": "images/202210/goods_img/216_G_1665705294549.jpg",
        "Price": "0.00",
        "File": "product-216.html"
    },
    "217": {
        "Name": "Acetate Jewelry 217",
        "Img": "images/202210/goods_img/217_G_1665708490053.jpg",
        "Price": "0.00",
        "File": "product-217.html"
    },
    "218": {
        "Name": "Acetate Jewelry 218",
        "Img": "images/202210/goods_img/218_G_1665784344339.jpg",
        "Price": "0.00",
        "File": "product-218.html"
    },
    "219": {
        "Name": "Acetate Jewelry 219",
        "Img": "images/202210/goods_img/219_P_1665786821012.jpg",
        "Price": "0.00",
        "File": "product-219.html"
    },
    "221": {
        "Name": "Acetate Jewelry 221",
        "Img": "images/202210/goods_img/221_P_1666058179597.jpg",
        "Price": "0.00",
        "File": "product-221.html"
    },
    "222": {
        "Name": "Acetate Jewelry 222",
        "Img": "images/202210/goods_img/222_P_1666118759433.jpg",
        "Price": "0.00",
        "File": "product-222.html"
    },
    "225": {
        "Name": "Round Irregular Pattern Acetate Earrings with S925 Silver Posts",
        "Img": "images/202305/goods_img/225_P_1684284248239.jpg",
        "Price": "0.00",
        "File": "product-225.html"
    },
    "226": {
        "Name": "G-Shape Acetate Earrings",
        "Img": "images/202305/goods_img/226_P_1684285310927.jpg",
        "Price": "0.00",
        "File": "product-226.html"
    },
    "228": {
        "Name": "Oval Striped Acetate Earrings",
        "Img": "images/202305/goods_img/228_P_1684348842667.png",
        "Price": "0.00",
        "File": "product-228.html"
    },
    "229": {
        "Name": "Round Geometric Acetate Earrings",
        "Img": "images/202305/goods_img/229_P_1684447689618.jpg",
        "Price": "0.00",
        "File": "product-229.html"
    },
    "236": {
        "Name": "Round Eco-Friendly Acetate Fiber Ring",
        "Img": "images/202404/goods_img/236_P_1712880175651.jpg",
        "Price": "0.00",
        "File": "product-236.html"
    },
    "242": {
        "Name": "Thick Band Acetate Ring",
        "Img": "images/202404/goods_img/242_P_1713132101631.jpg",
        "Price": "0.00",
        "File": "product-242.html"
    },
    "243": {
        "Name": "Boho Style Acetate Ring",
        "Img": "images/202404/goods_img/243_P_1713476311510.jpg",
        "Price": "0.00",
        "File": "product-243.html"
    },
    "244": {
        "Name": "Minimalist Acetate Ring",
        "Img": "images/202404/goods_img/244_P_1713569369710.jpg",
        "Price": "0.00",
        "File": "product-244.html"
    },
    "245": {
        "Name": "Wide Band Acetate Ring",
        "Img": "images/202404/goods_img/245_P_1713729411427.jpg",
        "Price": "0.00",
        "File": "product-245.html"
    },
    "246": {
        "Name": "Thick Acetate Bangle",
        "Img": "images/202404/goods_img/246_P_1713737296285.jpg",
        "Price": "0.00",
        "File": "product-246.html"
    },
    "247": {
        "Name": "Slim Acetate Bracelet",
        "Img": "images/202404/goods_img/247_P_1713746789534.jpg",
        "Price": "0.00",
        "File": "product-247.html"
    },
    "248": {
        "Name": "Multi-Layer Acetate Bracelet",
        "Img": "images/202404/goods_img/248_P_1713813603942.jpg",
        "Price": "0.00",
        "File": "product-248.html"
    },
    "249": {
        "Name": "Vintage Acetate Bangle Set",
        "Img": "images/202404/goods_img/249_P_1713981581722.jpg",
        "Price": "0.00",
        "File": "product-249.html"
    },
    "250": {
        "Name": "Geometric Acetate Bangle",
        "Img": "images/202404/goods_img/250_P_1714086197909.jpg",
        "Price": "0.00",
        "File": "product-250.html"
    },
    "254": {
        "Name": "Acetate Gel Pen - Luxury Black",
        "Img": "images/202511/goods_img/254_P_1763944704345.png",
        "Price": "0.00",
        "File": "product-254.html"
    },
    "255": {
        "Name": "Acetate Ballpoint Pen - Classic Blue",
        "Img": "themes/sisso/images/no_picture.gif",
        "Price": "0.00",
        "File": "product-255.html"
    }
};

function requireLogin(feature) {
        _authOpen('login');
        if (feature) {
            var box = document.querySelector('._auth_error');
            if (box) {
                box.textContent = '请先登录后才能' + feature;
                box.style.display = 'block';
            }
        }
        return false;
    }

    function hookCartAndFavorite() {
        var oldAddToCart = window.addToCart;
        var oldAddToCart2 = window.addToCart2;
        var oldCollect = window.collect;
        
        // 加入购物车（同时暴露 _authAddToCart 供 common.js 调用）
        window.addToCart = function(goodsId, specId, specName, qty) {
            if (!isLoggedIn()) return requireLogin('加入购物车');
            // 调用 cart.html 的 _cartAdd（如果已定义），否则自己存
            if (window._cartAdd) {
                window._cartAdd(goodsId, specId, specName, qty || 1);
            } else {
                // 直接写入 localStorage（简易版）
                _simpleCartAdd(goodsId, specId, specName, qty || 1);
            }
            _authToast('已加入购物车 ✓');
            return false;
        };
        window._authAddToCart = window.addToCart;
        
        // 立即购买（同时暴露 _authAddToCart2 供 common.js 调用）
        window.addToCart2 = function(goodsId, specId, specName, qty) {
            if (!isLoggedIn()) return requireLogin('立即购买');
            if (window._cartAdd) {
                window._cartAdd(goodsId, specId, specName, qty || 1);
            } else {
                _simpleCartAdd(goodsId, specId, specName, qty || 1);
            }
            setTimeout(function() { location.href = 'cart.html'; }, 400);
            return false;
        };
        window._authAddToCart2 = window.addToCart2;
        
        // 加入收藏（暴露为 _authCollect 供 themes/sisso/js/common.js 调用）
        window._authCollect = function(goodsId) {
            if (!isLoggedIn()) return requireLogin('加入收藏夹');
            var user = JSON.parse(localStorage.getItem('_auth_user') || 'null');
            if (!user) return requireLogin('加入收藏夹');
            // 1. 先查 PRODUCT_DB
            var p = PRODUCT_DB[String(goodsId)] || _getProductById(goodsId);
            if (!p) { _authToast('收藏失败：找不到商品 #' + goodsId); return false; }
            // 保存到收藏
            var favs = JSON.parse(localStorage.getItem('_fav_' + user.email) || '[]');
            // 去重
            for (var i = 0; i < favs.length; i++) {
                if (favs[i].Id === String(goodsId)) {
                    _authToast('该商品已在收藏夹中');
                    return false;
                }
            }
            favs.push({ Id: String(goodsId), Name: p.Name, Img: p.Img, Price: p.Price, File: p.File });
            localStorage.setItem('_fav_' + user.email, JSON.stringify(favs));
            _authToast('已加入收藏夹 ⭐');
            // 视觉反馈：让图标 active
            var el = document.querySelector('.btn-like');
            if (el) el.classList.add('active');
            return false;
        };
        
        // 同时暴露为 window.collect（auth-modal.js 先加载，会被后面的 common.js 覆盖）
        window.collect = window._authCollect;
        
        // 购物车链接 → 指向 cart.html
        var cartLinks = document.querySelectorAll('a[href*="cart"], a[href*="goods.php?act=cart"]');
        cartLinks.forEach(function(a) {
            if (!a._cartPatched) {
                a.href = 'cart.html';
                a._cartPatched = true;
            }
        });
    }

    // 简易版加购物车（从 DOM 完整提取商品信息，统一格式）
    function _simpleCartAdd(goodsId, specId, specName, qty) {
        // —— 正确的 cart key：按用户隔离，和 cart.html / common.js / user.html 一致 ——
        var u = null;
        try { u = JSON.parse(localStorage.getItem('_auth_user') || 'null'); } catch(e) {}
        var cartKey = '_cart_' + (u && u.email ? u.email : 'guest');
        
        // 兼容旧数据迁移
        if (!localStorage.getItem(cartKey) && localStorage.getItem('_cart')) {
            localStorage.setItem(cartKey, localStorage.getItem('_cart'));
        }
        
        var cart = JSON.parse(localStorage.getItem(cartKey) || '[]');
        
        // —— 从 DOM 完整提取商品信息（和 common.js 的 addToCart 保持一致）——
        var p = _getProductById(goodsId);
        
        // 规格名：如果没传，从颜色选择器提取
        var finalSpecName = specName || '默认规格';
        if (!specName) {
            var checkedRadio = document.querySelector('.Specifications input[type=radio]:checked');
            if (checkedRadio) {
                var parentLi = checkedRadio.closest('li');
                if (parentLi) {
                    finalSpecName = parentLi.getAttribute('title') || 
                                    parentLi.querySelector('span')?.textContent?.trim() || 
                                    checkedRadio.name || '默认规格';
                }
            }
        }
        
        // 数量：如果没传，从数量输入框拿
        var finalQty = parseInt(qty) || 1;
        if (!qty) {
            var qtyInput = document.querySelector('input[name=number], input[name=goods_number], #ECS_GOODS_NUMBER, #number');
            if (qtyInput) finalQty = parseInt(qtyInput.value) || 1;
        }
        
        // 统一 key 格式：goodsId_specName
        var key = String(goodsId) + '_' + finalSpecName;
        
        var found = cart.find(function(c) { return c.key === key; });
        if (found) {
            found.qty += finalQty;
        } else {
            cart.push({
                key: key,
                goodsId: goodsId,
                specId: specId || 0,
                specName: finalSpecName,
                name: p.Name,
                img: p.Img,
                price: p.Price,
                file: p.File,
                qty: finalQty,
                checked: true
            });
        }
        
        localStorage.setItem(cartKey, JSON.stringify(cart));
        
        // 触发 cart.html 的更新
        try { if (typeof updateCartCount === 'function') updateCartCount(); } catch(e) {}
    }

    // 从页面查找产品信息（DOM 优先，PRODUCT_DB 做兜底）
    function _getProductById(goodsId) {
        var idStr = String(goodsId);
        
        // —— 第一优先：DOM 完整提取（最准确）——
        var name = '';
        var nameH2 = document.querySelector('.pro-info h2.fnt28, .pro-info h2');
        if (nameH2) {
            var clone = nameH2.cloneNode(true);
            clone.querySelectorAll('span, i').forEach(function(el){ el.remove(); });
            name = clone.textContent.trim();
        }
        if (!name) {
            var h2 = document.querySelector('.detail-box h2.fnt28');
            if (h2) name = h2.textContent.trim();
        }
        
        // 价格
        var price = 0;
        var priceEl = document.getElementById('ECS_GOODS_AMOUNT');
        if (!priceEl) priceEl = document.querySelector('.pro-info .price, .ECS_GOODS_AMOUNT, .goods-price');
        if (priceEl) price = parseFloat((priceEl.textContent || '').replace(/[^\d.]/g, '')) || 0;
        
        // 主图：只在主商品 gallery 区域内找（避免匹配"同类别推荐"等区域）
        var img = '';
        // 1. galleryThumbs 缩略图（最靠谱，只主商品有）
        var thumbs = document.querySelector('.galleryThumbs .swiper-slide:first-child img');
        if (thumbs) img = thumbs.getAttribute('src') || thumbs.src || '';
        // 2. galleryImg 里第一个大图 a 的 href
        if (!img) {
            var bigLink = document.querySelector('.galleryImg .swiper-slide:first-child a[href*="goods_img"][href*="_P_"]');
            if (bigLink) img = bigLink.getAttribute('href') || '';
        }
        // 3. galleryImg 里第一个 img 的 src
        if (!img) {
            var bigImg = document.querySelector('.galleryImg .swiper-slide:first-child img');
            if (bigImg) img = bigImg.getAttribute('src') || bigImg.src || '';
        }
        
        // —— 第二优先：PRODUCT_DB 兜底（仅当 DOM 提取不到或值无效时用）——
        if ((!name || name === '商品 #' + goodsId || name.length < 2) && 
            typeof PRODUCT_DB !== 'undefined' && PRODUCT_DB && PRODUCT_DB[idStr]) {
            var db = PRODUCT_DB[idStr];
            if (!name || !name.trim()) name = db.Name;
            if (!price || price === 0) price = parseFloat(db.Price) || 0;
            if (!img) img = db.Img;
        }
        
        // 最后的兜底
        if (!name) name = '商品 #' + goodsId;
        if (!price || price === 0) price = 99;
        if (!img) img = 'images/no_picture.gif';
        
        return {
            Name: name,
            Img: img,
            Price: price,
            File: 'product-' + goodsId + '.html'
        };
    }

    // ========== 初始化 ==========
    function init() {
        bindUserIcon();
        hookCartAndFavorite();
        
        // 延迟 hook 等待外部函数加载
        setTimeout(hookCartAndFavorite, 500);
        setTimeout(hookCartAndFavorite, 1500);
        
        // 检查是否已登录 - 更新页面状态
        var userRaw = localStorage.getItem('_auth_user');
        if (userRaw) {
            try {
                var u = JSON.parse(userRaw);
                var name = u.username || u.email;
                
                // 1. 顶部欢迎栏 "登录/注册" → 用户名 [退出]
                var topLinks = document.querySelectorAll('.top_r a');
                topLinks.forEach(function(a) {
                    var text = a.textContent.trim();
                    if (text === '登录' || text === '登陆' || text === '注册') {
                        a.textContent = name + '  [退出]';
                        a.onclick = function(e) {
                            e.preventDefault();
                            if (confirm('确定要退出登录吗？')) {
                                localStorage.removeItem('_auth_user');
                                location.reload();
                            }
                        };
                    }
                });
                
                // 2. header 用户图标 → 指向 user.html
                var userIcons = document.querySelectorAll('a .icon-user');
                userIcons.forEach(function(el) {
                    var a = el.closest('a');
                    if (a && !a._authPatched) {
                        a.href = 'user.html';
                        a.title = '你好，' + name;
                        a._authPatched = true;
                    }
                });
            } catch(e) {}
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
