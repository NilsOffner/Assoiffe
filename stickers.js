(function(){
  const REDUCE=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const STORE_KEY='soif-stickers-v1';
  const el=(t,c,h)=>{const n=document.createElement(t);if(c)n.className=c;if(h!=null)n.innerHTML=h;return n;};

  const STICKERS=[
    {id:'01', file:'Stickers/Stickers-01.svg', name:'Sans sucres ajoutés'},
    {id:'02', file:'Stickers/Stickers-02.svg', name:'Assoiffé'},
    {id:'03', file:'Stickers/Stickers-03.svg', name:'Tampon Soif'},
    {id:'04', file:'Stickers/Stickers-04.svg', name:'Œil'},
    {id:'05', file:'Stickers/Stickers-05.svg', name:'Tronche électrique'},
    {id:'06', file:'Stickers/Stickers-06.svg', name:'Tronche qui hurle'},
    {id:'07', file:'Stickers/Stickers-07.svg', name:'Tronche K.O.'},
    {id:'08', file:'Stickers/Stickers-08.svg', name:'Tronche amoureuse'},
    {id:'09', file:'Stickers/Stickers-09.svg', name:'Sans colorants'},
    {id:'10', file:'Stickers/Stickers-10.svg', name:'Zéro arômes artificiels'},
    {id:'11', file:'Stickers/Stickers-11.svg', name:'La carte de la tournée'},
  ];
  const byId=Object.fromEntries(STICKERS.map(s=>[s.id,s]));

  // Où chaque sticker apparaît : sélecteur du conteneur (déjà en position:relative sur
  // chaque page) + un placement CSS + une légère rotation. Un sticker déjà récupéré ne
  // réapparaît pas, c'est ce qui fait progresser le livret au fil des pages visitées.
  // Volontairement décorrélé du sujet de chaque page (les badges "sans sucres/colorants/
  // arômes" ne sont pas sur la boutique, la carte n'est pas sur la réservation, etc.) :
  // ce sont des stickers à chasser, pas des illustrations du contenu qu'ils survolent.
  const PLACEMENTS={
    'index.html':[
      {id:'09', sel:'#hero', style:'top:120px;left:6%', rot:-7},
      {id:'04', sel:'.can-stage', style:'top:11%;right:7%', rot:6},
      {id:'06', sel:'.can-stage', style:'bottom:9%;right:9%', rot:-10},
      {id:'07', sel:'#hero', style:'bottom:150px;right:7%', rot:8},
    ],
    '':[ /* alias racine -> index */ ],
    'boutique.html':[
      {id:'11', sel:'.shop-hero', style:'top:130px;left:7%', rot:9},
      {id:'02', sel:'.shop-viewer', style:'top:100px;left:6%', rot:-8},
      {id:'05', sel:'.shop-info', style:'bottom:20px;right:6%', rot:6},
      {id:'08', sel:'.shop-hero', style:'bottom:150px;right:7%', rot:-9},
    ],
    'reservation.html':[
      {id:'10', sel:'.resa-map-section', style:'bottom:20px;right:6%', rot:-6},
      {id:'01', sel:'.resa-hero', style:'bottom:130px;left:7%', rot:8},
      {id:'03', sel:'.resa-form-section', style:'top:100px;left:6%', rot:-9},
    ],
  };

  function getCollected(){
    try{ return JSON.parse(localStorage.getItem(STORE_KEY)||'[]'); }catch(e){ return []; }
  }
  function saveCollected(id){
    const cur=getCollected();
    if(!cur.includes(id)){ cur.push(id); localStorage.setItem(STORE_KEY, JSON.stringify(cur)); }
  }

  /* ---------- Bouton + panneau "livret" (mêmes mécaniques que le burger/menu) ---------- */
  const burger=document.querySelector('.burger');

  const livretBtn=el('button','livret-btn',
    `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 8h16l7 7v17a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2Z"/><path d="M25 8v7h7" fill="none"/></svg>
     <span class="livret-count" id="livretCount">0</span>`);
  livretBtn.setAttribute('aria-label','Ouvrir le livret de stickers');
  document.body.appendChild(livretBtn);

  const livretPanel=el('div','livret-panel',
    `<div class="livret-inner">
       <p class="livret-eyebrow">Ta collection</p>
       <h2 class="livret-title">Livret de stickers</h2>
       <p class="livret-count-text" id="livretCountText">0 / ${STICKERS.length} récupérés</p>
       <div class="livret-grid" id="livretGrid"></div>
       <p class="livret-hint">Ils sont planqués un peu partout sur le site. Clique dessus pour les décoller.</p>
       <div class="livret-actions">
         <button class="livret-btn2 livret-reset" id="livretReset" type="button">Tout redécoller</button>
         <button class="livret-btn2 livret-close" id="livretClose" type="button">Fermer</button>
       </div>
     </div>`);
  document.body.appendChild(livretPanel);

  const livretGrid=livretPanel.querySelector('#livretGrid');
  const livretCountText=livretPanel.querySelector('#livretCountText');
  const livretCount=livretBtn.querySelector('#livretCount');

  function renderLivret(){
    const collected=getCollected();
    livretGrid.innerHTML=STICKERS.map(s=>{
      const has=collected.includes(s.id);
      return `<div class="livret-slot${has?' filled':''}">${has?`<img src="${s.file}" alt="${s.name}">`:''}</div>`;
    }).join('');
    livretCountText.textContent=`${collected.length} / ${STICKERS.length} récupérés`;
    livretCount.textContent=collected.length;
    livretBtn.classList.toggle('has-items',collected.length>0);
  }

  function toggleLivret(force){
    const open=typeof force==='boolean' ? force : !document.body.classList.contains('livret-open');
    document.body.classList.toggle('livret-open',open);
    if(open){ document.body.classList.remove('menu-open'); renderLivret(); }
  }
  livretBtn.addEventListener('click',()=>toggleLivret());
  livretPanel.querySelector('#livretClose').addEventListener('click',()=>toggleLivret(false));
  if(burger) burger.addEventListener('click',()=>toggleLivret(false));
  document.addEventListener('keydown',e=>{ if(e.key==='Escape') toggleLivret(false); });

  // Pour les répétitions avant une présentation : tout redécoller d'un coup plutôt que
  // de devoir re-parcourir le site pour vider le livret sticker par sticker.
  livretPanel.querySelector('#livretReset').addEventListener('click',()=>{
    localStorage.removeItem(STORE_KEY);
    location.reload();
  });

  function bumpLivretBtn(){
    livretBtn.classList.add('bump');
    setTimeout(()=>livretBtn.classList.remove('bump'),350);
  }

  /* ---------- Placement des stickers ramassables sur la page courante ---------- */
  let page=location.pathname.split('/').pop();
  if(!page) page='index.html'; // alias racine "/" -> index.html, seul cas où on retombe dessus
  const placements=PLACEMENTS[page]||[];
  const collected=getCollected();

  placements.forEach(p=>{
    if(collected.includes(p.id)) return;
    const host=document.querySelector(p.sel);
    if(!host) return;
    const meta=byId[p.id];
    const btn=el('button','soif-sticker',`<img src="${meta.file}" alt="${meta.name}" draggable="false">`);
    btn.style.cssText=p.style;
    btn.style.setProperty('--rot',p.rot+'deg');
    btn.setAttribute('aria-label','Ramasser le sticker '+meta.name);
    btn.addEventListener('click',()=>collectSticker(btn,p.id));
    host.appendChild(btn);
  });

  function collectSticker(stickerEl,id){
    if(stickerEl.classList.contains('peeling')||stickerEl.classList.contains('flying')) return;
    if(REDUCE){
      saveCollected(id); stickerEl.remove(); renderLivret(); bumpLivretBtn(); return;
    }
    stickerEl.classList.add('peeling');
    setTimeout(()=>{
      const from=stickerEl.getBoundingClientRect();
      const to=livretBtn.getBoundingClientRect();
      const dx=(to.left+to.width/2)-(from.left+from.width/2);
      const dy=(to.top+to.height/2)-(from.top+from.height/2);
      stickerEl.style.setProperty('--fly-x',dx+'px');
      stickerEl.style.setProperty('--fly-y',dy+'px');
      stickerEl.classList.remove('peeling');
      stickerEl.classList.add('flying');
      stickerEl.addEventListener('transitionend',()=>{
        stickerEl.remove();
        saveCollected(id);
        renderLivret();
        bumpLivretBtn();
      },{once:true});
    },220);
  }

  renderLivret();

  /* ---------- Contraste du bouton livret/burger selon ce qui défile dessous ---------- */
  // Pas de liste de sections codée en dur : on regarde la vraie couleur de fond sous
  // l'en-tête et on inverse si elle est claire (jaune/crème), pour que les boutons
  // jaunes ne s'y fondent pas.
  function bgUnderHeader(){
    // y=68 : juste sous la rangée de boutons fixes (ils font 52px de haut, top:14px),
    // pour ne jamais taper sur eux-mêmes plutôt que sur le fond de la page.
    let node=document.elementFromPoint(24,68);
    while(node && node!==document.documentElement){
      const c=getComputedStyle(node).backgroundColor;
      if(c && c!=='rgba(0, 0, 0, 0)' && c!=='transparent') return c;
      node=node.parentElement;
    }
    return getComputedStyle(document.body).backgroundColor;
  }
  function luminance(rgbStr){
    const m=rgbStr.match(/[\d.]+/g); if(!m) return 0;
    const [r,g,b]=m.map(Number);
    return (0.299*r+0.587*g+0.114*b)/255;
  }
  function updateHeaderContrast(){
    document.body.classList.toggle('header-invert', luminance(bgUnderHeader())>0.6);
  }
  let ticking=false;
  addEventListener('scroll',()=>{
    if(ticking) return; ticking=true;
    requestAnimationFrame(()=>{ updateHeaderContrast(); ticking=false; });
  },{passive:true});
  addEventListener('resize',updateHeaderContrast);
  updateHeaderContrast();
})();
