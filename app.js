import * as THREE from './three.module.js';
import {OrbitControls} from './OrbitControls.js';
const host=document.querySelector('#scene');
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch(e){document.querySelector('#error').style.display='block';throw e;}
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.setClearColor(0xeaf1ed);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;host.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0xeaf1ed,620,1300);const camera=new THREE.PerspectiveCamera(39,innerWidth/innerHeight,1,1600);
const home=new THREE.Vector3(265,500,450),target=new THREE.Vector3(0,0,0);camera.position.copy(home);
const controls=new OrbitControls(camera,renderer.domElement);controls.target.copy(target);controls.enableDamping=true;controls.dampingFactor=.07;controls.maxPolarAngle=Math.PI/2.12;controls.minDistance=45;controls.maxDistance=900;controls.enablePan=false;
scene.add(new THREE.HemisphereLight(0xffffff,0x6a866f,1.7));const sun=new THREE.DirectionalLight(0xffedcf,2.5);sun.position.set(-110,200,100);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-250,right:250,top:250,bottom:-250,near:1,far:600});sun.shadow.normalBias=.08;sun.shadow.bias=-.0003;sun.shadow.radius=4;scene.add(sun);
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.85});const M={grass:mat('#9ab894'),base:mat('#c5d6bf'),road:mat('#7d8d85'),walk:mat('#d9d6bd'),wall:mat('#e5d6b9'),roof:mat('#b39c7c'),glass:mat('#547c79'),bark:mat('#8e795b'),leaf:mat('#588969'),leaf2:mat('#79a279'),line:mat('#f4ecd9'),track:mat('#b5765e'),blue:mat('#799d9d')};
const objects=[],groups={};function box(w,h,d,x,y,z,m,parent=scene){const a=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;parent.add(a);return a;}

