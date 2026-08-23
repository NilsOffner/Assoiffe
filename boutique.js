import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const $=id=>document.getElementById(id);
const REDUCE=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ASSET_V='4';

const PACKS={ 6:{price:9.90}, 12:{price:17.90,save:'-10%'} };

const NUTRITION={
  energyKJ:60, energyKcal:14, fat:0, satFat:0, carbs:3.4, sugars:3.4, protein:0, salt:0, vitC:12, vitCpct:15
};

const FLAVORS=[
  { key:'mure-cassis', bg:'yellow', swatch:'#2947B8',
    glb:'SOIF Canette 3D/Mûre Cassis web.glb', face:'SOIF Visages/Mure Cassis.svg',
    title:'Mûre Cassis',
    text:"Noire de caractère, jamais sucrée pour de faux. Le cassis qui mord, la mûre qui insiste.",
    ingredients:"Eau gazéifiée (89 %), jus de mûre (6 %), jus de cassis (3 %), extrait de citron (1 %), vitamine C (1 %)." },
  { key:'fraise-grenade', bg:'red', swatch:'#F0442C',
    glb:'SOIF Canette 3D/Fraise Grenade web.glb', face:'SOIF Visages/Fraise Grenade.svg',
    title:'Fraise Grenade',
    text:"Le duo qui ne fait pas semblant. Fraise franche devant, grenade qui pique derrière.",
    ingredients:"Eau gazéifiée (88 %), jus de fraise (6 %), jus de grenade (4 %), extrait de citron (1 %), vitamine C (1 %)." },
  { key:'ananas-orange', bg:'yellow', swatch:'#F3903F',
    glb:'SOIF Canette 3D/Ananas Orange web.glb', face:'SOIF Visages/Ananas Orange.svg',
    title:'Ananas Orange',
    text:"Du soleil qui pétille. Ananas tranchant, orange qui réveille, le combo qui ne dort jamais.",
    ingredients:"Eau gazéifiée (87 %), jus d'ananas (7 %), jus d'orange (4 %), extrait de citron (1 %), vitamine C (1 %)." },
  { key:'litchi-framboise', bg:'red', swatch:'#F16A86',
    glb:'SOIF Canette 3D/Litchi Framboise web.glb', face:'SOIF Visages/Litchi Framboise.svg',
    title:'Litchi Framboise',
    text:"Douce mais pas dupe. Litchi qui susurre, framboise qui griffe au bon moment.",
    ingredients:"Eau gazéifiée (86 %), jus de litchi (7 %), jus de framboise (5 %), extrait de citron (1 %), vitamine C (1 %)." },
];

const fmt=n=>n.toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';

/* ---------- État ---------- */
let flavorIdx=0, pack=6, qty=1;

/* ---------- Sélecteur de parfum (pastilles) ---------- */
const picker=$('flavorPicker');
picker.innerHTML=FLAVORS.map((f,i)=>
  `<button class="flavor-swatch${i===0?' active':''}" style="background:${f.swatch}" data-i="${i}" aria-label="${f.title}"></button>`
).join('');
[...picker.children].forEach(btn=>btn.addEventListener('click',()=>selectFlavor(+btn.dataset.i)));

/* ---------- Packs ---------- */
const packEls=[...document.querySelectorAll('.pack-option')];
packEls.forEach(btn=>btn.addEventListener('click',()=>{ pack=+btn.dataset.pack; syncPack(); syncCta(); }));
function syncPack(){ packEls.forEach(b=>b.classList.toggle('active', +b.dataset.pack===pack)); }

/* ---------- Stepper quantité ---------- */
const qtyValue=$('qtyValue');
const QTY_MIN=1, QTY_MAX=20;
$('qtyMinus').addEventListener('click',()=>{ qty=Math.max(QTY_MIN,qty-1); syncQty(); syncCta(); });
$('qtyPlus').addEventListener('click',()=>{ qty=Math.min(QTY_MAX,qty+1); syncQty(); syncCta(); });
function syncQty(){ qtyValue.textContent=qty; }

