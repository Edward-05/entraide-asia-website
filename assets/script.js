// Entraide nonprofit template — shared interactions

document.addEventListener('DOMContentLoaded', () => {
  // Mobile nav toggle
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open);
    });
  }

  // Mobile dropdown toggle (tap the caret icon to expand submenu)
  document.querySelectorAll('.nav-item > a').forEach((link) => {
    const caret = link.querySelector('.caret');
    if (!caret) return;
    link.addEventListener('click', (e) => {
      if (window.innerWidth > 980) return;
      e.preventDefault();
      link.closest('.nav-item').classList.toggle('is-open');
    });
  });

  // Language switcher (click/tap to open; closes on outside click)
  document.querySelectorAll('.lang-toggle').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      document.querySelectorAll('.lang-switch.is-open').forEach((el) => {
        if (el !== btn.closest('.lang-switch')) el.classList.remove('is-open');
      });
      btn.closest('.lang-switch').classList.toggle('is-open');
    });
  });
  document.addEventListener('click', (e) => {
    document.querySelectorAll('.lang-switch.is-open').forEach((el) => {
      if (!el.contains(e.target)) el.classList.remove('is-open');
    });
  });

  // Scroll reveal
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealEls.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Filter tabs (Causes / Projects / Resources)
  const tabGroups = document.querySelectorAll('.filter-tabs');
  tabGroups.forEach((group) => {
    const buttons = group.querySelectorAll('button');
    const target = document.querySelector(group.dataset.target);
    if (!target) return;
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        target.querySelectorAll('[data-category]').forEach((card) => {
          const show = filter === 'all' || card.dataset.category === filter;
          card.style.display = show ? '' : 'none';
        });
      });
    });
  });

  // Contact form: gửi qua FormSubmit (AJAX) tới email Christophe, hiện lời cảm ơn khi thành công
  const form = document.querySelector('#contact-form');
  if (form) {
    const lang = document.documentElement.lang || 'en';
    const msg = {
      en: { sending: 'Sending…', error: 'Sorry, the message could not be sent. Please try again or email us directly.' },
      fr: { sending: 'Envoi…', error: "Désolé, le message n'a pas pu être envoyé. Réessayez ou écrivez-nous directement par e-mail." },
      vi: { sending: 'Đang gửi…', error: 'Rất tiếc, tin nhắn chưa gửi được. Vui lòng thử lại hoặc gửi email trực tiếp cho chúng tôi.' },
      th: { sending: 'กำลังส่ง…', error: 'ขออภัย ส่งข้อความไม่สำเร็จ กรุณาลองอีกครั้งหรืออีเมลถึงเราโดยตรง' }
    }[lang] || { sending: 'Sending…', error: 'Could not send. Please try again.' };
    const thanks = document.querySelector('#form-thanks');
    const again = document.querySelector('#form-again');
    let errBox = document.createElement('p');
    errBox.setAttribute('role', 'alert');
    errBox.style.cssText = 'color:#b3261e;margin:10px 0 0;font-size:.9rem;display:none';
    form.appendChild(errBox);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (form.querySelector('[name="botcheck"]').checked) return; // bot
      const btn = form.querySelector('button[type="submit"]');
      const original = btn.textContent;
      btn.textContent = msg.sending; btn.disabled = true; errBox.style.display = 'none';
      try {
        const res = await fetch(form.action, {
          method: 'POST',
          headers: { 'Accept': 'application/json' },
          body: new FormData(form)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success !== true) throw new Error('send failed');
        form.hidden = true;
        if (thanks) { thanks.hidden = false; thanks.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
        form.reset();
      } catch (err) {
        errBox.textContent = msg.error; errBox.style.display = 'block';
      } finally {
        btn.textContent = original; btn.disabled = false;
      }
    });
    if (again) again.addEventListener('click', () => { thanks.hidden = true; form.hidden = false; });
  }
});

/* Hero slideshow: đổi ảnh mỗi data-interval ms (mặc định 3000), fade ease-out (CSS) */
(function () {
  document.querySelectorAll('.hero-slides').forEach(function (box) {
    var imgs = box.querySelectorAll('img');
    if (imgs.length < 2) return;
    var i = 0, ms = parseInt(box.getAttribute('data-interval'), 10) || 3000;
    setInterval(function () {
      imgs[i].classList.remove('is-active');
      i = (i + 1) % imgs.length;
      imgs[i].classList.add('is-active');
    }, ms);
  });
})();

/* ===== Chống chữ cô đơn: nối 2 từ cuối của mỗi đoạn/tiêu đề bằng khoảng trắng không ngắt =====
   Tắt: xoá khối này. Chỉnh phạm vi: sửa selector bên dưới. */
(function(){
  function fix(root){
    var els=root.querySelectorAll('p,h1,h2,h3,h4,figcaption,.eyebrow,.card-link');
    els.forEach(function(el){
      var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),n,last=null;
      while((n=w.nextNode())){ if(n.textContent.trim()) last=n; }
      if(!last) return;
      if(el.textContent.trim().split(/\s+/).length<4) return;
      var t=last.textContent.replace(/\s+$/,''), tail=last.textContent.slice(t.length);
      var i=t.lastIndexOf(' ');
      if(i>0) last.textContent=t.slice(0,i)+' '+t.slice(i+1)+tail;
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){fix(document)}); else fix(document);
})();