// Plan coordinates traced from the user's 980 × 869 aerial screenshot.
// Screenshot-up is kept at -Z; no unverified geographic bearing is implied.
const plan=(x,y)=>new THREE.Vector3((x-460)*.5,0,(y-450)*.5);
function footprint(points,h,m,parent=scene,y=0){const s=new THREE.Shape();points.forEach(([x,z],i)=>{const p=plan(x,z);i?s.lineTo(p.x,-p.z):s.moveTo(p.x,-p.z)});s.closePath();const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}),m);mesh.rotation.x=-Math.PI/2;mesh.position.y=y;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
const boundary=[[548,54],[572,78],[600,97],[635,112],[653,149],[688,190],[717,224],[735,260],[738,309],[730,352],[705,408],[692,467],[680,522],[659,567],[646,613],[628,666],[608,719],[588,777],[567,829],[543,850],[515,831],[482,814],[451,784],[431,744],[394,709],[367,680],[329,650],[299,614],[270,577],[249,542],[213,508],[187,470],[163,430],[148,395],[151,373],[180,349],[209,329],[242,299],[279,274],[316,254],[352,229],[391,202],[414,171],[438,154],[470,142],[502,101],[528,77]];
box(390,7,470,0,-5,0,M.base);box(2000,1,2000,0,-10,0,mat('#eaf1ed'));
footprint(boundary,1.2,M.grass,scene,-1.2);
const borderPoints=boundary.map(([x,z])=>{const p=plan(x,z);p.y=.9;return p});borderPoints.push(borderPoints[0].clone());
const border={material:mat('#e59935')};
// Straight segments preserve the hand-drawn, irregular campus boundary.
for(let i=1;i<borderPoints.length;i++){const a=borderPoints[i-1],b=borderPoints[i];const c=new THREE.LineCurve3(a,b);scene.add(new THREE.Mesh(new THREE.TubeGeometry(c,1,.65,6,false),border.material));}
function group(id){const g=new THREE.Group();g.userData.id=id;scene.add(g);groups[id]=g;return g;}
const campus=group('campus'),field=group('field'),gate=group('gate'),station=group('station');
function building(x,z,w,d,h,parent=campus){box(w,h,d,x,h/2+1,z,M.wall,parent);box(w+1,1.4,d+1,x,h+1.7,z,M.roof,parent);for(let y=4;y<h;y+=4){box(w+.3,.5,d+.3,x,y-1,z,M.walk,parent);for(let xx=-w/2+2;xx<w/2-1;xx+=4){box(2.2,1.7,.25,x+xx,y,z+d/2+.16,M.glass,parent);box(2.2,1.7,.25,x+xx,y,z-d/2-.16,M.glass,parent);}}}
function block(points,h,parent=campus,roof=M.roof){footprint(points,h,M.wall,parent,1);footprint(points,.9,roof,parent,h+1);}
function path(points,width,material,y=.25,parent=scene){for(let i=1;i<points.length;i++){const a=new THREE.Vector3(points[i-1][0],y,points[i-1][1]),b=new THREE.Vector3(points[i][0],y,points[i][1]);const mid=a.clone().add(b).multiplyScalar(.5),o=box(width,.25,a.distanceTo(b),mid.x,y,mid.z,material,parent);o.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);}}
function pixelPath(points,width,material,y=.3,parent=scene){path(points.map(([x,z])=>{const p=plan(x,z);return[p.x,p.z]}),width,material,y,parent);}
// Teaching buildings: north bar, west wing, south bar, east wing, middle connector.
footprint([[310,441],[628,436],[641,588],[320,607]],.45,M.walk,campus);
block([[375,451],[618,439],[621,478],[491,489],[490,477],[430,481],[431,498],[379,502]],17);
block([[310,438],[349,438],[361,587],[322,591]],17);
block([[351,558],[621,543],[625,576],[354,594]],17);
block([[584,477],[618,475],[626,538],[592,543]],17);
block([[455,482],[475,480],[482,556],[462,557]],12);
// Two distinct landscaped courtyards, as visible in the aerial image.
footprint([[361,508],[449,503],[456,550],[364,555]],.5,M.grass,campus,.7);
footprint([[485,497],[578,489],[585,540],[490,548]],.5,M.grass,campus,.7);
for(let y=454;y<484;y+=10)pixelPath([[382,y],[612,y-10]],.65,M.glass,10+(y-454)*.12,campus);
for(let y=562;y<587;y+=9)pixelPath([[359,y],[615,y-15]],.6,M.glass,9+(y-562)*.18,campus);
// West-side teaching/service roofs and the curved smaller building.
block([[296,270],[341,260],[347,330],[300,333]],9,campus,M.blue);
block([[300,342],[346,339],[351,415],[307,420]],11,campus,M.blue);
block([[199,358],[271,342],[289,378],[253,395],[207,391]],11);
block([[197,414],[279,401],[295,451],[214,460]],10);
block([[222,465],[288,459],[300,511],[250,518]],9);
// Large southern hall with its long axis running down the screenshot.
block([[492,638],[567,630],[580,775],[500,780]],13,station,mat('#aab5b2'));
for(let y=650;y<775;y+=20)pixelPath([[497,y],[572,y-5]],.8,M.walk,14.95,station);
// Stadium: horizontal long axis; grass at upper half, courts inside lower half.
function stadium(cx,cy,straight,r){const points=[];for(let i=0;i<=48;i++){const a=-Math.PI/2+i/48*Math.PI;points.push([cx+straight/2+Math.cos(a)*r,cy+Math.sin(a)*r]);}for(let i=0;i<=48;i++){const a=Math.PI/2+i/48*Math.PI;points.push([cx-straight/2+Math.cos(a)*r,cy+Math.sin(a)*r]);}return points;}
footprint(stadium(541,305,158,112),.5,M.track,field,.2);
footprint(stadium(541,305,158,86),.5,mat('#77956c'),field,.75);
for(let k=0;k<4;k++){const ps=stadium(541,305,158,91+k*5).map(([x,y])=>{const p=plan(x,y);p.y=1.3;return p});ps.push(ps[0].clone());field.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ps),new THREE.LineBasicMaterial({color:0xe4c3a6})));}
footprint([[464,306],[628,298],[634,371],[468,380]],.25,M.blue,field,1.3);
for(let row=0;row<2;row++)for(let col=0;col<3;col++){const x=470+col*53,y=311+row*33;pixelPath([[x,y],[x+46,y-2],[x+47,y+25],[x+1,y+27],[x,y]],.35,M.line,1.65,field);pixelPath([[x+23,y-1],[x+24,y+26]],.3,M.line,1.65,field);}
footprint([[626,231],[671,230],[682,353],[634,357]],.3,M.track,field,1.2);
for(let y=239;y<349;y+=36)pixelPath([[631,y],[670,y],[673,y+28],[633,y+28],[631,y]],.35,M.line,1.6,field);
// Solar-panel covered courts north of the stadium.
const solar=mat('#697d84');block([[485,153],[635,149],[639,188],[487,191]],5,field,solar);block([[516,114],[626,112],[631,148],[515,151]],5,field,solar);
for(let x=492;x<633;x+=10)pixelPath([[x,157],[x+1,186]],.22,M.walk,7,field);
for(let x=521;x<627;x+=10)pixelPath([[x,117],[x,146]],.22,M.walk,7,field);
// Perimeter roads remain outside the traced campus; no railway is inside this crop.
pixelPath([[85,312],[150,291],[238,265],[330,211],[388,166],[450,131],[488,92],[530,37]],9,M.road,-.2);
pixelPath([[80,480],[147,533],[218,566],[286,632],[361,701],[420,768],[465,821],[534,870],[571,840],[601,777],[625,705],[653,624],[681,556],[706,480],[721,425],[748,392],[795,395],[854,372],[911,314],[948,249]],10,M.road,-.2);
pixelPath([[554,837],[518,804],[476,764],[470,705],[466,650],[438,611],[361,600]],6,M.road,1,gate);
pixelPath([[465,652],[495,621],[594,603]],5,M.walk,1,gate);
pixelPath([[350,430],[489,421],[689,411]],5,M.walk,1);
let seed=18;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}function tree(x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);box(1.1,5*s,1.1,0,2.5*s,0,M.bark,g);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(4.3*s,1),rand()>.5?M.leaf:M.leaf2);crown.position.y=7*s;crown.scale.y=1.15;crown.castShadow=true;g.add(crown);}
function ptree(x,y,s=.65){const p=plan(x,y);tree(p.x,p.z,s);}
for(let x=372;x<450;x+=23)for(let y=520;y<550;y+=22)ptree(x,y,.43);
for(let x=495;x<578;x+=24)for(let y=510;y<538;y+=20)ptree(x,y,.43);
for(let x=361;x<690;x+=18)ptree(x,427,.55);
for(let x=330;x<615;x+=23)ptree(x,601,.6);
for(let i=0;i<40;i++){const x=665+rand()*140,y=430+rand()*350;ptree(x,y,.7+rand()*.4);}
for(let i=0;i<24;i++){const x=255+rand()*170,y=655+rand()*100;if(x<(y-520)*.9)ptree(x,y,.6+rand()*.3);}
for(const [x,y]of [[543,83],[586,105],[670,191],[708,225],[690,387],[304,537],[358,661],[420,712],[474,790],[526,803]])ptree(x,y,.75);
const neighborhood=group('neighborhood');
for(let row=0;row<4;row++)for(let col=0;col<5;col++){let px=80+col*60+row*25,py=25+row*47;let p=plan(px,py);building(p.x,p.z,16+rand()*5,13+rand()*5,5+rand()*7,neighborhood);}
block([[849,449],[976,466],[960,676],[818,650]],12,neighborhood,mat('#9daaa8'));
const mapLabels=[]; function label(text,x,y,z){const c=document.createElement('canvas');c.width=512;c.height=100;const ctx=c.getContext('2d');ctx.fillStyle='#fffdf5';ctx.beginPath();ctx.roundRect(5,6,502,85,22);ctx.fill();ctx.fillStyle='#2f5948';ctx.textAlign='center';ctx.font='500 32px Microsoft JhengHei';ctx.fillText(text,256,61);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false}));s.position.set(x,y,z);s.scale.set(45,8.8,1);scene.add(s);mapLabels.push(s);return s;}
function plabel(text,x,y,h=23){const p=plan(x,y);return label(text,p.x,h,p.z)}
plabel('操場・場內球場',541,265,8);plabel('北側棚架／光電屋頂',560,140,13);plabel('御風樓',332,510,27);plabel('蘊慧樓',478,574,27);plabel('迎曦樓',605,500,27);plabel('禮堂',539,709,23);plabel('梅岡路',340,224,8);plabel('高獅路',715,540,8);
const route=new THREE.CatmullRomCurve3([[554,828],[483,771],[470,694],[467,647],[440,613],[365,602],[345,542],[357,440],[437,425],[535,420]].map(([x,y])=>{const p=plan(x,y);p.y=2;return p}),false,'centripetal');const routeMesh=new THREE.Mesh(new THREE.TubeGeometry(route,100,.65,8,false),mat('#e4b954'));scene.add(routeMesh);
const walker=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(1.1,2.1,4,8),mat('#dd9541'));body.position.y=3;walker.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(1,12,12),mat('#fff0d4'));head.position.y=5.3;walker.add(head);const ring=new THREE.Mesh(new THREE.TorusGeometry(3,.25,6,24),mat('#f4c453'));ring.rotation.x=Math.PI/2;ring.position.y=.2;walker.add(ring);scene.add(walker);walker.visible=false;walker.position.copy(route.getPointAt(0));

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
document.querySelector('#studentsView').onclick=()=>{clearStudent();document.querySelector('#category').textContent='CAMPUS LIFE / 校園日常';document.querySelector('#title').textContent='下課後，梅岡散步';document.querySelector('#description').textContent='24 位男女學生在步道、中庭與操場分區選路，會轉向、短暫停留並擺動手腳。白襯衫、咖啡色褲裝／褲裙與紫色外套為校服風格化參考，非精確服裝複製。';const t=new THREE.Vector3(-29,3,34);move(t,t.clone().add(new THREE.Vector3(10,95,25)));};


