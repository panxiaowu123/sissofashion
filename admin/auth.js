/* ============ 后台认证模块（纯前端 localStorage） ============ */
(function() {
    'use strict';

    var CRED_KEY = '_admin_credentials';
    var SESSION_KEY = '_admin_session';
    var TOKEN_KEY = '_admin_token';

    // 默认凭据（首次使用时写入 localStorage）
    var DEFAULT_CREDS = { username: 'manager', password: 'manager2022' };

    function initCreds() {
        try {
            var raw = localStorage.getItem(CRED_KEY);
            if (!raw) {
                localStorage.setItem(CRED_KEY, JSON.stringify(DEFAULT_CREDS));
            }
        } catch (e) {
            // fallback
        }
    }

    function getCreds() {
        try {
            var raw = localStorage.getItem(CRED_KEY);
            if (!raw) { initCreds(); raw = localStorage.getItem(CRED_KEY); }
            return JSON.parse(raw);
        } catch (e) {
            return DEFAULT_CREDS;
        }
    }

    function generateToken() {
        return 't_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    function login(username, password, remember) {
        initCreds();
        var creds = getCreds();
        var uname = (username || '').trim();
        var pwd = (password || '');

        if (!creds || !creds.username || !creds.password) {
            return { success: false, message: '系统错误：凭据未初始化' };
        }

        if (uname !== creds.username || pwd !== creds.password) {
            return { success: false, message: '账号或密码错误，请检查后重试' };
        }

        var token = generateToken();
        var session = {
            username: uname,
            token: token,
            loginTime: Date.now(),
            lastActive: Date.now(),
            remember: !!remember
        };

        try {
            var storage = remember ? localStorage : sessionStorage;
            storage.setItem(SESSION_KEY, JSON.stringify(session));
            storage.setItem(TOKEN_KEY, token);
            // 始终存 username
            localStorage.setItem('_admin_user', uname);
        } catch (e) {}

        return { success: true, message: '登录成功' };
    }

    function checkSession() {
        try {
            var raw = null;
            try { raw = localStorage.getItem(SESSION_KEY); } catch(e) {}
            if (!raw) { try { raw = sessionStorage.getItem(SESSION_KEY); } catch(e) {} }
            if (!raw) return false;

            var session = JSON.parse(raw);
            if (!session || !session.token || !session.username) return false;

            // 检查 12 小时超时
            var now = Date.now();
            if (session.remember) {
                // 记住我 - 7 天有效
                if (now - session.loginTime > 7 * 24 * 3600 * 1000) { clearSession(); return false; }
            } else {
                // 默认 12 小时
                if (now - session.loginTime > 12 * 3600 * 1000) { clearSession(); return false; }
            }
            // 更新活跃时间
            session.lastActive = now;
            try {
                var storage = session.remember ? localStorage : sessionStorage;
                storage.setItem(SESSION_KEY, JSON.stringify(session));
            } catch(e) {}
            return true;
        } catch (e) {
            return false;
        }
    }

    function clearSession() {
        try { localStorage.removeItem(SESSION_KEY); } catch(e) {}
        try { localStorage.removeItem(TOKEN_KEY); } catch(e) {}
        try { sessionStorage.removeItem(SESSION_KEY); } catch(e) {}
        try { sessionStorage.removeItem(TOKEN_KEY); } catch(e) {}
    }

    function logout() {
        clearSession();
    }

    function getCurrentUser() {
        try {
            var raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
            if (raw) {
                var s = JSON.parse(raw);
                return { username: s.username, loginTime: s.loginTime, lastActive: s.lastActive };
            }
        } catch (e) {}
        return null;
    }

    function changePassword(oldPwd, newPwd) {
        if (!oldPwd || !newPwd) {
            return { success: false, message: '旧密码和新密码都不能为空' };
        }
        if (newPwd.length < 6) {
            return { success: false, message: '新密码长度不能少于 6 位' };
        }
        if (oldPwd === newPwd) {
            return { success: false, message: '新密码不能与旧密码相同' };
        }
        initCreds();
        var creds = getCreds();
        if (oldPwd !== creds.password) {
            return { success: false, message: '旧密码不正确' };
        }
        creds.password = newPwd;
        try {
            localStorage.setItem(CRED_KEY, JSON.stringify(creds));
            return { success: true, message: '密码修改成功，请重新登录' };
        } catch (e) {
            return { success: false, message: '保存失败' };
        }
    }

    function resetCredentials(username, password) {
        // 重置为指定凭据
        localStorage.setItem(CRED_KEY, JSON.stringify({ username: username, password: password }));
    }

    window.AdminAuth = {
        DEFAULT_CREDS: DEFAULT_CREDS,
        initCreds: initCreds,
        login: login,
        checkSession: checkSession,
        logout: logout,
        clearSession: clearSession,
        getCurrentUser: getCurrentUser,
        changePassword: changePassword,
        resetCredentials: resetCredentials
    };

    // 立即初始化凭据（如果不存在则写入默认）
    initCreds();
})();