/* ---------- CTA / prix ---------- */
const shopCta=$('shopCta'), shopCtaLabel=$('shopCtaLabel'), shopCtaPrice=$('shopCtaPrice');
let confirmTimer=null;
function syncCta(){
  const total=PACKS[pack].price*qty;
  shopCtaPrice.textContent=fmt(total);
  shopCtaLabel.textContent=`J'embarque ${qty} pack${qty>1?'s':''} de ${pack}`;
}
shopCta.addEventListener('click',()=>{
  shopCta.classList.add('confirmed');
  shopCtaLabel.textContent='Dans la caisse ✓';
  clearTimeout(confirmTimer);
  confirmTimer=setTimeout(()=>{ shopCta.classList.remove('confirmed'); syncCta(); },1800);
});

/* ---------- Ingrédients / valeurs nutritionnelles ---------- */
const shopInfo=$('shopInfo'), infoIngredients=$('infoIngredients'), nutriTable=$('nutriTable');
nutriTable.innerHTML=`
  <tr><td>Énergie</td><td>${NUTRITION.energyKJ} kJ / ${NUTRITION.energyKcal} kcal</td></tr>
  <tr><td>Matières grasses</td><td>${NUTRITION.fat} g</td></tr>
  <tr class="nutri-sub"><td>dont acides gras saturés</td><td>${NUTRITION.satFat} g</td></tr>
  <tr><td>Glucides</td><td>${NUTRITION.carbs} g</td></tr>
  <tr class="nutri-sub"><td>dont sucres</td><td>${NUTRITION.sugars} g</td></tr>
  <tr><td>Protéines</td><td>${NUTRITION.protein} g</td></tr>
  <tr><td>Sel</td><td>${NUTRITION.salt} g</td></tr>
  <tr><td>Vitamine C</td><td>${NUTRITION.vitC} mg (${NUTRITION.vitCpct} % AR*)</td></tr>
`;

/* ---------- Visage (filigrane recoloré) ---------- */
const shopFace=$('shopFace');
async function loadFace(idx){
  const f=FLAVORS[idx];
  try{
    const raw=await (await fetch(encodeURI(f.face)+'?v='+ASSET_V)).text();
    shopFace.innerHTML=raw.replace(/fill="#[0-9A-Fa-f]{3,6}"/g,'fill="currentColor"');
  }catch(e){ /* pas bloquant */ }
}

/* ---------- Applique le parfum sélectionné à toute la page ---------- */
const shopFlavorTitle=$('shopFlavorTitle'), shopFlavorText=$('shopFlavorText');
function selectFlavor(idx){
  flavorIdx=idx; const f=FLAVORS[idx];
  const isRed=f.bg==='red';
  shopInfo.classList.toggle('bg-red',isRed);
  shopFlavorTitle.textContent=f.title;
  shopFlavorText.textContent=f.text;
  infoIngredients.textContent=f.ingredients;
  loadFace(idx);
  [...picker.children].forEach((b,i)=>b.classList.toggle('active',i===idx));
  pivots.forEach((pv,i)=>{ if(pv) pv.visible=(i===idx); });
}

syncPack(); syncQty(); syncCta();

/* ==================== Visionneuse 3D ==================== */
const shopCanvas=$('shopCanvas'), shopLoading=$('shopLoading');

const renderer=new THREE.WebGLRenderer({antialias:true, alpha:true, powerPreference:'high-performance'});
renderer.setClearColor(0x000000,0); renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.0;
shopCanvas.appendChild(renderer.domElement);
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(30,1,0.01,100); camera.position.set(0,0,6);

