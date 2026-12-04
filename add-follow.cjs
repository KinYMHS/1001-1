const fs=require('fs');let app=fs.readFileSync('dist/app.js','utf8');
const code=String.raw`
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
function clearStudent(){setCameraMode('orbit');activeStudent=null;selectionRing.visible=false;document.querySelector('#studentCard').hidden=true;picker.value='';document.querySelector('.info>a').hidden=false;}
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
`;
app=app.replace('const data={',code+'\nconst data={');
app=app.replace('function focus(id){const d=data[id];','function focus(id){clearStudent();const d=data[id];');
app=app.replace("document.querySelector('#home').onclick=()=>{clearHighlight();", "document.querySelector('#home').onclick=()=>{clearStudent();clearHighlight();");
app=app.replace("document.querySelector('#top').onclick=()=>{clearHighlight();", "document.querySelector('#top').onclick=()=>{clearStudent();clearHighlight();");
app=app.replace("document.querySelector('#studentsView').onclick=()=>{document", "document.querySelector('#studentsView').onclick=()=>{clearStudent();document");
const rs=app.indexOf('const raycaster=new THREE.Raycaster(),pointer=');const re=app.indexOf('let playing=false',rs);
app=app.slice(0,rs)+String.raw`const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();let down=null;const pressedPointers=new Set();
renderer.domElement.addEventListener('pointerdown',e=>{pressedPointers.add(e.pointerId);down=pressedPointers.size===1?[e.clientX,e.clientY]:null;});
renderer.domElement.addEventListener('pointercancel',e=>{pressedPointers.delete(e.pointerId);down=null;});
renderer.domElement.addEventListener('pointerup',e=>{pressedPointers.delete(e.pointerId);const origin=down;down=null;if(!origin||pressedPointers.size||Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>6)return;
 const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);
 const hits=raycaster.intersectObjects([...Object.values(groups),...students.filter(s=>s.root.visible).map(s=>s.root)],true);if(hits.length){let o=hits[0].object;while(o&&!o.userData.student&&!o.userData.id)o=o.parent;if(o?.userData.student)selectStudent(o.userData.student);else if(o&&data[o.userData.id])focus(o.userData.id);}
});
renderer.domElement.addEventListener('pointermove',e=>{if(e.buttons||cameraMode!=='orbit')return;const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects([...Object.values(groups),...students.map(s=>s.root)],true);let o=hits[0]?.object;while(o&&!o.userData.student&&!o.userData.id)o=o.parent;renderer.domElement.style.cursor=o?.userData.student?'pointer':'grab';});
`+app.slice(re);
app=app.replace('controls.update();for(const l of mapLabels)', "if(cameraMode==='orbit')controls.update();updateStudentCamera(dt);for(const l of mapLabels)");
// Data and camera state are initialized before the render loop starts.
fs.writeFileSync('dist/app.js',app);
let html=fs.readFileSync('shell.html','utf8');
html=html.replace('<a href="https://www.google.com/maps/search/',`<section id="studentCard" hidden><dl class="student-facts"><div><dt>年級</dt><dd id="studentGrade"></dd></div><div><dt>心情</dt><dd id="studentMood"></dd></div></dl><p class="fiction-note">姓名為化名，年級與心情皆為虛構資料。</p><div class="student-actions"><button id="followStudent" aria-pressed="false">跟隨</button><button id="firstPerson" aria-pressed="false">學生視角</button><button id="stopFollow" disabled>停止跟隨</button></div><p id="studentMode" role="status"></p></section><a href="https://www.google.com/maps/search/`);
html=html.replace('<button id="studentsView">近看學生</button>', '<button id="studentsView">近看學生</button><label class="student-picker"><span class="sr-only">選擇學生</span><select id="studentPicker"><option value="">選擇學生…</option></select></label>');
html=html.replace('</style>',String.raw`
[hidden]{display:none!important}.student-facts{margin:12px 0;display:grid;gap:10px}.student-facts>div{display:grid;grid-template-columns:40px 1fr;gap:10px}.student-facts dt{font-size:13px;color:#678578}.student-facts dd{margin:0;font-size:14px;font-weight:600}.fiction-note{font-size:12px!important;color:#798b81!important}.student-actions{display:flex;gap:6px;flex-wrap:wrap;margin:14px 0 8px}.student-actions button{background:#e9f0ec;color:#245b49;border:1px solid #cad9cf;padding:8px 12px;border-radius:8px;font-size:14px}.student-actions button[aria-pressed=true]{background:#245b49;color:white}.student-actions button:disabled{opacity:.4;cursor:default}#studentMode{font-size:12px;color:#527664}.student-picker{display:flex;align-items:center}.student-picker select{background:#edf3ef;color:#315a4b;border:0;padding:11px 28px 11px 12px;border-radius:8px;font:inherit;font-size:14px;max-width:210px;appearance:none;background-image:linear-gradient(45deg,transparent 50%,#527664 50%),linear-gradient(135deg,#527664 50%,transparent 50%);background-position:calc(100% - 16px) 50%,calc(100% - 11px) 50%;background-size:5px 5px;background-repeat:no-repeat}.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}.student-camera .intro,.student-camera .places,.student-camera .legend,.student-camera .compass{display:none}.student-camera .info{background:#fffffff0}.info{max-height:calc(100vh - 185px);overflow-y:auto}@media(max-width:760px){.student-picker select{font-size:12px;max-width:175px;padding-top:8px;padding-bottom:8px}.info:has(#studentCard:not([hidden])){width:min(300px,calc(100vw - 32px));max-height:52vh;bottom:154px!important}.student-camera .hint{display:none}}
</style>`);
html=html.replace('24 位學生・校園自由漫步</div>', '點選學生・查看資料與跟隨視角</div>');
fs.writeFileSync('shell.html',html);fs.writeFileSync('dist/index.html',html);
