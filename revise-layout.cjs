const fs=require('fs');
let app=fs.readFileSync('dist/app.js','utf8');
const start=app.indexOf('box(310,8,310');const end=app.indexOf('const walker=');
const geometry=String.raw`
// Plan coordinates traced from the user's 980 × 869 aerial screenshot.
// Screenshot-up is kept at -Z; no unverified geographic bearing is implied.
const plan=(x,y)=>new THREE.Vector3((x-460)*.5,0,(y-450)*.5);
function footprint(points,h,m,parent=scene,y=0){const s=new THREE.Shape();points.forEach(([x,z],i)=>{const p=plan(x,z);i?s.lineTo(p.x,-p.z):s.moveTo(p.x,-p.z)});s.closePath();const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}),m);mesh.rotation.x=-Math.PI/2;mesh.position.y=y;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
const boundary=[[548,54],[572,78],[600,97],[635,112],[653,149],[688,190],[717,224],[735,260],[738,309],[730,352],[705,408],[692,467],[680,522],[659,567],[646,613],[628,666],[608,719],[588,777],[567,829],[543,850],[515,831],[482,814],[451,784],[431,744],[394,709],[367,680],[329,650],[299,614],[270,577],[249,542],[213,508],[187,470],[163,430],[148,395],[151,373],[180,349],[209,329],[242,299],[279,274],[316,254],[352,229],[391,202],[414,171],[438,154],[470,142],[502,101],[528,77]];
box(390,7,470,0,-5,0,M.base);box(2000,1,2000,0,-10,0,mat('#eaf1ed'));
footprint(boundary,1.2,M.grass,scene,-1.2);
const borderPoints=boundary.map(([x,z])=>{const p=plan(x,z);p.y=.9;return p});borderPoints.push(borderPoints[0].clone());
const border=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CurvePath(),1,.5,6,false),mat('#e59935'));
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
function label(text,x,y,z){const c=document.createElement('canvas');c.width=512;c.height=100;const ctx=c.getContext('2d');ctx.fillStyle='#fffdf5';ctx.beginPath();ctx.roundRect(5,6,502,85,22);ctx.fill();ctx.fillStyle='#2f5948';ctx.textAlign='center';ctx.font='500 32px Microsoft JhengHei';ctx.fillText(text,256,61);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false}));s.position.set(x,y,z);s.scale.set(45,8.8,1);scene.add(s);return s;}
function plabel(text,x,y,h=23){const p=plan(x,y);return label(text,p.x,h,p.z)}
plabel('操場・場內球場',541,265,8);plabel('北側棚架／光電屋頂',560,140,13);plabel('御風樓',332,510,27);plabel('蘊慧樓',478,574,27);plabel('迎曦樓',605,500,27);plabel('南端大型建築',539,709,23);plabel('梅岡路',340,224,8);plabel('高獅路',715,540,8);
const route=new THREE.CatmullRomCurve3([[554,828],[483,771],[470,694],[467,647],[440,613],[365,602],[345,542],[357,440],[437,425],[535,420]].map(([x,y])=>{const p=plan(x,y);p.y=2;return p}),false,'centripetal');const routeMesh=new THREE.Mesh(new THREE.TubeGeometry(route,100,.65,8,false),mat('#e4b954'));scene.add(routeMesh);
`;
// Remove placeholder TubeGeometry on empty CurvePath (not renderable).
app=app.slice(0,start)+geometry.replace("const border=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CurvePath(),1,.5,6,false),mat('#e59935'));","const border={material:mat('#e59935')};")+app.slice(end);
const ds=app.indexOf('const data=');const de=app.indexOf('let tween=',ds);
app=app.slice(0,ds)+`const data={campus:['CAMPUS / 雙中庭校舍','主要校舍群','依你提供的空照圖，校舍群位於操場下方。御風樓在圖左側、蘊慧樓在下側、迎曦樓在右側，中央連接量體分出兩個中庭。高度仍為示意。',new THREE.Vector3(0,4,32),175],field:['SPORTS / 操場與球場','操場移至圖上半部','跑道長軸改為左右向；球場放回跑道內下半部，右側保留狹長球場，上方加入兩排棚架／光電屋頂。',new THREE.Vector3(40,0,-78),210],gate:['CIRCULATION / 南端動線','南端收窄與校內車道','橘線依空照截圖描出校園範圍。南端呈尖收形，車道繞過大型建築，連至主要校舍。動畫只示意校內連結，不表示已確認入口或開放通行。',new THREE.Vector3(12,0,130),175],station:['SOUTH / 南端大型建築','南端大型建築','依空照可辨識的長形屋頂重建位置與方向。建築位於主要校舍下方、校界南端內側；未確認用途，因此不自行命名。',new THREE.Vector3(37,0,130),130]};\n`+app.slice(de);
app=app.replace('new THREE.Vector3(370,410,480),target=new THREE.Vector3(0,0,15)','new THREE.Vector3(265,500,450),target=new THREE.Vector3(0,0,0)').replace('controls.maxDistance=650','controls.maxDistance=900');
app=app.replaceAll('播放通學動線','播放校內動線').replaceAll('暫停通學動線','暫停校內動線').replace('通學示意・車站方向 → 金德路 → 高獅路 → 校門','校內連結示意・南端車道 → 校舍群 → 操場');
app+=`\ndocument.querySelector('#top').onclick=()=>{clearHighlight();move(target,new THREE.Vector3(0,640,.01));document.querySelector('#status').textContent='空照俯視・與提供截圖同向';};\n`;
fs.writeFileSync('dist/app.js',app);
let html=fs.readFileSync('shell.html','utf8');html=html.replace('楊梅車站方向</button>','南端大型建築</button>').replace('高獅路・校門</button>','南端校內動線</button>').replace('拖曳地景，開始探索','已依提供空照圖修正配置').replace('N<b>♧</b>北向示意','圖上方<b>△</b>依空照截圖').replace('通學動線</div>','校界・校內動線</div>').replace('播放通學動線','播放校內動線').replace('<button id="sources">','<button id="top">空照俯視</button><button id="sources">');
html=html.replace('位於桃園市楊梅區高獅路 5 號。點選校舍、操場或校門，從不同角度認識梅岡與周邊環境。','已依你提供的空照圖修正：上方為操場，下方為雙中庭校舍，南端為大型建築。橘線標示截圖中的校園範圍。');
html=html.replace('校舍量體、植栽、住宅、坡地、道路彎曲及相對距離經簡化，並非 Google 3D 實景或精密測繪成果。','本次依使用者提供的當日空照截圖，手動描繪橘框校界與可辨識的建築、跑道、球場、棚架及車道。以截圖上方作為圖上方；未校正地圖旋轉角度，未宣稱真北。高度、植栽及截圖外街區仍屬示意，並非精密測繪成果。');
html=html.replace('本模型未宣稱還原各棟實際位置與名稱。','本次樓名採用使用者空照截圖中可見的御風樓、蘊慧樓與迎曦樓標示；未辨識用途者採描述性名稱。').replace('動畫壓縮距離與時間，不作即時導航。','本次動畫改為校內空間連結示意；車站不在截圖範圍內，已移除原先的車站模型與鐵軌。').replace('地理關係示意，非測繪模型','配置依提供空照圖・高度為示意');
html=html.replace('.toolbar button{','.toolbar button{').replace('@media(max-width:760px){','@media(max-width:760px){.toolbar{max-width:96vw;flex-wrap:wrap;justify-content:center;width:max-content}.toolbar button{padding:8px 9px!important}.info{bottom:122px!important}');
fs.writeFileSync('shell.html',html);fs.writeFileSync('dist/index.html',html);
console.log('Aerial layout revised');
