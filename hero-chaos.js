(() => {
  'use strict';
  const hero = document.querySelector('.hero');
  const canvas = document.getElementById('meme-chaos');
  const introCanvas = document.getElementById('intro-explosions');
  const context = canvas.getContext('2d');
  const introContext = introCanvas.getContext('2d');
  const appsCanvas = document.getElementById('apps-scubas');
  const appsContext = appsCanvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const manifest = window.WOS_MEMES;
  if (!manifest) return;
  const sprites = {};
  let width=0,height=0,viewWidth=0,viewHeight=0,appsWidth=0,appsHeight=0,raf=0,last=0,clock=0;
  let paused=reduced.matches,visible=true,appsVisible=false,ready=false,phase='loading',phaseStart=0;
  let flybyClock=0,flyby=null,nextFlybyAt=8000+Math.random()*4000;

  function fit(target,ctx,w,h) {
    const ratio=Math.min(devicePixelRatio || 1,1.5);
    target.width=Math.round(w*ratio);target.height=Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  function resize() {
    width=hero.clientWidth;height=hero.clientHeight;
    viewWidth=innerWidth;viewHeight=innerHeight;
    fit(canvas,context,width,height);fit(introCanvas,introContext,viewWidth,viewHeight);
    appsWidth=appsCanvas.clientWidth;appsHeight=appsCanvas.clientHeight;
    fit(appsCanvas,appsContext,appsWidth,appsHeight);
    if(ready && paused){drawActors(clock);drawAppsCats(clock);}
    start();
  }
  function frameAt(sprite,time,loop=true) {
    let t=loop ? ((time%sprite.duration)+sprite.duration)%sprite.duration : Math.max(0,Math.min(time,sprite.duration-1));
    for(let i=0;i<sprite.ends.length;i++) if(t<sprite.ends[i]) return i;
    return sprite.frames-1;
  }
  function paint(ctx,key,time,x,y,w,h,options={}) {
    const s=sprites[key];if(!s)return;
    const frame=frameAt(s,time,options.loop!==false);
    const sx=(frame%s.columns)*s.width,sy=Math.floor(frame/s.columns)*s.height;
    ctx.save();ctx.translate(x,y);ctx.rotate(options.angle || 0);
    ctx.scale(options.flip ? -1 : 1,1);ctx.globalAlpha=options.opacity ?? 1;
    ctx.imageSmoothingEnabled=key!=='pixelBlast' && key!=='ufo';
    ctx.drawImage(s.image,sx,sy,s.width,s.height,-w/2,-h/2,w,h);ctx.restore();
  }
  const desktopActors=[
    {key:'scuba',x:.13,y:.47,h:380,offset:0,angle:-.12},
    {key:'scuba',x:.86,y:.48,h:360,offset:1700,angle:.12,flip:true},
    {key:'scuba',x:.30,y:.62,h:290,offset:3600,angle:.08},
    {key:'trex',x:.12,y:.74,w:320,offset:100,flip:true},
    {key:'trex',x:.87,y:.73,w:295,offset:900},
    {key:'trex',x:.045,y:.57,h:120,offset:0,angle:.08},
    {key:'trex',x:.95,y:.55,h:110,offset:300,angle:-.13,flip:true},
    {key:'happy',x:.50,y:.15,w:154,offset:0,angle:-.12},
    {key:'happy',x:.72,y:.74,w:147,offset:200,angle:.17}
  ];
  const mobileActors=[
    {key:'scuba',x:.13,y:.20,h:195.5,offset:0,angle:-.14},
    {key:'scuba',x:.86,y:.24,h:207.4,offset:1900,angle:.14,flip:true},
    {key:'scuba',x:.18,y:.75,h:231.2,offset:3800,angle:-.07},
    {key:'trex',x:.82,y:.78,w:245,offset:500},
    {key:'trex',x:.94,y:.56,h:94,offset:0,angle:.1},
    {key:'happy',x:.19,y:.60,w:149.24,offset:100,angle:-.18},
    {key:'happy',x:.53,y:.15,w:138.32,offset:300,angle:.1}
  ];
  function drawActors(time) {
    context.clearRect(0,0,width,height);
    const actors=width<=700 ? mobileActors : desktopActors;
    const scale=width<=700 ? Math.min(width/390,1) : Math.min(width/1350,1.15);
    actors.forEach((actor,index)=>{
      const s=sprites[actor.key];if(!s)return;
      const w=(actor.w || actor.h*s.width/s.height)*scale;
      const h=(actor.h || actor.w*s.height/s.width)*scale;
      const sway=reduced.matches ? 0 : Math.sin(time/1400+index)*5;
      paint(context,actor.key,time+actor.offset,actor.x*width,actor.y*height+sway,w,h,{angle:actor.angle,flip:actor.flip});
    });
  }
  function drawAppsCats(time){
    appsContext.clearRect(0,0,appsWidth,appsHeight);
    const s=sprites.scuba;if(!s || !appsWidth || !appsHeight)return;
    const h=Math.min(appsHeight*.96,appsWidth/2.65*s.height/s.width),w=h*s.width/s.height;
    const left=w/2+6,stride=(appsWidth-w-12)/2;
    for(let i=0;i<3;i++)paint(appsContext,'scuba',time+i*2200,left+i*stride,appsHeight/2,w,h,{flip:i===1});
  }
  function resetFlyby(){flyby=null;nextFlybyAt=flybyClock+8000+Math.random()*4000;}
  function drawFlyby(time){
    const s=sprites.ufo;if(!s || paused || reduced.matches)return;
    if(!flyby && time>=nextFlybyAt){
      flyby={start:time,duration:3300+Math.random()*900,left:Math.random()<.5,y:.2+Math.random()*.55};
    }
    if(!flyby)return;
    const progress=(time-flyby.start)/flyby.duration;
    if(progress>=1){flyby=null;nextFlybyAt=time+16000+Math.random()*12000;return;}
    const w=width<=700 ? Math.min(175,width*.48) : Math.min(290,width*.24),h=w*s.height/s.width;
    const across=-w+(width+2*w)*progress;
    const x=flyby.left ? across : width-across;
    const y=height*flyby.y+Math.sin(progress*Math.PI*2)*height*.035;
    paint(context,'ufo',time-flyby.start,x,y,w,h,{angle:Math.sin(progress*Math.PI*2)*.055});
  }
  function missile(x,y,size,angle) {
    introContext.save();introContext.translate(x,y);introContext.rotate(angle);
    // The incoming projectile is deliberately separate from every explosion.
    introContext.fillStyle='#a6a7a1';introContext.fillRect(-size*.60,-size*.10,size*.70,size*.20);
    introContext.fillStyle='#efeee5';introContext.fillRect(-size*.50,-size*.075,size*.62,size*.06);
    introContext.fillStyle='#d75035';introContext.beginPath();introContext.moveTo(size*.10,-size*.10);introContext.lineTo(size*.35,0);introContext.lineTo(size*.10,size*.10);introContext.fill();
    introContext.fillStyle='#6e716a';introContext.beginPath();introContext.moveTo(-size*.60,0);introContext.lineTo(-size*.74,-size*.25);introContext.lineTo(-size*.40,0);introContext.lineTo(-size*.74,size*.25);introContext.closePath();introContext.fill();
    introContext.fillStyle='#ff8b20';introContext.beginPath();introContext.moveTo(-size*.60,-size*.08);introContext.lineTo(-size*1.3,0);introContext.lineTo(-size*.60,size*.08);introContext.fill();
    introContext.restore();
  }
  function drawIntro(t) {
    introContext.clearRect(0,0,viewWidth,viewHeight);
    const targets=[{sx:-.1,sy:-.1,tx:.48,ty:.50,delay:0},{sx:1.1,sy:-.1,tx:.57,ty:.47,delay:100},{sx:.7,sy:1.1,tx:.52,ty:.58,delay:160}];
    for(const p of targets){
      const progress=(t-p.delay)/560;
      if(progress<0 || progress>1)continue;
      const sx=p.sx*viewWidth,sy=p.sy*viewHeight,tx=p.tx*viewWidth,ty=p.ty*viewHeight;
      missile(sx+(tx-sx)*progress,sy+(ty-sy)*progress,Math.min(viewWidth*.13,150),Math.atan2(ty-sy,tx-sx));
    }
    // The sample's explosion is clipped after its cat and missile have disappeared.
    // It sits behind overlapping organic explosions, with its hard edges offscreen.
    const central=t-630;
    if(central>=0 && central<1500){
      const size=Math.max(viewWidth,viewHeight)*1.65;
      const opacity=Math.min(central/100,1)*Math.max(0,1-Math.max(0,central-450)/1050);
      paint(introContext,'blast',central*.9,viewWidth*.5,viewHeight*.5,size,size*.86,{loop:false,opacity});
    }
    const columns=viewWidth>700 ? 5 : 3,rows=3;
    const s=sprites.pixelBlast;
    for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
      const distance=Math.abs(col-(columns-1)/2)+Math.abs(row-1);
      const age=t-560-distance*75;
      if(age<0 || age>s.duration+350)continue;
      const w=Math.max(viewWidth/columns*1.85,viewHeight/rows*1.3);
      const fade=Math.min(age/80,1)*Math.max(0,1-Math.max(0,age-s.duration+250)/600);
      paint(introContext,'pixelBlast',age,(col+.5)*viewWidth/columns,(row+.62)*viewHeight/rows,w,w*s.height/s.width,{loop:false,opacity:fade,flip:col%2===0});
    }
  }
  function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
  function start(){if(ready && !paused && (visible || appsVisible) && !document.hidden && !raf)raf=requestAnimationFrame(tick);}
  function finishIntro(){phase='memes';phaseStart=clock;introContext.clearRect(0,0,viewWidth,viewHeight);introCanvas.hidden=true;hero.dataset.chaos='memes';}
  function tick(now){
    raf=0;if(paused || (!visible && !appsVisible) || document.hidden)return;
    const elapsed=last ? Math.min(now-last,80) : 0;
    clock+=elapsed;last=now;
    if(phase==='intro'){
      const t=clock-phaseStart;
      // Full-size, fully opaque memes appear under the blast while it covers them.
      if(t>=900 && visible)drawActors(clock);
      drawIntro(t);
      if(t>=3100)finishIntro();
    }else if(phase==='memes' && visible){flybyClock+=elapsed;drawActors(clock);drawFlyby(flybyClock);}
    if(appsVisible)drawAppsCats(clock);
    raf=requestAnimationFrame(tick);
  }
  window.addEventListener('wos:motion',event=>{
    paused=event.detail.paused || reduced.matches;
    if(paused){stop();resetFlyby();if(ready){finishIntro();drawActors(clock);drawAppsCats(clock);}}
    else start();
  });
  reduced.addEventListener('change',event=>{
    if(event.matches){paused=true;stop();resetFlyby();if(ready){finishIntro();drawActors(0);drawAppsCats(0);}}
  });
  window.addEventListener('wos:corrupt',()=>{
    if(!ready || paused || reduced.matches || !visible)return;
    phase='intro';phaseStart=clock;resetFlyby();introCanvas.hidden=false;hero.dataset.chaos='exploding';
    context.clearRect(0,0,width,height);start();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else start();});
  new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting && entries[0].intersectionRatio>.15;
    if(!visible)resetFlyby();
    if(!visible && ready && phase==='intro')finishIntro();
    if(!visible && !appsVisible)stop();else start();
  },{threshold:[0,.15]}).observe(hero);
  new IntersectionObserver(entries=>{
    appsVisible=entries[0].isIntersecting;
    if(appsVisible){if(ready)drawAppsCats(clock);start();}
    else if(!visible)stop();
  },{threshold:0}).observe(appsCanvas);
  new ResizeObserver(resize).observe(hero);
  new ResizeObserver(resize).observe(appsCanvas);
  window.addEventListener('resize',resize,{passive:true});
  introCanvas.hidden=true;resize();
  Promise.allSettled(Object.entries(manifest).map(([key,data])=>new Promise((resolve,reject)=>{
    const image=new Image();
    image.onload=()=>{let sum=0;sprites[key]={...data,image,ends:data.durations.map(d=>sum+=d)};resolve();};
    image.onerror=reject;image.src=data.src;
  }))).then(()=>{
    ready=true;
    if(!sprites.scuba || !sprites.trex){introCanvas.hidden=true;return;}
    const rect=hero.getBoundingClientRect();
    const startAtTop=!location.hash || location.hash==='#top';
    if(startAtTop && !paused && !reduced.matches && sprites.blast && sprites.pixelBlast && rect.top<innerHeight && rect.bottom>height*.6){
      phase='intro';phaseStart=clock;introCanvas.hidden=false;hero.dataset.chaos='exploding';start();
    }else{finishIntro();drawActors(clock);drawAppsCats(clock);start();}
  });
})();
