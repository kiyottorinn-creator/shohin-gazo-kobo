// メモの読み方と説明文の作り方 — make.js と公開ページで同じものを使う
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MEMO = api;
})(typeof self !== 'undefined' ? self : this, function () {
const KEY = {
    '名前':'name','ブランド':'brand','状態':'state','たて':'h','よこ':'w','おくゆき':'d',
    '重さ':'kg','使用感':'used','あり':'has','なし':'none','くらべ':'cmp','発送':'ship',
    '梱包':'pack','注意':'caution','価格':'price','サイズ注記':'sizenote','写真':'photo',
  };
  
  function parseMemo(text) {
    const shop = {}, items = [];
    let cur = null;
    for (const raw of text.split(/\r?\n/)) {
      const line = raw.trim();
      if (!line) continue;
      if (line.startsWith('##')) { cur = {}; items.push(cur); continue; }
      const m = line.replace(/^#\s*/, '').match(/^([^:：]+)[:：]\s*(.*)$/);
      if (!m) { continue; }
      const k = m[1].trim(), v = m[2].trim();
      if (line.startsWith('#')) {
        if (k === '店名') shop.name = v;
        else if (k === 'ひとこと') shop.note = v;
        continue;
      }
      if (!cur) continue;
      const kk = KEY[k];
      if (!kk) continue;
      cur[kk] = cur[kk] === undefined ? v : cur[kk] + '\n' + v;
    }
    return { shop, items };
  }
  
  const slug = (s, i) =>
    String(i + 1).padStart(2, '0') + '_' +
    (String(s || '').replace(/[\\\/:*?"<>|\s]+/g, '').slice(0, 10) || 'shohin');
  
  function mk(p) { fs.mkdirSync(p, { recursive: true }); }
  const li = s => String(s || '').split(/\n|\s*\/\s*|、/).map(x => x.trim()).filter(Boolean);
  
  // --- 説明文（メルカリ用）------------------------------------------------
  function mercariText(it, shop) {
    const L = [];
    L.push(it.name + (it.brand && it.brand !== '無記名' ? '（' + it.brand + '）' : ''));
    L.push('');
    L.push('【状態】' + (it.state || '記載なし'));
    const used = li(it.used);
    if (used.length) { L.push('気になる所を先に書きます。'); used.forEach(u => L.push('・' + u)); }
    else L.push('目で見てわかる傷や汚れは見つかりませんでした。');
    L.push('');
    L.push('【大きさ】メジャーで測った数字です。');
    if (it.h) L.push('・たて ' + it.h);
    if (it.w) L.push('・よこ ' + it.w);
    if (it.d) L.push('・おくゆき ' + it.d);
    if (it.kg) L.push('・重さ ' + it.kg);
    if (it.cmp) L.push('・' + it.cmp);
    L.push('');
    L.push('【付属品】');
    const has = li(it.has), non = li(it.none);
    has.forEach(x => L.push('・あり: ' + x));
    non.forEach(x => L.push('・なし: ' + x));
    L.push('');
    L.push('【発送】' + (it.ship || '記載なし'));
    L.push((it.pack || '水濡れ対策をして送ります') + '。');
    const ca = li(it.caution);
    if (ca.length) { L.push(''); L.push('【お願い】'); ca.forEach(c => L.push('・' + c)); }
    L.push('');
    L.push('写真は' + 6 + '枚あります。2枚目から大きさ・状態・付属品・身近な物とのくらべ・送り方を順に出しています。');
    if (shop.note) L.push(shop.note + '。');
    return L.join('\n');
  }
  
  // --- 説明文（Amazon用・箇条書き5本）-------------------------------------
  function amazonText(it) {
    const B = [];
    const size = ['たて' + (it.h || '-'), 'よこ' + (it.w || '-'), 'おくゆき' + (it.d || '-')].join(' / ');
    B.push('【大きさ】' + size + (it.kg ? '、重さ' + it.kg : '') + '（メジャーで実測。1cm前後の誤差があります）');
    B.push('【状態】' + (it.state || '記載なし') + (li(it.used).length ? '。' + li(it.used).join('。') : ''));
    const has = li(it.has), non = li(it.none);
    B.push('【同梱】' + (has.join('、') || '本体のみ') + (non.length ? ' ／ 付属しない物: ' + non.join('、') : ''));
    B.push('【目安】' + (it.cmp || '写真の2枚目に実寸を載せています'));
    B.push('【発送】' + (it.ship || '記載なし') + '。' + (it.pack || '水濡れ対策をして送ります') + '。');
    const ca = li(it.caution);
    const L = ['■ ' + it.name + (it.brand && it.brand !== '無記名' ? '（' + it.brand + '）' : ''), ''];
    B.forEach(b => L.push('・' + b));
    if (ca.length) { L.push(''); L.push('■ ご購入前にご確認ください'); ca.forEach(c => L.push('・' + c)); }
    return L.join('\n');
  }

  return { KEY: KEY, parseMemo: parseMemo, mercariText: mercariText, amazonText: amazonText, li: li };
});
