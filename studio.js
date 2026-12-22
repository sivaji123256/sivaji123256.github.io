(() => {
  'use strict';
  const canvas = document.getElementById('intelligence-core');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha:true });
  const stage = document.getElementById('core-stage');
  const toggle = document.getElementById('motion-toggle');
  const buttons = [...document.querySelectorAll('[data-mode]')];
  if (!ctx) { toggle.hidden=true; buttons.forEach(b=>b.disabled=true); return; }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let paused=reduce.matches, visible=true, mode='vision', W=1,H=1,dpr=1, frame=0,last=0, elapsed=0;
  const cursor={x:0,y:0}; let rx=-0.28, ry=0.2;
  const TAU=Math.PI*2;
  const modedata={
    vision:{tag:'Neural field',desc:'Computer vision · spatial perception and feature extraction',a:[172,154,255],b:[111,245,218]},
    agents:{tag:'Agent network',desc:'Agentic AI · orchestration, tool use and coordinated reasoning',a:[131,191,255],b:[123,246,215]},
    language:{tag:'Token space',desc:'Generative AI · semantic representations and token relationships',a:[213,154,255],b:[128,220,255]}
  };
  const rand = i => {const x=Math.sin(i*127.1+17.3)*43758.5453123;return x-Math.floor(x);};
  const add=(ar,x,y,z,weight=1)=>{ar.push({x,y,z,weight});return ar.length-1};
  const link=(links,a,b,weight=1)=>links.push({a,b,weight});
  function sphere(){
    let points=[],edges=[],N=420, golden=Math.PI*(3-Math.sqrt(5));
    for(let i=0;i<N;i++){
      let y=1-2*(i+.5)/N, r=Math.sqrt(1-y*y),a=i*golden;
      let radius=0.94+0.08*Math.sin(a*3+y*7)+0.04*(rand(i)-.5);
      add(points,Math.cos(a)*r*radius,y*radius,Math.sin(a)*r*radius,.6+rand(i+10)*.7);
    }
    const near=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2;
    for(let i=0;i<N;i++){
      const neighbors=[];
      for(let j=i+1;j<N;j++){let dist=near(points[i],points[j]);if(dist<.067)neighbors.push({j,dist})}
      neighbors.sort((a,b)=>a.dist-b.dist).slice(0,4).forEach(({j})=>link(edges,i,j,.7));
    }
    for(let i=0;i<62;i++){
      let a=i*golden,y=rand(i+700)*2-1,r=Math.sqrt(1-y*y)*(.2+rand(i+20)*.65);
      const j=add(points,Math.cos(a)*r,y*.85,Math.sin(a)*r,.7);
      link(edges,j,Math.floor(rand(i+333)*N),.3);
    }
    return{points,edges};
  }
  function agents(){
    const points=[],edges=[];const center=add(points,0,0,0,3);
    const centers=[];
    for(let i=0;i<7;i++){
      let a=i*TAU/7;const c=add(points,Math.cos(a)*.94,.34*Math.sin(a*2),Math.sin(a)*.94,2.6);
      centers.push(c);link(edges,center,c,2);
      for(let j=0;j<29;j++){
        let angle=j*2.39996,r=.12+.18*rand(i*40+j),p=points[c];
        let k=add(points,p.x+Math.cos(angle)*r,p.y+(rand(i*90+j)-.5)*.52,p.z+Math.sin(angle)*r,.7);
        link(edges,k,c,.7);if(j>0)link(edges,k,k-1,.65);
        if(j%5===0)link(edges,k,center,.3);
      }
    }
    centers.forEach((c,i)=>link(edges,c,centers[(i+1)%centers.length],1.3));
    return{points,edges};
  }
  function language(){
    const points=[],edges=[],rows=7,cols=8,layers=6;
    const at=(l,y,x)=>l*rows*cols+y*cols+x;
    for(let l=0;l<layers;l++)for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      const t=l/(layers-1), xx=(x-(cols-1)/2)*.225, yy=(y-(rows-1)/2)*.195;
      let i=add(points,xx+.08*Math.sin(l+yy*3),yy+.1*Math.sin(xx*4+l*.9),(t-.5)*1.86,.45+rand(l*100+y*20+x)*.8);
      if(x>0)link(edges,i,at(l,y,x-1),.45);
      if(y>0)link(edges,i,at(l,y-1,x),.45);
      if(l>0&&rand(i+11)>.45)link(edges,i,at(l-1,y,x),.7);
      if(l>0&&y>0&&x>0&&rand(i+60)>.9)link(edges,i,at(l-1,y-1,x-1),.8);
    }
    return{points,edges};
  }
  const shapes={vision:sphere(),agents:agents(),language:language()};
  const rgba=(col,a)=>'rgba('+col.join(',')+','+Math.max(0,Math.min(1,a)).toFixed(3)+')';
  function project(x,y,z){
    const a=ry,b=rx, x1=x*Math.cos(a)+z*Math.sin(a), z1=z*Math.cos(a)-x*Math.sin(a);
    const y1=y*Math.cos(b)-z1*Math.sin(b), z2=y*Math.sin(b)+z1*Math.cos(b);
    const scale=Math.min(W,H)*.315;
    const perspective=3.8/(3.8-z2);
    return{x:W*.5+x1*scale*perspective,y:H*.49+y1*scale*perspective,z:z2,s:perspective};
  }
  function orbit(radius,tilt,phase,c,alpha){
    ctx.beginPath();
    const a=Math.cos(tilt),b=Math.sin(tilt),co=Math.cos(phase),si=Math.sin(phase);
    for(let i=0;i<=96;i++){
      const t=i*TAU/96,x=Math.cos(t)*radius,y=Math.sin(t)*radius*a,z=Math.sin(t)*radius*b;
      const p=project(x*co-z*si,y,x*si+z*co);
      i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);
    }
    ctx.strokeStyle=rgba(c,alpha);ctx.lineWidth=.9;ctx.stroke();
  }
  function render(){
    if(W<2||H<2) return;
    const {points,edges}=shapes[mode],{a,b}=modedata[mode];
    ctx.clearRect(0,0,W,H);
    const scale=Math.min(W,H)*.315;
    const halo=ctx.createRadialGradient(W*.5,H*.49,0,W*.5,H*.49,scale*1.75);
    halo.addColorStop(0,rgba(a,.13));halo.addColorStop(.48,rgba(a,.045));halo.addColorStop(1,rgba(a,0));
    ctx.fillStyle=halo;ctx.fillRect(0,0,W,H);
    // A subtle fixed star field, behind the rotating geometry.
    for(let i=0;i<72;i++){
      const x=rand(i+850)*W,y=rand(i+1100)*H;
      ctx.fillStyle=rgba(i%4? a:b,.13+rand(i+200)*.28);
      ctx.beginPath();ctx.arc(x,y,i%11===0?1.15:.55,0,TAU);ctx.fill();
    }
    orbit(1.42,.57,.2,a,.35);orbit(1.36,1.2,1.4,b,.24);orbit(1.28,1.05,-.85,a,.22);
    // Render an additional illuminated marker on the outer ring.
    const t=elapsed*.46+1.5, marker=project(1.42*Math.cos(t)*Math.cos(.2)-1.42*Math.sin(t)*Math.sin(.57)*Math.sin(.2),1.42*Math.sin(t)*Math.cos(.57),1.42*Math.cos(t)*Math.sin(.2)+1.42*Math.sin(t)*Math.sin(.57)*Math.cos(.2));
    ctx.beginPath();ctx.arc(marker.x,marker.y,3.5,0,TAU);ctx.fillStyle=rgba(b,.28);ctx.fill();
    ctx.beginPath();ctx.arc(marker.x,marker.y,1.5,0,TAU);ctx.fillStyle=rgba(b,.9);ctx.fill();
    const projected=points.map((p,i)=>{
      const breath=1+Math.sin(elapsed*1.45+i*.12)*.016;
      return {...project(p.x*breath,p.y*breath,p.z*breath),i,weight:p.weight};
    });
    // Depth-sorted connections and point lights produce real perspective changes.
    for(const e of edges){
      const p=projected[e.a],q=projected[e.b];
      const depth=Math.max(0,Math.min(1,((p.z+q.z)/2+1.3)/2.6));
      const color=e.a%5===0?b:a;
      ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);
      ctx.strokeStyle=rgba(color,(.065+depth*.27)*e.weight);
      ctx.lineWidth=Math.min(1.8,.5+depth*.5+e.weight*.15);ctx.stroke();
      if(e.a%37===0&&e.weight>.45){
        const qv=(elapsed*.38+rand(e.a+40))%1;
        const xx=p.x+(q.x-p.x)*qv,yy=p.y+(q.y-p.y)*qv;
        ctx.beginPath();ctx.arc(xx,yy,1.35,0,TAU);
        ctx.fillStyle=rgba(b,.65);ctx.fill();
      }
    }
    projected.sort((p,q)=>p.z-q.z);
    for(const p of projected){
      const depth=Math.max(0,Math.min(1,(p.z+1.5)/3));
      const color=p.i%6===0?b:a, rad=Math.max(.75,p.weight*(1+depth*.9)*p.s);
      if(p.weight>1.3||p.i%27===0){
        const glow=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,rad*5);
        glow.addColorStop(0,rgba(color,.44));glow.addColorStop(1,rgba(color,0));
        ctx.fillStyle=glow;ctx.fillRect(p.x-rad*5,p.y-rad*5,rad*10,rad*10);
      }
      ctx.beginPath();ctx.arc(p.x,p.y,rad,0,TAU);
      ctx.fillStyle=rgba(color,.23+depth*.75);ctx.fill();
      if(p.weight>2){ctx.beginPath();ctx.arc(p.x,p.y,rad*.38,0,TAU);ctx.fillStyle='#f4f6ff';ctx.fill();}
    }
    // Center reticle and small orbital reference marks; not faux model telemetry.
    ctx.strokeStyle=rgba(b,.42);ctx.lineWidth=.8;
    for(const side of [-1,1]){
      const x=W*.5+scale*1.43*side,y=H*.49;
      ctx.beginPath();ctx.moveTo(x,y-5);ctx.lineTo(x,y+5);ctx.moveTo(x-4,y);ctx.lineTo(x+4,y);ctx.stroke();
    }
  }
  function tick(now){
    frame=0;
    if(paused||!visible||document.hidden)return;
    if(last && now-last<31){frame=requestAnimationFrame(tick);return;}
    let delta=last?Math.min((now-last)/1000,.07):0;last=now;elapsed+=delta;
    ry+=delta*.21;
    rx+=((-0.28+cursor.y*.53)-rx)*Math.min(1,delta*4);
    // Pointer changes the angular position without accumulating an unbounded force.
    ry+=cursor.x*delta*.48;
    render(); frame=requestAnimationFrame(tick);
  }
  function refresh(){
    if(frame)cancelAnimationFrame(frame);frame=0;last=0;
    if(visible&&!document.hidden){render();if(!paused)frame=requestAnimationFrame(tick)}
  }
  function resize(){
    const rect=stage.getBoundingClientRect();W=rect.width;H=rect.height;dpr=Math.min(1.65,window.devicePixelRatio||1);
    canvas.width=Math.max(1,Math.round(W*dpr));canvas.height=Math.max(1,Math.round(H*dpr));
    ctx.setTransform(dpr,0,0,dpr,0,0);render();
  }
  function motion(){
    toggle.textContent=paused?'Play':'Pause';
    toggle.setAttribute('aria-pressed',String(paused));
    toggle.title=paused?'Play animation':'Pause animation';refresh();
  }
  toggle.addEventListener('click',()=>{paused=!paused;motion()});
  buttons.forEach(btn=>btn.addEventListener('click',()=>{
    mode=btn.dataset.mode;buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    document.getElementById('core-tag').textContent=modedata[mode].tag;
    document.getElementById('core-desc').textContent=modedata[mode].desc;
    render();
  }));
  stage.addEventListener('pointermove',e=>{
    const r=stage.getBoundingClientRect();
    cursor.x=(e.clientX-r.left)/r.width*2-1;
    cursor.y=(e.clientY-r.top)/r.height*2-1;
  });
  stage.addEventListener('pointerleave',()=>{cursor.x=cursor.y=0});
  const observer=new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;refresh();
  },{threshold:.02});observer.observe(stage);
  new ResizeObserver(resize).observe(stage);
  document.addEventListener('visibilitychange',refresh);
  reduce.addEventListener('change',e=>{paused=e.matches;motion()});
  resize();motion();
})();
