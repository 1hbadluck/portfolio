/* A single non-interactive overlay, driven by the portfolio's playback state. */
(() => {
  "use strict";
  const names=new Set(["nightgarden","ivy","sakura","meadow","off"]);
  class PlaybackBorder {
    constructor(canvas,select) {
      this.canvas=canvas;this.ctx=canvas.getContext("2d");
      this.select=select;this.effect="nightgarden";this.intensity=.55;
      this.active=false;this.opacity=0;this.time=4.6;
      this.raf=0;this.last=0;this.lastDraw=0;this.animation=null;
      this.reduced=matchMedia("(prefers-reduced-motion: reduce)");
      this.external=new URLSearchParams(location.search).get("border")==="external";
      select.closest(".border-choice").hidden=this.external;
      select.value=this.effect;
      select.addEventListener("change",()=>{
        this.effect=names.has(select.value)?select.value:"off";
        this.sync();this.draw();
      });
      this.reduced.addEventListener("change",()=>this.sync());
      document.addEventListener("visibilitychange",()=>{
        if(document.hidden){cancelAnimationFrame(this.raf);this.raf=0;this.last=0;}
        else{this.animation=null;this.opacity=this.target();this.draw();this.wake();}
      });
      new ResizeObserver(()=>this.resize()).observe(canvas);
      this.resize();
    }
    target(){return this.active&&!this.external&&this.effect!=="off"?this.intensity:0;}
    setActive(value,immediate=false){
      value=!!value;
      if(this.active===value&&!immediate)return;
      this.active=value;
      this.sync(immediate);
    }
    sync(immediate=false){
      const goal=this.target();
      if(immediate||this.reduced.matches){
        this.opacity=goal;this.animation=null;this.draw();
      }else{
        this.animation={from:this.opacity,to:goal,start:performance.now(),duration:goal?850:500};
      }
      this.canvas.dataset.active=String(goal>0);
      this.wake();
    }
    resize(){
      const box=this.canvas.getBoundingClientRect();
      if(box.width<1||box.height<1)return;
      this.width=box.width;this.height=box.height;this.dpr=Math.min(devicePixelRatio||1,1.5);
      this.canvas.width=Math.round(this.width*this.dpr);
      this.canvas.height=Math.round(this.height*this.dpr);
      this.draw();
    }
    draw(){
      if(!this.width||!this.ctx)return;
      this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0);
      this.ctx.clearRect(0,0,this.width,this.height);
      if(this.opacity>.001&&this.effect!=="off"){
        PortfolioBotanical.render(this.ctx,this.width,this.height,this.time,this.effect,this.opacity);
      }
    }
    wake(){
      if(!this.raf&&!document.hidden&&(this.animation||this.opacity>0&&!this.reduced.matches)){
        this.last=0;this.raf=requestAnimationFrame(now=>this.tick(now));
      }
    }
    tick(now){
      this.raf=0;
      if(document.hidden){this.last=0;return;}
      const dt=this.last?Math.min((now-this.last)/1000,.1):0;this.last=now;
      if(!this.reduced.matches&&this.opacity>0)this.time+=dt;
      if(this.animation){
        const a=this.animation,t=Math.min(1,(now-a.start)/a.duration),f=t*t*(3-2*t);
        this.opacity=a.from+(a.to-a.from)*f;
        if(t===1)this.animation=null;
      }
      if(now-this.lastDraw>=32||!this.animation&&this.opacity===0){this.draw();this.lastDraw=now;}
      if(this.animation||this.opacity>0&&!this.reduced.matches)this.raf=requestAnimationFrame(t=>this.tick(t));
      else this.draw();
    }
  }
  window.PortfolioPlaybackBorder=PlaybackBorder;
})();
