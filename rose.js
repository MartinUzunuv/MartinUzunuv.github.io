/* Rose's part of the page: a rose drawn out of one curve, her voice, and one evening from her log.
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
  const VOICE={"en":{"s":16.8,"env":"17izzwlgdb6322131grpqqpvuojga96311111111110bkzznaluxzqaxod9dilnorsklg6ciba74ba57321111111eolgnw88khfedb848bb4979rsxszzysi5444311cpmgdca84445zuqppnpommlkihb434332hrvusrxyre53bth4784rvqtsmdtvnc43fmjjihjha7ehdaa49a86621121101111110124uzzzxogb531gm8f623iec9a77642111111111112smk67hk64ig7f9zyqpojb6211111go6hceplc4263221151foootsqgffgeeebdd97222222123433322221ersnaqvnc4vznf684krnd4aromia5211127kb547u984labhf8224igb33444321","w":[0,0.64,0.8,1.76,2.16,2.4,2.52,2.64,3.6,3.76,3.92,4.08,4.44,5.12,5.28,5.52,5.84,6.44,6.56,6.64,7.2,7.36,7.56,7.8,8,8.16,9.24,9.48,9.68,9.76,10.88,11.04,11.2,11.52,12,12.32,12.72,12.92,13.04,13.28,14.2,14.32,14.48,14.68,15.04,15.6,15.76,15.96,16.08]},"bg":{"s":18.6,"env":"cfddzzfhxuwb7ig84311011211loi86nrorkwqea42111211111111101gnod55txqmqof49keffxtojc48owjklookkkmm8a87321111112101kpmpkda229ud6324khbajkl4gne3buuac3211113zk6523fe92ccdc533crolpi83211qj7gn95arvsj662cjig73299wrr85543gifrb44lb54dgcc7ilhe97866153100000000001zzzwspqzsopploe758orsledb624ljkkf721glkia6jql5312lthhiijkbb84kurrg6fplkllg42bnkfc4116fle7nzzd948b425ieifa327dgd973estpg679239878977841254100122221211blzzc6ad745zz7jvnhkokf732dijea5211118putznc55f8bfc42ehdf699877210","w":[0,0.96,1.12,1.4,2.24,2.72,2.83,3.28,3.52,4.4,4.84,5.2,6.04,6.4,7.12,7.24,7.96,8.08,8.4,8.52,9.08,10,10.2,10.6,11.52,11.68,12,12.4,13.4,14.32,14.56,15.12,16,16.16,16.32,16.72,17.4,17.76,17.88,18]}};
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
    if(!au||au.lang!==lang){au=new Audio('rose/hello-'+lang+'.mp3'); au.lang=lang;
      const mine=au; au.addEventListener('ended',()=>{if(au===mine) stop()}); if(calm) au.addEventListener('timeupdate',()=>{if(playing&&au===mine) words()})}
    au.currentTime=0;
    au.play().then(()=>{playing=true; btn.classList.add('on'); says.classList.add('live'); btn.setAttribute('aria-pressed','true'); wake()},stop);
  }
  const toggle=()=>playing?stop():play();
  btn.addEventListener('click',toggle); cv.addEventListener('click',toggle);
  document.addEventListener('mu:lang',()=>{stop(); split()}); split();

  /* ---------- the log: the light runs down as you read, and the rose turns a little further with every entry ---------- */
  const log=box.querySelector('.log'), items=[...log.querySelectorAll('li')];
  const nav=document.querySelector('.nav');
  function run(){
    const b=box.getBoundingClientRect(); nav.classList.toggle('night',b.top<30&&b.bottom>30);
    const r=log.getBoundingClientRect(); if(r.top>innerHeight*1.2||r.bottom<-innerHeight) return;
    const at=calm?1e9:innerHeight*.66-r.top; let n=0;
    items.forEach((li,i)=>{const y=li.offsetTop+13, next=items[i+1]; li.classList.toggle('on',y<=at); if(y<=at) n++;
      if(next) li.style.setProperty('--f',Math.min(1,Math.max(0,(at-y)/(next.offsetTop+13-y))).toFixed(3))});
    want=.38+n*.04;
  }
  addEventListener('scroll',run,{passive:true});
  addEventListener('resize',()=>{fit(); paint(); run()});
  document.addEventListener('visibilitychange',wake);
  if('IntersectionObserver' in window&&!calm) new IntersectionObserver(es=>es.forEach(e=>{seen=e.isIntersecting; wake()}),{threshold:.12}).observe(cv);
  else {open=1; seen=true}
  fit(); paint(); run(); wake();
})();
