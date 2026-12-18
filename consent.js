/* Krida website — analytics consent for every page outside /commandhq and /crystalroom
 * (those two have their own copy of the same logic). Added 18 Dec 2026.
 *
 * - Google Consent Mode v2 defaults: analytics denied for EEA/UK/CH visitors
 *   (Google applies this by visitor IP), granted elsewhere. Ads storage is
 *   always denied: this site runs no ads.
 * - Visitors whose browser time zone is in Europe see a banner, and Google
 *   Analytics is NOT loaded until they choose "Accept".
 * - Everyone else gets analytics by default and can opt out any time from
 *   the "Cookie settings" link in the footer.
 * - The choice is remembered for 12 months (localStorage), then asked again.
 *   It uses the same key as the CommandHQ pages, so one choice covers all of kridallc.com.
 * - ?internal=on marks this browser as ours (traffic_type=internal, filtered out in GA).
 *
 * Script tag options:
 *   data-privacy="/mathsdash/privacy/#website"   link shown in the banner
 *   data-banner="off"                            redirect pages: never show a banner or a link
 */
(function () {
  var GA_ID = 'G-F8CX00NGGY';
  var KEY = 'chq-consent-v1';
  var MAX_AGE = 365 * 24 * 60 * 60 * 1000;
  var REGIONS = ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU',
                 'MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH'];

  var me = document.currentScript;
  var privacyUrl = (me && me.getAttribute('data-privacy')) || '';
  var bannerOff = !!(me && me.getAttribute('data-banner') === 'off');

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  var denyAll = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  gtag('consent', 'default', Object.assign({ analytics_storage: 'denied', region: REGIONS, wait_for_update: 500 }, denyAll));
  gtag('consent', 'default', Object.assign({ analytics_storage: 'granted' }, denyAll));

  var tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  var inEurope = /^Europe\//.test(tz) || /^Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)$/.test(tz);

  function readChoice() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (raw && (raw.v === 'granted' || raw.v === 'denied') && Date.now() - raw.t < MAX_AGE) return raw.v;
    } catch (e) {}
    return null;
  }
  function saveChoice(v) {
    try { localStorage.setItem(KEY, JSON.stringify({ v: v, t: Date.now() })); } catch (e) {}
  }

  var IKEY = 'krida-internal';
  try {
    var m = /[?&]internal=(on|off)\b/.exec(location.search);
    if (m) { if (m[1] === 'on') localStorage.setItem(IKEY, '1'); else localStorage.removeItem(IKEY); }
  } catch (e) {}
  function internal() { try { return localStorage.getItem(IKEY) === '1'; } catch (e) { return false; } }

  var loaded = false;
  function loadGA() {
    if (loaded) return;
    loaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID, internal() ? { traffic_type: 'internal' } : {});
  }
  function clearGaCookies() {
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^_ga/.test(name)) return;
      var host = location.hostname;
      ['', '; domain=' + host, '; domain=.' + host.replace(/^www\./, '')].forEach(function (d) {
        document.cookie = name + '=; Max-Age=0; path=/' + d;
      });
    });
  }

  var choice = readChoice();
  // Global Privacy Control: treat the browser's GPC signal as an opt-out unless the visitor later chooses Accept.
  var gpc = false; try { gpc = navigator.globalPrivacyControl === true; } catch (e) {}
  if (!choice && gpc) choice = 'denied';
  if (choice === 'granted') { gtag('consent', 'update', { analytics_storage: 'granted' }); loadGA(); }
  else if (choice === 'denied') { gtag('consent', 'update', { analytics_storage: 'denied' }); }
  else if (!inEurope) { loadGA(); }

  if (bannerOff) return;

  /* ---------- Banner ---------- */
  var css = ''
    + '.kr-consent{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:100001;box-sizing:border-box;width:min(640px,calc(100% - 32px));'
    + 'background:#14151f;border:1px solid rgba(255,255,255,0.22);border-radius:14px;padding:1rem 1.15rem;'
    + 'box-shadow:0 20px 60px rgba(0,0,0,0.55);color:#f1f3f9;font-family:-apple-system,BlinkMacSystemFont,"DM Sans",system-ui,sans-serif;'
    + 'display:flex;gap:1rem;align-items:center;flex-wrap:wrap;text-align:left;animation:krIn .3s ease}'
    + '.kr-consent p{flex:1 1 280px;margin:0;font-size:.84rem;line-height:1.55;color:#c3c8d8;text-align:left}'
    + '.kr-consent p strong{color:#fff;font-weight:600}'
    + '.kr-consent a{color:#fff;text-decoration:underline}'
    + '.kr-consent .kr-btns{display:flex;gap:.5rem;flex:0 0 auto}'
    + '.kr-consent button{font:600 .72rem/1 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;text-transform:uppercase;letter-spacing:.05em;'
    + 'min-height:44px;padding:.8rem 1.2rem;border-radius:9px;cursor:pointer;border:1.5px solid #fff;transition:background .18s,color .18s}'
    + '.kr-consent .kr-accept{background:#fff;color:#14151f}.kr-consent .kr-accept:hover{background:#dfe3ee;border-color:#dfe3ee}'
    + '.kr-consent .kr-decline{background:transparent;color:#fff}.kr-consent .kr-decline:hover{background:rgba(255,255,255,.12)}'
    + '.kr-consent button:focus-visible{outline:2px solid #8ab4ff;outline-offset:2px}'
    + '.kr-consent-link{text-align:center;margin:1.5rem 0;font-size:.75rem;opacity:.7}.kr-consent-link a{color:inherit}'
    + '@keyframes krIn{from{opacity:0;transform:translate(-50%,12px)}to{opacity:1;transform:translate(-50%,0)}}'
    + '@media (max-width:520px){.kr-consent .kr-btns{width:100%}.kr-consent button{flex:1}}'
    + '@media (prefers-reduced-motion:reduce){.kr-consent{animation:none}}';
  function addCss() {
    if (document.getElementById('krConsentCss')) return;
    var st = document.createElement('style'); st.id = 'krConsentCss'; st.textContent = css; document.head.appendChild(st);
  }

  function showBanner() {
    if (document.getElementById('krConsent')) return;
    addCss();
    var current = readChoice();
    var box = document.createElement('div');
    box.className = 'kr-consent'; box.id = 'krConsent';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-live', 'polite'); box.setAttribute('aria-label', 'Cookie preferences');
    box.innerHTML = '<p><strong>Analytics cookies?</strong> We use Google Analytics to see how visitors use this website. '
      + 'The site works the same either way.'
      + (privacyUrl ? ' <a href="' + privacyUrl + '">Privacy policy</a>' : '')
      + (current ? ' · Current choice: ' + (current === 'granted' ? 'accepted' : 'declined') : '') + '</p>'
      + '<div class="kr-btns"><button type="button" class="kr-decline">Decline</button>'
      + '<button type="button" class="kr-accept">Accept</button></div>';
    document.body.appendChild(box);
    box.querySelector('.kr-accept').addEventListener('click', function () {
      saveChoice('granted'); gtag('consent', 'update', { analytics_storage: 'granted' }); loadGA(); box.remove();
    });
    box.querySelector('.kr-decline').addEventListener('click', function () {
      saveChoice('denied'); gtag('consent', 'update', { analytics_storage: 'denied' }); clearGaCookies(); box.remove();
    });
  }
  window.crOpenConsent = showBanner;

  function wire() {
    var links = document.querySelectorAll('[data-consent-open]');
    if (!links.length) {
      // Pages without a footer link (e.g. /links/) get a small one at the end of the page.
      addCss();
      var p = document.createElement('p'); p.className = 'kr-consent-link';
      p.innerHTML = '<a href="#cookie-settings" data-consent-open>Cookie settings</a>';
      document.body.appendChild(p);
      links = document.querySelectorAll('[data-consent-open]');
    }
    links.forEach(function (el) {
      el.addEventListener('click', function (e) { e.preventDefault(); showBanner(); });
    });
    if (!choice && inEurope) showBanner();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();
})();
