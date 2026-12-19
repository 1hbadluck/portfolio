/* Shared botanical artwork: preview and playback use exactly the same painters. */
(() => {
  "use strict";
  const TAU=Math.PI*2;
  function rand(n){const x=Math.sin(n*78.233+39.41)*43758.5453;return x-Math.floor(x);}
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function color(h,s,l,a=1){return "hsla("+h+","+s+"%,"+l+"%,"+a+")";}
  function line(g,points,stroke,size=1){
    g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=stroke;g.lineWidth=size;g.stroke();
  }
  function halo(g,x,y,r,paint){
    const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,paint);grad.addColorStop(1,"transparent");
    g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);
  }
  function dot(g,x,y,r,paint){g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=paint;g.fill();}
  function edge(g,w,h,paint){
    for(let side=0;side<4;side++){
      g.save();
      if(side===1){g.translate(w,0);g.rotate(Math.PI/2);}
      if(side===2){g.translate(w,h);g.rotate(Math.PI);}
      if(side===3){g.translate(0,h);g.rotate(-Math.PI/2);}
      paint(g,side%2?h:w,side);g.restore();
    }
  }
  // Botanical forms share only the drawing primitives. Each collection has its
  // own growth pattern, leaf shape and motion; the central reading area stays clear.
  function leaf(g,x,y,length,angle,hue=126,light=42,shape="lance"){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(length,length);
    const fill=g.createLinearGradient(-.25,-.5,.3,-.15);
    fill.addColorStop(0,color(hue,26,light-8));fill.addColorStop(.43,color(hue,36,light+9));fill.addColorStop(1,color(hue+7,27,light-5));
    g.beginPath();g.moveTo(0,0);
    if(shape==="ivy"){
      g.bezierCurveTo(-.10,-.22,-.41,-.09,-.43,-.37);
      g.quadraticCurveTo(-.25,-.32,-.28,-.60);g.quadraticCurveTo(-.13,-.51,0,-1);
      g.quadraticCurveTo(.13,-.51,.28,-.60);g.quadraticCurveTo(.25,-.32,.43,-.37);
      g.bezierCurveTo(.41,-.09,.1,-.22,0,0);
    }else if(shape==="round"){
      g.bezierCurveTo(-.52,-.22,-.44,-.84,0,-1);g.bezierCurveTo(.44,-.84,.52,-.22,0,0);
    }else{
      g.bezierCurveTo(-.31,-.19,-.20,-.77,0,-1);g.bezierCurveTo(.20,-.77,.31,-.19,0,0);
    }
    g.closePath();g.fillStyle=fill;g.fill();g.lineWidth=.022;g.strokeStyle=color(hue,30,light-15,.9);g.stroke();
    g.strokeStyle=color(hue-6,29,Math.min(82,light+30),.48);g.lineWidth=.018;
    g.beginPath();g.moveTo(0,-.06);g.quadraticCurveTo(-.014,-.5,0,-.88);g.stroke();
    g.lineWidth=.010;g.strokeStyle=color(hue,22,light+25,.26);
    for(let k=1;k<4;k++){
      const y=-.16-k*.15;g.beginPath();g.moveTo(0,y);g.lineTo(-.17,y-.12);g.moveTo(0,y);g.lineTo(.17,y-.12);g.stroke();
    }
    g.restore();
  }
  function stem(g,points,paint="#849263",size=1){
    line(g,points,paint,size);
  }
  function flower(g,x,y,r,angle,kind="daisy",hue=47){
    g.save();g.translate(x,y);g.rotate(angle);
    if(kind==="moon"){
      halo(g,0,0,r*1.55,"#f2eea122");
      g.beginPath();
      for(let i=0;i<=100;i++){
        const a=i/100*TAU-Math.PI/2,rr=r*(.83+.17*Math.cos(5*(a+Math.PI/2)));
        if(i===0)g.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);else g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);
      }
      g.closePath();g.fillStyle="#fffddd";g.fill();g.strokeStyle="#aebc7d";g.lineWidth=.55;g.stroke();
      for(let i=0;i<5;i++){
        const a=i*TAU/5-Math.PI/2;
        g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(Math.cos(a+.35)*r*.27,Math.sin(a+.35)*r*.27,Math.cos(a)*r*.82,Math.sin(a)*r*.82);
        g.strokeStyle="#acb34c";g.lineWidth=.8;g.stroke();
      }
      halo(g,0,0,r*.35,"#e2db48bb");dot(g,0,0,r*.11,"#e0d951");g.restore();return;
    }
    const petals=kind==="cherry"?5:10;
    for(let i=0;i<petals;i++){
      g.save();g.rotate(i*TAU/petals);g.beginPath();g.moveTo(0,r*.03);
      if(kind==="cherry"){
        g.bezierCurveTo(-r*.7,-r*.18,-r*.62,-r*.88,-r*.13,-r);
        g.lineTo(0,-r*.82);g.lineTo(r*.13,-r);
        g.bezierCurveTo(r*.62,-r*.88,r*.7,-r*.18,0,r*.03);
      }else{
        g.bezierCurveTo(-r*.18,-r*.19,-r*.32,-r*.79,0,-r);
        g.bezierCurveTo(r*.32,-r*.79,r*.18,-r*.19,0,r*.03);
      }
      const grad=g.createLinearGradient(0,0,0,-r);
      grad.addColorStop(0,color(hue,44,kind==="moon"?55:68));
      grad.addColorStop(.55,color(hue,kind==="daisy"?22:48,kind==="moon"?84:87));
      grad.addColorStop(1,color(hue,30,kind==="moon"?94:95));
      g.fillStyle=grad;g.fill();g.restore();
    }
    const center=kind==="cherry"?"#c77c6c":kind==="moon"?"#eddda1":"#cda959";
    dot(g,0,0,r*.23,center);dot(g,-r*.06,-r*.06,r*.09,"#fae9af");
    for(let k=0;k<6;k++){
      const a=k*TAU/6;dot(g,Math.cos(a)*r*.29,Math.sin(a)*r*.29,r*.034,kind==="moon"?"#fff4c6":"#a46b51");
    }
    g.restore();
  }
  function frond(g,x,y,length,angle,hue,t,seed){
    g.save();g.translate(x,y);g.rotate(angle+Math.sin(t*.31+seed)*.028);
    const points=[];
    for(let i=0;i<=20;i++){const u=i/20;points.push([Math.sin(u*2)*length*.08,-length*u]);}
    stem(g,points,color(hue,26,57,.78),Math.max(.55,length*.012));
    for(let i=1;i<=12;i++){
      const u=i/13,cx=Math.sin(u*2)*length*.08,cy=-length*u;
      const l=length*.24*Math.sin(u*Math.PI)**.6;
      leaf(g,cx,cy,l,-1.06+u*.35,hue,34+u*12);
      leaf(g,cx,cy,l,.99-u*.25,hue+5,40+u*11);
    }
    leaf(g,points[20][0],-length*.94,length*.14,0,hue,52);
    g.restore();
  }
  function sprig(g,x,y,length,angle,hue,t,seed){
    g.save();g.translate(x,y);g.rotate(angle+Math.sin(t*.38+seed)*.035);
    const endX=Math.sin(seed)*length*.15;
    const pts=Array.from({length:17},(_,i)=>[endX*(i/16)**2,-length*i/16]);
    stem(g,pts,color(hue,21,49,.85),Math.max(.6,length*.014));
    for(let k=2;k<=6;k++){
      const u=k/7,xx=endX*u*u,yy=-length*u;
      leaf(g,xx,yy,length*(.29-.12*u),k%2?-.74:.83,hue+k*2,44+k, "round");
    }
    leaf(g,endX,-length*.93,length*.15,.06,hue,57,"round");g.restore();
  }
  function ivy(g,w,h,t){
    const d=Math.min(98,Math.min(w,h)*.15);
    edge(g,w,h,(c,len,side)=>{
      for(let branch=0;branch<2;branch++){
        const phase=side*.8+branch*1.9;
        const y=x=>d*(.16+branch*.10)+d*.07*Math.sin(x/87+phase)+Math.sin(t*.34+x/111+phase)*1.5;
        const pts=Array.from({length:61},(_,i)=>{const x=i/60*len;return [x,y(x)];});
        stem(c,pts,color(105,23,branch?41:52,.8),branch?1.1:1.7);
        const spacing=d*.62;
        for(let k=0;k<len/spacing;k++){
          const x=k*spacing+d*.15+branch*spacing*.42,seed=k+side*37+branch*73;
          const length=d*(.38+rand(seed)*.17),sign=k%3===0?-1:1;
          leaf(c,x,y(x),length,Math.PI/2+(sign===1?.85:-.83)+Math.sin(t*.40+seed)*.055,112+branch*12,35+rand(seed+8)*18,"ivy");
          if(k%4===1){
            c.beginPath();c.moveTo(x,y(x));c.bezierCurveTo(x+d*.10,y(x)+d*.34,x+d*.36,y(x)+d*.27,x+d*.25,y(x)+d*.14);
            c.strokeStyle="#a1aa788c";c.lineWidth=.7;c.stroke();
            for(let n=0;n<3;n++)dot(c,x+5+n*3,y(x)-4-n%2*3,1.5,"#829477");
          }
        }
      }
    });
  }
  function meadow(g,w,h,t){
    const d=Math.min(102,Math.min(w,h)*.14);
    // A ground-level meadow, not an identical garland repeated on four sides.
    // Staggered clumps leave breathing space between the two fuller corners.
    function grass(c,x,height,seed,alpha=.65){
      const sway=Math.sin(t*.34+seed*.31)*height*.075;
      c.beginPath();c.moveTo(x,0);
      c.bezierCurveTo(x-height*.12,height*.28,x+sway-height*.08,height*.78,x+sway,height);
      c.strokeStyle=color(92,23,48,alpha);c.lineWidth=.65;c.stroke();
    }
    function blueBloom(c,x,y,r,rotation){
      c.save();c.translate(x,y);c.rotate(rotation);
      for(let k=0;k<5;k++){
        c.rotate(TAU/5);
        c.beginPath();c.ellipse(0,-r*.54,r*.39,r*.55,0,0,TAU);
        c.fillStyle=k%2?"#b6cbdfe6":"#d5e0ebe8";c.fill();
      }
      dot(c,0,0,r*.22,"#e7c984");dot(c,-r*.04,-r*.05,r*.07,"#fff2c2");c.restore();
    }
    function wildflower(c,x,height,seed,small=false){
      const lean=(rand(seed+3)-.5)*height*.44;
      const sway=Math.sin(t*.34+seed*.31)*height*.055;
      const tipX=x+lean+sway;
      c.beginPath();c.moveTo(x,0);
      c.bezierCurveTo(x+lean*.15,height*.28,x+lean*.60+sway*.5,height*.77,tipX,height);
      c.strokeStyle="#87946fc9";c.lineWidth=.9;c.stroke();
      leaf(c,x+lean*.30+sway*.15,height*.40,height*.22,2.10,108,45);
      leaf(c,x+lean*.54+sway*.40,height*.67,height*.15,-2.55,97,51);
      if(small){
        for(let j=0;j<3;j++){
          const bx=tipX+(j-1)*d*.064,by=height+(j===1?d*.065:0);
          line(c,[[tipX,height-d*.06],[bx,by]],"#839678b0",.55);
          blueBloom(c,bx,by,d*(j===1?.046:.038),seed);
        }
      }else{
        flower(c,tipX,height,d*(.081+rand(seed+12)*.032),seed+Math.sin(t*.28+seed)*.045,"daisy",45);
        // An unopened bud gives the flowers different silhouettes.
        const bx=x-lean*.35-d*.04,by=height*.73;
        line(c,[[x+lean*.3,height*.42],[bx,by]],"#87946fa8",.65);
        c.save();c.translate(bx,by);c.rotate(-.3);
        c.beginPath();c.ellipse(0,0,d*.018,d*.031,0,0,TAU);c.fillStyle="#d5c898d9";c.fill();c.restore();
      }
    }
    // Bottom border: grasses and a few flowering clusters all grow upwards.
    g.save();g.translate(0,h);g.scale(1,-1);
    const clusters=Math.max(5,Math.floor(w/115));
    for(let i=0;i<clusters;i++){
      const seed=i*23+17,x=(i+.25+rand(seed)*.5)*w/clusters;
      const nearCorner=Math.abs(x-w/2)/(w/2);
      const height=d*(.32+nearCorner*.37+rand(seed+8)*.12);
      for(let blade=0;blade<8;blade++){
        grass(g,x+(rand(seed+blade*7)-.5)*d*.70,
          height*(.30+rand(seed+blade+30)*.63),seed+blade);
      }
      wildflower(g,x,height,seed,i%3===1);
      if(nearCorner>.57)wildflower(g,x+d*.22,height*.67,seed+39,true);
    }
    g.restore();
    // Taller side growth lives near the bottom; upper edges stay deliberately light.
    for(const right of [false,true]){
      g.save();g.translate(right?w:0,h);g.scale(right?-1:1,-1);
      for(let n=0;n<3;n++){
        const seed=74+n*15+(right?73:0);
        g.save();g.translate(d*(.20+n*.08),d*n*.84);
        g.rotate(-.72+n*.15);
        wildflower(g,0,d*(.76-n*.12),seed,n>0);
        grass(g,-d*.09,d*.61,seed+9,.5);
        g.restore();
      }
      g.restore();
    }
    // Two small airy sprays, rather than a solid upper strip.
    for(const right of [false,true]){
      g.save();g.translate(right?w-12:12,8);g.scale(right?-1:1,1);
      const sway=Math.sin(t*.24+(right?1.8:0))*d*.014;
      g.beginPath();g.moveTo(0,0);g.bezierCurveTo(d*.45,d*.30+sway,d*.93,d*.06,d*1.54,d*.20+sway);
      g.strokeStyle="#8a987695";g.lineWidth=.85;g.stroke();
      for(let j=0;j<5;j++){
        const x=d*(.18+j*.25),y=d*(.10+.035*Math.sin(j))+sway;
        leaf(g,x,y,d*(.17+j%2*.045),j%2?2.2:.65,103,48);
      }
      flower(g,d*.50,d*.25+sway,d*.078,.4,"daisy",45);
      blueBloom(g,d*1.28,d*.21+sway,d*.049,1.1);
      g.restore();
    }
    // A few floating pollen grains remain within the peripheral reading-safe band.
    for(let i=0;i<10;i++){
      const phase=(rand(i*11)+t*.011)%1;
      const x=i%2?w-d*(.22+rand(i+5)*.58):d*(.22+rand(i+5)*.58);
      const y=h*(.35+.58*(1-phase)),a=Math.sin(Math.PI*phase)*.36;
      dot(g,x+Math.sin(t*.2+i)*3,y,.65,color(48,42,85,a));
    }
  }
  function fern(g,w,h,t){
    const d=Math.min(113,Math.min(w,h)*.17);
    edge(g,w,h,(c,len,side)=>{
      for(let i=0;i<Math.ceil(len/(d*.82));i++){
        const seed=i+side*31,x=i*d*.82+d*.08;
        frond(c,x,2,d*(.64+.22*rand(seed)),Math.PI+(i%2?.48:-.40),126+side*4,t,seed);
        if(i%2===0)frond(c,x+d*.27,-6,d*.50,Math.PI+.72,101,t,seed+2);
      }
    });
  }
  function sakura(g,w,h,t){
    const d=Math.min(106,Math.min(w,h)*.155);
    edge(g,w,h,(c,len,side)=>{
      const branches=Math.ceil(len/(d*1.35));
      for(let i=0;i<branches;i++){
        const seed=i+side*41,origin=i*len/branches-d*.15,sway=Math.sin(t*.28+seed)*d*.016;
        const branch=[[origin,-2],[origin+d*.22,d*.12],[origin+d*.70,d*.28+sway],[origin+d*1.12,d*.17]];
        stem(c,branch,"#8d756b",2);
        for(let j=0;j<3;j++){
          const x=origin+d*(.35+j*.29),y=d*(.20+Math.sin(j+seed)*.045);
          const endX=x+d*.09,endY=y+d*(j%2?.36:.23)+sway;
          stem(c,[[x,y],[endX,endY]],"#a88d7ba6",.85);
          leaf(c,x,y,d*.21,2.0+j*.3,95,47);
          const r=d*(.105+rand(seed+j+4)*.045);
          flower(c,endX,endY,r,j*.52+Math.sin(t*.3+seed)*.05,"cherry",341);
          if(j===1){
            flower(c,endX+d*.20,endY-d*.09,r*.67,1.8,"cherry",346);
            dot(c,endX-d*.13,endY-d*.19,r*.23,"#dd9aab");
          }
        }
      }
    });
    for(let i=0;i<14;i++){
      const life=(rand(i*7)+t*.025)%1,side=i%2;
      const x=side?w-d*(.30+rand(i)*.62):d*(.30+rand(i)*.62);
      const y=life*h;
      g.save();g.globalAlpha*=Math.sin(life*Math.PI)*.65;g.translate(x+Math.sin(t*.8+i)*5,y);g.rotate(t*.31+i);
      g.beginPath();g.ellipse(0,0,d*.033,d*.060,0,0,TAU);g.fillStyle="#f2becb";g.fill();g.restore();
    }
  }
  function nightgarden(g,w,h,t){
    const d=Math.min(104,Math.min(w,h)*.15);
    edge(g,w,h,(c,len,side)=>{
      for(let i=0;i<Math.ceil(len/(d*.72));i++){
        const seed=i+side*43,x=i*d*.72+d*.15;
        sprig(c,x,-4,d*(.65+.23*rand(seed)),Math.PI+(i%2?.48:-.42),151,t,seed);
        if(i%2===0){
          const y=d*.46,xx=x+d*.20+Math.sin(t*.27+seed)*2;
          halo(c,xx,y,d*.32,"#aaa5f018");
          flower(c,xx,y,d*.155,seed*.3,"moon",266);
        }
        if(i%3===1){
          flower(c,x-d*.14,d*.66,d*.075,seed,"moon",282);
          dot(c,x+d*.22,d*.18,2.2,"#b0adcf");
        }
      }
      for(let i=0;i<9;i++){
        const x=rand(i+side*39)*len+Math.sin(t*.19+i)*d*.1,y=d*(.25+rand(i+11)*.7)+Math.cos(t*.29+i)*4;
        const light=.22+.5*(.5+.5*Math.sin(t*.7+i));
        halo(c,x,y,6,color(70,70,76,light*.33));dot(c,x,y,1.1,color(69,72,85,light));
      }
    });
  }
  function pampas(g,w,h,t){
    const d=Math.min(108,Math.min(w,h)*.16);
    edge(g,w,h,(c,len,side)=>{
      for(let i=0;i<Math.ceil(len/(d*.48));i++){
        const seed=i+side*61,x=i*d*.48+d*.09,l=d*(.58+.29*rand(seed));
        c.save();c.translate(x,-4);c.rotate(Math.PI+(rand(seed+12)-.5)*.83+Math.sin(t*.34+seed)*.047);
        stem(c,[[0,0],[l*.03,-l*.5],[0,-l]],"#b7ab83b8",1.05);
        leaf(c,0,-l*.25,l*.52,-.32,67,53);
        leaf(c,l*.01,-l*.48,l*.26,.43,67,60);
        const tip=l*.39;
        for(let j=0;j<21;j++){
          const u=j/21,yy=-l+tip*u,spread=l*.10*Math.sin(Math.PI*u)**.55;
          for(const sideSign of [-1,1]){
            const reach=spread*(.75+rand(seed*19+j)*.5);
            c.beginPath();c.moveTo(0,yy+tip*.055);
            c.quadraticCurveTo(sideSign*reach*.45,yy-tip*.07,sideSign*reach,yy-tip*.13);
            c.lineWidth=.7;c.strokeStyle=j%3?"#dfd2afc7":"#ad976caa";c.stroke();
          }
        }
        c.restore();
      }
    });
    // A few windborne seeds, confined to the same peripheral band.
    for(let i=0;i<12;i++){
      const side=i%2,life=(rand(i)+t*.018)%1,x=side?w-d*.7:d*.7,y=life*h;
      g.save();g.globalAlpha*=Math.sin(life*Math.PI)*.6;g.translate(x+Math.sin(t*.3+i)*6,y);g.rotate(-.3+Math.sin(t*.2+i)*.4);
      line(g,[[0,0],[2,-9]],"#dccca9",.6);for(let k=-2;k<=2;k++)line(g,[[2,-9],[2+k*2,-13]],"#e5dac0",.5);g.restore();
    }
  }
  function gardenDetails(g,w,h,t,id){
    const scale=Math.min(1,Math.min(w,h)/620),d=98*scale;
    const pink=id==="sakura",dry=id==="pampas",hue=dry?75:id==="nightgarden"?148:125;
    const positions=[[d*.53,d*.45,0],[w-d*.53,d*.45,Math.PI/2],[w-d*.53,h-d*.45,Math.PI],[d*.53,h-d*.45,-Math.PI/2]];
    positions.forEach(([x,y,angle],corner)=>{
      g.save();g.translate(x,y);g.rotate(angle+Math.sin(t*.24+corner)*.018);
      g.beginPath();g.moveTo(-d*.8,-d*.12);g.bezierCurveTo(-d*.20,d*.30,d*.40,d*.18,d*1.34,-d*.04);
      g.strokeStyle=dry?"#b1aa79":"#6f9c57";g.lineWidth=2.1*scale;g.stroke();
      for(let i=0;i<5;i++)leaf(g,(i-1.3)*d*.31,Math.sin(i)*d*.11,d*(.40+.04*(i%2)),i%2?2.1:.7,hue,40+(i%3)*7,"round");
      g.beginPath();g.moveTo(d*.75,d*.11);g.bezierCurveTo(d*1.35,d*.56,d*1.52,-d*.22,d*.97,-d*.08);g.bezierCurveTo(d*.57,d*.02,d*.94,d*.48,d*1.17,d*.17);
      g.strokeStyle=dry?"#c3b78a":"#9ebd70";g.lineWidth=1.2*scale;g.stroke();
      for(let i=0;i<3;i++)flower(g,(i-.75)*d*.49,i%2?d*.16:-d*.02,d*(i===1?.265:.20),i*.7+corner,pink?"cherry":id==="meadow"||dry?"daisy":"moon",pink?343:48);
      flower(g,d*1.1,d*.04,d*.10,.5,pink?"cherry":"moon",48);g.restore();
    });
    if(id==="nightgarden"||id==="ivy"){
      const r=d*.18,x=w*.5,y=d*.89;halo(g,x,y,r*1.8,"#f5efbb22");dot(g,x,y,r,"#f5f2cd");
      g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();
      for(let i=0;i<11;i++)dot(g,x+(rand(i+70)-.5)*r*1.75,y+(rand(i+20)-.5)*r*1.75,r*(.08+rand(i+9)*.18),"#a6b87642");
      g.restore();
    }
    for(let i=0;i<23;i++){
      const side=i%4,length=side%2?h:w,u=rand(i*11)*length,n=d*(.14+rand(i+37)*.76);
      const x=side===1?w-n:side===3?n:u,y=side===0?n:side===2?h-n:u,a=.24+.38*(.5+.5*Math.sin(t*.48+i));
      halo(g,x,y,3.2*scale,color(58,70,83,a*.26));
      if(i%4===0){line(g,[[x-3.5*scale,y],[x+3.5*scale,y]],color(55,60,94,a),.7);line(g,[[x,y-5*scale],[x,y+5*scale]],color(55,60,94,a),.7);}
      else dot(g,x,y,.75*scale,color(55,60,94,a));
    }
  }
  const painters={ivy,meadow,fern,sakura,nightgarden,pampas};
  function render(g,w,h,t,id,alpha=1){
    g.save();g.globalAlpha=alpha;g.lineCap="round";g.lineJoin="round";
    painters[id](g,w,h,t);if(id!=="meadow")gardenDetails(g,w,h,t,id);g.restore();
  }
  window.PortfolioBotanical=Object.freeze({render});
})();
