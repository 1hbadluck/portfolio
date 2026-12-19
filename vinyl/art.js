/* Local materials, original watercolor pressings and illustrated paper labels. */
(() => {
  "use strict";
  const TAU=Math.PI*2;
  function canvas(w,h=w) { const c=document.createElement("canvas"); c.width=w;c.height=h;return c; }
  function noise(seed) { return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}; }
  function texture(c,color=true) {
    const t=new THREE.CanvasTexture(c);
    if(color)t.colorSpace=THREE.SRGBColorSpace;
    t.anisotropy=4;
    return t;
  }
  function wood(hex,seed) {
    const c=canvas(1024,512),g=c.getContext("2d"),img=g.createImageData(c.width,c.height),rand=noise(seed);
    const base=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
    const rows=Array.from({length:640},()=>rand()-.5);
    for(let y=0;y<c.height;y++){
      for(let x=0;x<c.width;x++){
        const warp=y+6*Math.sin(x*.006+y*.015)+3*Math.sin(x*.013-y*.024)+2*Math.sin(x*.002+y*.05);
        const row=Math.floor(warp)+48,frac=warp-Math.floor(warp);
        const strand=rows[row]*(1-frac)+rows[row+1]*frac;
        const rings=Math.pow(.5+.5*Math.sin(warp*.23+1.2*Math.sin(x*.003+y*.028)),6);
        const v=strand*19-rings*12+Math.sin(y*.031+x*.004)*3.7+(rand()-.5)*5;
        const i=(y*c.width+x)*4;
        for(let k=0;k<3;k++)img.data[i+k]=base[k]+v*(1.04-.06*k);
        img.data[i+3]=255;
      }
    }
    g.putImageData(img,0,0);
    for(let i=0;i<1000;i++){
      const x=rand()*1024,y=rand()*512;
      g.strokeStyle=i%4?"#73513415":"#f9ead03d";g.lineWidth=rand()*.7+.4;
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+24,y-1,x+rand()*120+5,y+1);g.stroke();
    }
    return texture(c);
  }
  function wrap(g,text,x,y,width,lineHeight) {
    let line="";
    for(const word of text.split(/\s+/)){
      const next=line?line+" "+word:word;
      if(line && g.measureText(next).width>width){g.fillText(line,x,y,width);y+=lineHeight;line=word;}else line=next;
    }
    g.fillText(line,x,y,width);return y+lineHeight;
  }
  function paperGrain(g,w) {
    const rand=noise(2837);
    for(let i=0;i<11500;i++){
      g.fillStyle=i%3?"rgba(45,39,26,.055)":"rgba(255,249,223,.16)";
      g.fillRect(rand()*w,rand()*w,rand()*1.5+.2,rand()*1.5+.2);
    }
  }
  const sleeveDesigns = {
    dunes:  { panel:0, paper:"#fdf3da", ink:"#202d51" },
    steps:  { panel:1, paper:"#ffedca", ink:"#632d20" },
    arches: { panel:2, paper:"#fff9e8", ink:"#355052" }
  };
  const landscapes = new Image();
  if (window.SleevePainting) landscapes.src = window.SleevePainting;

  function illustratedSleeve(album,design,wake) {
    const c=canvas(768),g=c.getContext("2d");
    const map=texture(c);
    g.fillStyle=design.paper;
    g.fillRect(0,0,768,768);
    g.fillStyle=design.ink;
    g.font="italic bold 44px Georgia,serif";
    g.fillText("nnm",32,709,85);
    g.fillRect(137,663,1.5,64);
    g.font="italic 62px Georgia,serif";
    g.fillText(pressings[album.motif].title,161,701,575);
    g.font="bold 20px Consolas,monospace";
    g.letterSpacing="2px";
    g.fillText(album.title.toUpperCase(),163,738,572);
    // Match the 81% high painting and 15% vertical crop on the proof.
    function printLandscape() {
      const size=landscapes.naturalWidth/3;
      g.drawImage(landscapes,size*design.panel,size*.19*.15,size,size*.81,0,0,768,622);
      paperGrain(g,768);
      map.needsUpdate=true;
    }
    if (landscapes.complete && landscapes.naturalWidth) printLandscape();
    else landscapes.decode().then(()=>{
      printLandscape();
      wake?.();
    }).catch(()=>{
      const fallback=sleeve(album,true);
      g.drawImage(fallback.image,0,0,768,622);
      fallback.dispose();
      map.needsUpdate=true;
      wake?.();
    });
    return map;
  }
  function sleeve(album,back=false,wake) {
    const design=sleeveDesigns[album.motif];
    if(!back && !album.cover && design && window.SleevePainting)
      return illustratedSleeve(album,design,wake);
    const c=canvas(768),g=c.getContext("2d");
    const {stock,ink,cream}=album;
    g.fillStyle=back?cream:stock;g.fillRect(0,0,768,768);
    if(!back){
      if(album.motif==="steps"){
        g.fillStyle=cream;g.beginPath();g.arc(543,400,103,0,TAU);g.fill();
        for(let i=-1;i<10;i++){
          const x=i*85,y=670-i*30;
          g.fillStyle=ink;g.fillRect(x,y,86,768-y);g.fillStyle=cream;g.beginPath();g.moveTo(x,y);g.lineTo(x+35,y-38);g.lineTo(x+120,y-38);g.lineTo(x+85,y);g.fill();
          for(let j=9;j<84;j+=11)g.fillRect(x+j,y+5,2,768-y);
        }
      }else if(album.motif==="arches"){
        g.fillStyle=cream;g.beginPath();g.arc(568,406,111,0,TAU);g.fill();
        g.strokeStyle=ink;g.lineWidth=18;
        for(let i=0;i<15;i++){const r=26+i*25;g.beginPath();g.moveTo(240-r,780);g.lineTo(240-r,651);g.arc(240,651,r,Math.PI,TAU);g.lineTo(240+r,780);g.stroke();}
      }else{
        g.fillStyle=cream;g.beginPath();g.arc(555,407,115,0,TAU);g.fill();
        g.beginPath();g.moveTo(-8,558);g.bezierCurveTo(167,373,220,490,340,501);g.bezierCurveTo(491,515,591,315,778,386);g.lineTo(778,778);g.lineTo(-8,778);g.closePath();g.fillStyle=ink;g.fill();
        g.save();g.clip();g.strokeStyle=cream;g.lineWidth=3;
        for(let row=0;row<63;row++){
          g.beginPath();for(let x=-8;x<782;x+=5){const y=364+row*8+49*Math.sin(x/120+row*.042)-62*Math.sin(x/255-row*.026);if(x===-8)g.moveTo(x,y);else g.lineTo(x,y);}g.stroke();
        }g.restore();
      }
    }
    const textColor=back?ink:(album.motif==="steps"?cream:ink);
    g.fillStyle=textColor;g.font="bold 20px Consolas,monospace";g.fillText(album.code,48,52);
    g.textAlign="right";g.fillText(album.sides.map(s=>s.letter).join(" / "),720,52);g.textAlign="left";g.fillRect(48,68,672,2);
    g.font="bold 89px Cambria,Georgia,serif";wrap(g,album.title,44,171,684,82);
    if(back){
      g.font="28px Arial";let y=390;
      for(const s of album.sides){g.fillText(s.letter+"   "+s.title,48,y,666);y+=61;}
    }
    paperGrain(g,768);g.strokeStyle="#fff1cf52";g.lineWidth=4;g.strokeRect(2,2,764,764);
    const map=texture(c);
    if(!back && album.cover){
      const photo=new Image();
      // file:// images are not usable as WebGL textures in all browsers. Keep the printed art if blocked.
      photo.crossOrigin="anonymous";photo.onload=()=>{try{g.drawImage(photo,0,230,768,538);g.getImageData(0,0,1,1);map.needsUpdate=true;}catch{}};
      photo.src=album.cover;
    }
    return map;
  }
  // The three panels in each atlas are dawn, night and autumn, in that order.
  const pressings = {
    dunes: {panel:1, title:"Midnight Currents", ink:"#282947", veil:.15},
    steps: {panel:2, title:"Autumn Reverie", ink:"#503121", veil:.22},
    arches: {panel:0, title:"Morning Impression", ink:"#63442e", veil:.25}
  };
  const paint = new Image(), engraving = new Image();
  if (window.PressingImages) {
    paint.src = window.PressingImages.watercolors;
    engraving.src = window.PressingImages.ink;
  }
  function pressing(album, wake) {
    const design = pressings[album.motif];
    if (!design || !window.PressingImages) return null;
    const wax = texture(canvas(1024));
    const labels = album.sides.map(() => texture(canvas(512)));
    Promise.all([paint.decode(), engraving.decode()]).then(() => {
      const g = wax.image.getContext("2d");
      const panel = paint.naturalWidth / 3;
      g.drawImage(paint, design.panel * panel, 0, panel, paint.naturalHeight, 0, 0, 1024, 1024);
      g.fillStyle = "rgba(255,250,237," + design.veil + ")";
      g.fillRect(0, 0, 1024, 1024);
      const grain = noise(488);
      for (let r = 180; r < 506; r += 2.4 + grain() * .65) {
        g.strokeStyle = "#21142324";
        g.beginPath(); g.arc(512, 512, r, 0, TAU); g.stroke();
        g.strokeStyle = "#fffefb18";
        g.beginPath(); g.arc(512, 512, r + 1, 0, TAU); g.stroke();
      }
      g.strokeStyle = "#38273640";
      g.lineWidth = 2;
      for (const r of [190, 277, 380, 483, 506]) {
        g.beginPath(); g.arc(512, 512, r, 0, TAU); g.stroke();
      }
      wax.needsUpdate = true;
      const width = engraving.naturalWidth / 3;
      labels.forEach((map, index) => {
        const ctx = map.image.getContext("2d");
        ctx.fillStyle = "#faf4e8";
        ctx.fillRect(0, 0, 512, 512);
        ctx.strokeStyle = "#77645283";
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(256, 256, 241, 0, TAU); ctx.stroke();
        ctx.globalCompositeOperation = "multiply";
        // The gazebo sits left of the first panel's optical center.
        const offset = design.panel === 0 ? 26 : 0;
        ctx.drawImage(engraving, design.panel * width, 0, width, engraving.naturalHeight, 67 + offset, 48, 378, 378);
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = design.ink;
        ctx.textAlign = "center";
        ctx.font = "bold 26px Georgia,serif";
        ctx.fillText("nnm", 256, 77);
        ctx.font = "italic 27px Georgia,serif";
        ctx.fillText(design.title, 256, 427, 290);
        ctx.font = "bold 17px Georgia,serif";
        ctx.fillText(album.sides[index].letter, 256, 457);
        map.needsUpdate = true;
      });
      wake?.();
    }).catch(error => console.warn("Vinyl artwork unavailable", error));
    return {wax, labels};
  }
  function label(album,side) {
    const c=canvas(512),g=c.getContext("2d"),r=256;
    g.fillStyle=album.stock;g.fillRect(0,0,512,512);
    g.fillStyle=album.cream;g.fillRect(0,0,512,126);
    g.fillStyle=album.ink;g.textAlign="center";g.font="bold 22px Consolas,monospace";g.fillText(album.code,256,84);
    g.font="bold 63px Cambria,Georgia,serif";g.fillText(side.letter,256,201);
    g.font="bold 43px Cambria,Georgia,serif";g.fillText(album.title,256,335,436);
    g.font="24px Arial";g.fillText(side.title,256,374,407);
    g.font="bold 16px Consolas,monospace";g.fillText("33⅓ RPM",256,429);
    g.strokeStyle=album.ink;g.lineWidth=2;g.beginPath();g.arc(r,r,240,0,TAU);g.stroke();paperGrain(g,512);
    return texture(c);
  }
  function grooves() {
    const c=canvas(1024),g=c.getContext("2d"),rand=noise(488);
    g.fillStyle="#6b6b6b";g.fillRect(0,0,1024,1024);
    for(let r=153;r<512;r+=1.75+rand()*.75){
      const v=Math.round(95+rand()*75);g.strokeStyle="rgb("+[v,v,v].join(",")+")";g.lineWidth=.9;
      g.beginPath();g.arc(512,512,r,0,TAU);g.stroke();
    }
    for(const r of [190,277,380,483,506]){
      g.strokeStyle="#4d4d4d";g.lineWidth=3;g.beginPath();g.arc(512,512,r,0,TAU);g.stroke();
    }
    return texture(c,false);
  }
  function acrylic(veneer) {
    const c=canvas(640),g=c.getContext("2d");
    g.fillStyle="#c0bdaf";g.fillRect(0,0,640,640);
    g.save();g.globalAlpha=.19;g.drawImage(veneer,0,0,640,640);g.restore();
    const glow=g.createRadialGradient(146,155,2,163,165,380);
    glow.addColorStop(0,"rgba(255,255,251,.87)");glow.addColorStop(.34,"rgba(255,252,246,.38)");glow.addColorStop(1,"rgba(255,249,241,0)");
    g.fillStyle=glow;g.fillRect(0,0,640,640);
    const edge=g.createRadialGradient(320,320,225,320,320,320);
    edge.addColorStop(0,"#ffffff00");edge.addColorStop(.76,"#e2e3d921");edge.addColorStop(.965,"#a29f9633");edge.addColorStop(1,"#fffbee99");
    g.fillStyle=edge;g.fillRect(0,0,640,640);return texture(c);
  }
  function waxColor() {
    const c=canvas(1024),g=c.getContext("2d");
    g.fillStyle="#171a1b";g.fillRect(0,0,1024,1024);
    for(let r=155;r<510;r+=2.7){
      g.strokeStyle=Math.sin(r*.07)>.3?"#292c2b":"#202323";g.lineWidth=.85;
      g.beginPath();g.arc(512,512,r,0,TAU);g.stroke();
    }
    for(const r of [188,249,314,379,446,505]){
      g.strokeStyle="#0e1010";g.lineWidth=2.65;g.beginPath();g.arc(512,512,r,0,TAU);g.stroke();
    }
    return texture(c);
  }
  function inscription(text,ink="#302f2a",width=360) {
    const c=canvas(width,70),g=c.getContext("2d");g.textAlign="center";g.textBaseline="middle";g.fillStyle=ink;
    g.font="bold 40px Consolas,monospace";g.fillText(text,width/2,36,width-8);return texture(c);
  }
  function environment(renderer) {
    const w=256,h=128,pixels=new Float32Array(w*h*4);
    const lobes=[[.16,.35,.07,.12,3.5],[.68,.38,.035,.21,5.8],[.42,.24,.19,.09,1.9]];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const u=x/w,v=y/h;let n=.17+.24*Math.sin(v*Math.PI);
      for(const [cx,cy,sx,sy,power] of lobes)n+=power*Math.exp(-((u-cx)**2/sx**2+(v-cy)**2/sy**2)*1.5);
      const i=4*(y*w+x);pixels[i]=n*1.04;pixels[i+1]=n;pixels[i+2]=n*.93;pixels[i+3]=1;
    }
    const t=new THREE.DataTexture(pixels,w,h,THREE.RGBAFormat,THREE.FloatType);t.mapping=THREE.EquirectangularReflectionMapping;t.needsUpdate=true;
    const generator=new THREE.PMREMGenerator(renderer),env=generator.fromEquirectangular(t);
    generator.dispose();t.dispose();return env;
  }
  window.PortfolioArt={wood,sleeve,pressing,label,grooves,waxColor,acrylic,inscription,environment,canvas,texture};
})();
