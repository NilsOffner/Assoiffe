(function(){
  const el=(t,c,h)=>{const n=document.createElement(t);if(c)n.className=c;if(h!=null)n.innerHTML=h;return n;};
  const $=id=>document.getElementById(id);

  const modal=el('div','game-modal','',);
  modal.innerHTML=`
    <div class="game-modal-backdrop" id="gameBackdrop"></div>
    <div class="game-modal-panel">
      <button class="game-modal-close" id="gameModalClose" type="button" aria-label="Fermer">×</button>
      <div class="game-modal-scroll">
        <div class="game-hero-mini">
          <img class="game-badge" src="Crève-de-Soif_LOGO.svg" alt="Crève de Soif">
          <p class="game-sub">Une pile de canettes, trois lancers, zéro pitié. Vise juste.</p>
        </div>
        <div class="game-hud">
          <div class="hud-item"><span class="hud-label">Score</span><span class="hud-value" id="hudScore">0</span></div>
          <div class="hud-item"><span class="hud-label">Lancers</span><span class="hud-value" id="hudThrows">3</span></div>
          <button class="video-btn" id="videoBtn" type="button" aria-label="Voir le motion design">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7-11-7Z"/></svg>
          </button>
        </div>
        <div class="game-zone" id="gameZone">
          <div class="pyramid" id="pyramid"></div>
          <div class="ball" id="ball"></div>
          <div class="game-result" id="gameResult">
            <img class="result-face" id="resultFace" src="Stickers/Stickers-07.svg" alt="">
            <h2 class="result-title" id="resultTitle">Perdu</h2>
            <p class="result-text" id="resultText">0 / 6 canettes.</p>
            <div class="result-actions">
              <button class="result-btn" id="replayBtn" type="button">Rejouer</button>
              <a class="result-btn result-btn-alt" href="reservation.html">Je me sens prêt</a>
            </div>
          </div>
        </div>
        <p class="game-hint" id="gameHint">Clique dans la zone pour lancer la canette</p>
      </div>
    </div>
    <div class="video-modal" id="videoModal">
      <button class="video-modal-close" id="videoModalClose" type="button" aria-label="Fermer">×</button>
      <button class="video-ad-btn" id="videoAdBtn" type="button" aria-pressed="false" aria-label="Activer l'audiodescription">AD</button>
      <video id="videoEl" controls preload="none"
        src="Vidéo/ASSOIFFE_Chamboule-tout.mp4"
        data-src-normal="Vidéo/ASSOIFFE_Chamboule-tout.mp4"
        data-src-ad="Vidéo/AUDIODESCRIPTION_ASSOIFFE_Chamboule-tout.mp4"></video>
    </div>`;
  document.body.appendChild(modal);

  const pyramid=$('pyramid'), ball=$('ball'), gameZone=$('gameZone'), gameHint=$('gameHint');
  const hudScore=$('hudScore'), hudThrows=$('hudThrows');
  const gameResult=$('gameResult'), resultFace=$('resultFace'), resultTitle=$('resultTitle'), resultText=$('resultText');
  const replayBtn=$('replayBtn');
  const videoBtn=$('videoBtn'), videoModal=$('videoModal'), videoModalClose=$('videoModalClose'), videoEl=$('videoEl'), videoAdBtn=$('videoAdBtn');
  const gameBackdrop=$('gameBackdrop'), gameModalClose=$('gameModalClose');

  const MAX_THROWS=3;
  const ROWS=[3,2,1]; // bas -> haut
  const TOTAL_CANS=ROWS.reduce((a,b)=>a+b,0);
  let score=0, throwsLeft=MAX_THROWS, cansStanding=TOTAL_CANS, animating=false, over=false;

  function buildPyramid(){
    pyramid.innerHTML='';
    ROWS.forEach(count=>{
      const row=document.createElement('div'); row.className='pyr-row';
      for(let i=0;i<count;i++) row.appendChild(document.createElement('div')).className='can';
      pyramid.appendChild(row);
    });
    cansStanding=TOTAL_CANS;
  }

  function resetGame(){
    score=0; throwsLeft=MAX_THROWS; over=false; animating=false;
    buildPyramid();
    hudScore.textContent=score;
    hudThrows.textContent=throwsLeft;
    gameHint.textContent='Clique dans la zone pour lancer la canette';
    gameResult.classList.remove('show','win');
    gameResult.classList.remove('bg-grid','bg-grid-yellow');
    ball.style.transition='none';
    ball.style.left='50%'; ball.style.bottom='6%'; ball.style.transform='translate(-50%,0)';
  }

  function throwAt(clientX){
    if(animating||over||throwsLeft<=0) return;
    animating=true;
    const zoneRect=gameZone.getBoundingClientRect();
    const targetX=Math.max(20,Math.min(zoneRect.width-20, clientX-zoneRect.left));
    ball.style.transition='none';
    ball.style.left='50%'; ball.style.bottom='6%'; ball.style.transform='translate(-50%,0) scale(1)';
    void ball.offsetWidth; // force reflow avant de relancer la transition
    requestAnimationFrame(()=>{
      ball.style.transition='left .42s cubic-bezier(.3,.5,.3,1), bottom .42s cubic-bezier(.2,.7,.3,1), transform .42s ease';
      ball.style.left=targetX+'px';
      ball.style.bottom='42%';
      ball.style.transform='translate(-50%,0) scale(.85) rotate(300deg)';
    });
    setTimeout(()=>resolveThrow(targetX),440);
  }

  function resolveThrow(targetX){
    const zoneRect=gameZone.getBoundingClientRect();
    const HIT_RADIUS=34;
    let knocked=0;
    [...pyramid.querySelectorAll('.can:not(.knocked)')].forEach(can=>{
      const r=can.getBoundingClientRect();
      const cx=r.left+r.width/2-zoneRect.left;
      if(Math.abs(cx-targetX)<HIT_RADIUS){ can.classList.add('knocked'); knocked++; }
    });
    score+=knocked; cansStanding-=knocked; throwsLeft--;
    hudScore.textContent=score; hudThrows.textContent=throwsLeft;
    animating=false;

    if(cansStanding<=0) endGame(true);
    else if(throwsLeft<=0) endGame(false);
    else gameHint.textContent = knocked>0
      ? `${knocked} canette${knocked>1?'s':''} de tombée${knocked>1?'s':''} ! Encore ${throwsLeft}.`
      : `Raté. Encore ${throwsLeft}.`;
  }

  function endGame(won){
    over=true;
    gameHint.textContent='';
    gameResult.classList.toggle('win',won);
    if(won){
      resultFace.src='Stickers/Stickers-08.svg';
      resultTitle.textContent='Gagné';
      resultText.textContent=`${score} / ${TOTAL_CANS} canettes. T'as tout cassé.`;
      gameResult.classList.add('bg-grid-yellow');
    } else {
      resultFace.src='Stickers/Stickers-07.svg';
      resultTitle.textContent='Perdu';
      resultText.textContent=`${score} / ${TOTAL_CANS} canettes. Retente ta chance.`;
      gameResult.classList.add('bg-grid');
    }
    gameResult.classList.add('show');
  }

  gameZone.addEventListener('click',e=>{ if(e.target.closest('#gameResult')) return; throwAt(e.clientX); });
  replayBtn.addEventListener('click',resetGame);

  videoBtn.addEventListener('click',()=>videoModal.classList.add('show'));
  function closeVideo(){
    videoModal.classList.remove('show'); videoEl.pause();
    // On repart toujours sur la version normale à la prochaine ouverture.
    if(adOn){ adOn=false; videoEl.src=videoEl.dataset.srcNormal; videoAdBtn.classList.remove('active'); videoAdBtn.setAttribute('aria-pressed','false'); videoAdBtn.setAttribute('aria-label',"Activer l'audiodescription"); }
  }
  videoModalClose.addEventListener('click',closeVideo);
  videoModal.addEventListener('click',e=>{ if(e.target===videoModal) closeVideo(); });

  let adOn=false;
  videoAdBtn.addEventListener('click',()=>{
    adOn=!adOn;
    const wasPlaying=!videoEl.paused, t=videoEl.currentTime;
    videoEl.src=adOn?videoEl.dataset.srcAd:videoEl.dataset.srcNormal;
    videoEl.load();
    videoAdBtn.classList.toggle('active',adOn);
    videoAdBtn.setAttribute('aria-pressed',String(adOn));
    videoAdBtn.setAttribute('aria-label',adOn?"Revenir à la version normale":"Activer l'audiodescription");
    videoEl.addEventListener('loadedmetadata',()=>{ videoEl.currentTime=t; if(wasPlaying) videoEl.play(); },{once:true});
  });

  /* ---------- Ouverture / fermeture de la fenêtre pop-up ---------- */
  function openGame(){
    document.body.classList.remove('menu-open','livret-open');
    modal.classList.add('open');
    document.body.style.overflow='hidden';
    resetGame();
  }
  function closeGame(){
    modal.classList.remove('open');
    document.body.style.overflow='';
    closeVideo();
  }
  gameModalClose.addEventListener('click',closeGame);
  gameBackdrop.addEventListener('click',closeGame);
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape') return;
    if(videoModal.classList.contains('show')) closeVideo();
    else if(modal.classList.contains('open')) closeGame();
  });

  window.SoifGame={open:openGame,close:closeGame};
})();
