const fs=require('fs');let app=fs.readFileSync('dist/app.js','utf8');
const students=String.raw`
// Stylized students: articulated limbs, autonomous walking on a campus path graph.
const students=[];
const uniform={shirt:mat('#f6f3ee'),brown:mat('#66503d'),jacket:mat('#715486'),hair:mat('#282824'),skin:[mat('#edc29f'),mat('#dba87e'),mat('#f2cfb0')],shoe:mat('#343737'),sock:mat('#e8e9df'),bag:[mat('#344c58'),mat('#736146'),mat('#4e6655')]};
const nodes=[],edges=[];
function chain(points,loop=false){const first=nodes.length;for(const [x,y]of points){nodes.push(plan(x,y));edges.push([]);}for(let i=first;i<nodes.length-1;i++){edges[i].push(i+1);edges[i+1].push(i);}if(loop){edges[first].push(nodes.length-1);edges[nodes.length-1].push(first);}return first;}
// External circulation goes around building footprints; courtyard loops stay inside.
const spine=chain([[545,820],[505,796],[477,764],[470,709],[467,653],[440,613],[364,609],[314,603],[301,560],[300,520],[303,471],[302,432],[355,431],[439,424],[535,423],[630,420],[680,413],[648,445],[640,500],[640,548],[620,602]]);
edges[20].push(6);edges[6].push(20);edges[20].push(5);edges[5].push(20);
const westCourt=chain([[370,512],[390,510],[443,507],[446,549],[415,551],[368,552]],true);
const eastCourt=chain([[493,500],[523,498],[574,495],[578,536],[533,541],[494,543]],true);
// Independent track-side circuit uses the stadium's inside edge.
const trackCircuit=chain(stadium(541,305,158,101).filter((_,i)=>i%8===0),true);
function sphere(radius,m,x,y,z,parent,sx=1,sy=1,sz=1){const o=new THREE.Mesh(new THREE.SphereGeometry(radius,10,8),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;parent.add(o);return o;}
function student(index,node){const female=index%2===1,jacket=index%4===0,skirt=female&&index%3!==0;const root=new THREE.Group(),bodyGroup=new THREE.Group();root.add(bodyGroup);scene.add(root);root.scale.setScalar(1.18+rand()*.22);const skin=uniform.skin[index%3],shirt=jacket?uniform.jacket:uniform.shirt;
 box(1.18,1.45,.64,0,2.95,0,shirt,bodyGroup);
 // White collar, shirt placket and a small chest badge.
 const collarL=box(.32,.21,.12,-.2,3.6,.38,uniform.shirt,bodyGroup);collarL.rotation.z=-.3;
 const collarR=box(.32,.21,.12,.2,3.6,.38,uniform.shirt,bodyGroup);collarR.rotation.z=.3;
 box(.045,.9,.06,0,2.98,.36,jacket?uniform.shirt:uniform.brown,bodyGroup);
 box(.19,.16,.07,.32,3.23,.37,uniform.jacket,bodyGroup);
 sphere(.19,skin,0,3.83,0,bodyGroup);sphere(.61,skin,0,4.42,.02,bodyGroup,.89,1.03,.88);
 sphere(.63,uniform.hair,0,4.67,-.07,bodyGroup,.93,.66,.88);
 if(female){if(index%4===1){sphere(.3,uniform.hair,0,4.23,-.62,bodyGroup,.9,1.8,.8);}else{sphere(.38,uniform.hair,-.44,4.16,-.18,bodyGroup,.6,1.8,.8);sphere(.38,uniform.hair,.44,4.16,-.18,bodyGroup,.6,1.8,.8);}}
 sphere(.045,uniform.hair,-.18,4.45,.53,bodyGroup);sphere(.045,uniform.hair,.18,4.45,.53,bodyGroup);
 const arms=[],legs=[];
 for(const side of [-1,1]){const arm=new THREE.Group();arm.position.set(side*.77,3.48,0);bodyGroup.add(arm);box(.35,.64,.44,0,-.32,0,shirt,arm);box(.27,.68,.3,0,-.92,0,skin,arm);sphere(.17,skin,0,-1.29,0,arm);arms.push(arm);
 const leg=new THREE.Group();leg.position.set(side*.31,2.25,0);bodyGroup.add(leg);box(.44,skirt?.73:1.65,.46,0,skirt?-1.13:-.82,0,skirt?skin:uniform.brown,leg);if(skirt)box(.44,.4,.46,0,-1.67,0,uniform.sock,leg);box(.49,.28,.8,0,-2,.17,uniform.shoe,leg);legs.push(leg);}
 if(skirt){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(.63,.86,.96,8),uniform.brown);mesh.position.set(0,1.95,0);mesh.scale.z=.7;mesh.castShadow=true;bodyGroup.add(mesh);}
 box(.93,1.13,.43,0,2.96,-.55,uniform.bag[index%3],bodyGroup);for(const x of [-.4,.4])box(.13,1.07,.06,x,3,.36,uniform.bag[index%3],bodyGroup);
 const next=edges[node][Math.floor(rand()*edges[node].length)];root.position.copy(nodes[node]);root.position.y=1.7;
 const state={root,bodyGroup,arms,legs,node,next,previous:-1,speed:2.5+rand()*1.25,phase:rand()*6.28,pause:rand()*1.2,female};root.userData.student=state;students.push(state);return state;}
const spawn=[0,2,4,6,8,10,12,13,14,15,17,19,westCourt,westCourt+2,westCourt+4,eastCourt,eastCourt+2,eastCourt+4,trackCircuit,trackCircuit+2,trackCircuit+4,trackCircuit+6,trackCircuit+8,trackCircuit+10];
spawn.forEach((n,i)=>student(i,n));
let studentsPlaying=true;
function updateStudents(dt){if(!studentsPlaying)return;for(const s of students){if(s.pause>0){s.pause-=dt;s.arms.forEach(a=>a.rotation.x*=.88);s.legs.forEach(a=>a.rotation.x*=.88);continue;}
 const destination=nodes[s.next],dx=destination.x-s.root.position.x,dz=destination.z-s.root.position.z,d=Math.hypot(dx,dz),step=s.speed*dt;
 if(d<=step){s.root.position.x=destination.x;s.root.position.z=destination.z;s.previous=s.node;s.node=s.next;const available=edges[s.node].filter(n=>n!==s.previous);const options=available.length?available:edges[s.node];s.next=options[Math.floor(rand()*options.length)];if(rand()<.22)s.pause=.5+rand()*2.4;}
 else{let speed=1;for(const other of students){if(other===s)continue;const ox=other.root.position.x-s.root.position.x,oz=other.root.position.z-s.root.position.z;if(ox*ox+oz*oz<5&&ox*dx+oz*dz>0){speed=.35;break;}}s.root.position.x+=dx/d*step*speed;s.root.position.z+=dz/d*step*speed;const angle=Math.atan2(dx,dz);s.root.rotation.y+=Math.atan2(Math.sin(angle-s.root.rotation.y),Math.cos(angle-s.root.rotation.y))*Math.min(1,dt*8);s.phase+=dt*s.speed*2.4*speed;const swing=Math.sin(s.phase)*.48;s.arms[0].rotation.x=swing;s.arms[1].rotation.x=-swing;s.legs[0].rotation.x=-swing;s.legs[1].rotation.x=swing;s.bodyGroup.position.y=Math.abs(Math.sin(s.phase))*.09;}
 }}
document.querySelector('#students').onclick=()=>{studentsPlaying=!studentsPlaying;document.querySelector('#students').textContent=studentsPlaying?'Ⅱ 暫停學生':'▶ 學生漫步';document.querySelector('#students').setAttribute('aria-pressed',String(studentsPlaying));document.querySelector('#status').textContent=studentsPlaying?'24 位學生・校園自由漫步':'學生漫步已暫停';};
document.querySelector('#studentsView').onclick=()=>{document.querySelector('#category').textContent='CAMPUS LIFE / 校園日常';document.querySelector('#title').textContent='下課後，梅岡散步';document.querySelector('#description').textContent='24 位男女學生在步道、中庭與操場分區選路，會轉向、短暫停留並擺動手腳。白襯衫、咖啡色褲裝／褲裙與紫色外套為校服風格化參考，非精確服裝複製。';const t=new THREE.Vector3(-29,3,34);move(t,t.clone().add(new THREE.Vector3(48,58,67)));};
`;
app=app.replace('const data={',students+'\nconst data={').replace('const dt=Math.min(clock.getDelta(),.05);','const dt=Math.min(clock.getDelta(),.05);updateStudents(dt);');
// The old orange route guide is retained behind its own play control.
app=app.replace('scene.add(walker);walker.position.copy','scene.add(walker);walker.visible=false;walker.position.copy').replace('playing=!playing;document.querySelector', 'playing=!playing;walker.visible=playing;document.querySelector');
fs.writeFileSync('dist/app.js',app);
let h=fs.readFileSync('shell.html','utf8');h=h.replace('<button id="play"','<button id="students" class="primary" aria-pressed="true">Ⅱ 暫停學生</button><button id="studentsView">近看學生</button><button id="play"').replace('已依提供空照圖修正配置','24 位學生・校園自由漫步');
h=h.replace('動畫可隨時暫停。','動畫可隨時暫停。學生為虛構的風格化 3D 人物，不對應真實個人。校服參考白襯衫、咖啡色褲裝／褲裙與紫色運動外套；造型為簡化呈現。參考：<a href="https://meteor.today/article/9e7U04" target="_blank" rel="noopener">楊梅高中學生校服介紹</a>、<a href="https://www.ymhs.tyc.edu.tw/ischool/publish_page/201/?cid=2975" target="_blank" rel="noopener">學校活動照片</a>。');
h=h.replace('.toolbar{position:absolute;', '.toolbar{max-width:calc(100vw - 32px);flex-wrap:wrap;justify-content:center;width:max-content;position:absolute;').replace('.info{position:absolute;right:30px;bottom:112px;', '.info{position:absolute;right:30px;bottom:145px;');
h=h.replace('.info{bottom:122px!important}', '.info{bottom:153px!important}');
fs.writeFileSync('shell.html',h);fs.writeFileSync('dist/index.html',h);
