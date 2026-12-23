/* CHIMPS RUNNERS world map v2.
   Visual/map upgrade only. The original gorilla-locomotion.js is intentionally untouched.
   Collider API remains: plats, climbs, slippery, hillY(x,z). */
(function () {
  const scene = document.querySelector('a-scene');
  if (!scene) return;
  const plats = [], climbs = [], slippery = [];
  const add = (tag, attrs, parent=scene) => {
    const e = document.createElement(tag);
    Object.entries(attrs).forEach(([k,v]) => e.setAttribute(k, v));
    parent.appendChild(e); return e;
  };
  const box = (x,y,z,w,h,d,color,solid=true, extra={}) => {
    const e=add('a-box',{position:`${x} ${y} ${z}`,width:w,height:h,depth:d,color,roughness:1,...extra});
    if(solid) plats.push({x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2,t:y+h/2,b:y-h/2});
    return e;
  };
  const platform = (x,y,z,w,d,color='#80634a') => {
    box(x,y-.18,z,w,.36,d,color,true);
    plats.push({x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2,t:y+.18});
  };
  const text = (value,x,y,z,color='#fff',width=5) =>
    add('a-text',{value,position:`${x} ${y} ${z}`,align:'center',color,width});
  const rock = (x,y,z,s=1,color='#77766d') =>
    add('a-dodecahedron',{position:`${x} ${y} ${z}`,radius:s,detail:1,color,roughness:1,rotation:`${(x*13)%35} ${(z*9)%60} 0`});
  const tree = (x,z,s=1,kind=0) => {
    const trunkH=2.5*s;
    add('a-cylinder',{position:`${x} ${trunkH/2} ${z}`,radius:.24*s,height:trunkH,color:kind?'#493522':'#65432d'});
    if(kind===1){
      add('a-cone',{position:`${x} ${2.65*s} ${z}`,radiusBottom:1.25*s,radiusTop:.05,height:2.6*s,color:'#174d32'});
      add('a-cone',{position:`${x} ${3.55*s} ${z}`,radiusBottom:.95*s,radiusTop:0,height:2.2*s,color:'#21643b'});
    } else {
      add('a-sphere',{position:`${x} ${3.05*s} ${z}`,radius:1.35*s,color:kind===2?'#285b38':'#23633d',roughness:1});
      add('a-sphere',{position:`${x-.65*s} ${3.35*s} ${z+.2*s}`,radius:.78*s,color:'#2d7044'});
    }
    climbs.push({x,z,r:.43*s,h:2.5*s});
  };
  const lamp = (x,y,z) => {
    add('a-cylinder',{position:`${x} ${y/2} ${z}`,radius:.07,height:y,color:'#33302a'});
    add('a-sphere',{position:`${x} ${y+.08} ${z}`,radius:.22,color:'#ffe49a',material:'emissive:#ffb52e;emissiveIntensity:.8'});
  };
  const portal = (x,z,color,label) => {
    add('a-cylinder',{position:`${x} .95 ${z}`,radius:2.2,height:.18,color,material:'emissive:'+color+';emissiveIntensity:.25'});
    text(label,x,2.1,z,color,5);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      add('a-sphere',{position:`${x+Math.cos(a)*2.5} 1.3 ${z+Math.sin(a)*2.5}`,radius:.12,color});
    }
  };

  // Broad forest floor and central clearing.
  box(0,-.4,0,112,.8,112,'#426b3b',false);
  add('a-circle',{position:'0 .015 0',rotation:'-90 0 0',radius:10,color:'#8b7954'});
  for(let i=0;i<62;i++){
    const x=((i*37)%106)-53, z=((i*61)%106)-53;
    if(Math.hypot(x,z)>12 && !(x>10&&x<43&&z>-10&&z<25) && !(x<-10&&x>-45&&z<-7&&z>-42)) tree(x,z,.72+(i%5)*.12,i%4===0?1:0);
  }
  // Spawn landmark and upgraded shop plaza.
  box(0,1.5,-8,12,3,.4,'#38291f');
  text('CHIMPS RUNNERS',0,2.2,-7.76,'#ffe6a1',8);
  box(0,1.35,8,14,2.7,8,'#a66a3c');
  box(0,2.78,8,14,.3,8,'#4b3024');
  box(0,2.3,3.9,14,.25,.35,'#e8b65c');
  text('COSMETIC SHOP',0,2.25,3.68,'#fff0b5',6);
  ['HATS','GLASSES','COLORS','BACK ITEMS'].forEach((v,i)=>{
    const x=-5.1+i*3.4;
    box(x,1.25,3.72,2.5,1.5,.12,['#6c4935','#3b5265','#754b83','#466a48'][i],false);
    text(v,x,1.1,3.61,'#fff',2.5);
  });
  for(let i=0;i<6;i++) lamp(-6+i*2.4,3.1,12.2);
  // Forest trail markers and small resting clearings.
  for(let i=0;i<9;i++){
    const z=-22+i*5;
    add('a-box',{position:`${Math.sin(i*1.7)*5} .04 ${z}`,width:2.4,height:.08,depth:3,color:'#9a8159'});
  }
  text('THE OLD FOREST',-13,3,-18,'#d7f2bd',5);
  // Creek / pond with stepping stones and a wooden crossing.
  add('a-box',{position:'-12 -.02 13',width:13,height:.05,depth:23,color:'#267d9b',material:'roughness:.2;metalness:.1'});
  slippery.push({x1:-18,x2:-6,z1:2,z2:24,y:.1});
  for(let i=0;i<7;i++) rock(-17+(i%2)*2.2,.2,4+i*2.8,.85,'#8a8b7c');
  box(-12,.45,13,3,.35,13,'#765039');
  for(let i=0;i<7;i++) box(-13.8+i*.6,.7,13, .12,.12,13,'#a87a4c',false);
  text('RIVER CROSSING',-12,2,1,'#b9e9ff',4);
  // Canyon route: layered walls, ledges, bridge rails, climb columns.
  box(25,5,0,3,10,40,'#8b5639'); box(39,5,0,3,10,40,'#8b5639');
  for(let i=0;i<24;i++){
    const y=(i%6)*1.7+1, x=i%2?23.2:40.8, z=-17+Math.floor(i/2)*3;
    rock(x,y,z,.8+(i%3)*.2,'#a16b49');
  }
  box(32,2.1,0,13,.5,5,'#76513a');
  box(32,2.55,-2.45,13,.65,.2,'#9b714e'); box(32,2.55,2.45,13,.65,.2,'#9b714e');
  for(let i=0;i<6;i++) platform(25+i*2.8,2.5+i*.82,14,2,2,'#a17b54');
  climbs.push({x:24,z:0,r:1.7,h:10},{x:40,z:0,r:1.7,h:10});
  text('CANYON CLIMB',32,11,-20,'#ffe1b3',6);
  // Mountain: visible layered rock faces, switchback ledges and summit flag.
  rock(-27,2,-14,8,'#747a78'); rock(-35,3,-23,9,'#666d6b'); rock(-19,4,-31,10,'#858984');
  for(let i=0;i<5;i++){
    const x=-34+(i%2)*10, z=-18-Math.floor(i/2)*7, y=3+i*2.2;
    platform(x,y,z,5.5,5,'#92958e');
    rock(x+2,y-.2,z+2,1.4,'#696f6c');
  }
  platform(-12,14,-39,5,5,'#d5d9d5');
  add('a-cylinder',{position:'-12 16 -39',radius:.08,height:4,color:'#4a3324'});
  add('a-box',{position:'-11.2 17 -39',width:1.5,height:.7,depth:.08,color:'#e8c34f'});
  text('SUMMIT',-12,19,-39,'#fff2b2',3);
  // Only Up: varied route with checkpoints and alternate side jumps.
  box(0,1,-39,10,2,4,'#343b4d');
  for(let i=0;i<15;i++){
    const x=-5+(i%4)*3.1+(i%2)*.25, z=-40-Math.floor(i/4)*3.1;
    platform(x,2.5+i*1.42,z,2.1+(i%3)*.25,2.1,i%2?'#4c83aa':'#667fa4');
    if(i===4||i===9) add('a-torus',{position:`${x} ${3.0+i*1.42} ${z}`,radius:1.05,radiusTubular:.09,color:'#f3d36b',rotation:'90 0 0'});
  }
  text('ONLY UP: SKY TRAIL',0,23,-54,'#bdeaff',5);
  // Horror zone: ruined forest, red warning lights and crooked stepping route.
  box(0,1,39,13,2,4,'#211b29');
  for(let i=0;i<13;i++){
    const x=5+Math.sin(i*1.3)*4, z=40+Math.floor(i/3)*3;
    platform(x,2.5+i*1.48,z,2,2,i%2?'#553b55':'#392b43');
    if(i%3===0) rock(x+1,1.4+i*1.48,z+1,.75,'#241c2b');
  }
  for(let i=0;i<8;i++){
    const x=-8+(i%4)*5,z=31+Math.floor(i/4)*10;
    tree(x,z,1.05,1);
    lamp(x,2.4,z+1.4);
  }
  text('DO NOT LOOK BACK',0,5,31,'#ff6a73',5);
  // Cave entrance and glowing crystal tunnel.
  rock(-42,2,7,5,'#4d514f'); rock(-37,2,7,4,'#555b57'); rock(-40,4,7,4,'#424744');
  box(-40,1,11,8,2,5,'#252b2c',false);
  text('WHISPERING CAVE',-40,3,14,'#9ee8ff',5);
  for(let i=0;i<6;i++){
    const x=-42+(i%3)*2,z=16+Math.floor(i/3)*4;
    add('a-octahedron',{position:`${x} ${1.1+(i%2)*.4} ${z}`,radius:.65,color:i%2?'#5ce5e2':'#7d8cff',material:'emissive:#276eaa;emissiveIntensity:.5'});
    lamp(x,2.1,z);
  }
  // Monster arena, perimeter trees and raised lookout stumps.
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,x=14+Math.cos(a)*10,z=15+Math.sin(a)*10;
    tree(x,z,.85,i%3===0?1:0);
  }
  add('a-circle',{position:'14 .03 15',rotation:'-90 0 0',radius:8,color:'#594638'});
  for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5;
    const x=14+Math.cos(a)*5,z=15+Math.sin(a)*5;
    platform(x,1.5,z,2.2,2.2,'#725039');
    climbs.push({x,z,r:.65,h:2.2});
  }
  // Mode portals.
  portal(0,-34,'#3e9cff','ONLY UP');
  portal(0,34,'#a83b91','HORROR ONLY UP');
  portal(14,15,'#d43d43','MONSTER MODE');
  // Signposts to help players navigate.
  text('CANYON →',18,2,-8,'#ffe0a8',3);
  text('← MOUNTAIN',-13,2,-9,'#e3e9e4',3);
  text('CAVE →',-32,2,3,'#a9efff',3);
  // Gorilla-style boundary walls with wide, low-friction wall caps.
  // The caps are registered in the locomotion system's existing slippery format.
  const wall=(x,z,w,d,h=5.2,color='#59635a')=>{
    const y=h/2;
    box(x,y,z,w,h,d,color,true);
    // A contrasting smooth cap marks the top surface.
    box(x,h+.09,z,w+.12,.18,d+.12,'#a9b5a8',false,{roughness:.08,metalness:.15});
    slippery.push({x1:x-w/2-.12,x2:x+w/2+.12,z1:z-d/2-.12,z2:z+d/2+.12,y:h+.18});
  };
  // Tall outer walls enclose the forest and make the map feel like a Gorilla Tag arena.
  wall(0,-53,106,1.2,5.2,'#56645a');
  wall(0,53,106,1.2,5.2,'#56645a');
  wall(-53,0,1.2,106,5.2,'#56645a');
  wall(53,0,1.2,106,5.2,'#56645a');
  // Climbable inner wall sections and raised wall tops for movement practice.
  wall(-20,5,1.1,24,4.2,'#765b48');
  wall(8,-18,25,1.1,4.2,'#765b48');
  wall(18,28,1.1,18,4.2,'#765b48');
  wall(-34,24,18,1.1,4.2,'#765b48');
  climbs.push(
    {x:-20,z:5,r:1.1,h:4.2},
    {x:8,z:-18,r:1.1,h:4.2},
    {x:18,z:28,r:1.1,h:4.2},
    {x:-34,z:24,r:1.1,h:4.2}
  );
  // Keep within the unchanged locomotion system's expected bounds.
  window.ForestCollider = { plats, climbs, slippery, hillY(x,z){ return 0; } };
  console.info('CHIMPS RUNNERS map v2 loaded:',plats.length,'platforms,',climbs.length,'climb surfaces');
})();