// Dòng sự kiện mới nhất (trang chủ): đọc assets/updates.json, hiển thị tối đa 6 tin, mới nhất trước.
(function(){
  var box=document.getElementById('latest-updates'); if(!box) return;
  var lang=(document.documentElement.lang||'en').slice(0,2), base=box.dataset.base||'', more=box.dataset.more||'Read more →';
  var grid=box.querySelector('.updates-grid');
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function fmt(d){var m=/^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(d||''); if(!m) return '';
    var dt=new Date(+m[1],+m[2]-1,+(m[3]||1)), loc={en:'en-GB',fr:'fr-FR',vi:'vi-VN',th:'th-TH'}[lang]||'en-GB';
    try{return new Intl.DateTimeFormat(loc,m[3]?{day:'numeric',month:'long',year:'numeric'}:{month:'long',year:'numeric'}).format(dt)}catch(e){return d}}
  fetch(box.dataset.src,{cache:'no-cache'}).then(function(r){return r.ok?r.json():Promise.reject()}).then(function(j){
    var list=(j.items||[]).slice(0,6); if(!list.length) return;
    grid.innerHTML=list.map(function(it){
      var t=(it.title&&(it.title[lang]||it.title.en))||'', p=(it.text&&(it.text[lang]||it.text.en))||'', g=(it.tag&&(it.tag[lang]||it.tag.en))||'', href=esc(it.link||'#');
      var media=it.img?'<a class="update-media" href="'+href+'"><img src="'+esc(base+it.img)+'" alt="" loading="lazy"></a>':'';
      return '<article class="update-card">'+media+'<div class="update-body"><div class="update-meta">'+(g?'<span class="tag">'+esc(g)+'</span>':'')+'<span>'+esc(fmt(it.date))+'</span></div><h3><a href="'+href+'">'+esc(t)+'</a></h3><p>'+esc(p)+'</p><a href="'+href+'" class="card-link">'+esc(more)+'</a></div></article>';
    }).join('');
  }).catch(function(){});
})();

// Trang trí Giáng sinh cho khung #season: tuyết rơi + quả châu + lá holly (chỉ trang trí, không chứa nội dung).
(function(){
  var s=document.getElementById('season'); if(!s) return;
  var snow=document.createElement('div'); snow.className='season-snow'; snow.setAttribute('aria-hidden','true');
  var n=window.innerWidth<700?16:30, h='';
  for(var i=0;i<n;i++){
    var sz=(2+Math.random()*4).toFixed(1), l=(Math.random()*100).toFixed(1), d=(7+Math.random()*7).toFixed(1), dl=(-Math.random()*12).toFixed(1), dx=((Math.random()*30)-15).toFixed(0);
    h+='<i style="left:'+l+'%;width:'+sz+'px;height:'+sz+'px;animation-duration:'+d+'s;animation-delay:'+dl+'s;--dx:'+dx+'px;opacity:'+(0.5+Math.random()*0.45).toFixed(2)+'"></i>';
  }
  snow.innerHTML=h; s.insertBefore(snow,s.firstChild);
  function bauble(cls,left,c1,c2,len){
    return '<svg class="season-deco bauble '+cls+'" style="left:'+left+'" width="44" height="'+(len+46)+'" viewBox="0 0 44 '+(len+46)+'" aria-hidden="true"><line x1="22" y1="0" x2="22" y2="'+len+'" stroke="#C9B15A" stroke-width="1.5"/><rect x="17" y="'+len+'" width="10" height="7" rx="2" fill="#C9A227"/><circle cx="22" cy="'+(len+24)+'" r="17" fill="'+c1+'"/><path d="M8 '+(len+22)+' Q22 '+(len+34)+' 36 '+(len+22)+'" fill="none" stroke="'+c2+'" stroke-width="3" opacity=".8"/><ellipse cx="15" cy="'+(len+16)+'" rx="4" ry="6" fill="#fff" opacity=".35" transform="rotate(-25 15 '+(len+16)+')"/></svg>';
  }
  var holly='<svg class="season-deco holly HOLLYCLS" viewBox="0 0 150 90" aria-hidden="true"><g fill="#2E8B57"><path d="M20 80 C25 50 55 40 80 55 C60 55 40 62 20 80Z"/><path d="M40 88 C55 62 90 58 112 72 C90 70 65 74 40 88Z"/><path d="M10 62 C15 36 40 28 62 40 C44 42 26 48 10 62Z"/></g><g fill="#1F6B42" opacity=".7"><path d="M20 80 C45 62 62 58 80 55 C60 62 40 70 20 80Z"/></g><g fill="#E5484D"><circle cx="62" cy="62" r="6"/><circle cx="74" cy="70" r="6"/><circle cx="56" cy="74" r="6"/></g><g fill="#fff" opacity=".5"><circle cx="60" cy="60" r="1.8"/><circle cx="72" cy="68" r="1.8"/><circle cx="54" cy="72" r="1.8"/></g></svg>';
  var deco=bauble('b1','5%','#E5484D','#F7C6C8',34)+bauble('b2','90%','#F2C14E','#FFF3C9',54)+bauble('b3','94.5%','#3DB36B','#BFE9D0',26)+holly.replace('HOLLYCLS','l')+holly.replace('HOLLYCLS','r');
  var wrap=document.createElement('div'); wrap.innerHTML=deco;
  while(wrap.firstChild) s.appendChild(wrap.firstChild);
})();
