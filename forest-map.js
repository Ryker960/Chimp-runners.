/* CHIMPS RUNNERS world map. Keeps the original gorilla-locomotion.js API intact. */
(function () {
  const scene = document.querySelector('a-scene');
  if (!scene) return;
  const plats = [], climbs = [], slippery = [];
  const box = (x,y,z,w,h,d,color, solid=true) => {
    const e=document.createElement('a-box');
    e.setAttribute('position',`${x} ${y} ${z}`);
    e.setAttribute('width',w); e.setAttribute('height',h); e.setAttribute('depth',d);
    e.setAttribute('color',color); e.setAttribute('roughness',1);
    scene.appendChild(e);
    if(solid) plats.push({x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2,t:y+h/2,b:y-h/2});
    return e;
  };
  const platform=(x,y,z,w,d,color='#80634a')=>{
    box(x,y-.18,z,w,.36,d,color,true);
    plats.push({x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2,t:y+.18});
  };
  const tree=(x,z,s=1)=>{
    const trunk=document.createElement('a-cylinder');
    trunk.setAttribute('position',`${x} ${1.2*s} ${z}`); trunk.setAttribute('radius',.28*s);
    trunk.setAttribute('height',2.4*s); trunk.setAttribute('color','#65432d'); scene.appendChild(trunk);
    const crown=document.createElement('a-cone');
    crown.setAttribute('position',`${x} ${3.1*s} ${z}`); crown.setAttribute('radius-bottom',1.45*s);
    crown.setAttribute('radius-top',.08*s); crown.setAttribute('height',2.7*s);
    crown.setAttribute('color','#23633d'); scene.appendChild(crown);
    climbs.push({x,z,r:.42*s,h:2.4*s});
  };
  const rock=(x,y,z,s=1,color='#77766d')=>{
    const e=document.createElement('a-dodecahedron');
    e.setAttribute('position',`${x} ${y} ${z}`); e.setAttribute('radius',s);
    e.setAttribute('color',color); e.setAttribute('detail',1); scene.appendChild(e);
  };
  // Main forest floor and outer canyon rim.
  box(0,-.35,0,112,.7,112,'#416b3c',false);
  // Collider ground is flat at y=0; the scenery is built around that level.
  for(let i=0;i<34;i++){
    const x=((i*17)%104)-52, z=((i*29)%104)-52;
    if(Math.hypot(x,z)>9 && !(x>13&&x<34&&z>-9&&z<12)) tree(x,z,.75+(i%4)*.13);
  }
  // Central spawn clearing, sign and cosmetic shop.
  box(0,1.5,-7,10,3,.35,'#3b2a20');
  const sign=document.createElement('a-text');
  sign.setAttribute('value','CHIMPS RUNNERS'); sign.setAttribute('align','center');
  sign.setAttribute('color','#fff2b0'); sign.setAttribute('width',8); sign.setAttribute('position','0 2.4 -6.78'); scene.appendChild(sign);
  box(0,1.4,8,12,2.8,7,'#a66a3c');
  box(0,2.9,8,12,.25,7,'#4b3024');
  const shop=document.createElement('a-text'); shop.setAttribute('value','COSMETIC SHOP'); shop.setAttribute('align','center');
  shop.setAttribute('color','#ffe39a'); shop.setAttribute('width',6); shop.setAttribute('position','0 2.4 4.42'); scene.appendChild(shop);
  ['HATS','GLASSES','COLORS','BACK ITEMS'].forEach((t,i)=>{
    const p=document.createElement('a-text'); p.setAttribute('value',t); p.setAttribute('align','center');
    p.setAttribute('color','#ffffff'); p.setAttribute('width',2); p.setAttribute('position',`${-4.2+i*2.8} 1.5 4.35`); scene.appendChild(p);
  });
  // Canyons: tall canyon walls, bridge and climbable pillars.
  box(24,5,0,3,10,38,'#9b6744'); box(39,5,0,3,10,38,'#9b6744');
  box(31.5,2.1,0,13,.5,5,'#6b5140');
  for(let i=0;i<5;i++){ const x=25+i*3.1; platform(x,2.5+i*.85,14,2.2,2.2,'#9a7652'); }
  climbs.push({x:24,z:0,r:1.7,h:10},{x:39,z:0,r:1.7,h:10});
  // Mountain region: stepped ledges and high summit.
  rock(-25,2,-12,8,'#777b78'); rock(-34,3,-21,10,'#777b78'); rock(-18,3,-29,9,'#777b78');
  platform(-25,5,-12,8,7,'#8b8e89'); platform(-31,8,-21,6,6,'#8b8e89'); platform(-20,11,-29,6,6,'#8b8e89');
  platform(-12,14,-37,5,5,'#d5d9d5');
  // Normal Only Up tower: ascending platforms.
  box(0,1,-39,9,2,3,'#343b4d');
  for(let i=0;i<12;i++) platform(-4+(i%3)*3,2.5+i*1.65,-39-Math.floor(i/3)*3,2.2,2.2,i%2?'#4c7eaa':'#657da0');
  // Horror Only Up zone, deliberately separate and dark.
  box(0,1,39,12,2,4,'#211b29');
  for(let i=0;i<13;i++) platform(5+Math.sin(i*1.3)*4,2.5+i*1.55,40+Math.floor(i/3)*3,2,2,'#553b55');
  // Portal pads / mode labels.
  const portal=(x,z,color,label)=>{
    const e=document.createElement('a-cylinder'); e.setAttribute('position',`${x} 1 ${z}`);
    e.setAttribute('radius',2.2); e.setAttribute('height',.18); e.setAttribute('color',color); scene.appendChild(e);
    const t=document.createElement('a-text'); t.setAttribute('value',label); t.setAttribute('align','center');
    t.setAttribute('width',5); t.setAttribute('color','#ffffff'); t.setAttribute('position',`${x} 2.2 ${z}`); scene.appendChild(t);
  };
  portal(0,-34,'#3e9cff','ONLY UP'); portal(0,34,'#9b3d91','HORROR ONLY UP');
  portal(14,15,'#b52c36','MONSTER MODE');
  // Monster arena boundary landmarks and climbing stumps.
  for(let i=0;i<8;i++){ const a=i*Math.PI/4; const x=14+Math.cos(a)*9,z=15+Math.sin(a)*9; tree(x,z,.9); }
  box(14,.6,15,14,1,14,'#594638',false);
  // Collider contract consumed by the untouched locomotion file.
  window.ForestCollider={
    plats, climbs, slippery,
    hillY(x,z){ return 0; }
  };
  console.info('CHIMPS RUNNERS map loaded:',plats.length,'platforms,',climbs.length,'climb surfaces');
})();