// Fictional identities are independent of any real student data.
const aliases=['林奕辰','陳品妤','黃柏睿','張語晴','李承恩','王芷涵','吳冠廷','劉予彤','蔡宇軒','楊欣妍','許祐翔','鄭以柔','謝宥廷','洪詩涵','郭昱安','邱庭萱','曾子謙','賴思妤','廖冠宇','徐羽彤','周品叡','葉佳穎','蘇家豪','江怡安'];
const grades=['普高一','普高二','普高三','技高一','技高二','技高三','體育一','體育二','體育三'];
const moods=['開心，期待下一堂課','平靜，享受散步的時光','有點緊張，正在準備報告','充滿活力，想去操場運動','放鬆，剛和朋友聊完天','有點睏，想休息一下','期待午餐時間','專注，正在回想課堂內容','好奇，想探索校園角落','滿足，剛完成一項作業'];
function randomMood(){const n=new Uint32Array(1);crypto.getRandomValues(n);return moods[n[0]%moods.length];}
const picker=document.querySelector('#studentPicker');
students.forEach((s,i)=>{s.profile={alias:aliases[i],grade:grades[i%grades.length],mood:randomMood()};const option=document.createElement('option');option.value=String(i);option.textContent=aliases[i]+'（化名）・'+s.profile.grade;picker.appendChild(option);
 const hit=new THREE.Mesh(new THREE.CapsuleGeometry(1.45,2.7,4,8),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));hit.position.y=2.8;hit.userData.pickOnly=true;s.root.add(hit);
});
let activeStudent=null,cameraMode='orbit';
const selectionRing=new THREE.Mesh(new THREE.TorusGeometry(2.5,.16,6,40),new THREE.MeshBasicMaterial({color:'#efbd50',depthTest:false}));selectionRing.rotation.x=-Math.PI/2;selectionRing.visible=false;scene.add(selectionRing);
const cameraRay=new THREE.Raycaster(),cameraBlockers=[campus,station,neighborhood];
function updateStudentCard(){if(!activeStudent)return;const p=activeStudent.profile;document.querySelector('#category').textContent='STUDENT / 虛構學生';document.querySelector('#title').textContent=p.alias+'（化名）';document.querySelector('#description').textContent='點選下方按鈕，跟著這位學生探索校園。';document.querySelector('#studentGrade').textContent=p.grade;document.querySelector('#studentMood').textContent=p.mood;document.querySelector('#studentMode').textContent=cameraMode==='first'?'學生視角・隨步行轉向':cameraMode==='follow'?'跟隨中・第三人稱':'已選取・可選擇視角';}
function setCameraMode(mode){if(mode!=='orbit'&&!activeStudent)return;for(const s of students)s.root.visible=true;cameraMode=mode;tween=null;controls.enabled=mode==='orbit';camera.near=mode==='first'?.12:1;camera.fov=mode==='first'?68:mode==='follow'?50:39;camera.updateProjectionMatrix();controls.minDistance=mode==='orbit'?45:.1;
 if(mode==='orbit'){controls.target.copy(camera.position).add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(45));controls.update();}
 document.querySelector('#followStudent').setAttribute('aria-pressed',String(mode==='follow'));document.querySelector('#firstPerson').setAttribute('aria-pressed',String(mode==='first'));document.querySelector('#stopFollow').disabled=mode==='orbit';document.body.classList.toggle('student-camera',mode!=='orbit');updateStudentCard();
 if(activeStudent)document.querySelector('#status').textContent=mode==='orbit'?'已停止跟隨・可拖曳旋轉':(mode==='first'?'學生視角・':'正在跟隨・')+activeStudent.profile.alias+'（化名）';
}
function clearStudent(){setCameraMode('orbit');activeStudent=null;selectionRing.visible=false;document.querySelector('#studentCard').hidden=true;picker.value='';document.querySelector('.info>a').hidden=false;document.querySelector('#category').textContent='CAMPUS / 校園核心';document.querySelector('#title').textContent='楊梅高中';document.querySelector('#description').textContent='點選學生可查看化名、年級與隨機心情，並選擇跟隨或學生視角；也可點選建築探索校園。';}
function selectStudent(s){setCameraMode('orbit');clearHighlight();activeStudent=s;document.querySelector('#studentCard').hidden=false;document.querySelector('.info>a').hidden=true;picker.value=String(students.indexOf(s));document.querySelectorAll('[data-place]').forEach(b=>b.classList.remove('active'));selectionRing.visible=true;updateStudentCard();const t=s.root.position.clone().add(new THREE.Vector3(0,3,0));move(t,t.clone().add(new THREE.Vector3(18,25,26)));document.querySelector('#status').textContent='已選取・'+s.profile.alias+'（化名）';}
picker.onchange=()=>{if(picker.value!=='')selectStudent(students[Number(picker.value)]);};
document.querySelector('#followStudent').onclick=()=>setCameraMode('follow');document.querySelector('#firstPerson').onclick=()=>setCameraMode('first');document.querySelector('#stopFollow').onclick=()=>setCameraMode('orbit');addEventListener('keydown',e=>{if(e.key==='Escape'&&cameraMode!=='orbit')setCameraMode('orbit');});
function updateStudentCamera(dt){if(activeStudent){selectionRing.position.copy(activeStudent.root.position);selectionRing.position.y=1.9;selectionRing.visible=cameraMode!=='first';}if(!activeStudent||cameraMode==='orbit')return;
 const s=activeStudent,heading=new THREE.Vector3(Math.sin(s.root.rotation.y),0,Math.cos(s.root.rotation.y)),eye=s.root.position.clone().add(new THREE.Vector3(0,4.45*s.root.scale.y,0));
 const look=eye.clone().addScaledVector(heading,cameraMode==='first'?24:5);let desired;
 if(cameraMode==='first'){s.root.visible=false;desired=eye.clone().addScaledVector(heading,.3);camera.position.lerp(desired,1-Math.exp(-dt*14));}
 else{desired=eye.clone().addScaledVector(heading,-20).add(new THREE.Vector3(0,15,0));const delta=desired.clone().sub(eye),distance=delta.length();cameraRay.set(eye,delta.normalize());cameraRay.far=distance;const hits=cameraRay.intersectObjects(cameraBlockers,true);if(hits.length)desired=eye.clone().addScaledVector(delta,Math.max(.8,hits[0].distance-.9));camera.position.lerp(desired,1-Math.exp(-dt*6));}
 controls.target.lerp(look,1-Math.exp(-dt*8));camera.lookAt(controls.target);
}