// Environnement studio fait main : jamais de zone noire (contrairement à une salle avec des
// pans non éclairés), avec deux "softbox" lumineux pour des reflets nets sur le métal.
function makeStudioEnv(){
  const s=new THREE.Scene();
  const geo=new THREE.SphereGeometry(60,48,48);
  const top=new THREE.Color(0xfff6e2), mid=new THREE.Color(0xe9eaec), bottom=new THREE.Color(0xc7cad0);
  const pos=geo.attributes.position, colors=new Float32Array(pos.count*3);
  const c=new THREE.Color();
  for(let i=0;i<pos.count;i++){
    const t=(pos.getY(i)+60)/120;
    c.copy(t>0.5 ? mid.clone().lerp(top,(t-0.5)*2) : bottom.clone().lerp(mid,t*2));
    colors[i*3]=c.r; colors[i*3+1]=c.g; colors[i*3+2]=c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors,3));
  s.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({vertexColors:true, side:THREE.BackSide})));
  const softbox=(x,y,z,w,h,intensity)=>{
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshBasicMaterial({color:0xffffff, side:THREE.BackSide, toneMapped:false}));
    m.material.color.multiplyScalar(intensity);
    m.position.set(x,y,z); m.lookAt(0,0,0);
    s.add(m);
  };
  softbox(-22,18,-30, 26,34, 3.2);
  softbox(24,10,-26, 20,28, 2.2);
  softbox(0,-14,-30, 34,14, 1.4);
  return s;
}
const pmrem=new THREE.PMREMGenerator(renderer);
scene.environment=pmrem.fromScene(makeStudioEnv(),0).texture;
scene.add(new THREE.HemisphereLight(0xffffff,0x6a6f78,1.0));
const key=new THREE.DirectionalLight(0xffffff,0.5); key.position.set(3,4,5); scene.add(key);
const fill=new THREE.DirectionalLight(0xffffff,0.3); fill.position.set(-2,-3,4); scene.add(fill);

const pivots=[]; let modelSize=new THREE.Vector3(1,1,1);
let loadedCount=0;
const loader=new GLTFLoader();
FLAVORS.forEach((f,i)=>{
  const pivot=new THREE.Group(); pivot.visible=(i===0); pivot.rotation.y=-0.45; scene.add(pivot); pivots[i]=pivot;
  loader.load(encodeURI(f.glb)+'?v='+ASSET_V,(gltf)=>{
    const model=gltf.scene;
    const rawSize=new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
    const target=1.7, scale=target/Math.max(rawSize.y,0.001);
    model.scale.setScalar(scale);
    model.updateMatrixWorld(true);
    const box=new THREE.Box3().setFromObject(model), center=box.getCenter(new THREE.Vector3());
    model.position.sub(center);
    pivot.add(model);
    if(i===0) modelSize=box.getSize(new THREE.Vector3());
    loadedCount++;
    if(loadedCount===FLAVORS.length){ shopLoading.classList.add('hidden'); fit(); }
  },undefined,(err)=>{ showErr("glTF canette: "+(err&&err.message?err.message:err)); loadedCount++; });
});

function fit(){
  const w=shopCanvas.clientWidth,h=shopCanvas.clientHeight; if(!w||!h) return;
  renderer.setSize(w,h); camera.aspect=w/h;
  const fov=camera.fov*Math.PI/180;
  const dH=(modelSize.y*1.85/2)/Math.tan(fov/2);
  camera.position.z=dH; camera.position.x=0; camera.position.y=0;
  camera.updateProjectionMatrix();
}
addEventListener('resize',fit); fit();

// Rotation lente et continue à l'arrêt, prise en main directe au clic-glisser sinon.
let rotY=-0.45;
const AUTO_SPEED=REDUCE?0:0.0035, DRAG_SENS=0.012;
let dragging=false, lastPointerX=0;

shopCanvas.addEventListener('pointerdown',e=>{
  dragging=true; lastPointerX=e.clientX;
  shopCanvas.setPointerCapture(e.pointerId);
});
shopCanvas.addEventListener('pointermove',e=>{
  if(!dragging) return;
  rotY+=(e.clientX-lastPointerX)*DRAG_SENS;
  lastPointerX=e.clientX;
});
const endDrag=()=>{ dragging=false; };
shopCanvas.addEventListener('pointerup',endDrag);
shopCanvas.addEventListener('pointercancel',endDrag);

let shopVisible=false;
new IntersectionObserver(([e])=>{shopVisible=e.isIntersecting;},{rootMargin:'20% 0px'}).observe(shopCanvas);

(function loop(){
  requestAnimationFrame(loop);
  if(!shopVisible) return;
  if(!dragging) rotY+=AUTO_SPEED;
  const active=pivots[flavorIdx];
  if(active) active.rotation.y=rotY;
  renderer.render(scene,camera);
})();

function showErr(m){var e=document.getElementById('msg');if(e){e.innerHTML="⚠︎ "+String(m);e.classList.add('show');}}

selectFlavor(0);
