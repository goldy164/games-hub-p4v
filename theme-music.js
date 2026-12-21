/* GameHub - Theme Switcher (New PS4 UI vs Classic Old) + Looping Background Music */
(function () {
    var THEME_KEY = 'gamehub_theme';
    var MUSIC_ON_KEY = 'gamehub_music_on';
    var MUSIC_TIME_KEY = 'gamehub_music_time';
    var AUDIO_SRC = 'bg-music.mp3';

    // 1. Apply saved theme as early as possible
    function getThemeLink() {
        return document.querySelector('link[href*="ps4-ui.css"]');
    }

    function applyTheme(theme) {
        var link = getThemeLink();
        if (link) {
            link.disabled = (theme === 'old');
        }
        document.documentElement.setAttribute('data-gamehub-theme', theme);
        try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
        updateThemeBtn(theme);
    }

    var savedTheme = null;
    try { savedTheme = localStorage.getItem(THEME_KEY); } catch (e) {}
    if (savedTheme === 'old') {
        applyTheme('old');
    } else if (savedTheme === 'new') {
        applyTheme('new');
    }

    // 2. Persistent looping background audio
    var audio = new Audio(AUDIO_SRC);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0.4;

    var musicOn = true;
    try {
        var storedMusic = localStorage.getItem(MUSIC_ON_KEY);
        if (storedMusic === 'false') musicOn = false;
        var savedTime = parseFloat(sessionStorage.getItem(MUSIC_TIME_KEY) || '0');
        if (!isNaN(savedTime) && savedTime > 0) {
            audio.addEventListener('loadedmetadata', function () {
                try {
                    if (savedTime < audio.duration) audio.currentTime = savedTime;
                } catch (e) {}
            }, { once: true });
        }
    } catch (e) {}

    function saveTime() {
        try {
            if (!audio.paused) {
                sessionStorage.setItem(MUSIC_TIME_KEY, String(audio.currentTime || 0));
            }
        } catch (e) {}
    }

    setInterval(saveTime, 1000);
    window.addEventListener('beforeunload', saveTime);
    window.addEventListener('pagehide', saveTime);

    function tryPlay() {
        if (!musicOn) return;
        var p = audio.play();
        if (p && typeof p.catch === 'function') {
            p.catch(function () {
                // Autoplay blocked until first user click/tap
                var unlock = function () {
                    if (musicOn && audio.paused) {
                        audio.play().catch(function () {});
                    }
                    document.removeEventListener('click', unlock);
                    document.removeEventListener('touchstart', unlock);
                };
                document.addEventListener('click', unlock, { passive: true });
                document.addEventListener('touchstart', unlock, { passive: true });
            });
        }
        updateMusicBtn();
    }

    // 3. Build floating bottom-left controls + first-visit theme selector modal
    var musicBtn = null;
    var themeBtn = null;

    function updateMusicBtn() {
        if (!musicBtn) return;
        musicBtn.textContent = musicOn ? '🔊' : '🔇';
        musicBtn.title = musicOn ? 'إيقاف الصوت' : 'تشغيل الصوت';
    }

    function updateThemeBtn(t) {
        if (!themeBtn) return;
        themeBtn.textContent = (t === 'old') ? '🎨 الجديد' : '🎨 القديم';
        themeBtn.title = 'التبديل بين التصميم الجديد والقديم';
    }

    function injectControls() {
        var bar = document.createElement('div');
        bar.id = 'gh-floating-bar';
        bar.style.cssText = 'position:fixed;bottom:16px;left:16px;z-index:9999;display:flex;gap:8px;align-items:center;direction:rtl;';

        musicBtn = document.createElement('button');
        musicBtn.type = 'button';
        musicBtn.style.cssText = 'background:rgba(5,16,42,0.85);color:#fff;border:1px solid rgba(110,185,255,0.45);border-radius:999px;padding:8px 14px;cursor:pointer;font-size:0.9rem;font-family:inherit;box-shadow:0 6px 18px rgba(0,0,0,0.4);';
        musicBtn.onclick = function (e) {
            e.stopPropagation();
            musicOn = !musicOn;
            try { localStorage.setItem(MUSIC_ON_KEY, String(musicOn)); } catch (err) {}
            if (musicOn) {
                audio.play().catch(function () {});
            } else {
                audio.pause();
            }
            updateMusicBtn();
        };

        themeBtn = document.createElement('button');
        themeBtn.type = 'button';
        themeBtn.style.cssText = 'background:rgba(5,16,42,0.85);color:#fff;border:1px solid rgba(110,185,255,0.45);border-radius:999px;padding:8px 14px;cursor:pointer;font-size:0.85rem;font-weight:bold;font-family:inherit;box-shadow:0 6px 18px rgba(0,0,0,0.4);';
        themeBtn.onclick = function (e) {
            e.stopPropagation();
            var current = (getThemeLink() && getThemeLink().disabled) ? 'old' : 'new';
            applyTheme(current === 'old' ? 'new' : 'old');
        };

        bar.appendChild(musicBtn);
        bar.appendChild(themeBtn);
        document.body.appendChild(bar);

        updateMusicBtn();
        updateThemeBtn(savedTheme === 'old' ? 'old' : 'new');
    }

    function showThemePickerModal() {
        var overlay = document.createElement('div');
        overlay.id = 'gh-theme-modal';
        overlay.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;z-index:10000;background:rgba(2,8,28,0.88);display:flex;align-items:center;justify-content:center;padding:20px;direction:rtl;font-family:"Segoe UI",Tahoma,Arial,sans-serif;';

        overlay.innerHTML =
            '<div style="background:rgba(8,24,58,0.96);border:1px solid rgba(110,185,255,0.45);border-radius:20px;padding:34px 28px;max-width:480px;width:100%;text-align:center;color:#f5f9ff;box-shadow:0 24px 60px rgba(0,0,0,0.65);">' +
                '<div style="font-size:2.4rem;margin-bottom:10px;">🎮</div>' +
                '<h2 style="margin:0 0 10px 0;font-size:1.6rem;color:#ffffff;">مرحباً بك في GameHub</h2>' +
                '<p style="margin:0 0 24px 0;color:#b3c8e6;font-size:1rem;line-height:1.6;">اختر التصميم الذي تفضله للموقع (تقدر تغيّره في أي وقت من الزر أسفل الشاشة):</p>' +
                '<div style="display:flex;flex-direction:column;gap:12px;">' +
                    '<button id="ghPickNew" type="button" style="background:linear-gradient(135deg,#0070d1,#00a2ff);color:#fff;border:1px solid rgba(255,255,255,0.35);border-radius:999px;padding:14px 22px;font-size:1.05rem;font-weight:bold;cursor:pointer;font-family:inherit;box-shadow:0 8px 24px rgba(0,112,209,0.45);">✨ التصميم الجديد (PS4 Console UI)</button>' +
                    '<button id="ghPickOld" type="button" style="background:rgba(17,24,39,0.9);color:#f3f4f6;border:1px solid rgba(156,163,175,0.4);border-radius:999px;padding:13px 22px;font-size:1rem;font-weight:bold;cursor:pointer;font-family:inherit;">🖤 التصميم القديم (الكلاسيكي)</button>' +
                '</div>' +
                '<p style="margin:18px 0 0 0;color:#9bd0ff;font-size:0.85rem;">🎵 الموسيقى الخلفية ستعمل تلقائياً في التصميمين</p>' +
            '</div>';

        document.body.appendChild(overlay);

        document.getElementById('ghPickNew').onclick = function () {
            applyTheme('new');
            overlay.remove();
            tryPlay();
        };
        document.getElementById('ghPickOld').onclick = function () {
            applyTheme('old');
            overlay.remove();
            tryPlay();
        };
    }

    function init() {
        injectControls();
        var isHome = /(?:^|\/)(?:index\.html)?$/i.test(window.location.pathname);
        if (!savedTheme && isHome) {
            showThemePickerModal();
        } else {
            tryPlay();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
