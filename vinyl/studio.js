(() => {
  "use strict";
  const $=id=>document.getElementById(id),all=(s,p=document)=>Array.from(p.querySelectorAll(s));
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),clock=n=>Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0");
  const {t}=window.PortfolioLocale;
  const desk=$("portfolio"),cv=$("cv"),canvas=$("desk"),notes=$("notes");
  if(document.documentElement.dataset.edition==="public")all("#cv [data-draft]").forEach(n=>n.remove());
  all("#cv [data-pdf]").forEach(link=>{
    if(link.getAttribute("href")?.trim()){link.hidden=false;const p=link.parentNode.querySelector(".pending-pdf");if(p)p.hidden=true;}
  });
  const albums=all(".release",cv).map((el,i)=>{
    const css=getComputedStyle(el);
    return {title:el.querySelector("h2").textContent.trim(),code:"LP "+String(i+1).padStart(2,"0"),
      stock:css.getPropertyValue("--stock").trim()||"#cd7953",ink:css.getPropertyValue("--print").trim()||"#27372d",
      cream:css.getPropertyValue("--cream").trim()||"#f3e1bc",motif:el.dataset.art,cover:el.dataset.cover,
      sides:all(".side",el).slice(0,2).map(node=>({node,letter:node.dataset.side,title:node.querySelector("h3").textContent.trim()}))};
  }).filter(a=>a.sides.length);
  if(!albums.length)return;
  desk.hidden=false;
  let rig;
  try{rig=new PortfolioScene(canvas,albums);}
  catch(error){console.warn("Interactive scene unavailable:",error);desk.hidden=true;cv.hidden=false;return;}
  const T=THREE,G=PortfolioModels.geometry,v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const s={phase:"home",index:0,face:0,busy:false,visit:0,read:false,playing:false,motor:false,
    speed:0,angle:0,arm:0,lift:0,onSpindle:false,spin:0,tilt:0,aligned:false};
  const PEEK=.96, CLEAR=3.32;
  const storedFaces=albums.map(()=>0);
  let rail=PEEK,dockReady=false;
  let drag=null,volDrag=null,volTimer=0,clockTick=0,hideTimer=0,timeline=[],wheelTime=-1000;
  const player=new window.MatBSidePlayer(()=>{syncVolume();updateClock();});
  const album=()=>albums[s.index],side=()=>album().sides[s.face],nextFace=()=>(s.face+1)%album().sides.length;
  const announce=text=>{$("announcement").textContent=text;};
  function arm(angle,lift=0){s.arm=angle;s.lift=lift;rig.deck.setArm(angle,lift);}
  function playAngle(){return -(26+26*player.position/player.duration)*Math.PI/180;}
  function setMotor(on){s.motor=on;rig.deck.setMotor(on);rig.wake();}
  async function action(fn){
    if(s.busy||!rig.visible)return;
    releaseCapture();
    const visit=s.visit;s.busy=true;syncUI();
    try{await fn(()=>visit===s.visit && rig.visible);}
    finally{if(visit===s.visit){s.busy=false;syncUI();rig.wake();}}
  }
  const dock=$("playback-dock"),dockPanel=$("playback-panel"),dockToggle=$("playback-toggle");
  let dockHovered=false,seekPointer=null,dockTimer;
  function showDock(open){
    clearTimeout(dockTimer);
    dock.classList.toggle("is-open",open);
    dockToggle.setAttribute("aria-expanded",String(open));
    dockPanel.inert=!open;
    dockPanel.setAttribute("aria-hidden",String(!open));
  }
  function hideDockSoon(){
    clearTimeout(dockTimer);
    dockTimer=setTimeout(()=>{
      if(!dockHovered&&seekPointer===null&&!dockPanel.querySelector(":focus-visible"))showDock(false);
    },340);
  }
  dock.addEventListener("pointerenter",event=>{
    if(event.pointerType==="mouse"){dockHovered=true;showDock(true);}
  });
  dock.addEventListener("pointerleave",event=>{
    if(event.pointerType==="mouse"){dockHovered=false;hideDockSoon();}
  });
  dock.addEventListener("focusout",()=>{if(matchMedia("(hover: hover)").matches)hideDockSoon();});
  dockToggle.addEventListener("click",()=>{
    const open=dock.classList.contains("is-open");
    if(open&&dockPanel.contains(document.activeElement))dockToggle.focus();
    showDock(!open);
  });
  $("seek").addEventListener("pointerdown",event=>{seekPointer=event.pointerId;});
  function finishSeek(event){
    if(seekPointer!==event.pointerId)return;
    seekPointer=null;
    if(event.pointerType==="mouse")hideDockSoon();
  }
  window.addEventListener("pointerup",finishSeek);
  window.addEventListener("pointercancel",finishSeek);
  window.addEventListener("blur",()=>{seekPointer=null;dockHovered=false;hideDockSoon();});
  dock.addEventListener("keydown",event=>{
    if(event.key!=="Escape"||!dock.classList.contains("is-open"))return;
    event.preventDefault();event.stopPropagation();
    dockToggle.focus();showDock(false);
  });
  function syncUI(){
    dock.hidden=!s.read;
    const playbackOpen=s.playing&&s.read&&!desk.hidden;
    desk.dataset.playbackOpen=String(playbackOpen);
    const browsing=s.phase==="browse",sleeve=s.phase==="sleeve",held=s.phase==="held",seated=s.phase==="seated";
    const inspecting=held&&!s.busy&&(!drag||drag.kind==="rim");
    rig.inspect(inspecting,!inspecting);
    desk.dataset.inspecting=String(inspecting);
    $("inspect-description").hidden=!inspecting;
    $("inspect-description").textContent=album().title+" / "+side().letter+" — "+side().title;
    desk.dataset.phase=s.phase;desk.setAttribute("aria-busy",String(s.busy));
    $("crate-tag").hidden=!(s.phase==="home" || (seated&&!s.read));
    $("turntable-tag").hidden=!(browsing||sleeve||held);
    $("cue-tag").hidden=!seated||s.read;
    $("context").hidden=s.phase==="home"||s.read;
    $("prev").hidden=$("next").hidden=!browsing||albums.length<2;
    $("primary").hidden=seated;
    $("primary").textContent=browsing?album().title:sleeve?t("Take record"):t("Place record");
    $("primary").ariaLabel=browsing?t("Lift {0} sleeve",album().title):$("primary").textContent;
    $("flip-hand").hidden=(!held&&!seated)||album().sides.length<2;
    $("flip-hand").textContent=t("Flip to {0}",album().sides[nextFace()].letter);
    $("return-record").hidden=browsing;
    $("to-turntable").hidden=!(browsing||sleeve||held);
    $("sleeve-target").hidden=!held;
    $("sleeve-target").dataset.ready=String(dockReady);
    $("sleeve-target").textContent=dockReady?t("Release to insert"):t("Sleeve opening");
    $("gesture-hint").textContent=browsing?t("Swipe or scroll through the sleeves. Tap one to lift it."):
      sleeve?t("Pull the vinyl straight out through the open edge."):
      held?(dockReady?t("Release to slide the record into its sleeve."):s.aligned?t("Release to seat the record."):t("Drag to the spindle or sleeve opening · tap the jacket to put it back.")):
      seated?t("Move the headshell onto the record."):"";
    $("needle").textContent=s.playing?t("Lift needle"):t("Lower needle");
    $("other-side").hidden=album().sides.length<2;
    $("other-side").textContent=t("Flip to {0}",album().sides[nextFace()].letter);
    for(const el of all("#context button, #cue-tag, #crate-tag, #turntable-tag, .liner-actions button"))el.disabled=s.busy;
    if(browsing){$("prev").disabled=s.busy||s.index===0;$("next").disabled=s.busy||s.index===albums.length-1;}
    updateClock();
  }
  function cuePoints(){
    return timeline.map((n,i)=>{
      const raw=n.dataset.cue,sec=raw!==undefined&&raw!==""?Number(raw):NaN;
      return Number.isFinite(sec)?clamp(sec,0,player.duration):player.duration*i/timeline.length;
    });
  }
  let nextNoteAt=0,noteIndex=0;
  function floatMusicNote(now){
    if(!s.read||!s.playing||!player.audible||rig.reduced.matches||now<nextNoteAt)return;
    if(!rig.disc||!s.onSpindle)return;
    const angle=Math.PI*(.18+Math.random()*.64);
    const radius=G.radius*.72;
    const origin=rig.project(rig.disc.position.clone().add(v(radius*Math.cos(angle),.04,-radius*Math.sin(angle))));
    const note=document.createElement("span");
    note.className=noteIndex%3===1?"music-note paired":"music-note";
    note.setAttribute("aria-hidden","true");
    note.style.setProperty("--drift",angle<Math.PI/2?"1":"-1");
    positionEl(note,origin.x-5,origin.y-12);
    note.onanimationend=note.onanimationcancel=()=>note.remove();
    desk.append(note);
    noteIndex++;
    nextNoteAt=now+1050+Math.random()*450;
  }
  function updateClock(){
    if(!s.read)return;
    const n=player.position,d=player.duration;
    $("elapsed").textContent=clock(n);$("length").textContent=clock(d);
    $("seek").max=d;$("seek").value=n;$("seek").setAttribute("aria-valuetext",t("{0} of {1}",clock(n),clock(d)));
    const {track,artist}=side().node.dataset;
    const title=[track,artist].filter(Boolean).join(" — ");
    const status={blocked:t("Tap to enable audio"),unavailable:t("Audio unavailable"),audio:s.playing?"":t("Paused")};
    const label=[title||side().title,status[player.mode]].filter(Boolean).join(" · ");
    if($("track-status").textContent!==label)$("track-status").textContent=label;
    $("audio-retry").hidden=player.mode!=="blocked"||!s.playing;
    if(timeline.length){
      let step=0;cuePoints().forEach((time,i)=>{if(n+.04>=time)step=i;});
      timeline.forEach((item,i)=>{if(i===step)item.setAttribute("aria-current","step");else item.removeAttribute("aria-current");});
    }
  }
  function reveal(){
    clearTimeout(hideTimer);s.read=true;notes.hidden=false;notes.inert=false;
    renderNotes();
    notes.querySelector(".liner").scrollTop=0;
    notes.getBoundingClientRect();notes.classList.add("open");
    rig.view("read");syncUI();announce(t("Now playing {0}, face {1}. {2}",album().title,side().letter,side().title));
  }
  function renderNotes(){
    $("notes-code").textContent=album().title+" / "+side().letter;
    $("notes-title").textContent=side().title;
    const body=$("notes-body"),copy=side().node.querySelector(".side-copy").cloneNode(true);
    const photoDesk=$("desk-photos"),photos=copy.querySelector(".profile-photos");
    if(photos){
      if(!photoDesk.firstElementChild){
        photoDesk.append(photos);
        setupDeskPhotos(photos);
      }else photos.remove();
      photoDesk.hidden=false;
    }else{
      photoDesk.hidden=true;
      photoDesk.replaceChildren();
    }
    body.replaceChildren(copy);if(!copy.innerText.trim()){const p=document.createElement("p");p.textContent=t("No content added yet.");copy.append(p);}
    timeline=all(".timeline li",copy);timeline.forEach((n,i)=>{
      const h=n.querySelector("h4");if(!h)return;
      const button=document.createElement("button");button.className="link-button";button.type="button";button.textContent=h.textContent;
      button.ariaLabel=t("Seek to milestone {0}: {1}",i+1,h.textContent);
      button.onclick=()=>{player.seek(cuePoints()[i]);updateClock();};h.replaceChildren(button);
    });
  }
  function setupDeskPhotos(gallery){
    for(const photo of gallery.querySelectorAll("button")){
      let drag;
      function bringForward(){
        gallery.querySelector(".is-front")?.classList.remove("is-front");
        photo.classList.add("is-front");
      }
      function moveTo(x,y){
        photo.style.left=clamp(x,0,Math.max(0,gallery.clientWidth-photo.offsetWidth))/gallery.clientWidth*100+"%";
        photo.style.top=clamp(y,0,Math.max(0,gallery.clientHeight-photo.offsetHeight))/gallery.clientHeight*100+"%";
      }
      photo.onpointerdown=event=>{
        if(drag||event.button!==0)return;
        bringForward();
        drag={id:event.pointerId,x:event.clientX-photo.offsetLeft,y:event.clientY-photo.offsetTop};
        photo.setPointerCapture(event.pointerId);
        photo.classList.add("is-held");
      };
      photo.onpointermove=event=>{
        if(event.pointerId===drag?.id)moveTo(event.clientX-drag.x,event.clientY-drag.y);
      };
      photo.onlostpointercapture=()=>{
        drag=undefined;
        photo.classList.remove("is-held");
      };
      photo.onkeydown=event=>{
        const step={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[event.key];
        if(!step)return;
        event.preventDefault();
        bringForward();
        moveTo(photo.offsetLeft+step[0],photo.offsetTop+step[1]);
      };
    }
  }
  function hideNotes(immediate=false){
    all(".music-note",desk).forEach(note=>note.remove());
    $("desk-photos").hidden=true;
    $("desk-photos").replaceChildren();
    dockHovered=false;seekPointer=null;
    showDock(false);dock.hidden=true;
    clearTimeout(hideTimer);s.read=false;timeline=[];notes.inert=true;notes.classList.remove("open");
    if(immediate||rig.reduced.matches)notes.hidden=true;
    else hideTimer=setTimeout(()=>{if(!s.read)notes.hidden=true;},460);
  }
  function setPhase(phase){s.phase=phase;syncUI();rig.wake();}
  function browse(step=0){
    if(s.busy || (s.phase!=="home"&&s.phase!=="browse"))return;
    s.index=clamp(s.index+step,0,albums.length-1);s.face=storedFaces[s.index];
    rig.crate.arrange(s.index,false);if(s.phase!=="browse")rig.view("browse");
    setPhase("browse");announce(t("Browsing {0}.",album().title));
  }
  function slide(out){
    rail=out;rig.setDisc(rig.sleevePose(s.index,out,s.face));
  }
  function slideTo(out,ms){
    const start=rail;
    return rig.animate(ms,t=>slide(start+(out-start)*t));
  }
  function raised(up,ms){
    return rig.animate(ms,t=>rig.crate.raise(up?t:1-t));
  }
  function hoverSeat(){
    const pose=rig.seatPose(s.face,s.angle);pose.p.y=1.09;return pose;
  }
  function liftSleeve(index=s.index){
    if(s.phase!=="browse")return;
    return action(async ok=>{
      s.index=index;s.face=storedFaces[index];s.spin=s.tilt=0;rig.crate.arrange(index,false);
      const focus=rig.crate.focusMotion();
      await rig.animate(230,focus);if(!ok())return;
      rig.view("work");rig.showDisc(index);setPhase("sleeve");slide(0);
      await rig.animate(440,t=>{rig.crate.raise(t);slide(0);});if(!ok())return;
      await slideTo(PEEK,250);
      if(ok())announce(t("{0}. Pull the record through the sleeve opening.",album().title));
    });
  }
  function takeRecord(){
    if(s.phase!=="sleeve")return;
    return action(async ok=>{
      s.spin=s.tilt=0;
      await slideTo(CLEAR,300);if(!ok())return;
      await rig.carryTo(()=>rig.handPose(s.face),360);
      if(ok()){setPhase("held");rig.marker(true,false);}
    });
  }
  function placeRecord(manual=false){
    if(s.phase!=="held")return;
    return action(async ok=>{
      rig.marker(false,false);s.aligned=dockReady=false;s.angle=0;
      await rig.carryTo(hoverSeat(),manual?160:440);if(!ok())return;
      await rig.moveDisc(rig.seatPose(s.face),180,0);if(!ok())return;
      s.onSpindle=true;s.speed=0;player.load(side().node);
      setPhase("seated");rig.view("room");await raised(false,310);
      if(ok())announce(t("{0}, face {1} is on the platter.",album().title,side().letter));
    });
  }
  async function lower(ok){
    const a=s.arm,fromLift=s.lift;
    setMotor(true);
    await rig.animate(520,t=>{
      const swing=Math.min(1,t/.76);
      arm(T.MathUtils.lerp(a,playAngle(),swing),fromLift*(1-t)+.074*Math.sin(Math.PI*t));
    });
    if(!ok())return;
    arm(playAngle(),0);s.playing=true;player.start();reveal();
  }
  async function lift(ok){
    const fading=player.audible;
    if(!fading)player.pause();
    s.playing=false;setMotor(false);
    const a=s.arm,from=s.lift;syncUI();
    await rig.animate(390,t=>{
      arm(a*(1-t),from*(1-t)+.083*Math.sin(Math.PI*t));
      if(fading)player.audio.volume=player.volume*(1-t);
    });
    if(!ok())return;
    if(fading)player.pause();
    arm(0);announce(t("Needle lifted."));
  }
  function cue(){
    if(!s.onSpindle)return;
    return action(ok=>s.playing?lift(ok):lower(ok));
  }
  function flip(){
    if(album().sides.length<2 || !["held","seated"].includes(s.phase))return;
    return action(async ok=>{
      const to=nextFace();
      if(s.phase==="held"){
        await rig.carryTo(()=>rig.handPose(to,s.spin,s.tilt),435);
        if(ok()){s.face=to;announce(t("Face {0}: {1}",side().letter,side().title));}
        return;
      }
      const resume=s.playing;if(resume)await lift(ok);if(!ok())return;
      s.onSpindle=false;
      await rig.moveDisc(hoverSeat(),170,0);if(!ok())return;
      const upright=hoverSeat();upright.q.copy(rig.seatPose(to).q);
      await rig.moveDisc(upright,450,1.56);if(!ok())return;
      await rig.moveDisc(rig.seatPose(to),165,0);if(!ok())return;
      s.face=to;s.angle=s.speed=0;s.onSpindle=true;player.load(side().node);
      if(resume)await lower(ok);
      else{hideNotes();rig.view("room");announce(t("Face {0} is up. Lower the needle to read it.",side().letter));}
    });
  }
  function pickUp(){
    if(s.phase!=="seated")return;
    return action(async ok=>{
      if(s.playing)await lift(ok);if(!ok())return;
      s.onSpindle=false;hideNotes();rig.view("work");rig.crate.arrange(s.index,true);
      s.spin=s.tilt=0;
      await rig.moveDisc(hoverSeat(),180,0);if(!ok())return;
      await raised(true,350);if(!ok())return;
      await rig.carryTo(()=>rig.handPose(s.face),480);
      if(ok()){setPhase("held");rig.marker(true,false);}
    });
  }
  function putAway(home=false){
    if(s.phase==="home")return;
    if(s.phase==="browse"){setPhase("home");rig.view("room");return;}
    return action(async ok=>{
      const seated=s.onSpindle;
      if(s.playing)await lift(ok);if(!ok())return;
      s.onSpindle=false;dockReady=s.aligned=false;rig.marker(false,false);hideNotes();
      if(seated){
        await rig.moveDisc(hoverSeat(),180,0);if(!ok())return;
        rig.view("work");await raised(true,380);if(!ok())return;
      }
      if(s.phase!=="sleeve"){
        await rig.carryTo(()=>rig.sleevePose(s.index,CLEAR,s.face),425);if(!ok())return;
        rail=CLEAR;
      }
      await slideTo(0,420);if(!ok())return;
      rig.hideDisc();await raised(false,365);if(!ok())return;
      storedFaces[s.index]=s.face;setPhase(home?"home":"browse");rig.view(home?"room":"browse");
      announce(home?t("Record shelved. Back at the turntable."):t("Record shelved. Browse another sleeve."));
    });
  }

  function local(e){const box=canvas.getBoundingClientRect();return {x:e.clientX-box.left,y:e.clientY-box.top};}
  function rectDistance(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
  function start(e){
    if(e.button!==0||!e.isPrimary||drag||s.busy)return;
    const p=local(e),hit=rig.hit(p.x,p.y),tip=rig.project(rig.deck.tip.getWorldPosition(v()));
    let kind="tap";
    if(s.onSpindle&&(hit.action==="arm"||rectDistance(tip,p)<20))kind="arm";
    else if(hit.action==="volume")kind="knob";
    else if(s.phase==="browse"&&["crate","sleeve"].includes(hit.action))kind="fan";
    else if(["sleeve","held"].includes(s.phase)&&hit.action==="disc"){
      const at=rig.disc.worldToLocal(hit.point.clone());
      kind=s.phase==="sleeve"?"extract":Math.hypot(at.x,at.z)<G.radius*.47?"carry":"rim";
    }else if(hit.action==="ground"&&["home","browse"].includes(s.phase))kind="orbit";
    drag={id:e.pointerId,start:p,hit,kind,moved:false,yaw:rig.orbitYaw,tilt:rig.orbitTilt,volume:player.volume,
      spin:s.spin,discTilt:s.tilt,canDock:kind==="carry"};
    if(kind==="extract"){
      drag.firstOut=rail;
      const a=rig.project(rig.sleevePose(s.index,0).p),b=rig.project(rig.sleevePose(s.index,1).p);
      drag.exitX=b.x-a.x;drag.exitY=b.y-a.y;
    }
    if(kind==="carry"){
      rig.inspect(false,true);desk.dataset.inspecting="false";$("inspect-description").hidden=true;
    }
    if(kind==="carry"||kind==="rim"){
      rig.pan=null;
      drag.origin=rig.disc.position.clone();drag.q=rig.disc.quaternion.clone();
      drag.plane=new T.Plane().setFromNormalAndCoplanarPoint(rig.camera.getWorldDirection(v()),drag.origin);
      drag.grab=rig.atPlane(p.x,p.y,drag.plane);
    }
    canvas.setPointerCapture(e.pointerId);
  }
  function sleeveDrag(dx,dy){return Math.abs(dx)>Math.abs(dy)?-dx:dy;}
  function move(e){
    if(!drag||e.pointerId!==drag.id)return;
    const p=local(e),d=drag,dx=p.x-d.start.x,dy=p.y-d.start.y;
    if(Math.hypot(dx,dy)<4&&!d.moved)return;
    d.moved=true;
    if(d.kind==="orbit"){rig.orbit(d.yaw-dx*.085,d.tilt+dy*.06);return;}
    if(d.kind==="fan"){rig.crate.setFan(clamp(sleeveDrag(dx,dy)/120,-1,1));rig.wake();return;}
    if(d.kind==="knob"){setVolume(d.volume+(dx-dy)/140);return;}
    if(d.kind==="arm"){
      const world=rig.atHeight(p.x,p.y,G.platterY+.04);
      arm(clamp(Math.atan2(world.x-G.pivot.x,world.z-G.pivot.z),-1.18,.07),.065);rig.wake();return;
    }
    if(d.kind==="extract"){
      const along=(dx*d.exitX+dy*d.exitY)/(d.exitX*d.exitX+d.exitY*d.exitY||1);
      slide(clamp(d.firstOut+along,0,CLEAR));
      if(rail===CLEAR){
        setPhase("held");rig.marker(true,false);d.kind="carry";d.start=p;
        d.origin=rig.disc.position.clone();d.q=rig.disc.quaternion.clone();
        d.plane=new T.Plane().setFromNormalAndCoplanarPoint(rig.camera.getWorldDirection(v()),d.origin);
        d.grab=rig.atPlane(p.x,p.y,d.plane);
      }
      return;
    }
    if(d.kind==="rim"){
      s.spin=d.spin+dx*.014;s.tilt=clamp(d.discTilt+dy*.009,-1.01,1.01);
      rig.setDisc(rig.clearPose({p:rig.disc.position.clone(),q:rig.handPose(s.face,s.spin,s.tilt).q}));return;
    }
    if(d.kind!=="carry")return;
    if(s.phase==="sleeve"){setPhase("held");rig.marker(true,false);}
    const pos=rig.atPlane(p.x,p.y,d.plane).sub(d.grab).add(d.origin);
    const screen=rig.project(pos),dest=rig.project(G.seat),radius=G.radius*rig.h/rig.pose.height;
    const near=clamp(1-rectDistance(screen,dest)/(radius*1.95),0,1);
    const dir=rig.camera.position.clone().sub(rig.pose.aim).normalize();
    pos.addScaledVector(dir,near*(G.seat.y+.17-pos.y)/dir.y);
    const atOpening=rig.sleeveDrop(pos,s.index,s.face);
    if(!atOpening)d.canDock=true;
    const docking=d.canDock&&atOpening,ready=!docking&&rig.aligned(pos);
    const orientation=d.q.clone().slerp(rig.seatPose(s.face).q,near);
    if(docking)orientation.slerp(rig.sleevePose(s.index,CLEAR,s.face).q,.78);
    rig.setDisc(rig.clearPose({p:pos,q:orientation}));
    if(ready!==s.aligned||docking!==dockReady){dockReady=docking;s.aligned=ready;rig.marker(true,ready);syncUI();}
    rig.wake();
  }
  function releaseCapture(){
    if(!drag)return;const id=drag.id;drag=null;
    if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
  }
  function settleHand(){
    dockReady=s.aligned=false;rig.marker(true,false);
    return action(async ok=>{await rig.carryTo(()=>rig.handPose(s.face,s.spin,s.tilt),260);if(ok())syncUI();});
  }
  function end(e,cancelled=false){
    if(!drag||e.pointerId!==drag.id)return;
    if(!cancelled&&drag.moved)move(e);
    const d=drag,p=local(e);releaseCapture();rig.crate.setFan(0);
    if(cancelled){
      if(d.kind==="carry"&&s.phase==="held"){
        if(d.moved)settleHand();else syncUI();
      }
      if(d.kind==="extract")action(()=>slideTo(PEEK,200));
      if(d.kind==="arm")arm(s.playing?playAngle():0);
      rig.wake();return;
    }
    if(d.kind==="knob"){if(!d.moved)mute();return;}
    if(d.kind==="arm"){
      if(!d.moved){cue();return;}
      const point=rig.atHeight(p.x,p.y,G.platterY);
      const on=Math.hypot(point.x-G.seat.x,point.z-G.seat.z)<=G.radius*1.04;
      if(on!==s.playing)cue();else {arm(s.playing?playAngle():0);rig.wake();}
      return;
    }
    if(d.kind==="fan"&&d.moved){
      const delta=sleeveDrag(p.x-d.start.x,p.y-d.start.y);
      if(Math.abs(delta)>20)browse(delta>0?1:-1);else rig.wake();return;
    }
    if(d.kind==="extract"&&d.moved){if(rail<.12)putAway();else action(()=>slideTo(PEEK,220));return;}
    if(d.kind==="carry"&&d.moved){if(dockReady)putAway();else if(s.aligned)placeRecord(true);else settleHand();return;}
    if(d.moved){if(d.kind==="rim")syncUI();return;}
    if(d.kind==="carry")syncUI();
    const which=d.hit.action;
    if(s.phase==="home"&&["crate","sleeve"].includes(which))browse();
    else if(s.phase==="browse"&&["crate","sleeve"].includes(which))liftSleeve(d.hit.index??s.index);
      else if(["sleeve","held"].includes(s.phase)&&which==="crate")putAway(false);
      else if(s.phase==="sleeve"&&["disc","sleeve"].includes(which))takeRecord();
    else if(s.phase==="held"&&which==="platter")placeRecord();
    else if(s.phase==="held"&&which==="disc"&&d.kind==="rim")flip();
    else if(s.phase==="held"&&which==="sleeve"&&d.hit.index===s.index)putAway();
    else if(s.phase==="seated"&&which==="disc")pickUp();
    else if(s.phase==="seated"&&["crate","sleeve"].includes(which))putAway();
  }
  canvas.onpointerdown=start;canvas.onpointermove=e=>{
    if(drag){move(e);return;}
    if(e.pointerType!=="mouse"||s.busy)return;
    const p=local(e),action=rig.hit(p.x,p.y).action;
    canvas.style.cursor=action==="volume"?"ns-resize":(["disc","sleeve","crate","arm","platter"].includes(action)?"grab":"default");
  };
  canvas.onpointerup=e=>end(e);canvas.onpointercancel=e=>end(e,true);canvas.onlostpointercapture=e=>end(e,true);
  canvas.addEventListener("wheel",e=>{
    if(s.phase!=="browse"||s.busy)return;
    const p=local(e);if(!["crate","sleeve"].includes(rig.hit(p.x,p.y).action))return;
    e.preventDefault();const now=performance.now();if(now-wheelTime<240)return;wheelTime=now;
    browse((e.deltaY||e.deltaX)>0?1:-1);
  },{passive:false});

  function volumeLabel(){return player.muted?t("Muted"):t("Volume {0}%",Math.round(player.volume*100));}
  function syncVolume(show=false){
    const percent=player.muted?0:Math.round(player.volume*100);
    $("volume").setAttribute("aria-valuenow",percent);$("volume").setAttribute("aria-valuetext",volumeLabel());
    rig.deck.setVolume(percent/100);
    $("vol-tip").textContent=volumeLabel()+"\n"+t("Drag ↕ · Tap to mute/unmute");
    rig.wake();
    if(show&&rig.visible){
      clearTimeout(volTimer);$("vol-tip").hidden=false;
      volTimer=setTimeout(()=>{$("vol-tip").hidden=true;},2200);
    }
  }
  function setVolume(n){player.setVolume(clamp(n,0,1));syncVolume(true);}
  function mute(){player.toggleMute();syncVolume(true);}
  const vol=$("volume");
  vol.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    volDrag={id:e.pointerId,x:e.clientX,y:e.clientY,n:player.volume,moved:false};
    vol.setPointerCapture(e.pointerId);syncVolume(true);
  };
  vol.onpointermove=e=>{
    if(!volDrag||volDrag.id!==e.pointerId)return;
    const dx=e.clientX-volDrag.x,dy=e.clientY-volDrag.y;
    if(Math.hypot(dx,dy)<3&&!volDrag.moved)return;
    volDrag.moved=true;setVolume(volDrag.n+(dx-dy)/145);
  };
  vol.onpointerup=e=>{
    if(!volDrag||volDrag.id!==e.pointerId)return;
    const tap=!volDrag.moved;volDrag=null;if(vol.hasPointerCapture(e.pointerId))vol.releasePointerCapture(e.pointerId);
    if(tap)mute();
  };
  vol.onpointercancel=vol.onlostpointercapture=()=>{volDrag=null;};
  vol.onpointerenter=vol.onfocus=()=>syncVolume(true);
  vol.onclick=e=>{if(e.detail===0)mute();};
  vol.onkeydown=e=>{
    if(["ArrowUp","ArrowRight","ArrowDown","ArrowLeft","Home","End","m","M"].includes(e.key)){
      e.preventDefault();if(e.key.toLowerCase()==="m")mute();
      else setVolume(e.key==="Home"?0:e.key==="End"?1:player.volume+((e.key==="ArrowRight"||e.key==="ArrowUp")?.05:-.05));
    }
  };

  function positionEl(el,x,y){el.style.left=x.toFixed(1)+"px";el.style.top=y.toFixed(1)+"px";}
  rig.onLayout=()=>{
    const p=rig.project(rig.deck.knob.localToWorld(v(0,.175,0)));
    const hit=clamp(.46*rig.h/rig.pose.height,40,84);
    vol.hidden=p.x<0||p.x>rig.w||p.y<0||p.y>rig.h||(s.read&&(rig.mobile?p.y>rig.h*.42:p.x>rig.w*.60));
    vol.style.width=vol.style.height=hit+"px";positionEl(vol,p.x,p.y);
    const tip=$("vol-tip");
    if(vol.hidden)tip.hidden=true;
    if(!tip.hidden){
      const inset=tip.offsetWidth/2+6;
      positionEl(tip,clamp(p.x,inset,rig.w-inset),Math.max(tip.offsetHeight+20,p.y-hit*.31));
    }
    if(!$("sleeve-target").hidden){
      const mouth=rig.project(rig.sleevePose(s.index,1.51,s.face).p);
      positionEl($("sleeve-target"),clamp(mouth.x,54,rig.w-54),clamp(mouth.y-17,22,rig.h-95));
    }
    if(!$("inspect-description").hidden&&rig.disc){
      const center=rig.project(rig.disc.position),radius=G.radius*(1+.24*rig.inspectAmount)*rig.h/rig.pose.height;
      const description=$("inspect-description"),top=$("context").getBoundingClientRect().top-canvas.getBoundingClientRect().top;
      const horizontalInset=description.offsetWidth/2+12;
      positionEl(description,clamp(center.x,horizontalInset,Math.max(horizontalInset,rig.w-horizontalInset)),
        Math.max(14,Math.min(center.y+radius+12,top-description.offsetHeight-10)));
    }
    const tag=$("crate-tag");if(!tag.hidden){
      const q=rig.project(rig.crate.root.localToWorld(v(-1.35,1.24,.90)));
      positionEl(tag,clamp(q.x,78,rig.w-78),clamp(q.y+10,32,rig.h-85));
    }
    const backTag=$("turntable-tag");
    if(!backTag.hidden){
      const anchor=rig.project(rig.deck.root.localToWorld(v(-.6,.50,1.79)));
      const halfWidth=backTag.offsetWidth/2;
      const halfHeight=backTag.offsetHeight/2;
      const footer=$("context").getBoundingClientRect();
      const canvasBox=canvas.getBoundingClientRect();
      const bottom=footer.top-canvasBox.top-halfHeight-12;
      positionEl(backTag,clamp(anchor.x,halfWidth+10,rig.w-halfWidth-10),
        clamp(anchor.y+24,halfHeight+10,Math.max(halfHeight+10,bottom)));
    }
    if(!$("cue-tag").hidden){
      const q=rig.project(rig.deck.tip.getWorldPosition(v()));
      positionEl($("cue-tag"),clamp(q.x+10,77,rig.w-77),clamp(q.y+40,27,rig.h-87));
    }
  };
  rig.onFrame=(dt,now)=>{
    s.speed+=((s.motor?1:0)-s.speed)*(1-Math.exp(-5.9*dt));
    if(s.onSpindle && !rig.reduced.matches && s.speed>.008){
      s.angle=(s.angle-dt*2*Math.PI*(33+1/3)/60*s.speed)%(2*Math.PI);
      rig.disc.quaternion.copy(rig.seatPose(s.face,s.angle).q);
    }
    if(now-clockTick>155){
      clockTick=now;if(s.playing&&!s.busy&&drag?.kind!=="arm")arm(playAngle());
      updateClock();
      floatMusicNote(now);
      if(s.playing&&!s.busy&&player.ended)cue();
    }
    return s.motor||s.speed>.008;
  };
  function primary(){
    if(s.phase==="home")browse();else if(s.phase==="browse")liftSleeve();else if(s.phase==="sleeve")takeRecord();
    else if(s.phase==="held")placeRecord();else if(s.phase==="seated")cue();
  }
  $("crate-tag").onclick=()=>s.onSpindle?putAway():browse();$("cue-tag").onclick=$("needle").onclick=cue;
  $("prev").onclick=()=>browse(-1);$("next").onclick=()=>browse(1);$("primary").onclick=primary;
  $("flip-hand").onclick=$("other-side").onclick=flip;$("return-record").onclick=$("change-record").onclick=()=>putAway(false);
  $("to-turntable").onclick=$("turntable-tag").onclick=()=>putAway(true);
  $("audio-retry").onclick=()=>player.retry();$("seek").oninput=e=>{player.seek(+e.target.value);updateClock();};
  canvas.onkeydown=e=>{
    if(s.busy||drag)return;
    if(e.key==="Enter"||e.key===" "){e.preventDefault();primary();return;}
    if(e.key.toLowerCase()==="f"){e.preventDefault();flip();return;}
    if(e.key==="Home"){rig.orbit(0,0);return;}
    if(e.key==="ArrowLeft"||e.key==="ArrowRight"||e.key==="ArrowUp"||e.key==="ArrowDown"){
      e.preventDefault();const step=(e.key==="ArrowLeft"||e.key==="ArrowUp")?-1:1;
      if(s.phase==="browse")browse(step);
      else if(s.phase==="held"){
        if(e.key==="ArrowUp"||e.key==="ArrowDown")s.tilt=clamp(s.tilt+step*.14,-1.01,1.01);else s.spin+=step*.24;
        rig.setDisc(rig.clearPose({p:rig.disc.position.clone(),q:rig.handPose(s.face,s.spin,s.tilt).q}));
      }
    }
  };
  document.addEventListener("keydown",e=>{
    if(e.key!=="Escape"||!rig.visible||s.busy)return;
    if(drag){releaseCapture();rig.crate.setFan(0);}
    putAway(true);
  });
  function reset(){
    s.visit++;releaseCapture();volDrag=null;rig.stopMotions();player.pause();s.playing=s.motor=s.onSpindle=s.busy=false;
    s.speed=s.angle=0;s.aligned=false;hideNotes(true);rig.hideDisc();rig.marker(false,false);setMotor(false);arm(0);
    s.phase="home";s.face=0;rail=PEEK;dockReady=false;rig.crate.arrange(s.index,false,true);rig.view("room",true);syncUI();
  }
  function route(focus=false){
    const quick=location.hash==="#cv";
    if(quick){reset();rig.visible=false;desk.hidden=true;cv.hidden=false;}
    else{cv.hidden=true;desk.hidden=false;rig.visible=true;rig.resize();rig.wake();}
    $("back").hidden=false;$("vol-tip").hidden=true;
    if(focus){window.scrollTo(0,0);(quick?$("cv-title"):canvas).focus({preventScroll:true});}
  }
  window.addEventListener("hashchange",()=>route(true));window.addEventListener("pagehide",reset);
  window.addEventListener("pageshow",()=>route());
  document.addEventListener("portfolio-languagechange",()=>{
    const sectionNodes=all(".release",cv).filter(node=>node.querySelector(".side"));
    albums.forEach((record,index)=>{
      record.title=sectionNodes[index].querySelector("h2").textContent.trim();
      record.sides.forEach(item=>{item.title=item.node.querySelector("h3").textContent.trim();});
    });
    rig.refreshRecordArtwork();
    if(s.read)renderNotes();
    syncVolume();syncUI();rig.wake();
  });
  desk.addEventListener("portfolio-approach",event=>rig.approach(event.detail));
  syncVolume();syncUI();route();
})();
