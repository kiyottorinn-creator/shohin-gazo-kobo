(function () {
  const $ = s => document.querySelector(s);
  const ta = $('#memo'), pick = $('#pick'), tabs = $('#tabs');
  let board = '01_hyoshi';

  function boards() { return window.KOBO.boards; }

  boards().forEach((b, i) => {
    const el = document.createElement('button');
    el.textContent = (i + 1) + ' ' + b.label;
    el.dataset.id = b.id;
    el.onclick = () => { board = b.id; paint(); };
    tabs.appendChild(el);
  });

  const SAMPLE = window.KOBO_DATA.memo;
  const parsed0 = window.MEMO.parseMemo(SAMPLE);
  parsed0.items.forEach((it, i) => {
    const o = document.createElement('option');
    o.value = String(i); o.textContent = (i + 1) + '. ' + it.name;
    pick.appendChild(o);
  });
  $('#count').textContent = '見本メモに ' + parsed0.items.length + ' 点あります。選ぶとメモがその商品に変わります。';

  function memoOf(i) {
    const blocks = SAMPLE.split(/\n(?=## )/);
    return blocks[0].split(/\n(?=## )/)[0].split('\n').filter(l => l.startsWith('#') && !l.startsWith('##')).join('\n')
      + '\n\n' + blocks[i + 1].trim() + '\n';
  }

  function paint() {
    const r = window.MEMO.parseMemo(ta.value);
    const it = r.items[0] || {};
    const res = window.KOBO.render(board, it, r.shop, { total: 6 });
    $('#fitnote').textContent = res.fit < 1
      ? '入れる文が多いので、枠に収まるように ' + Math.round(res.fit * 100) + '% まで自動で詰めました。'
      : '詰めずにそのまま収まっています。';
    tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.id === board));
    $('#tx-mercari').textContent = window.MEMO.mercariText(it, r.shop);
    $('#tx-amazon').textContent = window.MEMO.amazonText(it);
  }

  pick.onchange = () => { ta.value = memoOf(+pick.value); paint(); };
  ta.oninput = paint;
  document.querySelectorAll('.copy').forEach(b => {
    b.onclick = () => {
      navigator.clipboard.writeText($('#tx-' + b.dataset.t).textContent);
      const t = b.textContent; b.textContent = 'コピーしました';
      setTimeout(() => { b.textContent = t; }, 1400);
    };
  });

  // 書き出した実物
  const shots = $('#shots');
  window.KOBO_DATA.shots.forEach(s => {
    const f = document.createElement('figure');
    f.innerHTML = '<img src="' + s.file + '" alt="' + s.cap + '" loading="lazy">' +
      '<figcaption>' + s.cap + '</figcaption>';
    shots.appendChild(f);
  });

  // 測った数字
  const n = window.KOBO_DATA.numbers;
  $('#numbers').innerHTML = n.rows.map(r => '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>').join('');
  $('#numnote').textContent = n.note;

  ta.value = memoOf(0);
  paint();
})();
