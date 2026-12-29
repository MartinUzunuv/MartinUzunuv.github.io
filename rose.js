/* Rose's part of the page: a rose drawn out of one curve, and her voice.
   The curve is r = s(1 - a(1 - |cos(5θ/2)|)^e): five petals. Thirty-six of them, each a little larger and a little more turned
   than the one inside it, make the flower. It opens when you reach it, breathes slowly, and moves with her voice. */
(function(){
  const box=document.getElementById('rose'), cv=box&&box.querySelector('canvas'), c=cv&&cv.getContext('2d'); if(!c) return;
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches, bg=()=>document.documentElement.lang==='bg';
  const N=36, STEPS=160, TAU=Math.PI*2;
  /* the five petals, worked out once: every curve is this one, made larger and turned */
  const CX=[], CY=[], DIP=[];
  for(let i=0;i<STEPS;i++){const t=i/STEPS*TAU; CX.push(Math.cos(t)); CY.push(Math.sin(t)); DIP.push(Math.pow(1-Math.abs(Math.cos(2.5*t)),1.8))}
  /* how loud she is, 25 times a second (0-z), and when each word begins: worked out from the recordings beforehand */
  const VOICE={"en":{"s":6.6,"env":"04cvtmc644211106mmhefili865422232000000002buzzqzythkkgebc8769ba44223315hedea74apminl589973379965113410001111111006kzzn7afikmqe45afdabb7fd9d74321477413584221323210000","w":[0,0.56,0.8,1.68,1.88,2.16,2.48,2.84,3.12,3.52,3.68,4.48,4.96,5.12,5.28,5.4,5.6,5.8,5.92]},"bg":{"s":7.5,"env":"0774qzwezzsa2bd41100000011jrd43chpqlxoa53244200011110108ie8k57k5dc82mv8aza3edbekba98411003ilj568jf3daeakh9mkb1225210000000001e933zzknone53cc9ba310cpojc76e13shmohm521bhg9bglgdhiinvb4342000","w":[0,0.96,1.12,1.4,2.16,2.56,2.96,3.64,3.88,4.08,4.96,5.6,6.08,6.28,6.4,6.88,7.04]}};
  let size=0, open=calm?1:0, seen=false, raf=0, last=0, clock=0, loud=0, turn=0, mood=.38, want=.38;

  function fit(){const d=Math.min(2,devicePixelRatio||1), w=cv.clientWidth; if(!w) return; size=w; cv.width=cv.height=Math.round(w*d); c.setTransform(d,0,0,d,w*d/2,w*d/2)}
  function paint(){
    c.clearRect(-size,-size,size*2,size*2);
    const R=size*.462, breath=calm?0:Math.sin(clock*.55)*.018, a=.4+breath+loud*.1, tw=mood+(calm?0:Math.sin(clock*.21)*.05);
    for(let j=0;j<N;j++){
      const u=(j+1)/N, on=Math.min(1,Math.max(0,open*1.9-u*.9)); if(on<=0) continue;
      const k=1-Math.pow(1-on,3), ripple=loud*.05*Math.sin(u*9-clock*7);
      const s=R*Math.pow(u,.9)*(.55+.45*k)*(1+ripple), ph=(tw*Math.pow(u,1.2)-(1-k)*.35)*TAU+turn;
      const co=Math.cos(ph)*s, si=Math.sin(ph)*s, deep=a*(.4+.6*u);
      c.beginPath();
      for(let i=0;i<STEPS;i++){const r=1-deep*DIP[i], x=CX[i]*r, y=CY[i]*r; c.lineTo(x*co+y*si,y*co-x*si)}
      c.closePath();
      c.strokeStyle='rgba('+(j===N-1?'255,255,255':'214,223,255')+','+((.26+.6*Math.pow(u,1.4)+loud*.2)*k).toFixed(3)+')';
      c.lineWidth=.6+.55*u; c.stroke();
    }
  }
  function frame(now){
    raf=0;
    /* breathing is slow, thirty pictures a second are plenty; opening and speaking get them all */
    if(open>=1&&!playing&&now-last<30){raf=requestAnimationFrame(frame); return}
    const dt=Math.min(.05,(now-last)/1000||0); last=now; clock+=dt;
    if(open<1) open=Math.min(1,open+dt/2.4);
    turn+=dt*(.035+loud*.12); mood+=(want-mood)*Math.min(1,dt*1.6);
    const v=playing?level():0; loud+=(v-loud)*Math.min(1,dt*(v>loud?18:7));
    paint(); if(playing) words();
    if(seen&&!document.hidden) raf=requestAnimationFrame(frame);
  }
  const wake=()=>{if(!raf&&seen&&!calm){last=performance.now(); raf=requestAnimationFrame(frame)}};

  /* ---------- her voice: fetched only when somebody asks to hear it ---------- */
  const btn=document.getElementById('hear'), says=document.getElementById('says'), len=btn.querySelector('.len');
  let au=null, playing=false, lang='', parts=[];
  const V=()=>VOICE[lang]||VOICE.en, clockOf=s=>'0:'+String(Math.max(0,Math.ceil(s))).padStart(2,'0');
  const level=()=>parseInt(V().env[Math.floor(au.currentTime*25)]||'0',36)/35;
  function split(){lang=bg()?'bg':'en'; const t=says.textContent.trim().split(/\s+/); says.textContent='';
    t.forEach((w,i)=>{if(i) says.append(' '); const s=document.createElement('span'); s.textContent=w; says.append(s)}); parts=[...says.children];
    len.textContent=clockOf(V().s)}
  function words(){const t=au.currentTime+.06; parts.forEach((s,i)=>s.classList.toggle('said',V().w[i]<=t)); len.textContent=clockOf(V().s-au.currentTime)}
  function stop(){if(au) au.pause(); playing=false; btn.classList.remove('on'); says.classList.remove('live'); len.textContent=clockOf(V().s); btn.setAttribute('aria-pressed','false')}
  function play(){
    if(!au||au.lang!==lang){au=new Audio('rose/hello-'+lang+'.mp3?v=2'); au.lang=lang;
      const mine=au; au.addEventListener('ended',()=>{if(au===mine) stop()}); if(calm) au.addEventListener('timeupdate',()=>{if(playing&&au===mine) words()})}
    au.currentTime=0;
    au.play().then(()=>{playing=true; btn.classList.add('on'); says.classList.add('live'); btn.setAttribute('aria-pressed','true'); wake()},stop);
  }
  const toggle=()=>playing?stop():play();
  btn.addEventListener('click',toggle); cv.addEventListener('click',toggle);
  document.addEventListener('mu:lang',()=>{stop(); split()}); split();

  /* ---------- the menu goes dark over her part, and the rose turns a little further as you scroll past ---------- */
  const nav=document.querySelector('.nav');
  function run(){
    const b=box.getBoundingClientRect(); nav.classList.toggle('night',b.top<30&&b.bottom>30);
    want=.3+.26*Math.min(1,Math.max(0,1-b.bottom/(innerHeight+b.height)));
  }
  addEventListener('scroll',run,{passive:true});
  addEventListener('resize',()=>{fit(); paint(); run()});
  document.addEventListener('visibilitychange',wake);
  if('IntersectionObserver' in window&&!calm) new IntersectionObserver(es=>es.forEach(e=>{seen=e.isIntersecting; wake()}),{threshold:.05}).observe(box);
  else {open=1; seen=true}
  fit(); paint(); run(); wake();
})();

