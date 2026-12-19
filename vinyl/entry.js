(() => {
  "use strict";
  const menu=document.getElementById("entry-menu");
  const main=document.querySelector("main");
  const start=document.getElementById("entry-start");
  const cvLink=document.getElementById("entry-cv");
  const turntable=document.getElementById("portfolio");
  const canvas=document.getElementById("desk");
  const cvTitle=document.getElementById("cv-title");

  // A direct CV link and a WebGL fallback should not take users through the menu.
  if(location.hash==="#cv"||turntable.hidden)return;
  main.inert=true;
  menu.hidden=false;
  const audio=document.getElementById("entry-audio");
  const music=document.getElementById("entry-music");
  audio.volume=.20;
  music.hidden=false;
  music.setAttribute("aria-pressed","true");
  music.title=audio.dataset.track+" — "+audio.dataset.artist;
  audio.addEventListener("play",()=>music.setAttribute("aria-pressed","true"));
  let played=false;
  audio.addEventListener("playing",()=>{played=true;});
  function playIntro(){
    audio.play().catch(()=>{});
  }
  music.addEventListener("click",()=>{
    if(played&&!audio.paused){
      audio.pause();music.setAttribute("aria-pressed","false");
    }else{
      music.setAttribute("aria-pressed","true");playIntro();
    }
  });
  menu.addEventListener("pointerdown",event=>{
    if(!music.contains(event.target) && audio.paused && music.getAttribute("aria-pressed")==="true")playIntro();
  },{once:true});
  menu.addEventListener("keydown",event=>{
    if(!music.contains(event.target) && audio.paused && music.getAttribute("aria-pressed")==="true")playIntro();
  },{once:true});
  playIntro();

  function open(destination){
    if(menu.hidden||menu.classList.contains("is-leaving"))return;
    menu.inert=true;
    music.hidden=true;
    menu.classList.add("is-leaving");
    const finish=()=>{
      audio.pause();
      menu.hidden=true;
      main.inert=false;
      const focus=destination==="cv"||turntable.hidden?cvTitle:canvas;
      focus.focus({preventScroll:true});
    };
    // Reading offsetWidth commits the transition before collecting its animation.
    void menu.offsetWidth;
    const animations=menu.getAnimations();
    const duration=animations[0]?.effect.getTiming().duration ?? 0;
    if(!audio.paused&&duration>1){
      const volume=audio.volume, started=performance.now();
      function fade(now){
        if(menu.hidden||audio.paused)return;
        const progress=Math.min(1,(now-started)/duration);
        audio.volume=volume*(1-progress);
        if(progress<1)requestAnimationFrame(fade);
      }
      requestAnimationFrame(fade);
    }
    if(destination==="turntable"&&duration>1){
      turntable.dispatchEvent(new CustomEvent("portfolio-approach",{detail:duration}));
    }
    Promise.allSettled(animations.map(animation=>animation.finished)).then(finish);
  }

  start.addEventListener("click",()=>open("turntable"));
  cvLink.addEventListener("click",()=>open("cv"));
  window.addEventListener("hashchange",()=>{
    if(location.hash==="#cv")open("cv");
  });
})();
