/* One persistent 3D scene. Framing changes the actual camera, not the position
   of a screenshot or the scale of a second deck. */
(() => {
  "use strict";
  const T=THREE,M=PortfolioModels,PI=Math.PI;
  const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const rad=n=>n*PI/180, smooth=t=>t*t*(3-2*t);
  const xRotation=a=>new T.Quaternion().setFromAxisAngle(v(1,0,0),a);
  function corners(left,right,low,high,back,front){
    const points=[];for(const x of [left,right])for(const y of [low,high])for(const z of [back,front])points.push(v(x,y,z));return points;
  }
  class Desk {
    constructor(canvas,albums) {
      this.canvas=canvas;this.albums=albums;this.scene=new T.Scene();
      this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:"default"});
      this.renderer.outputColorSpace=T.SRGBColorSpace;
      this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=.96;
      this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;
      this.renderer.shadowMap.autoUpdate=false;this.shadowsDirty=true;
      this.env=PortfolioArt.environment(this.renderer);this.scene.environment=this.env.texture;
      this.camera=new T.OrthographicCamera(-4,4,3,-3,.1,80);
      this.inspectAmount=0;this.inspectTarget=0;
      this.shadeScene=new T.Scene();this.shadeCamera=new T.OrthographicCamera(-1,1,1,-1,0,1);
      this.shadeMaterial=new T.MeshBasicMaterial({color:0x030705,transparent:true,opacity:0,depthTest:false,depthWrite:false});
      this.shadeScene.add(new T.Mesh(new T.PlaneGeometry(2,2),this.shadeMaterial));
      this.ray=new T.Raycaster();this.ray.layers.enable(1);this.ndc=new T.Vector2();this.reduced=matchMedia("(prefers-reduced-motion: reduce)");
      this.scene.add(new T.HemisphereLight(0xfff5e2,0xa39887,1.03));
      const key=new T.DirectionalLight(0xfff1db,2.14);key.position.set(-4,9,5);key.castShadow=true;
      key.shadow.mapSize.set(1536,1536);Object.assign(key.shadow.camera,{left:-8,right:8,top:7,bottom:-7,near:.1,far:30});
      key.shadow.normalBias=.023;key.shadow.bias=-.00028;this.scene.add(key);
      const fill=new T.DirectionalLight(0xddeaf1,.91);fill.position.set(6,3,-4);this.scene.add(fill);
      const ground=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({color:0x382e22,opacity:.19,depthWrite:false}));
      ground.rotation.x=-PI/2;ground.receiveShadow=true;this.scene.add(ground);
      const style=getComputedStyle(canvas);this.deck=M.makeDeck(style);this.crate=M.createCrate(albums,style,()=>this.wake());
      const speakers=M.makeSpeakers(style);
      this.scene.add(this.deck.root,this.crate.root,speakers);this.crate.root.updateMatrixWorld(true);
      speakers.updateMatrixWorld(true);
      this.speakerBounds=speakers.children.map(speaker=>new T.Box3().setFromObject(speaker));
      this.grooves=PortfolioArt.grooves();this.waxColor=PortfolioArt.waxColor();this.discs=new Map();this.disc=null;
      this.deckBounds=corners(-2.53,2.53,.03,1.12,-1.80,1.80);
      this.mode="room";this.orbitYaw=this.orbitTilt=0;this.motions=[];this.raf=0;this.last=0;this.visible=true;
      this.applyTheme();
      this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(canvas);
      new MutationObserver(()=>this.applyTheme()).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
      this.resize();
    }
    inspect(active,immediate=false){
      this.inspectTarget=active?1:0;
      if(immediate||this.reduced.matches)this.inspectAmount=this.inspectTarget;
      this.wake(false);
    }
    applyTheme(){
      this.scene.background=new T.Color(getComputedStyle(this.canvas).getPropertyValue("--ground").trim());
      this.wake();
    }
    resize(){
      const r=this.canvas.getBoundingClientRect();if(r.width<2 || r.height<2)return;
      this.w=r.width;this.h=r.height;this.aspect=r.width/r.height;this.mobile=this.w<=740&&this.aspect<=1.2;
      this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,this.mobile?1.45:1.65));
      this.renderer.setSize(this.w,this.h,false);this.view(this.mode,true);
    }
    framing(mode){
      const mobile=this.mobile;
      let yaw,elev,rect,points;
      const cratePoints=high=>corners(-1.73,1.73,.04,high,-1.12*this.crate.depthScale,1.06*this.crate.depthScale).map(p=>this.crate.root.localToWorld(p));
      if(mode==="browse"){
        yaw=mobile?-19:-11;elev=mobile?31:25;points=cratePoints(3.57);
        rect=mobile?[.12,.94,.14,.74]:[.42,.95,.07,.83];
      }else if(mode==="work"){
        yaw=mobile?-72:-13;elev=mobile?54:35;
        points=[...this.deckBounds,...cratePoints(4.48)];
        rect=mobile?[.026,.974,.045,.79]:[.035,.971,.06,.84];
      }else if(mode==="read"){
        yaw=mobile?9:5;elev=mobile?48:46;points=this.deckBounds;
        rect=mobile?[.055,.945,.024,.40]:[.030,.548,.10,.83];
      }else{
        yaw=-13;elev=35;
        points=[...this.deckBounds,...cratePoints(3.57)];
        for(const {min,max} of this.speakerBounds){
          points.push(...corners(min.x,max.x,min.y,max.y,min.z,max.z));
        }
        rect=mobile?[.045,.955,.09,.86]:[.055,.945,.08,.87];
      }
      yaw=rad(yaw+this.orbitYaw);elev=rad(elev+this.orbitTilt);
      const dir=v(Math.sin(yaw)*Math.cos(elev),Math.sin(elev),Math.cos(yaw)*Math.cos(elev));
      const right=v(Math.cos(yaw),0,-Math.sin(yaw)),up=v().crossVectors(dir,right);
      const xs=points.map(p=>p.dot(right)),ys=points.map(p=>p.dot(up));
      const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
      const [l,r,t,b]=rect,height=Math.max((maxX-minX)/((r-l)*this.aspect),(maxY-minY)/(b-t));
      const aim=right.clone().multiplyScalar((maxX+minX)/2-((l+r)/2-.5)*height*this.aspect)
        .addScaledVector(up,(maxY+minY)/2-(.5-(t+b)/2)*height);
      return {yaw,elev,height:mobile&&mode==="room"?height/1.22:height,aim};
    }
    view(mode,instant=false){
      if(!this.w)return;
      if(this.mode!==mode){this.orbitYaw=0;this.orbitTilt=0;}
      this.mode=mode;const goal=this.framing(mode);
      if(!this.pose||instant||this.reduced.matches){this.pose=goal;this.pan=null;this.applyCamera();}
      else this.pan={start:performance.now(),ms:mode==="read"?880:720,from:{...this.pose,aim:this.pose.aim.clone()},goal};
      this.wake();
    }
    approach(duration){
      if(!this.pose||this.reduced.matches)return;
      const goal=this.framing(this.mode);
      const from={...goal,height:goal.height*1.32};
      this.pose=from;
      this.applyCamera();
      this.pan={start:performance.now(),ms:duration,from,goal};
      this.wake(false);
    }
    applyCamera(){
      const {yaw,elev,height,aim}=this.pose,c=this.camera;
      c.left=-height*this.aspect/2;c.right=-c.left;c.top=height/2;c.bottom=-c.top;
      c.position.set(Math.sin(yaw)*Math.cos(elev),Math.sin(elev),Math.cos(yaw)*Math.cos(elev)).multiplyScalar(22).add(aim);
      c.lookAt(aim);c.updateProjectionMatrix();c.updateMatrixWorld();
    }
    orbit(yaw,tilt){
      const compact=this.mobile&&this.mode==="room";
      const yawLimit=compact?12:18;
      this.orbitYaw=T.MathUtils.clamp(yaw,-yawLimit,yawLimit);
      this.orbitTilt=T.MathUtils.clamp(tilt,compact?-5:-9,compact?5:10);
      this.view(this.mode,true);
    }
    wake(recast=true){
      if(recast)this.shadowsDirty=true;
      if(this.visible && !this.raf)this.raf=requestAnimationFrame(now=>this.frame(now));
    }
    frame(now){
      this.raf=0;if(!this.visible||!this.pose)return;
      const dt=Math.min(.10,(now-(this.last||now))/1000);this.last=now;
      if(this.pan){
        const {start,ms,from,goal}=this.pan,t=Math.min(1,(now-start)/ms),f=smooth(t);
        this.pose={yaw:T.MathUtils.lerp(from.yaw,goal.yaw,f),elev:T.MathUtils.lerp(from.elev,goal.elev,f),
          height:T.MathUtils.lerp(from.height,goal.height,f),aim:from.aim.clone().lerp(goal.aim,f)};
        this.applyCamera();if(t===1)this.pan=null;
      }
      const drift=this.crate.update(1-Math.exp(-dt*13));
      const pending=this.motions.slice();
      for(const motion of pending){
        const t=T.MathUtils.clamp((now-motion.start)/motion.ms,0,1);motion.step(smooth(t));
        if(t===1){this.motions.splice(this.motions.indexOf(motion),1);motion.resolve(true);}
      }
      const keep=this.onFrame?.(dt,now);
      // Playback advances the arm outside the animation queue. Update its shadow in
      // the same frame, but keep the cached map for a stationary, spinning LP.
      const swing=this.deck.swing.rotation.y,lift=this.deck.arm.rotation.x;
      if(this.shadowsDirty||drift||pending.length||swing!==this.shadowSwing||lift!==this.shadowLift){
        this.renderer.shadowMap.needsUpdate=true;
        this.shadowsDirty=false;
        this.shadowSwing=swing;
        this.shadowLift=lift;
      }
      this.scene.updateMatrixWorld(true);
      this.inspectAmount+=(this.inspectTarget-this.inspectAmount)*(1-Math.exp(-dt*9));
      if(Math.abs(this.inspectTarget-this.inspectAmount)<.002)this.inspectAmount=this.inspectTarget;
      const focus=this.inspectAmount;
      if(focus>0 && this.disc){
        const disc=this.disc,background=this.scene.background;
        disc.traverse(n=>n.layers.set(1));
        this.scene.traverse(n=>{if(n.isLight)n.layers.enable(1);});
        this.camera.layers.set(0);this.renderer.render(this.scene,this.camera);
        this.renderer.autoClear=false;this.shadeMaterial.opacity=.68*focus;
        this.renderer.render(this.shadeScene,this.shadeCamera);this.renderer.clearDepth();
        this.scene.background=null;this.camera.layers.set(1);
        disc.scale.setScalar(1+.24*focus);disc.updateMatrixWorld(true);
        this.renderer.render(this.scene,this.camera);
        disc.scale.setScalar(1);disc.traverse(n=>n.layers.set(0));disc.updateMatrixWorld(true);
        this.scene.background=background;this.camera.layers.set(0);this.renderer.autoClear=true;
      }else this.renderer.render(this.scene,this.camera);
      this.onLayout?.();
      if(keep||this.pan||drift||this.motions.length||this.shadowsDirty||this.inspectAmount!==this.inspectTarget)this.wake(false);
    }
    animate(ms,step){
      if(this.reduced.matches||!ms){step(1);this.wake();return Promise.resolve(true);}
      return new Promise(resolve=>{this.motions.push({start:performance.now(),ms,step,resolve});this.wake();});
    }
    stopMotions(){for(const m of this.motions.splice(0))m.resolve(false);this.pan=null;}
    showDisc(index){
      if(this.disc)this.disc.visible=false;
      if(!this.discs.has(index)){
        const disc=M.createDisc(this.albums[index],this.grooves,this.waxColor,()=>this.wake());
        this.discs.set(index,disc);
        this.scene.add(disc);
      }
      this.disc=this.discs.get(index);this.disc.visible=true;this.wake();
    }
    refreshRecordArtwork(){
      this.crate.translateLabel();
      this.crate.sleeves.forEach(sleeve=>sleeve.userData.refreshArtwork());
      this.discs.forEach(disc=>disc.userData.refreshArtwork());
    }
    hideDisc(){if(this.disc)this.disc.visible=false;this.disc=null;this.wake();}
    sleevePose(index,out=0,face=0) {
      const jacket=this.crate.sleeves[index];jacket.updateWorldMatrix(true,false);
      return {p:jacket.localToWorld(v(-out,0,0)),q:jacket.getWorldQuaternion(new T.Quaternion()).multiply(xRotation(PI/2)).multiply(xRotation(face?PI:0))};
    }
    seatPose(face,angle=0){
      const q=new T.Quaternion().setFromAxisAngle(v(0,1,0),angle).multiply(xRotation(face?PI:0));
      return {p:M.geometry.seat.clone(),q};
    }
    handPose(face,spin=0,tilt=0){
      const p=this.atHeight(this.w*(this.mobile?.39:.48),this.h*(this.mobile?.41:.46),2.50);
      const q=this.camera.quaternion.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(-.10+tilt,-.16,-.08)))
        .multiply(xRotation(PI/2)).multiply(new T.Quaternion().setFromAxisAngle(v(0,1,0),spin)).multiply(xRotation(face?PI:0));
      return {p,q};
    }
    setDisc(pose){if(this.disc){this.disc.position.copy(pose.p);this.disc.quaternion.copy(pose.q);this.wake();}}
    moveDisc(target,ms,lift=.22){
      if(!this.disc)return Promise.resolve(false);
      const obj=this.disc,start=obj.position.clone(),q=obj.quaternion.clone();
      return this.animate(ms,t=>{
        const to=typeof target==="function"?target():target;
        obj.position.lerpVectors(start,to.p,t);obj.position.y+=Math.sin(PI*t)*lift;
        obj.quaternion.slerpQuaternions(q,to.q,t);
      });
    }
    // Project a finite circular LP (including thickness) onto each clearance axis.
    // The crate's left wall bounds free handling. Only the aligned sleeve rail
    // may cross that wall, above the rim of the box.
    clearPose(pose){
      const p=pose.p,n=v(0,1,0).applyQuaternion(pose.q);
      const extent=dot=>M.geometry.radius*Math.sqrt(Math.max(0,1-dot*dot))+.018*Math.abs(dot);
      const crate=this.crate.root,axis=v(1,0,0).applyQuaternion(crate.quaternion);
      const x=p.clone().sub(crate.position).dot(axis);
      const limit=-1.74-extent(n.dot(axis))-.035;
      if(x>limit)p.addScaledVector(axis,limit-x);
      const rx=extent(n.x),ry=extent(n.y),rz=extent(n.z);
      const overlaps=(left,right,back,front)=>p.x+rx>=left && p.x-rx<=right && p.z+rz>=back && p.z-rz<=front;
      let floor=.04;
      if(overlaps(-2.55,2.55,-1.81,1.81))floor=1.00;
      if(overlaps(1.16,1.90,-1.91,1.16))floor=1.24;
      p.y=Math.max(p.y,floor+ry+.025);
      return pose;
    }
    carryTo(target,ms){
      const start=this.disc.position.clone(),q=this.disc.quaternion.clone();
      return this.animate(ms,t=>{
        const end=typeof target==="function"?target():target;
        this.setDisc(this.clearPose({p:start.clone().lerp(end.p,t),q:q.clone().slerp(end.q,t)}));
      });
    }
    sleeveDrop(pos,index,face){
      const delta=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
      const raw=this.project(pos),mouth=this.project(this.sleevePose(index,1.51,face).p);
      const gate=this.project(this.sleevePose(index,3.32,face).p);
      const dx=mouth.x-gate.x,dy=mouth.y-gate.y;
      const t=T.MathUtils.clamp(((raw.x-gate.x)*dx+(raw.y-gate.y)*dy)/(dx*dx+dy*dy||1),0,1);
      return delta(raw,{x:gate.x+dx*t,y:gate.y+dy*t})<Math.max(18,.28*this.h/this.pose.height);
    }
    project(point){
      const p=point.clone().project(this.camera);return {x:(p.x+1)*this.w/2,y:(1-p.y)*this.h/2};
    }
    cast(x,y){this.ndc.set(2*x/this.w-1,1-2*y/this.h);this.ray.setFromCamera(this.ndc,this.camera);return this.ray;}
    atPlane(x,y,plane){return this.cast(x,y).ray.intersectPlane(plane,v());}
    atHeight(x,y,height){return this.atPlane(x,y,new T.Plane(v(0,1,0),-height));}
    hit(x,y){
      this.scene.updateMatrixWorld(true);
      const objects=[this.deck.root,this.crate.root];if(this.disc)objects.push(this.disc);
      if(this.disc){this.disc.scale.setScalar(1+.24*this.inspectAmount);this.disc.updateMatrixWorld(true);}
      const hits=this.cast(x,y).intersectObjects(objects,true);
      if(this.disc){this.disc.scale.setScalar(1);this.disc.updateMatrixWorld(true);}
      for(const hit of hits){
        let node=hit.object,action=null,index;
        if(node.material?.depthWrite===false && !node.castShadow)continue;
        for(;node;node=node.parent){
          if(!node.visible){action=null;break;}
          if(!action && node.userData.action){action=node.userData.action;index=node.userData.index;}
        }
        if(action)return {action,index,point:hit.point};
      }
      return {action:"ground"};
    }
    aligned(pos){
      const a=this.project(pos),b=this.project(M.geometry.seat);
      const r=M.geometry.radius*this.h/this.pose.height;
      return Math.hypot((a.x-b.x)/Math.max(23,.225*r),(a.y-b.y)/Math.max(19,.18*r))<=1;
    }
    marker(show,ready){
      if(!this.dropRing){
        this.dropRing=new T.Mesh(new T.RingGeometry(.132,.154,72),new T.MeshBasicMaterial({color:0xa65032,transparent:true,opacity:.86,depthWrite:false,side:T.DoubleSide}));
        this.dropRing.rotation.x=-PI/2;this.dropRing.position.copy(M.geometry.seat);this.scene.add(this.dropRing);
      }
      this.dropRing.visible=show;this.dropRing.material.color.set(ready?0xffdd93:0xa75c38);
      this.dropRing.scale.setScalar(ready?1.33:1);this.wake();
    }
  }
  window.PortfolioScene=Desk;
})();
