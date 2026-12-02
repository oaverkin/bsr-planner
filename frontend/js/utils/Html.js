// Помощники для HTML-разметки.
class Html {
  static escapeAttr(text) {
    return String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  }

  static byId(id) { return document.getElementById(id); }
}
