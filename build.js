const fs = require('fs');

const SITE_URL = 'https://jiajuns1987-collab.github.io/feishu-sync-demo';
const CSV_FILE = '未命名多维表格_数据表.csv';

function parseCSV(text) {
  const rows = [];
  let row = [], val = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i], next = text[i + 1];
    if (inQuotes) {
      if (c === '"' && next === '"') { val += '"'; i++; }
      else if (c === '"') inQuotes = false;
      else val += c;
    } else {
      if (c === '"') inQuotes = true;
      else if (c === ',') { row.push(val); val = ''; }
      else if (c === '\n' || (c === '\r' && next === '\n')) {
        row.push(val); rows.push(row); row = []; val = '';
        if (c === '\r') i++;
      } else if (c !== '\r') val += c;
    }
  }
  if (val.length || row.length) { row.push(val); rows.push(row); }
  return rows.filter(r => r.some(cell => String(cell).trim() !== ''));
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const raw = fs.readFileSync(CSV_FILE, 'utf8').replace(/^\uFEFF/, '');
const [headers, ...rows] = parseCSV(raw);
const catIdx = headers.findIndex(h => h.includes('分类'));
const categories = catIdx === -1 ? [] : ['全部', ...new Set(rows.map(r => (r[catIdx] || '').trim()).filter(Boolean))];

const tagsHtml = categories.map((c, idx) =>
  `<button class="tag ${idx === 0 ? 'active' : ''}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`
).join('');

const theadHtml = headers.map(h => `<th>${escapeHtml(h)}</th>`).join('');

const tbodyHtml = rows.map(r => {
  const catVal = catIdx === -1 ? '' : (r[catIdx] || '').trim();
  const tds = headers.map((_, idx) => {
    const v = String(r[idx] ?? '').trim();
    if (/^https?:\/\//i.test(v)) {
      return `<td><a class="btn-link" href="${escapeHtml(v)}" target="_blank" rel="noopener noreferrer">立即访问 ↗</a></td>`;
    }
    return `<td>${escapeHtml(v)}</td>`;
  }).join('');
  return `<tr data-cat="${escapeHtml(catVal)}">${tds}</tr>`;
}).join('\n');

const schemaList = rows.map((r, i) => ({
  '@type': 'ListItem',
  position: i + 1,
  name: r[0] || '',
  url: r.find(c => /^https?:\/\//i.test(String(c).trim())) || SITE_URL
}));

const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>精选AI与开发者效率工具导航 | 实时更新目录</title>
  <meta name="description" content="精选AI接口、云服务、开发部署与效率工具导航目录，纯静态源码直出SEO收录，支持实时搜索与分类筛选。" />
  <link rel="canonical" href="${SITE_URL}/" />
  <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: schemaList })}</script>
  <style>
    * { box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif; max-width: 1040px; margin: 0 auto; padding: 32px 16px 64px; color: #0f172a; background: #f8fafc; line-height: 1.5; }
    .top-bar { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 16px; margin-bottom: 20px; }
    h1 { font-size: 26px; margin: 0 0 6px; color: #0f172a; }
    .subtitle { font-size: 14px; color: #64748b; margin: 0; }
    .search-box { padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 8px; width: 280px; font-size: 14px; background: #fff; outline: none; }
    .search-box:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,0.12); }
    .tags { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; }
    .tag { padding: 6px 14px; border-radius: 999px; font-size: 13px; background: #e2e8f0; color: #334155; cursor: pointer; border: none; }
    .tag.active { background: #2563eb; color: #fff; font-weight: 500; }
    .table-wrap { background: #fff; border-radius: 10px; border: 1px solid #e2e8f0; overflow-x: auto; box-shadow: 0 1px 3px rgba(0,0,0,0.04); }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th, td { border-bottom: 1px solid #e2e8f0; padding: 14px 16px; text-align: left; }
    th { background: #f1f5f9; font-weight: 600; color: #334155; white-space: nowrap; }
    tr:last-child td { border-bottom: none; }
    tr:hover td { background: #f8fafc; }
    .btn-link { display: inline-block; padding: 5px 12px; background: #eff6ff; color: #1d4ed8; border-radius: 6px; text-decoration: none; font-weight: 500; white-space: nowrap; }
    .btn-link:hover { background: #dbeafe; }
    .cta-box { margin-top: 32px; padding: 20px 24px; background: #0f172a; color: #f8fafc; border-radius: 10px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; }
    .cta-box h2 { font-size: 17px; margin: 0 0 4px; }
    .cta-box p { font-size: 13px; color: #94a3b8; margin: 0; }
    .cta-btn { padding: 10px 18px; background: #2563eb; color: #fff; text-decoration: none; border-radius: 8px; font-size: 14px; font-weight: 600; white-space: nowrap; }
  </style>
</head>
<body>
  <div class="top-bar">
    <div>
      <h1>精选工具与资源导航目录</h1>
      <p class="subtitle">纯静态预渲染 SEO 目录 · 搜索引擎源码直出收录</p>
    </div>
    <input type="text" id="search" class="search-box" placeholder="输入名称、分类或关键词搜索..." />
  </div>
  <div id="tags" class="tags">${tagsHtml}</div>
  <div class="table-wrap">
    <table>
      <thead><tr>${theadHtml}</tr></thead>
      <tbody id="tbody">${tbodyHtml}</tbody>
    </table>
  </div>
  <div class="cta-box">
    <div>
      <h2>想用飞书多维表格 10 分钟搭建同款纯静态 SEO 站？</h2>
      <p>无需服务器、源码直出利于百度/谷歌收录、自动生成 Sitemap</p>
    </div>
    <a class="cta-btn" href="#contact" onclick="alert('联系微信 / 闲鱼搜索：飞书多维表格转SEO网页搭建');return false;">获取同款搭建方案</a>
  </div>
  <script>
    let currentTag = '全部';
    const rows = Array.from(document.querySelectorAll('#tbody tr'));
    const tags = Array.from(document.querySelectorAll('.tag'));
    function filter() {
      const q = document.getElementById('search').value.toLowerCase();
      rows.forEach(tr => {
        const matchTag = currentTag === '全部' || tr.dataset.cat === currentTag;
        const matchQ = !q || tr.innerText.toLowerCase().includes(q);
        tr.style.display = (matchTag && matchQ) ? '' : 'none';
      });
    }
    tags.forEach(btn => btn.addEventListener('click', () => {
      tags.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentTag = btn.dataset.cat;
      filter();
    }));
    document.getElementById('search').addEventListener('input', filter);
  </script>
</body>
</html>`;

fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/index.html', html, 'utf8');

const today = new Date().toISOString().split('T')[0];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`;
fs.writeFileSync('dist/sitemap.xml', sitemap, 'utf8');

const robots = `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`;
fs.writeFileSync('dist/robots.txt', robots, 'utf8');
console.log('SEO static site built successfully.');