const data={campus:['CAMPUS / 雙中庭校舍','主要校舍群','依你提供的空照圖，校舍群位於操場下方。御風樓在圖左側、蘊慧樓在下側、迎曦樓在右側，中央連接量體分出兩個中庭。高度仍為示意。',new THREE.Vector3(0,4,32),175],field:['SPORTS / 操場與球場','操場移至圖上半部','跑道長軸改為左右向；球場放回跑道內下半部，右側保留狹長球場，上方加入兩排棚架／光電屋頂。',new THREE.Vector3(40,0,-78),210],gate:['CIRCULATION / 南端動線','南端收窄與校內車道','橘線依空照截圖描出校園範圍。南端呈尖收形，車道繞過禮堂，連至主要校舍。動畫只示意校內連結，不表示已確認入口或開放通行。',new THREE.Vector3(12,0,130),175],station:['SOUTH / 禮堂','禮堂','依空照可辨識的長形屋頂重建位置與方向。建築位於主要校舍下方、校界南端內側；依使用者確認，此建築為禮堂。',new THREE.Vector3(37,0,130),130]};
let tween=null,selected=null;const highlighted=[];function clearHighlight(){for(const [mesh,original]of highlighted){mesh.material.dispose();mesh.material=original;}highlighted.length=0;}
function focus(id){clearStudent();const d=data[id];if(!d)return;clearHighlight();selected=id;groups[id].traverse(o=>{if(o.isMesh){const original=o.material;o.material=original.clone();o.material.emissive=new THREE.Color('#a77a22');o.material.emissiveIntensity=.24;highlighted.push([o,original]);}});document.querySelector('#category').textContent=d[0];document.querySelector('#title').textContent=d[1];document.querySelector('#description').textContent=d[2];document.querySelectorAll('[data-place]').forEach(b=>b.classList.toggle('active',b.dataset.place===id));const dir=camera.position.clone().sub(controls.target).normalize();dir.y=Math.max(dir.y,.7);dir.normalize();move(d[3],d[3].clone().addScaledVector(dir,d[4]));document.querySelector('#status').textContent='正在探索・'+d[1];}
function move(t,p){tween={start:performance.now(),from:camera.position.clone(),to:p,old:controls.target.clone(),target:t.clone()};}
controls.addEventListener('start',()=>tween=null);document.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>focus(b.dataset.place));document.querySelector('#home').onclick=()=>{clearStudent();clearHighlight();selected=null;move(target,home);document.querySelectorAll('[data-place]').forEach(b=>b.classList.remove('active'));document.querySelector('#status').textContent='全景視角・楊梅高中周邊';};
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();let down=null;const pressedPointers=new Set();
renderer.domElement.addEventListener('pointerdown',e=>{pressedPointers.add(e.pointerId);down=pressedPointers.size===1?[e.clientX,e.clientY]:null;});
renderer.domElement.addEventListener('pointercancel',e=>{pressedPointers.delete(e.pointerId);down=null;});
renderer.domElement.addEventListener('pointerup',e=>{pressedPointers.delete(e.pointerId);const origin=down;down=null;if(!origin||pressedPointers.size||Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>6)return;
 const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);
 const hits=raycaster.intersectObjects([...Object.values(groups),...students.filter(s=>s.root.visible).map(s=>s.root)],true);if(hits.length){let o=hits[0].object;while(o&&!o.userData.student&&!o.userData.id)o=o.parent;if(o?.userData.student)selectStudent(o.userData.student);else if(o&&data[o.userData.id])focus(o.userData.id);}
});
renderer.domElement.addEventListener('pointermove',e=>{if(e.buttons||cameraMode!=='orbit')return;const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects([...Object.values(groups),...students.map(s=>s.root)],true);let o=hits[0]?.object;while(o&&!o.userData.student&&!o.userData.id)o=o.parent;renderer.domElement.style.cursor=o?.userData.student?'pointer':'grab';});
let playing=false,progress=0;document.querySelector('#play').onclick=()=>{playing=!playing;walker.visible=playing;document.querySelector('#play').textContent=playing?'Ⅱ 暫停校內動線':'▶ 播放校內動線';document.querySelector('#play').setAttribute('aria-pressed',String(playing));document.querySelector('#status').textContent=playing?'校內連結示意・南端車道 → 校舍群 → 操場':'動線已暫停';};document.querySelector('#sources').onclick=()=>document.querySelector('#details').showModal();document.querySelector('#close').onclick=()=>document.querySelector('#details').close();
const clock=new THREE.Clock();function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);updateStudents(dt);if(playing){progress=(progress+dt/24)%1;walker.position.copy(route.getPointAt(progress));walker.position.y+=Math.sin(progress*180)*.2;}if(tween){const u=Math.min((performance.now()-tween.start)/1300,1),ease=u*u*(3-2*u);camera.position.lerpVectors(tween.from,tween.to,ease);controls.target.lerpVectors(tween.old,tween.target,ease);if(u===1)tween=null;}if(cameraMode==='orbit')controls.update();updateStudentCamera(dt);for(const l of mapLabels)l.visible=camera.position.distanceTo(controls.target)>180;renderer.render(scene,camera);}animate();addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});


document.querySelector('#top').onclick=()=>{clearStudent();clearHighlight();move(target,new THREE.Vector3(0,640,.01));document.querySelector('#status').textContent='空照俯視・與提供截圖同向';};



