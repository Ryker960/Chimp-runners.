/* CHIMPS RUNNERS gameplay systems. This file does not modify gorilla-locomotion.js. */
(function(){
 const scene=document.querySelector('a-scene'); if(!scene) return;
 const rig=document.getElementById('player'), camera=document.getElementById('camera');
 const $=id=>document.getElementById(id);
 const state={mode:'LOBBY',coins:Number(localStorage.getItem('cr_coins')||0),owned:JSON.parse(localStorage.getItem('cr_owned')||'["Classic Brown"]'),equipped:localStorage.getItem('cr_equipped')||'Classic Brown',checkpoint:{x:0,y:0,z:0},monster:null,monsterActive:false,monsterClock:0,eliminated:false};
 const colors={'Classic Brown':'#9a6035','Arctic White':'#e9f1f4','Neon Pink':'#ff4fa3','Cyber Blue':'#268bff','Gold':'#e8b92e','Midnight Black':'#22252d','Crimson':'#c52c3b','Emerald':'#22a66a'};
 const style=document.createElement('style');style.textContent=`
 #cr-panel{position:fixed;z-index:9999;top:10px;right:10px;width:min(310px,46vw);max-height:90vh;overflow:auto;background:#101820eF;color:#fff;border:2px solid #8dbb77;border-radius:16px;padding:12px;font: bold 14px Arial;box-shadow:0 5px 25px #0009}
 #cr-panel h2{font-size:18px;margin:3px 0 8px;color:#d6ffb9}#cr-panel p{margin:5px 0;font-weight:normal}
 #cr-panel button{background:#284c36;color:white;border:1px solid #b7d69d;border-radius:10px;padding:9px;margin:3px;font-weight:bold}
 #cr-panel button:active{transform:scale(.97)}#cr-panel .row{display:flex;flex-wrap:wrap}
 #cr-toast{position:fixed;z-index:10000;left:50%;bottom:85px;transform:translateX(-50%);background:#111e;color:#fff;padding:12px 18px;border-radius:12px;display:none;text-align:center}
 #cr-overlay{position:fixed;z-index:10001;inset:0;background:#08090af2;color:white;display:none;align-items:center;justify-content:center;flex-direction:column;text-align:center;font:bold 22px Arial}
 #cr-overlay button{padding:14px 24px;border-radius:12px;background:#8e2936;color:white;border:0;font-size:18px}
 `;document.head.appendChild(style);
 const panel=document.createElement('div');panel.id='cr-panel';panel.innerHTML=`
 <h2>🐒 CHIMPS RUNNERS</h2><p id="cr-status">Mode: LOBBY</p><p id="cr-coins">Coins: 0</p>
 <div class="row"><button data-mode="LOBBY">Lobby</button><button data-mode="FOREST">Forest</button><button data-mode="ONLYUP">Only Up</button><button data-mode="HORROR">Horror Only Up</button><button data-mode="MONSTER">Monster Mode</button></div>
 <hr><b>🛍️ COSMETIC SHOP</b><div id="cr-shop" class="row"></div>
 <hr><b>🌐 ONLINE PLAY (BETA)</b><div class="row"><button id="cr-host">Create room</button><button id="cr-join">Join room</button></div><p id="cr-room-status">Offline</p><hr><b>🧭 QUICK ACTIONS</b><div class="row"><button id="cr-checkpoint">Set checkpoint</button><button id="cr-staff">Staff door</button><button id="cr-help">How to play</button></div>
 <p style="font-size:11px;color:#b7c9b3">VR: use your Quest controllers to push off surfaces. Mobile: hold MOVE and tap JUMP.</p>
 `;document.body.appendChild(panel);
 const toast=document.createElement('div');toast.id='cr-toast';document.body.appendChild(toast);
 const overlay=document.createElement('div');overlay.id='cr-overlay';overlay.innerHTML='<h1 id="cr-over-title">CAUGHT!</h1><p id="cr-over-msg">The monster got you.</p><button id="cr-respawn">RESPAWN</button>';document.body.appendChild(overlay);
 function say(s){toast.textContent=s;toast.style.display='block';clearTimeout(say.t);say.t=setTimeout(()=>toast.style.display='none',2400);}
 function applyCosmetic(){document.querySelectorAll('#player [tracked-controls] a-sphere').forEach(h=>h.setAttribute('color',colors[state.equipped]||'#9a6035'));}\n function save(){localStorage.setItem('cr_coins',state.coins);localStorage.setItem('cr_owned',JSON.stringify(state.owned));localStorage.setItem('cr_equipped',state.equipped);$('cr-coins').textContent='Coins: '+state.coins;applyCosmetic();}
 function addCoins(n){state.coins+=n;save();say('+'+n+' coins!');}
 function setMode(mode){
  state.mode=mode;state.eliminated=false;overlay.style.display='none';$('cr-status').textContent='Mode: '+mode;
  if(state.monster) {scene.object3D.remove(state.monster);state.monster=null;} state.monsterActive=false;
  const p=rig.object3D.position;
  if(mode==='LOBBY'||mode==='FOREST'){p.set(0,0,0);say(mode==='LOBBY'?'Welcome to the lobby!':'Explore the forest!');}
  if(mode==='ONLYUP'){p.set(0,0,-39);state.checkpoint={x:0,y:0,z:-39};say('Reach the summit. Checkpoints save your climb!');}
  if(mode==='HORROR'){p.set(0,0,39);state.checkpoint={x:0,y:0,z:39};spawnMonster(true);say('RUN. The creature is following you.');}
  if(mode==='MONSTER'){p.set(14,0,15);spawnMonster(true);say('Monster Mode: survive the hunter!');}
 }
 function spawnMonster(horror){
  const g=new THREE.Group();
  const mat=new THREE.MeshStandardMaterial({color:horror?0x17121d:0x8d171f,roughness:1});
  const body=new THREE.Mesh(new THREE.SphereGeometry(.58,12,10),mat);body.position.y=1.1;g.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.42,12,10),mat);head.position.y=1.9;g.add(head);
  const eyeMat=new THREE.MeshBasicMaterial({color:0xff2222});
  for(const x of [-.16,.16]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.07,8,8),eyeMat);eye.position.set(x,1.98,-.36);g.add(eye);}
  for(const x of [-.62,.62]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.14,.8,3,6),mat);arm.position.set(x,.95,0);arm.rotation.z=x*.7;g.add(arm);}
  g.position.set(horror?3:18,0,horror?44:18);scene.object3D.add(g);state.monster=g;state.monsterActive=true;
 }
 function caught(){
  if(state.eliminated)return;state.eliminated=true;
  $('cr-over-title').textContent='YOU GOT CAUGHT!';
  $('cr-over-msg').textContent='The monster grabbed you! Respawn and try again.';
  overlay.style.display='flex';state.monsterActive=false;
  // Cartoon, non-graphic pop-apart effect: harmless colored pieces, no gore.
  const pos=state.monster?state.monster.position.clone():rig.object3D.position.clone();
  for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.18,0),new THREE.MeshStandardMaterial({color:['#ff4c4c','#ffc04c','#eeeeee'][i%3]}));m.position.copy(pos).add(new THREE.Vector3((Math.random()-.5),1+Math.random(),(Math.random()-.5)));scene.object3D.add(m);const start=performance.now();const tick=()=>{const t=(performance.now()-start)/900;m.position.y+=.025;m.scale.setScalar(Math.max(.01,1-t));if(t<1)requestAnimationFrame(tick);else scene.object3D.remove(m);};tick();}
 }
 $('cr-respawn').onclick=()=>{overlay.style.display='none';state.eliminated=false;rig.object3D.position.set(state.checkpoint.x,state.checkpoint.y,state.checkpoint.z);if(state.mode==='MONSTER'||state.mode==='HORROR')spawnMonster(state.mode==='HORROR');};
 $('cr-shop').innerHTML=['Classic Brown','Arctic White','Neon Pink','Cyber Blue','Gold','Midnight Black','Crimson','Emerald'].map((n,i)=>'<button data-cos="'+n+'" style="border-color:'+colors[n]+'">'+n+(state.owned.includes(n)?' ✓':' · '+(i===0?0:100)+'c')+'</button>').join('');
 $('cr-shop').addEventListener('click',e=>{const b=e.target.closest('[data-cos]');if(!b)return;const n=b.dataset.cos;if(!state.owned.includes(n)){if(state.coins<100){say('Need 100 coins. Explore and climb to earn coins.');return;}state.coins-=100;state.owned.push(n);}state.equipped=n;save();say(n+' equipped!');});
 panel.addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(b)setMode(b.dataset.mode);});
 $('cr-checkpoint').onclick=()=>{const p=rig.object3D.position;state.checkpoint={x:p.x,y:p.y,z:p.z};say('Checkpoint saved!');};
 $('cr-staff').onclick=()=>{const pin=prompt('Enter staff code');if(pin==='9869'){say('Staff access granted (local demo only).');const p=rig.object3D.position;p.set(-8,0,-8); }else say('Access denied.');};
 $('cr-help').onclick=()=>say('Push off the ground and walls with your hands. Reach the glowing mode pads or use the menu.');

 // ---- First-time Gorilla-style movement tutorial (keeps original locomotion untouched) ----
 const tutorialStyle=document.createElement('style');
 tutorialStyle.textContent=`
 #cr-tutorial{position:fixed;z-index:10002;left:50%;top:50%;transform:translate(-50%,-50%);width:min(440px,88vw);background:#101b16f2;color:#fff;border:2px solid #b9d5a0;border-radius:18px;padding:20px;box-shadow:0 8px 35px #000b;font:16px Arial;text-align:center}
 #cr-tutorial h2{margin:0 0 10px;color:#d6ffb9;font-size:24px}
 #cr-tutorial p{line-height:1.45;margin:10px 0 16px}
 #cr-tutorial button{background:#386b45;color:white;border:2px solid #c4e3a9;border-radius:12px;padding:12px 18px;margin:4px;font-weight:bold;font-size:15px}
 #cr-tutorial small{color:#c5d4c1}
 `;
 document.head.appendChild(tutorialStyle);
 const tutorial=document.createElement('div');
 tutorial.id='cr-tutorial';
 tutorial.innerHTML='<h2>🐒 Welcome to CHIMPS RUNNERS!</h2><p id="cr-tutorial-copy">Learn how to move before heading into the forest. You can use your Quest controllers or the mobile buttons.</p><small id="cr-tutorial-step">MOVEMENT SCHOOL • 1 / 5</small><div style="margin-top:15px"><button id="cr-tutorial-next">LET\'S GO</button><button id="cr-tutorial-skip">SKIP</button></div>';
 document.body.appendChild(tutorial);
 const lesson=[
  ['Welcome to movement school','This is your training area. Follow the signs and learn the basics. Press NEXT when you are ready.'],
  ['Arm-push movement','In VR, reach down and place your controller hands against the floor. Push your hands backward to move forward. Release to glide.'],
  ['Push off walls','Move to the wall and push away from it with your controller hand. You can use walls, the ground, and tree trunks to move.'],
  ['Jump and climb','Press A on the right controller or X on the left controller to jump. Reach toward a tree trunk and pull with your arms to climb.'],
  ['You are ready!','That is the basics. Explore the forest, visit the cosmetic shop, and try the game modes. Have fun!']
 ];
 let lessonIndex=0;
 function showLesson(){
  $('cr-tutorial-copy').textContent=lesson[lessonIndex][1];
  $('cr-tutorial-step').textContent='MOVEMENT SCHOOL • '+(lessonIndex+1)+' / '+lesson.length;
  $('cr-tutorial-next').textContent=lessonIndex===0?'START LESSON':lessonIndex===lesson.length-1?'ENTER FOREST':'NEXT';
 }
 function finishTutorial(){
  tutorial.style.display='none';
  localStorage.setItem('cr_tutorial_done','1');
  setMode('FOREST');
  say('Tutorial complete! Welcome to the forest.');
 }
 $('cr-tutorial-next').onclick=()=>{
  if(lessonIndex<lesson.length-1){lessonIndex++;showLesson();}
  else finishTutorial();
 };
 $('cr-tutorial-skip').onclick=()=>{
  tutorial.style.display='none';localStorage.setItem('cr_tutorial_done','1');
  say('Tutorial skipped. You can open How to Play from the menu.');
 };
 // Visible training props are placed in the existing spawn clearing.
 const trainingSign=(value,x,y,z,color='#fff')=>{
  const e=document.createElement('a-text');e.setAttribute('value',value);e.setAttribute('position',x+' '+y+' '+z);
  e.setAttribute('align','center');e.setAttribute('color',color);e.setAttribute('width','5');scene.appendChild(e);
 };
 const trainingPad=(x,z,color,label)=>{
  const pad=document.createElement('a-cylinder');pad.setAttribute('position',x+' .12 '+z);
  pad.setAttribute('radius','1.15');pad.setAttribute('height','.2');pad.setAttribute('color',color);
  pad.setAttribute('material','emissive:'+color+';emissiveIntensity:.35');scene.appendChild(pad);
  trainingSign(label,x,1.8,z,color);
 };
 trainingSign('MOVEMENT SCHOOL',0,3,-3,'#d6ffb9');
 trainingSign('1 • PUSH OFF THE FLOOR',-4,2.5,-5,'#ffe6a1');
 trainingPad(-4,-5,'#39b9ff','PUSH');
 trainingSign('2 • PUSH OFF THE WALL',4,2.5,-5,'#ffe6a1');
 const practiceWall=document.createElement('a-box');
 practiceWall.setAttribute('position','4 2 -8');practiceWall.setAttribute('width','5');
 practiceWall.setAttribute('height','4');practiceWall.setAttribute('depth','.5');
 practiceWall.setAttribute('color','#52745b');scene.appendChild(practiceWall);
 if(window.ForestCollider) window.ForestCollider.plats.push({x1:1.5,x2:6.5,z1:-8.25,z2:-7.75,t:4,b:0});
 trainingSign('3 • JUMP + CLIMB',0,3,3,'#ffe6a1');
 trainingPad(0,5,'#d79bff','JUMP');
 trainingSign('A / X = JUMP',0,2.2,6,'#fff');
 if(localStorage.getItem('cr_tutorial_done')!=='1'){
  rig.object3D.position.set(0,0,0);
  showLesson();
 } else tutorial.style.display='none';
 save();
 // Touch/keyboard movement helper; original arm-push VR physics remains in its own file.
 const forward=$('forward');let moving=false;
 if(forward){forward.addEventListener('pointerdown',e=>{moving=true;forward.setPointerCapture(e.pointerId);});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>forward.addEventListener(ev,()=>moving=false));}
 let keys={};addEventListener('keydown',e=>keys[e.code]=true);addEventListener('keyup',e=>keys[e.code]=false);
 // Mode pads can also be activated by walking up to them.
 const pads=[{x:0,z:-34,mode:'ONLYUP'},{x:0,z:34,mode:'HORROR'},{x:14,z:15,mode:'MONSTER'}];
 let lastPad=0,elapsed=0;
 scene.addEventListener('tick',()=>{});
 function frame(){
  requestAnimationFrame(frame);const dt=Math.min(.05,clock.getDelta());elapsed+=dt;
  const p=rig.object3D.position;
  if(!scene.is('vr-mode')&&(moving||keys.KeyW||keys.ArrowUp)){const yaw=camera.object3D.rotation.y;p.x-=Math.sin(yaw)*dt*3.5;p.z-=Math.cos(yaw)*dt*3.5;}
  if(!scene.is('vr-mode')&&(keys.Space)){p.y+=dt*4;}
  // Reward loop: time spent exploring, with a cooldown.
  if(elapsed>25){elapsed=0;addCoins(10);}
  if(state.mode==='ONLYUP'||state.mode==='HORROR'){
   if(p.y< -8){p.set(state.checkpoint.x,state.checkpoint.y,state.checkpoint.z);say('Fell! Back to your checkpoint.');}
  }
  for(const pad of pads){if(Math.hypot(p.x-pad.x,p.z-pad.z)<2.2&&performance.now()-lastPad>3500){lastPad=performance.now();setMode(pad.mode);break;}}
  if(state.monsterActive&&state.monster&&!state.eliminated){
   const m=state.monster.position,dx=p.x-m.x,dz=p.z-m.z,d=Math.hypot(dx,dz),speed=state.mode==='HORROR'?2.3:1.7;
   if(d>.01){m.x+=dx/d*speed*dt;m.z+=dz/d*speed*dt;}m.lookAt(p.x,1,p.z);
   if(d<1.15&&Math.abs(p.y-m.y)<2.8)caught();
  }
  // Map collectibles: glowing tokens around the forest, one-time local pickups.
  document.querySelectorAll('[data-coin]').forEach(el=>{const q=el.object3D.position;if(!el.dataset.taken&&Math.hypot(p.x-q.x,p.z-q.z)<1.1){el.dataset.taken='1';el.setAttribute('visible','false');addCoins(25);}});
 }
 const clock=new THREE.Clock();frame();
 // Drop collectible crystals at scenic locations.
 [[-10,2,-5],[10,2,-15],[28,3,9],[-25,6,-12],[-31,9,-21],[4,5,-40],[7,9,46]].forEach((v,i)=>{const e=document.createElement('a-octahedron');e.setAttribute('position',v.join(' '));e.setAttribute('radius','.35');e.setAttribute('color','#ffe45c');e.setAttribute('emissive','#9b7a00');e.dataset.coin='1';scene.appendChild(e);});
 // Add a cave entrance, torches, waterfall/river, snow peak, and staff door scenery.
 const add=(tag,pos,attrs={})=>{const e=document.createElement(tag);e.setAttribute('position',pos);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));scene.appendChild(e);return e;};
 add('a-torus','-12 2 22',{radius:2.5,'radius-tubular':.65,color:'#34373b',rotation:'90 0 0'});
 add('a-box','-12 1 25',{width:5,height:2,depth:1,color:'#16191e'});
 for(let z=18;z<32;z+=4){add('a-cylinder',`-15 2 ${z}`,{radius:.12,height:3,color:'#704126'});add('a-sphere',`-15 3.7 ${z}`,{radius:.25,color:'#ff9b32',emissive:'#ff4a00'});}
 add('a-box','-3 .1 20',{width:2,height:.12,depth:22,color:'#318da3',opacity:.8});
 add('a-box','-8 .5 -9',{width:4,height:3,depth:.5,color:'#333333'});
 const door=add('a-box','-8 1.5 -8',{width:2,height:3,depth:.18,color:'#6b252b'});door.setAttribute('material','metalness:.4;roughness:.6');
 const label=add('a-text','-8 2.5 -7.85',{value:'STAFF ONLY',align:'center',color:'#fff',width:4});
 // Monster mode instructions sign.
 add('a-text','14 3 11',{value:'MONSTER ARENA',align:'center',color:'#ffaaaa',width:6});
 console.info('CHIMPS RUNNERS gameplay systems ready.');
})();
 // Optional PeerJS multiplayer: direct peer connections, no PlayFab or Cloudflare.
 // The host shares a short room code; this public signaling broker is best-effort, not a secure authority.
 let peer=null, hostPeer=null, peers=[], isHost=false, roomCode='';
 function netStatus(s){const el=$('cr-room-status');if(el)el.textContent=s;}
 function loadPeer(){return new Promise((resolve,reject)=>{if(window.Peer)return resolve();const sc=document.createElement('script');sc.src='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';sc.onload=resolve;sc.onerror=reject;document.head.appendChild(sc);});}
 function broadcast(data){peers=peers.filter(c=>c&&c.open);peers.forEach(c=>c.send(data));}
 function acceptConn(conn){peers.push(conn);conn.on('open',()=>{if(isHost)conn.send({type:'mode',mode:state.mode});});conn.on('data',d=>{if(d&&d.type==='pose'&&d.id){let e=document.querySelector('[data-net-player="'+d.id+'"]');if(!e){e=document.createElement('a-sphere');e.dataset.netPlayer=d.id;e.setAttribute('radius','.35');e.setAttribute('color','#f2d0a0');scene.appendChild(e);}e.setAttribute('position',d.pos.join(' '));}if(d&&d.type==='mode'&&isHost===false)setMode(d.mode);});conn.on('close',()=>{const i=peers.indexOf(conn);if(i>=0)peers.splice(i,1);});}
 $('cr-host').onclick=async()=>{try{await loadPeer();peer=new Peer();peer.on('open',id=>{isHost=true;roomCode=id.slice(-6).toUpperCase();hostPeer=id;netStatus('Your Peer ID: '+id+' — share this with friends');});peer.on('connection',acceptConn);peer.on('error',e=>netStatus('Connection error: '+e.type));}catch(e){netStatus('Online connection unavailable.');}};
 $('cr-join').onclick=async()=>{const target=prompt('Enter the host full Peer ID');if(!target)return;try{await loadPeer();peer=new Peer();peer.on('open',id=>{const conn=peer.connect(target);conn.on('open',()=>{isHost=false;peers=[conn];acceptConn(conn);netStatus('Connected to host!');});conn.on('error',()=>netStatus('Could not connect. Check the host ID.'));});peer.on('error',e=>netStatus('Connection error: '+e.type));}catch(e){netStatus('Online connection unavailable.');}};
 // Send local avatar position to connected peers at a modest rate.
 let netTimer=0;const oldFrame=frame;
 // The main animation loop sends state without changing the locomotion physics.
 const netLoop=()=>{if(!peer||!peer.open){requestAnimationFrame(netLoop);return;}if(performance.now()-netTimer>80){netTimer=performance.now();const p=rig.object3D.position;broadcast({type:'pose',id:peer.id,pos:[p.x,p.y,p.z]});}requestAnimationFrame(netLoop);};netLoop();
