'use strict';

(() => {
  const root = document.documentElement;
  const I18N = window.I18N;
  const CONFIG = window.SITE_CONFIG || {};
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ESCAPES[char]);
  const THEME_KEY = 'portfolio-theme';

  function detectLanguage() {
    let saved = null;
    try { saved = localStorage.getItem('portfolio-lang'); } catch (error) { }
    if (I18N.languages.some((l) => l.code === saved)) return saved;
    const prefs = navigator.languages || [navigator.language || 'pt'];
    for (const pref of prefs) {
      const code = String(pref).slice(0, 2).toLowerCase();
      if (I18N.languages.some((l) => l.code === code)) return code;
    }
    return 'pt';
  }

  let lang = detectLanguage();

  function applyTheme(theme, save) {
    root.dataset.theme = theme;
    const meta = $('meta[name="theme-color"]');
    if (meta) {
      const bg = getComputedStyle(root).getPropertyValue('--bg').trim();
      if (bg) meta.setAttribute('content', bg);
    }
    if (save) {
      try { localStorage.setItem(THEME_KEY, theme); } catch (error) { }
    }
  }

  function ui(key) {
    return (I18N.ui[lang] && I18N.ui[lang][key]) || I18N.ui.pt[key] || '';
  }

  function render() {
    const data = I18N.legal[lang] || I18N.legal.pt;
    const info = I18N.languages.find((l) => l.code === lang) || I18N.languages[0];
    root.lang = info.htmlLang;
    document.title = data.docTitle;
    $('#skipLink').textContent = ui('skip');
    $('#brandLink').setAttribute('aria-label', ui('brand.aria'));
    $('#langSwitch').setAttribute('aria-label', ui('lang.label'));
    $('#themeToggle').setAttribute('aria-label', ui('theme.toggle'));
    $('#footerText').textContent = ui('footer.text').replace('{year}', String(new Date().getFullYear()));
    $('#footerBack').textContent = data.back;
    $$('[data-lang]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.lang === lang)));

    const email = typeof CONFIG.email === 'string' ? CONFIG.email.trim() : '';
    const emailHtml = email ? `<a href="mailto:${esc(email)}">${esc(email)}</a>` : '';
    const cnpj = typeof CONFIG.cnpj === 'string' && CONFIG.cnpj.trim() ? `CNPJ ${esc(CONFIG.cnpj.trim())}. ` : '';
    const fill = (text) => esc(text).replace('{email}', emailHtml).replace('{cnpj}', cnpj);

    $('#legalRoot').innerHTML = `
      <a class="legal__back" href="index.html">${esc(data.back)}</a>
      <h1>${esc(data.title)}</h1>
      <p class="legal__meta">${esc(data.updated)}</p>
      <p class="legal__intro">${esc(data.intro)}</p>
      ${data.sections.map((section) => `
        <section>
          <h2>${esc(section.h)}</h2>
          ${section.p.map((paragraph) => `<p>${fill(paragraph)}</p>`).join('')}
        </section>`).join('')}`;
  }

  $('#langSwitch').addEventListener('click', (event) => {
    const button = event.target.closest('[data-lang]');
    if (!button || button.dataset.lang === lang) return;
    lang = button.dataset.lang;
    try { localStorage.setItem('portfolio-lang', lang); } catch (error) { }
    render();
  });

  $('#themeToggle').addEventListener('click', () => {
    applyTheme(root.dataset.theme === 'light' ? 'dark' : 'light', true);
  });

  applyTheme(root.dataset.theme);
  render();
})();