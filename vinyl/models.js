/* World units are shared by the meshes, the camera and the drag hit tests. */
(() => {
  "use strict";
  const T=THREE,A=PortfolioArt,PI=Math.PI;
  const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const geometry={radius:1.445,platterY:.758,seat:v(-.51,.78,.02),pivot:v(1.51,.972,-1.17)};
  const mat=(color,roughness=.48,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
  function mesh(parent,shape,material,x=0,y=0,z=0) {
    const m=new T.Mesh(shape,material);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;
  }
  function box(parent,w,h,d,material,x=0,y=0,z=0){return mesh(parent,new T.BoxGeometry(w,h,d),material,x,y,z);}
  function cylinder(parent,rTop,rBase,h,material,x,y,z,n=64){
    return mesh(parent,new T.CylinderGeometry(rTop,rBase,h,n),material,x,y,z);
  }
  function rod(parent,a,b,r,material,n=20){
    const d=b.clone().sub(a),m=cylinder(parent,r,r,d.length(),material,0,0,0,n);
    m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(v(0,1,0),d.normalize());return m;
  }
  function rounded(w,h,r){
    const s=new T.Shape(),x=-w/2,y=-h/2;
    s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);
    s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);
    s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;
  }
  function extrusion(shape,w,h,depth,bevel=.016) {
    const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:8});
    const {position:p,normal:n,uv}=geo.attributes;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      if(Math.abs(n.getZ(i))>.7)uv.setXY(i,x/w+.5,y/h+.5);
      else uv.setXY(i,Math.abs(n.getX(i))>.6?y/h+.5:x/w+.5,.26+z/Math.max(depth,.01)*.18);
    }
    return geo;
  }
  function plinth(parent,w,d,h,r,material,x,y,z,bevel=.025){
    const m=mesh(parent,extrusion(rounded(w,d,r),w,d,h,bevel),material,x,y,z);
    m.rotation.x=-PI/2;return m;
  }
  function textPlane(parent,text,w,h,x,y,z,{flat=false,ink="#37332b"}={}) {
    const m=mesh(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
      map:A.inscription(text,ink),transparent:true,depthWrite:false,toneMapped:false
    }),x,y,z);
    if(flat)m.rotation.x=-PI/2;
    m.castShadow=m.receiveShadow=false;return m;
  }
  function ring(parent,inner,outer,material,x,y,z,down=false){
    const m=mesh(parent,new T.RingGeometry(inner,outer,160),material,x,y,z);
    m.rotation.x=down?PI/2:-PI/2;return m;
  }
  function contactShadow(parent,w,d,opacity) {
    const c=A.canvas(192),g=c.getContext("2d"),shade=g.createRadialGradient(96,96,18,96,96,95);
    shade.addColorStop(0,"rgba(32,25,18,.96)");shade.addColorStop(.52,"rgba(32,25,18,.78)");shade.addColorStop(.82,"rgba(32,25,18,.20)");shade.addColorStop(1,"rgba(32,25,18,0)");
    g.fillStyle=shade;g.fillRect(0,0,192,192);
    const m=mesh(parent,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:A.texture(c),opacity,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
    m.rotation.x=-PI/2;m.position.y=.008;m.castShadow=m.receiveShadow=false;return m;
  }
  function makeSpeakers(style){
    const cabinet=mat("#ffffff",.56);
    cabinet.map=A.wood(style.getPropertyValue("--crate-wood").trim(),613);
    cabinet.color.set("#be987b");
    const face=mat("#262925",.74),rubber=mat("#30342e",.86);
    const metal=mat("#a3a194",.36,.60),cone=mat("#181d19",.40,.24);
    const speakers=new T.Group();
    for(const [x,yaw] of [[-3.58,.14],[8.16,-.31]]){
      const speaker=new T.Group();
      speaker.position.set(x,0,-.92);
      speaker.rotation.y=yaw;
      speakers.add(speaker);
      contactShadow(speaker,1.80,1.36,.55);
      for(const px of [-.43,.43])for(const pz of [-.27,.27]){
        box(speaker,.17,.035,.15,rubber,px,.0175,pz);
      }
      const width=1.16,height=1.66;
      mesh(speaker,extrusion(rounded(width,height,.07),width,height,.79,.018),cabinet,0,height/2+.045,-.40);
      mesh(speaker,extrusion(rounded(1.02,1.51,.052),1.02,1.51,.031,.009),face,0,height/2+.045,.39);
      for(const [y,radius] of [[.65,.368],[1.32,.143]]){
        const ring=cylinder(speaker,radius,radius,.025,metal,0,y,.431,48);
        ring.rotation.x=PI/2;
        const surround=cylinder(speaker,radius*.94,radius*.94,.045,rubber,0,y,.452,48);
        surround.rotation.x=PI/2;
        const diaphragm=cylinder(speaker,radius*.72,radius*.89,.045,cone,0,y,.479,48);
        diaphragm.rotation.x=PI/2;
        const cap=mesh(speaker,new T.SphereGeometry(radius*.32,24,12),face,0,y,.50);
        cap.scale.z=.33;
      }
      box(speaker,.22,.037,.012,metal,0,.175,.433);
    }
    return speakers;
  }
  function makeDeck(style){
    const root=new T.Group();root.userData.action="deck";
    const wood=mat("#ffffff",.45);wood.map=A.wood(style.getPropertyValue("--deck-wood").trim(),517);
    const shadowWood=wood.clone();shadowWood.color.set("#dfbc90");
    const charcoal=mat("#262925",.38,.32),rubber=mat("#20211e",.79),metal=mat("#aba99b",.26,.86);
    const brass=mat("#b09460",.31,.71),shell=mat("#373b36",.33,.62),inlay=mat("#d4c9b2",.44,.45);
    contactShadow(root,6.24,4.51,.49);
    for(const x of [-1.92,1.92])for(const z of [-1.22,1.22]){
      cylinder(root,.25,.238,.21,rubber,x,.12,z,48);
      cylinder(root,.238,.247,.036,metal,x,.185,z,48);
    }
    plinth(root,4.87,3.44,.065,.25,charcoal,0,.172,0,.012);
    plinth(root,4.99,3.54,.245,.25,shadowWood,0,.239,0);
    plinth(root,5.00,3.55,.049,.25,wood,0,.488,0,.019);
    // A narrow inset control rail gives this deck its own silhouette, rather than copying the reference.
    plinth(root,.80,3.11,.018,.36,inlay,1.59,.552,.015,.008);
    const platter=new T.Group();platter.position.set(geometry.seat.x,0,geometry.seat.z);
    platter.userData.action="platter";root.add(platter);
    cylinder(platter,1.39,1.30,.08,charcoal,0,.582,0,144);
    cylinder(platter,1.497,1.49,.048,rubber,0,.633,0,160);
    const acrylic=new T.MeshPhysicalMaterial({color:"#e2d4bd",roughness:.24,metalness:.09,clearcoat:1,
      clearcoatRoughness:.15,transparent:true,opacity:.84,depthWrite:false});
    const rim=mat("#c6bcad",.23,.46);
    cylinder(platter,1.491,1.49,.023,rim,0,.656,0,160);
    cylinder(platter,1.505,1.498,.094,acrylic,0,.707,0,192);
    const frosted=new T.MeshPhysicalMaterial({map:A.acrylic(wood.map.image),roughness:.39,metalness:.11,clearcoat:.46,clearcoatRoughness:.30});
    ring(platter,.035,1.496,frosted,0,geometry.platterY,0);
    const etched=mat("#b9b09e",.48,.25);
    for(const radius of [.30,.50,1.342,1.37,1.472]){
      const band=ring(platter,radius-.004,radius,etched,0,geometry.platterY+.001,0);band.castShadow=false;
    }
    cylinder(platter,.128,.151,.011,metal,0,.766,0);
    cylinder(platter,.036,.043,.156,metal,0,.847,0,32);
    const pin=mesh(platter,new T.SphereGeometry(.036,24,12),metal,0,.925,0);pin.scale.y=.57;
    for(let i=0;i<3;i++){
      const a=i*2*PI/3+.36,x=.405*Math.cos(a),z=.405*Math.sin(a);
      cylinder(platter,.030,.030,.004,metal,x,.761,z,16);
      box(platter,.030,.0015,.005,charcoal,x,.764,z).rotation.y=a;
    }
    const armBase=new T.Group();armBase.position.copy(geometry.pivot);armBase.userData.action="arm";root.add(armBase);
    cylinder(armBase,.30,.32,.075,metal,0,-.365,0);
    cylinder(armBase,.24,.285,.16,charcoal,0,-.253,0);
    cylinder(armBase,.16,.183,.14,shell,0,-.105,0);
    const swing=new T.Group();armBase.add(swing);
    rod(swing,v(-.155,0,0),v(.155,0,0),.089,charcoal);
    const arm=new T.Group();swing.add(arm);
    rod(arm,v(0,.014,-.57),v(0,.014,.12),.044,shell);
    rod(arm,v(0,.014,-.54),v(0,.014,-.26),.125,charcoal,56);
    for(let i=0;i<7;i++)rod(arm,v(0,.014,-.53+i*.037),v(0,.014,-.523+i*.037),.127,shell,48);
    for(const x of [-.151,.151]){
      cylinder(arm,.055,.055,.014,brass,x,0,0,32).rotation.z=PI/2;
    }
    const curve=new T.CatmullRomCurve3([v(0,.01,.04),v(0,.01,.69),v(.008,.00,1.11),v(.102,-.02,1.49),v(.104,-.035,1.68),v(.022,-.042,1.96)]);
    mesh(arm,new T.TubeGeometry(curve,40,.032,14,false),shell);
    rod(arm,v(.035,-.043,1.86),v(.015,-.043,1.97),.051,metal);
    const head=plinth(arm,.177,.31,.048,.031,charcoal,.011,-.086,2.025,.009);
    head.userData.action="arm";
    box(arm,.111,.064,.165,charcoal,.011,-.109,2.066);
    box(arm,.103,.046,.095,mat("#c68230",.4,.22),.011,-.155,2.108);
    rod(arm,v(.011,-.175,2.099),v(.011,-.18,2.122),.006,metal,10);
    rod(arm,v(.067,-.048,2.01),v(.222,.003,1.99),.011,shell,12);
    for(const x of [-.045,.052])cylinder(arm,.015,.015,.007,metal,x,-.03,2.0,12);
    const tip=new T.Object3D();tip.position.set(.011,-.18,2.122);arm.add(tip);
    cylinder(root,.062,.074,.19,charcoal,1.57,.661,.08);
    box(root,.196,.055,.12,rubber,1.57,.787,.08);
    const knob=new T.Group();knob.position.set(-1.96,.558,1.34);knob.userData.action="volume";root.add(knob);
    cylinder(knob,.226,.231,.025,brass,0,.019,0);
    const dial=new T.Group();knob.add(dial);
    const grip=new T.CylinderGeometry(.174,.188,.14,152);
    const vertices=grip.attributes.position;
    for(let i=0;i<vertices.count;i++){
      const x=vertices.getX(i),z=vertices.getZ(i);
      const radius=1-.038*(.5+.5*Math.cos(38*Math.atan2(x,z)));
      vertices.setXYZ(i,x*radius,vertices.getY(i),z*radius);
    }
    grip.computeVertexNormals();mesh(dial,grip,charcoal,0,.096,0);
    cylinder(dial,.160,.174,.019,shell,0,.174,0);
    box(dial,.017,.008,.084,mat("#e8dfc7",.38),0,.186,-.108);
    for(let i=0;i<11;i++){
      const a=(-135+27*i)*PI/180;
      box(knob,.009,.004,i%5===0?.060:.036,charcoal,.263*Math.sin(a),.004,-.263*Math.cos(a)).rotation.y=-a;
    }
    textPlane(root,"VOL",.36,.085,-1.96,.562,1.66,{flat:true});
    textPlane(root,"33⅓ RPM",.51,.089,1.65,.582,1.32,{flat:true,ink:"#423e34"});
    const lamp=cylinder(root,.026,.032,.013,mat("#4d493a",.5),1.32,.585,1.32,24);
    return {root,platter,swing,arm,tip,knob,dial,lamp,
      setArm(angle,lift){swing.rotation.y=angle;arm.rotation.x=-lift;},
      setVolume(value){dial.rotation.y=(135-value*270)*PI/180;},
      setMotor(on){lamp.material.color.set(on?"#ffab47":"#514b39");lamp.material.emissive.set(on?"#bd5e13":"#000000");}
    };
  }

  function createCrate(albums,style,wake) {
    const root=new T.Group();root.userData.action="crate";root.position.set(4.89,0,-1.03);root.rotation.y=-.16;
    const wood=mat("#ffffff",.57);wood.map=A.wood(style.getPropertyValue("--crate-wood").trim(),914);
    const edge=wood.clone();edge.color.set("#e0b897");
    const metal=mat("#777362",.32,.65);
    contactShadow(root,4.15,2.60,.49);
    box(root,3.34,.14,1.91,edge,0,.13,0);
    for(const x of [-1.61,1.61])for(const z of [-.865,.865])box(root,.12,1.19,.12,edge,x,.72,z);
    for(const z of [-.94,.94]){
      for(const y of [.37,.66])box(root,3.42,.24,.092,wood,0,y,z);
      const shape=rounded(3.42,.37,.035),hole=new T.Path();
      hole.absellipse(0,.02,.30,.057,0,PI*2,true,0);shape.holes.push(hole);
      mesh(root,extrusion(shape,3.42,.37,.080,.010),wood,0,1.00,z-.04);
      for(const x of [-1.56,1.56])for(const y of [.36,.68,1.04]){
        const rivet=cylinder(root,.026,.026,.009,metal,x,y,z+.053,14);rivet.rotation.x=PI/2;
      }
    }
    for(const x of [-1.665,1.665])for(const y of [.37,.66,1.0])box(root,.087,y===1?.36:.24,1.85,wood,x,y,0);
    const tag=box(root,.61,.18,.019,mat("#e7dab7",.73),-.89,.66,1.00);
    const crateLabel=textPlane(root,"RECORDS",.50,.093,tag.position.x,.66,1.013);
    function translateLabel(){
      const title=window.PortfolioLocale?.t("RECORDS") ?? "RECORDS";
      crateLabel.material.map.dispose();
      crateLabel.material.map=A.inscription(title);
    }
    translateLabel();
    const pitch=.18, depthScale=Math.max(1,((albums.length-1)*pitch+1.12)/1.84);
    const bin=new T.Group();bin.add(...root.children.slice());root.add(bin);bin.scale.z=depthScale;
    const sleeves=albums.map((album,index)=>{
      const jacket=new T.Group();root.add(jacket);jacket.userData.action="sleeve";jacket.userData.index=index;
      const stock=mat(album.stock,.85);
      // Two separate boards, not one solid block: a disc passes between the open lips.
      box(jacket,3.016,3.016,.010,stock,0,0,.028);
      box(jacket,3.016,3.016,.010,stock,0,0,-.028);
      box(jacket,.017,3.01,.063,stock,1.50,0,0);
      box(jacket,3.01,.017,.063,stock,0,-1.50,0);
      const face=mesh(jacket,new T.PlaneGeometry(3.01,3.01),new T.MeshStandardMaterial({map:A.sleeve(album,false,wake),roughness:.9}),0,0,.035);
      const back=mesh(jacket,new T.PlaneGeometry(3.01,3.01),new T.MeshStandardMaterial({map:A.sleeve(album,true),roughness:.9}),0,0,-.035);
      back.rotation.y=PI;face.castShadow=back.castShadow=false;
      jacket.userData.refreshArtwork=()=>{
        face.material.map.dispose();back.material.map.dispose();
        face.material.map=A.sleeve(album,false,wake);back.material.map=A.sleeve(album,true);
      };
      return jacket;
    });
    // Each jacket owns a permanent bottom hinge. A shared continuous cursor
    // makes its angle monotonic across the stack, even when a swipe reverses.
    let active=0,cursor=0,fan=0,rise=0;
    function arrange(index,_lift=false,instant=false){
      active=index;fan=0;
      if(instant){cursor=index;rise=0;update(1);}
    }
    function update(t){
      const goal=active+fan;
      cursor+= (goal-cursor)*t;
      if(Math.abs(cursor-goal)<.0005)cursor=goal;
      sleeves.forEach((jacket,i)=>{
        const raised=i===active?rise:0;
        const angle=.42*Math.max(-.58,Math.min(1,cursor-i)) * (1-Math.min(1,raised*4))
          -.045*Math.max(0,(raised-.80)/.20);
        const hingeZ=((sleeves.length-1)*.5-i)*pitch;
        jacket.rotation.set(angle,0,0);
        jacket.position.set(0,.236+1.508*Math.cos(angle)+1.44*Math.min(1,raised/.80),
          hingeZ+1.508*Math.sin(angle));
      });
      return cursor!==goal;
    }
    arrange(0,false,true);
    return {root,sleeves,arrange,update,depthScale,translateLabel,
      focusMotion(){
        const from=cursor,to=active;
        return t=>{cursor=from+(to-from)*t;update(0);};
      },
      raise(t){rise=t;update(0);},
      setFan(amount){fan=Math.max(-active,Math.min(sleeves.length-1-active,amount*.85));}};
  }

  function createDisc(album,sharedGrooves,sharedWax,wake) {
    const pressing=A.pressing(album,wake);
    const disc=new T.Group();disc.userData.action="disc";
    const r=geometry.radius,h=.0135,hole=.050;
    const outline=[[hole,-h],[r-.013,-h],[r,-h*.42],[r,h*.42],[r-.013,h],[hole,h],[hole,-h]];
    const edge=mat(pressing?"#cfc4b6":"#191c1c",.83,0);
    mesh(disc,new T.LatheGeometry(outline.map(([x,y])=>new T.Vector2(x,y)),176),edge);
    // Let the grooves catch the scene lights without a painted-on reflection.
    const wax=new T.MeshPhysicalMaterial({
      map:pressing?.wax ?? sharedWax,
      roughness:.84,metalness:0,specularIntensity:.22,envMapIntensity:.12,
      bumpMap:sharedGrooves,bumpScale:.0016
    });
    const labels=[];
    for(const [face,down] of [[0,false],[album.sides.length>1?1:0,true]]){
      const sign=down?-1:1;
      // The closed lathe body casts a single silhouette. The printed layers only
      // receive shadows, including the stylus as it approaches the label.
      ring(disc,hole,r-.012,wax,0,sign*(h+.0012),0,down).castShadow=false;
      const map=pressing?.labels[face] ?? A.label(album,album.sides[face]);
      const label=ring(disc,hole,.486,new T.MeshStandardMaterial({map,roughness:1,envMapIntensity:.12}),0,sign*(h+.0030),0,down);
      label.castShadow=false;
      labels.push({label,face});
    }
    disc.userData.refreshArtwork=()=>{
      if(pressing)return;
      for(const {label,face} of labels){
        label.material.map.dispose();
        label.material.map=A.label(album,album.sides[face]);
      }
    };
    return disc;
  }
  window.PortfolioModels={geometry,makeSpeakers,makeDeck,createCrate,createDisc};
})();
