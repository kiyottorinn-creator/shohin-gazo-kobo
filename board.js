(function(){
  const esc = s => String(s == null ? '' : s).replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const num = s => { const m = String(s||'').match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : 0; };
  const yen = n => '¥' + Number(n||0).toLocaleString('ja-JP');
  const lines = s => String(s||'').split(/\n|\s*\/\s*|、/).map(x=>x.trim()).filter(Boolean);

  function head(no, title, sub){
    return '<div class="kicker"><div class="no">'+no+'</div><div class="ttl">'+esc(title)+
      (sub ? '<small>'+esc(sub)+'</small>' : '')+'</div></div><div class="rule"></div>';
  }
  function foot(item, shop, no){
    return '<div class="foot"><div class="shop">'+esc(shop.name||'')+
      (shop.note ? '<span>'+esc(shop.note)+'</span>' : '')+'</div>'+
      '<div class="seq">'+no+' / 6</div></div>';
  }

  // 1 表紙
  function cover(item, shop, opt){
    const photo = item.photo
      ? '<img src="'+esc(item.photo)+'" alt="">'
      : '<div class="hint"><b>ここにあなたの写真</b><i>撮った1枚をそのまま置きます</i></div>';
    return '<div class="cover">'+
      '<div class="photo">'+photo+'<div class="corner">全'+(opt.total||6)+'枚で説明します</div></div>'+
      '<div class="band"><div class="name">'+esc(item.name)+'</div>'+
      '<div class="row"><div class="tag">'+esc(item.state||'状態の記載なし')+'</div>'+
      (item.brand ? '<div class="tag alt">'+esc(item.brand)+'</div>' : '')+
      (item.price ? '<div class="price">'+yen(num(item.price))+'<small> 送料込み</small></div>' : '')+
      '</div></div></div>';
  }

  // 2 サイズ
  function size(item, shop){
    const rows = [['たて',item.h],['よこ',item.w],['おくゆき',item.d],['重さ',item.kg]].filter(r=>r[1]);
    const mx = Math.max.apply(null, rows.map(r=>num(r[1])).concat([1]));
    const body = rows.map(r=>{
      const v = num(r[1]);
      const unit = /kg|g/.test(String(r[1])) ? String(r[1]).replace(/[\d.\s]/g,'') : 'cm';
      return '<div class="srow"><div class="lb">'+r[0]+'</div>'+
        '<div class="vl">'+v+'<small>'+esc(unit)+'</small></div>'+
        '<div class="bar" style="width:'+Math.max(24, Math.round(v/mx*300))+'px"></div></div>';
    }).join('');
    return '<div class="pad">'+head('2','実際に測った大きさ','メジャーで測った数字です')+
      '<div class="sizes">'+body+'</div>'+
      '<div class="note">'+esc(item.sizenote||'いちばん長い所を外側から測っています。1cm前後の誤差はご容赦ください。')+'</div>'+
      foot(item,shop,2)+'</div>';
  }

  // 3 状態
  function state(item, shop){
    const ls = lines(item.used);
    const body = ls.length
      ? '<ul>'+ls.map(x=>'<li><div class="mk">!</div><div>'+esc(x)+'</div></li>').join('')+'</ul>'
      : '<ul><li><div class="mk">!</div><div>目で見てわかる傷や汚れは見つかりませんでした</div></li></ul>';
    return '<div class="pad">'+head('3','気になる所を先に出します','あとで言われて困る前に')+
      '<div class="state"><div class="lead">'+esc(item.state||'')+'</div>'+body+'</div>'+
      foot(item,shop,3)+'</div>';
  }

  // 4 付属品
  function parts(item, shop){
    const has = lines(item.has), non = lines(item.none);
    const body = has.map(x=>'<div class="item"><div class="mk">○</div><div>'+esc(x)+'</div></div>').join('')+
      non.map(x=>'<div class="item no"><div class="mk">×</div><div>'+esc(x)+'</div></div>').join('');
    return '<div class="pad">'+head('4','付いてくる物／付かない物','届いた時に足りないを無くす')+
      '<div class="items">'+(body||'<div class="item"><div class="mk">○</div><div>本体のみ</div></div>')+'</div>'+
      foot(item,shop,4)+'</div>';
  }

  // 5 大きさくらべ
  function compare(item, shop){
    const mine = num(item.h) || num(item.w) || 1;
    const refs = [['500mlのペットボトル',21],['A4の紙の長い辺',29.7],['はがきの長い辺',14.8]];
    const mx = Math.max.apply(null, refs.map(r=>r[1]).concat([mine]));
    const bar = (t, v, cls) => '<div class="cbar '+(cls||'')+'"><div class="t"><span>'+esc(t)+
      '</span><em>'+v+' cm</em></div><div class="track"><div class="fill" style="width:'+
      Math.round(v/mx*100)+'%"></div></div></div>';
    return '<div class="pad">'+head('5','身近な物とくらべます','写真だけでは伝わらない大きさ')+
      '<div class="cmp">'+bar('この商品（いちばん長い所）', mine)+
      refs.slice(0,2).map(r=>bar(r[0], r[1], 'ref')).join('')+
      '<div class="say">'+esc(item.cmp||('いちばん長い所が '+mine+'cm です。'))+'</div></div>'+
      foot(item,shop,5)+'</div>';
  }

  // 6 発送・注意
  function ship(item, shop){
    const warn = lines(item.caution);
    return '<div class="pad">'+head('6','送り方と、お願いしたいこと','買ったあとの不安を先に消す')+
      '<div class="ship">'+
      '<div class="box"><div class="h">送り方</div><div class="b">'+esc(item.ship||'記載なし')+'</div></div>'+
      '<div class="box"><div class="h">梱包</div><div class="b">'+esc(item.pack||'水濡れ対策をして箱か厚手の袋で送ります')+'</div></div>'+
      (warn.length ? '<div class="box warn"><div class="h">お願い</div><div class="b sm">'+
        warn.map(esc).join('<br>')+'</div></div>' : '')+
      '</div>'+foot(item,shop,6)+'</div>';
  }

  const BOARDS = [
    { id:'01_hyoshi',  label:'表紙',       draw:cover,   bare:true },
    { id:'02_size',    label:'大きさ',     draw:size },
    { id:'03_jotai',   label:'状態',       draw:state },
    { id:'04_fuzoku',  label:'付属品',     draw:parts },
    { id:'05_kurabe',  label:'くらべる',   draw:compare },
    { id:'06_hassou',  label:'発送と注意', draw:ship },
  ];

  window.KOBO = {
    boards: BOARDS.map(b=>({id:b.id,label:b.label})),
    render: function(boardId, item, shop, opt){
      const b = BOARDS.find(x=>x.id===boardId) || BOARDS[0];
      const st = document.getElementById('stage');
      const side = (opt && opt.side) || 1080;
      st.style.width = side + 'px';
      st.style.height = side + 'px';
      st.innerHTML = b.draw(item, shop || {}, opt || {});
      // 入れる文が多い時だけ、収まるまで少しずつ詰める（最大25%まで）
      const inner = st.firstElementChild;
      let fit = 1;
      if (inner) {
        inner.style.zoom = '1';
        for (let i = 0; i < 7 && st.scrollHeight > st.clientHeight + 1; i++) {
          fit = +(fit - 0.04).toFixed(2);
          inner.style.zoom = String(fit);
        }
      }
      return { label: b.label, fit: fit };
    }
  };
})();
