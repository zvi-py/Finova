/**
 * Finova — Theme-Matched Verify You Are Human Gate
 * Copyright (c) 2026 Zaveriya. All Rights Reserved.
 */
(function () {
  'use strict';

  var FLAG_COOKIE = 'finova_hv=1';
  var SESSION_KEY = 'finova_human_verified_until';

  try {
    var ua = (navigator && navigator.userAgent) || '';
    if (/LinkedInBot|Twitterbot|WhatsApp|TelegramBot|Discordbot|Slackbot/i.test(ua)) {
      return;
    }
  } catch (e) {}

  function isVerified() {
    try {
      if (document.cookie && document.cookie.indexOf(FLAG_COOKIE) !== -1) {
        return true;
      }
    } catch (e) {}
    try {
      var until = Number(sessionStorage.getItem(SESSION_KEY) || '0');
      if (until > Date.now()) return true;
    } catch (e) {}
    return false;
  }

  if (isVerified()) return;

  var style = document.createElement('style');
  style.id = 'zavi-human-gate-style';
  style.textContent = [
    'html.zavi-human-locked, body.zavi-human-locked { overflow: hidden !important; height: 100% !important; }',
    '#zavi-human-gate { position: fixed !important; inset: 0 !important; z-index: 2147483647 !important; background: linear-gradient(135deg, rgba(247, 239, 233, 0.92) 0%, rgba(237, 224, 212, 0.90) 55%, rgba(230, 204, 178, 0.92) 100%) !important; backdrop-filter: blur(24px) saturate(140%) !important; -webkit-backdrop-filter: blur(24px) saturate(140%) !important; display: flex !important; align-items: center !important; justify-content: center !important; padding: 20px !important; font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif !important; }',
    '#zavi-human-card { width: 100% !important; max-width: 400px !important; border-radius: 18px !important; border: 1px solid rgba(63, 46, 46, 0.14) !important; background: rgba(255, 255, 255, 0.78) !important; backdrop-filter: blur(28px) saturate(145%) !important; -webkit-backdrop-filter: blur(28px) saturate(145%) !important; padding: 28px 24px 24px !important; box-shadow: 0 24px 60px rgba(63, 46, 46, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.85) !important; color: #3F2E2E !important; text-align: left !important; }',
    '.zavi-hg-top { display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 10px !important; margin-bottom: 18px !important; }',
    '.zavi-hg-brand { font-family: "Cormorant Garamond", Georgia, serif !important; font-size: 18px !important; font-weight: 600 !important; color: #3F2E2E !important; letter-spacing: -0.01em !important; }',
    '.zavi-hg-pill { font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace !important; font-size: 9.5px !important; letter-spacing: 0.12em !important; text-transform: uppercase !important; color: #E16E4A !important; border: 1px solid rgba(225, 110, 74, 0.28) !important; background: rgba(225, 110, 74, 0.10) !important; padding: 3px 9px !important; border-radius: 999px !important; }',
    '#zavi-human-title { margin: 0 0 8px !important; font-family: "Cormorant Garamond", Georgia, serif !important; font-size: 25px !important; font-weight: 600 !important; color: #3F2E2E !important; letter-spacing: -0.015em !important; line-height: 1.2 !important; }',
    '#zavi-human-desc { margin: 0 0 20px !important; font-size: 13.5px !important; color: rgba(63, 46, 46, 0.68) !important; line-height: 1.55 !important; }',
    '#zavi-human-btn { width: 100% !important; padding: 13px 16px !important; border-radius: 12px !important; border: 1px solid rgba(63, 46, 46, 0.16) !important; background: rgba(255, 255, 255, 0.66) !important; color: #3F2E2E !important; display: flex !important; align-items: center !important; gap: 12px !important; font-size: 14px !important; font-weight: 600 !important; cursor: pointer !important; transition: background 0.15s ease, border-color 0.15s ease !important; }',
    '#zavi-human-btn:hover { background: rgba(225, 110, 74, 0.10) !important; border-color: #E16E4A !important; }',
    '#zavi-human-box { width: 21px !important; height: 21px !important; border-radius: 6px !important; border: 1.5px solid #E16E4A !important; background: #FFFFFF !important; display: flex !important; align-items: center !important; justify-content: center !important; flex-shrink: 0 !important; color: #FFFFFF !important; font-size: 13px !important; font-weight: 800 !important; }',
    '#zavi-human-box.done { background: #E16E4A !important; border-color: #E16E4A !important; }',
    '#zavi-human-status { margin-top: 10px !important; font-size: 12px !important; color: #E16E4A !important; min-height: 16px !important; text-align: center !important; }',
    '#zavi-human-footer { margin-top: 16px !important; padding-top: 12px !important; border-top: 1px solid rgba(63, 46, 46, 0.14) !important; font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace !important; font-size: 9.5px !important; letter-spacing: 0.08em !important; text-transform: uppercase !important; color: rgba(63, 46, 46, 0.48) !important; text-align: center !important; }'
  ].join('\n');
  (document.head || document.documentElement).appendChild(style);
  document.documentElement.classList.add('zavi-human-locked');

  function mountGate() {
    if (!document.body || document.getElementById('zavi-human-gate') || isVerified()) return;
    var overlay = document.createElement('div');
    overlay.id = 'zavi-human-gate';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Verify You Are Human');
    overlay.innerHTML =
      '<div id="zavi-human-card">' +
        '<div class="zavi-hg-top">' +
          '<span class="zavi-hg-brand">Finova</span>' +
          '<span class="zavi-hg-pill">Human Verification</span>' +
        '</div>' +
        '<div id="zavi-human-title">Verify You Are Human</div>' +
        '<p id="zavi-human-desc">Tap once below to continue to Finova.</p>' +
        '<button type="button" id="zavi-human-btn">' +
          '<span id="zavi-human-box" aria-hidden="true"></span>' +
          '<span id="zavi-human-label">I am human &mdash; Continue</span>' +
        '</button>' +
        '<div id="zavi-human-status" role="alert"></div>' +
        '<div id="zavi-human-footer">Copyright (c) 2026 Zaveriya. All Rights Reserved.</div>' +
      '</div>';
    document.body.appendChild(overlay);

    var btn = document.getElementById('zavi-human-btn');
    var box = document.getElementById('zavi-human-box');
    var label = document.getElementById('zavi-human-label');
    var statusEl = document.getElementById('zavi-human-status');

    btn.addEventListener('click', function (ev) {
      if (!ev.isTrusted || navigator.webdriver) {
        statusEl.textContent = 'Please tap manually to continue.';
        return;
      }
      btn.disabled = true;
      box.classList.add('done');
      box.textContent = '\u2713';
      label.textContent = 'Opening Finova...';
      try {
        sessionStorage.setItem(SESSION_KEY, String(Date.now() + 1800 * 1000));
        document.cookie = FLAG_COOKIE + '; Path=/; SameSite=Lax; Max-Age=1800';
      } catch (e) {}
      setTimeout(function () {
        document.documentElement.classList.remove('zavi-human-locked');
        overlay.remove();
      }, 180);
    });
  }

  if (document.body) mountGate();
  else document.addEventListener('DOMContentLoaded', mountGate);
})();
