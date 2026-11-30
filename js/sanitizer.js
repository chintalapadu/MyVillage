/*
 * sanitizer.js — strict escaping helpers.
 * The site NEVER writes CMS content with innerHTML. Text goes through
 * textContent; URLs go through safeUrl(). escapeHTML() is provided for any
 * future case where a string must be embedded in markup.
 */
(function (global) {
  'use strict';

  var MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;', '/': '&#47;' };

  /** Escape a value for safe insertion into HTML. */
  function escapeHTML(value) {
    return String(value == null ? '' : value).replace(/[&<>"'`/]/g, function (ch) { return MAP[ch]; });
  }

  /** Normalise any value to a plain, trimmed string (strips control chars). */
  function cleanText(value) {
    if (value == null) return '';
    // eslint-disable-next-line no-control-regex
    return String(value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  }

  /** Set an element's text safely. */
  function safeText(el, value) {
    el.textContent = cleanText(value);
    return el;
  }

  /**
   * Allow only https:// URLs and local paths under public/ (returned relative).
   * Rejects javascript:, data:, vbscript:, protocol-relative //host, etc.
   * Returns '' when the URL is not allowed.
   */
  function safeUrl(value) {
    var url = cleanText(value);
    if (!url) return '';
    // Local images: /public/... or public/... -> relative "public/..." so the
    // site works at a domain root AND under a sub-path (e.g. GitHub Pages).
    // File names may contain spaces, brackets or Telugu letters (uploads from
    // phones), so each path segment is percent-encoded instead of rejected.
    var local = /^\/?(public\/[^"'<>\\?#]+)$/.exec(url);
    if (local && local[1].indexOf('..') === -1) {
      return local[1].split('/').map(function (seg) {
        var plain = seg;
        try { plain = decodeURIComponent(seg); } catch (e) { /* keep as typed */ }
        return encodeURIComponent(plain);
      }).join('/');
    }
    try {
      var u = new URL(url);
      if (u.protocol === 'https:') return u.href;
    } catch (e) { /* invalid */ }
    return '';
  }

  /** Create an element with optional class and safe text. */
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) safeText(node, text);
    return node;
  }

  global.Sanitizer = Object.freeze({ escapeHTML: escapeHTML, cleanText: cleanText, safeText: safeText, safeUrl: safeUrl, el: el });
})(window);
