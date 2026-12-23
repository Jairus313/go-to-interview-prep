function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[character]));
}

export function highlightPython(source) {
  const tokenPattern = /(#.*$|"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b\d+(?:\.\d+)?\b|[A-Za-z_]\w*)/gm;
  const keywords = new Set(["and", "as", "break", "class", "continue", "def", "elif", "else", "for", "from", "if", "import", "in", "is", "not", "or", "pass", "raise", "return", "while", "with", "yield"]);
  const builtins = new Set(["IndexError", "len", "range", "print", "enumerate", "list"]);
  const constants = new Set(["True", "False", "None"]);
  let output = "";
  let cursor = 0;

  source.replace(tokenPattern, (token, _capture, offset) => {
    output += escapeHtml(source.slice(cursor, offset));
    const escapedToken = escapeHtml(token);
    let tokenClass = "syntax-variable";
    if (token.startsWith("#")) tokenClass = "syntax-comment";
    else if (/^["']/.test(token)) tokenClass = "syntax-string";
    else if (/^\d/.test(token)) tokenClass = "syntax-number";
    else if (keywords.has(token)) tokenClass = "syntax-keyword";
    else if (builtins.has(token)) tokenClass = "syntax-builtin";
    else if (constants.has(token)) tokenClass = "syntax-constant";
    output += `<span class="${tokenClass}">${escapedToken}</span>`;
    cursor = offset + token.length;
    return token;
  });

  return output + escapeHtml(source.slice(cursor));
}
