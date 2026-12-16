// Rassemble content/articles/*.json (un fichier par article, écrit depuis /admin)
// dans content/articles.json, lu par js/articles.js. Lancé par Vercel à chaque mise en ligne.
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'content', 'articles');
const out = path.join(__dirname, '..', 'content', 'articles.json');
const articles = [];

for (const name of fs.existsSync(dir) ? fs.readdirSync(dir).sort() : []) {
  if (!name.endsWith('.json')) continue;
  try {
    const a = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
    if (a && typeof a === 'object' && a.titre) articles.push(a);
  } catch (e) {
    console.warn('Article ignoré (JSON invalide) : ' + name);
  }
}

articles.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
fs.writeFileSync(out, JSON.stringify({ articles }, null, 2) + '\n');
console.log(articles.length + ' article(s) -> content/articles.json');
