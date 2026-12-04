const fs=require('fs');
let lib=fs.readFileSync('dist/three.module.js','utf8');
lib=lib.replace(/export \{([^}]+)\};?\s*$/,(_,names)=>'return {'+names.split(',').map(n=>{let p=n.trim().split(/\s+as\s+/);return p.length===2?p[1]+':'+p[0]:p[0]}).join(',')+'};');
let orbit=fs.readFileSync('dist/OrbitControls.js','utf8').replace(/import \{([^}]+)\} from 'three';/, 'const {$1}=THREE;').replace(/export \{ OrbitControls \};?/,'return OrbitControls;');
let app=fs.readFileSync('dist/app.js','utf8').replace(/^import .*;\r?\n/gm,'');
let html=fs.readFileSync('dist/index.html','utf8');
if(!html.includes('type="importmap"'))html=fs.readFileSync('shell.html','utf8');else fs.writeFileSync('shell.html',html);
const script='const THREE=(()=>{'+lib+'})();\nconst OrbitControls=(()=>{'+orbit+'})();\n'+app;
html=html.replace(/<script type="importmap">[\s\S]*?<\/script>\s*<script type="module" src=".\/app.js"><\/script>/,()=>'<script>'+script.replace(/<\/script/gi,'<\\/script')+'</script>');
fs.writeFileSync('dist/index.html',html);
fs.writeFileSync('dist/standalone-check.js',script);
console.log('Standalone index.html created');

