import {scaleRelief, skull, sky} from './anatomy.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import records from './dragons.json';
const $=s=>document.querySelector(s), scene=new T.Scene(), camera=new T.PerspectiveCamera(48,1,.1,750);
const names=['The Age of Titans','The Dance of Dragons','The Last Flames'];
const renderer=new T.WebGLRenderer({canvas:$('canvas'),antialias:true});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;
scene.background=new T.Color(0xc6cebf);scene.fog=new T.FogExp2(0xc3c4ac,.006);
scene.add(new T.HemisphereLight(0xffeed3,0x60694c,2));
const sun=new T.DirectionalLight(0xffdf9c,3);sun.position.set(-50,70,35);scene.add(sun,sun.target);sun.castShadow=true;sun.shadow.camera.left=sun.shadow.camera.bottom=-80;sun.shadow.camera.right=sun.shadow.camera.top=80;sun.shadow.camera.far=300;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.15;
const mat=(color)=>new T.MeshStandardMaterial({color,roughness:.8,side:T.DoubleSide});
function mesh(parent,geometry,material,x=0,y=0,z=0){const m=new T.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);m.castShadow=m.receiveShadow=true;return m}
const sphere=new T.SphereGeometry(1,18,12);
function oval(parent,m,x,y,z,a,b,c){const o=mesh(parent,sphere,m,x,y,z);o.scale.set(a,b,c);return o}
const vec=(x,y,z)=>new T.Vector3(x,y,z);
function limb(parent,points,radii,m){const curve=new T.CatmullRomCurve3(points.map(p=>vec(...p))),n=24,g=new T.TubeGeometry(curve,n,1,10,false),pos=g.attributes.position;
for(let i=0;i<=n;i++){const center=curve.getPointAt(i/n),f=i/n*(radii.length-1),r=T.MathUtils.lerp(radii[Math.floor(f)],radii[Math.ceil(f)],f%1);for(let j=0;j<=10;j++){const k=i*11+j,v=new T.Vector3().fromBufferAttribute(pos,k).sub(center).multiplyScalar(r).add(center);pos.setXYZ(k,v.x,v.y,v.z)}}g.computeVertexNormals();return mesh(parent,g,m)}
function ground(x,z){return 1.8*Math.sin(z*.065+x*.08)+1.1*Math.sin(x*.23-z*.046)+Math.max(0,Math.abs(x)-125)*(.65+.35*Math.sin(z*.04+x*.07)+.24*Math.cos(x*.17-z*.075)) + .35*Math.sin(x*.65+z*.33)}
const terrain=new T.PlaneGeometry(520,820,250,400);terrain.rotateX(-Math.PI/2);terrain.translate(0,0,-190);const verts=terrain.attributes.position,colors=[];
for(let i=0;i<verts.count;i++){const x=verts.getX(i),z=verts.getZ(i),h=ground(x,z);verts.setY(i,h);const c=new T.Color(h>10?0x656653:0x657343).multiplyScalar(.77+.23*Math.sin(x*2+z*3)+.13*Math.cos(x*.5));colors.push(c.r,c.g,c.b)}terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));terrain.computeVertexNormals();mesh(scene,terrain,new T.MeshStandardMaterial({vertexColors:true}));
const lake=mesh(scene,new T.PlaneGeometry(480,810),new T.MeshStandardMaterial({color:0x59857d,metalness:.33,roughness:.21}),0,-1.55,-96);lake.rotation.x=-Math.PI/2;
let seed=1729;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const grass=new T.InstancedMesh(new T.ConeGeometry(.09,.8,3),mat(0x798048),17000);const dummy=new T.Object3D();for(let i=0;i<grass.count;i++){const x=rand()*275-137,z=55-rand()*505;dummy.position.set(x,ground(x,z)+.27,z);dummy.rotation.z=rand()*.4;dummy.scale.setScalar(.5+rand());dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix)}scene.add(grass);
for(let i=0;i<220;i++){const x=(rand()-.5)*360,z=60-rand()*540;if(Math.abs(x)<18)continue;const y=ground(x,z);if(y<0)continue;mesh(scene,new T.ConeGeometry(1+rand(),4+rand()*3,8),mat(0x354b39),x,y+2,z)}
for(let i=0;i<7;i++){const x=23+Math.cos(i)*8,z=-84+Math.sin(i)*6,y=ground(x,z);mesh(scene,new T.CylinderGeometry(1.5,2,9,8),mat(0x636459),x,y+4,z);mesh(scene,new T.ConeGeometry(2.4,4,8),mat(0x454944),x,y+10,z)}
const relief=scaleRelief(),skyTime=sky(scene);
const actors=[],mixers=[],loader=new GLTFLoader(),horn=mat(0xad9875);
records.forEach((d,i)=>{const root=new T.Group(),body=new T.Group();scene.add(root);root.add(body);
const skin=mat(d.color),mem=mat(i===17?0x713c37:i===12?0xb57979:new T.Color(d.color).multiplyScalar(.68)),j=i-[0,6,17][d.section],air=j%3===2;
const lanes=[0,-78,80,42,-40,114,-114]; const x=lanes[j%7]+Math.sin(i)*3,z=-d.section*175-Math.floor(j/7)*65-(j%2)*32;const scale=1.15+d.relativeScale*2.9;
root.position.set(x,ground(x,z)+(air?14:1.8*scale),z);root.scale.setScalar(scale);root.rotation.y=-.35+Math.sin(i)*.58;
skin.bumpMap=relief;skin.bumpScale=.085;skin.roughness=i===12?.41:.73;mem.bumpMap=relief;mem.bumpScale=.018;
oval(body,skin,0,0,0,2.55,.97,1.03);
const neck=i===6?2.15:1,headX=-2.1-1.6*neck;
limb(body,[[-1,0,0],[-2,.38,0],[headX+.6,1.66,0],[headX,1.68,0]],[.9,.71,.46,.4],skin);
const breadth=i===1||i===3?1.24:i===6?.72:1+.12*Math.sin(i);
const cranium=mesh(body,skull([[.64,1.69,.12,.19],[.32,1.76,.43,.39],[-.13,1.78,.54,.45],[-.52,1.78,.46,.34],[-.84,1.71,.35,.19],[-1.24,1.68,.27,.14],[-1.46,1.67,.09,.09],[-1.48,1.67,.001,.01]]),skin,headX);cranium.scale.z=breadth;
const jaw=new T.Group();body.add(jaw);jaw.position.set(headX+.12,1.48,0);
mesh(jaw,skull([[.1,0,.13,.07],[-.23,-.09,.43,.18],[-.7,-.1,.34,.11],[-1.22,-.04,.22,.08],[-1.52,.01,.02,.025]]),skin);
const toothGeo=new T.ConeGeometry(.038,.16,7),ivory=mat(0xd7c5a6);
for(const side of [-1,1]){
limb(body,[[headX-.86,1.92,.32*side],[headX-.45,2.07,.45*side],[headX+.12,2.03,.47*side]],[.035,.13,.05],skin);
for(let k=0;k<10;k++){const tooth=mesh(body,toothGeo,ivory,headX-1.34+k*.105,1.51,side*(.17+k*.019));tooth.rotation.z=Math.PI+.12;}
for(let k=0;k<5;k++)limb(body,[[headX+.05+k*.12,1.76,.4*side],[headX+.4+k*.16,1.66,.61*side],[headX+.68+k*.18,1.6,.76*side]],[.105,.061,.003],horn);
}
for(const side of [-1,1]){oval(body,mat(0xf7b54d),headX-.52,1.85,side*.40,.09,.065,.036);
for(let h=0;h<(i===7?5:3);h++)limb(body,[[headX+h*.18,1.96,side*.26],[headX+.32+h*.16,2.21,side*.42],[headX+.65+h*.20,2.49-h*.08,side*.52]],[.13,.08,.005],horn);
limb(body,[[1.2,0,side*.57],[1.7,-.69,side*.87],[1.18,-1.24,side*.95],[1.61,-1.72,side*.98],[.97,-1.75,side*1.04]],[.49,.4,.24,.15,.04],skin)}
const tail=limb(body,[[1.65,.1,0],[3.4,-.13,.29],[5,-.53,.82],[6.8,-.42,1.14],[7.85,-.11,.91]],[.8,.55,.29,.13,.015],skin);
for(let k=0;k<15;k++){const v=mesh(body,new T.ConeGeometry(.17,.58-k*.023,5),horn,-2.1+k*.37,.93-Math.abs(k-5)*.10,0);v.rotation.z=-.4}
const wings=[];for(const s of [-1,1]){const wing=new T.Group();body.add(wing);wing.position.set(-.9,.5,s*.64);const pts=[[0,0,0],[-.7,1.6,s*2],[-2,2.3,s*4],[-.8,1.3,s*7],[.45,.45,s*5.65],[1.48,.45,s*5.02],[1.45,.12,s*3.6],[2.62,.23,s*2.95],[2.4,-.1,s*1.65],[3,0,0]];
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));g.setIndex([0,1,9,1,2,9,2,3,4,2,4,5,2,5,6,2,6,7,2,7,8,2,8,9]);g.computeVertexNormals();mesh(wing,g,mem);for(const n of [3,5,7,9])limb(wing,[pts[0],pts[1],pts[2],pts[n]],[.19,.16,.11,.015],skin);wings.push(wing)}
const actor={root,body,wings,tail,jaw,d,i,air,base:root.position.clone()};actors.push(actor);root.userData.actor=actor;
if(d.modelPath)loader.load(d.modelPath,g=>{root.remove(body);root.add(g.scene);const mixer=new T.AnimationMixer(g.scene);if(g.animations.length)mixer.clipAction(g.animations[0]).play();mixers.push(mixer)})});
const orbit=new OrbitControls(camera,renderer.domElement);orbit.enabled=true;orbit.minDistance=3;orbit.maxDistance=210;orbit.maxPolarAngle=Math.PI*.49;orbit.addEventListener("start",()=>{free=true});let selected=null,free=false,p=0,region=0,q=1.4,audio=null;
function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,q));renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}onresize=resize;resize();
const panel=$('aside');function close(){panel.hidden=true;selected=null}
function show(html){panel.innerHTML='<button id="close">Close ×</button>'+html;panel.hidden=false;$('#close').onclick=close}
function profile(a){selected=a;free=false;orbit.enabled=true;show('<small>'+names[a.d.section]+'</small><h2>'+a.d.name+'</h2><p>'+a.d.description+'</p><p>Rider or bond · '+a.d.riders+'</p><p>Biological parentage · Unknown</p><p>Illustrated scale · '+Math.round(a.d.relativeScale*100)+'% of Balerion</p>');scrollTo(0,a.d.section*innerHeight)}
$('#index').onclick=()=>{show('<h2>Dragon index</h2><input placeholder="Search dragons" aria-label="Search dragons"><div id="list"></div>');const list=()=>{$('#list').replaceChildren();actors.filter(a=>a.d.name.toLowerCase().includes($('input').value.toLowerCase())).forEach(a=>{const b=document.createElement('button');b.textContent=a.d.name;b.onclick=()=>profile(a);$('#list').append(b)})};$('input').oninput=list;list()};
$('#settings').onclick=()=>{show('<h2>Viewing options</h2><label>Resolution <select><option value="1">Low</option><option value="1.4">Adaptive</option><option value="2">High</option><option value="4">4K long edge</option></select></label><button id="free">Toggle orbit camera</button><button id="sound">Toggle wind audio</button><button id="full">Fullscreen</button><button id="hide">Hide interface</button>');$('select').value=q;$('select').onchange=e=>{q=+e.target.value;resize();if(q===4){renderer.setPixelRatio(3840/Math.max(innerWidth,innerHeight));renderer.setSize(innerWidth,innerHeight,false)}};$('#free').onclick=()=>{free=!free;orbit.enabled=true;orbit.target.copy(camera.position).add(camera.getWorldDirection(vec(0,0,0)).multiplyScalar(35));orbit.update();close()};$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();$('#hide').onclick=()=>{close();for(const e of document.querySelectorAll('header,footer,article'))e.hidden=true, e.style.display='none';$('#restore').hidden=false};$('#sound').onclick=()=>{if(audio){audio.close();audio=null;return}audio=new AudioContext();const b=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),v=b.getChannelData(0);let n=0;for(let i=0;i<v.length;i++){n=.985*n+.015*(Math.random()-.5);v[i]=n*.55}const src=audio.createBufferSource();src.buffer=b;src.loop=true;src.connect(audio.destination);src.start()}};
$('#restore').onclick=()=>{for(const e of document.querySelectorAll('header,footer,article'))e.hidden=false,e.style.display='';$('#restore').hidden=true};
$('#next').onclick=()=>{free=false;orbit.enabled=true;close();scrollTo({top:((region+1)%3)*innerHeight,behavior:'smooth'})};
const ray=new T.Raycaster();function pick(e){ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);let hit=ray.intersectObjects(actors.map(a=>a.root),true)[0]?.object;while(hit&&!hit.userData.actor)hit=hit.parent;return hit?.userData.actor}
let press; $('canvas').addEventListener('pointerdown',e=>{press=[e.clientX,e.clientY]}); $('canvas').onclick=e=>{if(!press||Math.hypot(e.clientX-press[0],e.clientY-press[1])>5)return;const a=pick(e);if(a)profile(a)};$('canvas').onpointermove=e=>{const a=e.pointerType==='mouse'&&pick(e),tip=$('#tip');tip.hidden=!a;if(a){tip.textContent=a.d.name+' · '+a.d.riders+' · Parentage unknown';tip.style.left=Math.min(innerWidth-250,e.clientX+10)+'px';tip.style.top=e.clientY+12+'px'}};onkeydown=e=>{if(e.key==='Escape')close()};
const path=new T.CatmullRomCurve3([vec(-24,16,48),vec(-8,28,-40),vec(-22,18,-125),vec(12,22,-215),vec(-22,16,-300)]);camera.position.copy(path.getPoint(0));const look=vec(0,4,0),clock=new T.Clock();
renderer.setAnimationLoop(()=>{const dt=Math.min(clock.getDelta(),.06),t=clock.elapsedTime;p=T.MathUtils.damp(p,Math.min(1,scrollY/(document.documentElement.scrollHeight-innerHeight)),5,dt);region=Math.min(2,Math.floor(p*2+.5));$('#era').textContent=['I','II','III'][region]+'  /  THE REALM OF DRAGONS';$('#title').textContent=names[region];$('progress').value=p;$('#next').textContent=region===2?'Return to overview':'Next region →';
for(const a of actors){const phase=t*(1.1+.05*a.i)+a.i;skyTime.value=t;a.jaw.rotation.z=.09+.065*Math.sin(phase*.77);a.body.rotation.z=.016*Math.sin(phase*.52);a.body.scale.y=1+.027*Math.sin(phase);a.tail.rotation.y=.045*Math.sin(phase*.61);if(a.air){a.root.position.x=a.base.x+5*Math.sin(phase*.14);a.root.position.y=a.base.y+1.4*Math.sin(phase*.31);a.root.rotation.y=-.35+.6*Math.cos(phase*.14)}a.wings.forEach((w,j)=>{const side=j?1:-1;w.rotation.x=side*(a.air?.49*Math.sin(phase):-.91+.042*Math.sin(phase));w.rotation.y=side*(a.air?.08:.64)})}mixers.forEach(m=>m.update(dt));if(!free){const point=selected?selected.root.position.clone().add(vec(7,5,innerWidth<600?24:17).multiplyScalar(selected.root.scale.x*.55)):path.getPoint(p);if(!selected&&innerWidth<600)point.z+=12;camera.position.lerp(point,1-Math.exp(-4*dt));look.lerp(selected?selected.root.position:vec(0,4,-350*p),1-Math.exp(-5*dt));orbit.target.copy(look);orbit.update()}sun.position.z=40-350*p;sun.target.position.z=-350*p;sun.color.setRGB(1,.86-.18*p,.66-.25*p);grass.rotation.z=.0006*Math.sin(t);lake.material.roughness=.2+.035*Math.sin(t);renderer.render(scene,camera)});
