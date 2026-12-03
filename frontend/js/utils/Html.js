// Помощники для HTML-разметки.
class Html {
  static escapeAttr(text) {
    return String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  }

  /** Текст для вставки в разметку. */
  static text(t) {
    return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  static byId(id) { return document.getElementById(id); }
}