/* ---------- the letter at the end: sent without leaving the page. As a plain form, not as JSON: a browser asks leave before it
   sends JSON to another site, and the service refuses that question (30 Dec 2026) ---------- */
(function(){
  const f=document.getElementById('letter'); if(!f||!window.fetch) return;
  const say=(en,bg)=>document.documentElement.lang==='bg'?bg:en;
  const area=f.querySelector('textarea'), fine=f.querySelector('.fine'), btn=f.querySelector('.cta');
  const grow=()=>{area.style.height='auto'; area.style.height=area.scrollHeight+'px'}; area.addEventListener('input',grow); grow();
  document.addEventListener('mu:lang',grow);
  document.querySelectorAll('a[href="#request"]').forEach(a=>a.addEventListener('click',()=>setTimeout(()=>f.elements.name.focus({preventScroll:true}),900)));
  f.addEventListener('submit',async e=>{
    e.preventDefault(); btn.disabled=true;
    try{
      const r=await fetch(f.action,{method:'POST',headers:{accept:'application/json'},body:new FormData(f)});
      if(!r.ok) throw 0;
      const who=f.elements.name.value.trim(), t=f.querySelector('.thanks'); t.textContent=say('Thank you, '+who+'. Your letter is with me.','Благодаря, '+who+'. Писмото ви е при мен.');
      f.classList.add('sent'); f.setAttribute('tabindex','-1'); f.focus({preventScroll:true});
    }catch(_){btn.disabled=false; fine.classList.add('bad'); fine.textContent=say('It didn\'t go out. Your words are still here, please try once more.','Не се изпрати. Написаното е още тук, моля, опитайте пак.')}
  });
})();
