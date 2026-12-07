// Vercel serverless function: returns the public subscriber count of a Telegram channel.
// Usage: /api/telegram?c=forexxinfo
var ALLOWED = ['forexxinfo', 'marketinfoglobal1'];

function parseCount(html) {
  var m = html.match(/<div class="tgme_page_extra">\s*([\d\s ,.]+?)\s*(?:subscribers?|members?)/i) ||
          html.match(/([\d][\d\s ,.]*?)\s*(?:subscribers?|members?)/i);
  if (!m) return null;
  var n = parseInt(m[1].replace(/[^\d]/g, ''), 10);
  return isNaN(n) ? null : n;
}

module.exports = async function (req, res) {
  var c = String((req.query && req.query.c) || '').toLowerCase();
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (ALLOWED.indexOf(c) === -1) { res.statusCode = 400; return res.end(JSON.stringify({ error: 'unknown channel' })); }
  try {
    var r = await fetch('https://t.me/' + c, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; MarketInfoBot/1.0)', 'Accept-Language': 'en' } });
    var count = parseCount(await r.text());
    if (count === null) throw new Error('count not found');
    res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=3600');
    res.statusCode = 200;
    return res.end(JSON.stringify({ channel: c, subscribers: count }));
  } catch (e) {
    res.setHeader('Cache-Control', 's-maxage=60');
    res.statusCode = 502;
    return res.end(JSON.stringify({ error: 'unavailable' }));
  }
};
module.exports.parseCount = parseCount;
