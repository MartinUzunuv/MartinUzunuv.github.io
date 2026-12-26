/* Conway's Game of Life behind the footer: the small secret Martin's sites share (qo.ax and dragon.business have it too).
   A click on an empty place adds or removes a cell. It stands still while out of sight and for whoever asks for less motion. */
(function(){
  const canvas=document.querySelector('.foot .life'), home=canvas&&canvas.parentElement, ctx=canvas&&canvas.getContext('2d');
  if(!ctx) return;
  const CELL=16, TURN=560, calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SEEDS=[[[1,0],[2,1],[0,2],[1,2],[2,2]],[[1,0],[4,0],[0,1],[0,2],[4,2],[0,3],[1,3],[2,3],[3,3]],[[1,0],[2,0],[0,1],[1,1],[1,2]]];
  let w=0,h=0,now=new Uint8Array(0),next=now,gone=now,timer=0,seen=false,held=0,last=-1,still=0,before=-1,drawing=false;
  const at=(x,y)=>((y+h)%h)*w+(x+w)%w;
  function start(){
    now.fill(0); gone.fill(6);
    for(let i=0;i<now.length;i++) if(Math.random()<.08) now[i]=1;
    for(let i=0;i<Math.max(4,w*h/180);i++){
      const cx=Math.floor(Math.random()*w),cy=Math.floor(Math.random()*h),fx=Math.random()<.5?-1:1,fy=Math.random()<.5?-1:1;
      for(const [x,y] of SEEDS[i%3]) now[at(cx+x*fx+w,cy+y*fy+h)]=1;
    }
    still=0; before=-1;
  }
  function paint(){
    const r=canvas.getBoundingClientRect(); ctx.clearRect(0,0,r.width,r.height); ctx.fillStyle=getComputedStyle(canvas).color;
    for(let i=0;i<now.length;i++){
      const a=now[i]?1:gone[i]<6?(1-gone[i]/6)*.35:0; if(!a) continue;
      ctx.globalAlpha=a; ctx.fillRect(i%w*CELL+1.5,Math.floor(i/w)*CELL+1.5,CELL-3,CELL-3);
    }
  }
  function turn(){
    if(performance.now()<held) return;
    let alive=0;
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){
      const i=y*w+x, n=now[at(x-1,y-1)]+now[at(x,y-1)]+now[at(x+1,y-1)]+now[at(x-1,y)]+now[at(x+1,y)]+now[at(x-1,y+1)]+now[at(x,y+1)]+now[at(x+1,y+1)];
      next[i]=n===3||n===2&&now[i]?1:0;
      if(next[i]){gone[i]=0;alive++} else if(gone[i]<6) gone[i]++;
    }
    [now,next]=[next,now]; still=Math.abs(alive-before)<=2?still+1:0; before=alive;
    if(alive<w*h/60||still>24) start();
    paint();
  }
  function size(){
    const r=canvas.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.max(1,Math.round(r.width*dpr)); canvas.height=Math.max(1,Math.round(r.height*dpr)); ctx.setTransform(dpr,0,0,dpr,0,0);
    const nw=Math.max(8,Math.ceil(r.width/CELL)), nh=Math.max(8,Math.ceil(r.height/CELL));
    if(nw!==w||nh!==h){ w=nw; h=nh; now=new Uint8Array(w*h); next=new Uint8Array(w*h); gone=new Uint8Array(w*h); start(); }
    paint();
  }
  function run(){ clearInterval(timer); timer=seen&&!calm&&!document.hidden?setInterval(turn,TURN):0; }
  function cellOf(e){ const r=canvas.getBoundingClientRect(), x=Math.floor((e.clientX-r.left)/CELL), y=Math.floor((e.clientY-r.top)/CELL); return x<0||y<0||x>=w||y>=h?-1:y*w+x; }
  function set(i,on){ now[i]=on; gone[i]=on?0:6; last=i; held=performance.now()+1400; still=0; paint(); }
  home.addEventListener('pointerdown',e=>{
    if(calm||e.button!==0||e.target.closest('a,button,span')) return;
    const i=cellOf(e); if(i<0) return;
    drawing=e.pointerType==='mouse'; set(i,now[i]?0:1);
  });
  home.addEventListener('pointermove',e=>{ if(!drawing) return; const i=cellOf(e); if(i>=0&&i!==last&&!now[i]) set(i,1); });
  home.addEventListener('selectstart',e=>{ if(drawing) e.preventDefault(); });
  for(const t of ['pointerup','pointercancel']) addEventListener(t,()=>{ drawing=false; });
  document.addEventListener('visibilitychange',run);
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([e])=>{ seen=e.isIntersecting; run(); }).observe(canvas);
  size();
})();
