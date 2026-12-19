(() => {
  "use strict";
  const $=id=>document.getElementById(id),TAU=Math.PI*2;
  const specs=[
  {
    "id": "ivy",
    "name": "Ivy",
    "description": "Dây thường xuân và lá xanh đan quanh viền, lay nhẹ theo gió."
  },
  {
    "id": "meadow",
    "name": "Meadow",
    "description": "Cúc kem, hoa lam nhỏ và cỏ mảnh tụ ở góc; phần viền trên thoáng hơn."
  },
  {
    "id": "fern",
    "name": "Fern",
    "description": "Tán dương xỉ xanh rêu, từng nhánh lá lông chim chuyển động chậm."
  },
  {
    "id": "sakura",
    "name": "Sakura",
    "description": "Cành anh đào, chùm hoa hồng phấn và vài cánh hoa rơi ở mép."
  },
  {
    "id": "nightgarden",
    "name": "Night Garden",
    "description": "Lá xanh sẫm, hoa kem, trăng và đom đóm trong khu vườn đêm."
  },
  {
    "id": "pampas",
    "name": "Pampas",
    "description": "Cỏ lau màu kem, bông cỏ mềm và hạt nhỏ bay trong gió."
  }
];
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const state={effect:"ivy",playing:!reduced.matches,enabled:true,intensity:.80,time:4.6,controls:true,background:"dark",portfolioActive:false};
  const canvas=$("border"),ctx=canvas.getContext("2d");
  let width=0,height=0,dpr=1,raf=0,last=0,drawnAt=0,fade=1;
  const {render}=window.PortfolioBotanical;
  function active(){return state.enabled && (state.background==="portfolio"?state.portfolioActive:state.playing);}
  function draw(){
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
    if(active())render(ctx,width,height,state.time,state.effect,state.intensity*fade);
  }
  function tick(now){
    raf=0;if(document.hidden)return;
    const delta=last?Math.min((now-last)/1000,.065):0;last=now;
    if(active()&&!reduced.matches)state.time+=delta;
    fade=Math.min(1,fade+delta*1.8);
    if(now-drawnAt>30){draw();drawnAt=now;}
    if(active()&&!reduced.matches||fade<1)raf=requestAnimationFrame(tick);
    else draw();
  }
  function wake(){
    if(document.hidden)return;
    if(!raf){last=0;raf=requestAnimationFrame(tick);}
  }
  function resize(){
    const box=canvas.getBoundingClientRect();width=box.width;height=box.height;dpr=Math.min(devicePixelRatio||1,1.7);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);draw();wake();
  }
  function controls(){
    const spec=specs.find(e=>e.id===state.effect);
    $("effect-name").replaceChildren(document.createTextNode(spec.name),Object.assign(document.createElement("span"),{textContent:"."}));
    $("effect-description").textContent=spec.description;
    $("play").textContent=state.playing?"Nhấc kim thử":"Phát đĩa thử";
    $("play").disabled=!state.enabled||state.background==="portfolio";
    $("enabled").setAttribute("aria-pressed",String(state.enabled));
    $("live-name").textContent=spec.name;
    $("live-state").textContent=active()?"Đĩa đang phát · CV mở":"Chờ phát đĩa và mở CV";
    $("trigger-note").textContent=state.background==="portfolio"?"Viền chỉ hiện khi hạ kim và CV đang mở. Nhấc kim để tắt.":"Mô phỏng phát đĩa + CV mở. Bấm Nhấc kim thử để viền tắt.";
    $("intensity-value").textContent=Math.round(state.intensity*100)+"%";
    $("intensity").setAttribute("aria-valuetext",Math.round(state.intensity*100)+" phần trăm");
    $("motion-note").hidden=!reduced.matches;
    $("controls").hidden=!state.controls;$("show-controls").hidden=state.controls;
    $("quiet").hidden=state.background==="portfolio"||!state.controls;
    $("readout").hidden=state.controls||state.background!=="portfolio";
  }
  function choose(id){
    state.effect=id;fade=reduced.matches||!state.playing?1:.15;
    document.querySelectorAll("[data-effect]").forEach(b=>{
      const active=b.dataset.effect===id;b.classList.toggle("is-active",active);b.setAttribute("aria-pressed",String(active));
    });
    controls();$("announcement").textContent="Đang xem "+specs.find(e=>e.id===id).name;draw();wake();
  }
  document.querySelectorAll("[data-effect]").forEach((b,i)=>{
    b.onclick=()=>choose(b.dataset.effect);
    const c=b.querySelector("canvas"),g=c.getContext("2d");
    // Freeze a small, distinct thumbnail for each style, rather than six animated canvases.
    g.save();g.scale(.48,.48);render(g,c.width/.48,c.height/.48,5.2+i*1.5,b.dataset.effect,.95);g.restore();
  });
  $("play").onclick=()=>{state.playing=!state.playing;fade=1;controls();draw();wake();};
  $("enabled").onclick=()=>{state.enabled=!state.enabled;fade=1;controls();draw();wake();};
  $("intensity").oninput=e=>{state.intensity=+e.target.value/100;controls();draw();};
  let playbackObserver=null;
  $("portfolio").addEventListener("load",()=>{
    playbackObserver?.disconnect();
    const doc=$("portfolio").contentDocument;
    function syncPlayback(){
      const notes=doc.querySelector("#notes"),playerView=doc.querySelector("#portfolio");
      const next=!!notes?.classList.contains("open")&&!notes.hidden&&!playerView?.hidden&&playerView?.dataset.playbackOpen==="true";
      if(next===state.portfolioActive)return;
      state.portfolioActive=next;fade=1;controls();draw();wake();
    }
    playbackObserver=new MutationObserver(syncPlayback);
    playbackObserver.observe(doc.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["class","hidden","data-playback-open"]});
    syncPlayback();
  });
  $("background").onchange=e=>{
    state.background=e.target.value;
    document.body.classList.toggle("light",state.background==="light");
    $("portfolio-layer").hidden=state.background!=="portfolio";
    const embed=$("portfolio");if(state.background==="portfolio"&&!embed.hasAttribute("src"))embed.src=embed.dataset.src;
    controls();draw();wake();
  };
  $("hide-controls").onclick=()=>{state.controls=false;controls();$("show-controls").focus({preventScroll:true});};
  $("show-controls").onclick=()=>{state.controls=true;controls();$("hide-controls").focus({preventScroll:true});};
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&!state.controls){state.controls=true;controls();$("hide-controls").focus({preventScroll:true});}
  });
  document.addEventListener("visibilitychange",()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;last=0;}else wake();});
  reduced.addEventListener("change",()=>{if(reduced.matches)state.playing=false;fade=1;controls();draw();wake();});
  new ResizeObserver(resize).observe(canvas);controls();resize();
})();
