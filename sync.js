import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js';
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js';
import {getFirestore,doc,setDoc,onSnapshot} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js';

const app=initializeApp({
  apiKey:"AIzaSyAvFABob-01WovGAYl1CMSMm9q392STnTY",
  authDomain:"planner-2e27f.firebaseapp.com",
  projectId:"planner-2e27f",
  storageBucket:"planner-2e27f.firebasestorage.app",
  messagingSenderId:"255413179056",
  appId:"1:255413179056:web:878c496055fe1264bf6175"
});
const auth=getAuth(app),db=getFirestore(app);
let user=null,ref=null,off=null,pronto=false,enviado=null,status='';
const ler=()=>{try{return JSON.parse(localStorage.getItem('plannerSync'))||{}}catch(e){return {}}};
const marca=j=>{try{localStorage.setItem('plannerSync',JSON.stringify({uid:user.uid,base:j}))}catch(e){}};
function mostra(t){status=t;const el=document.querySelector('#st');if(el)el.textContent=t}

async function envia(){
  if(!user||!pronto)return;
  const j=JSON.stringify(S);
  if(j===enviado||j===ler().base){return}
  enviado=j;mostra('Enviando…');
  try{await setDoc(ref,{json:j,t:Date.now()});marca(j);mostra('Sincronizado')}
  catch(e){enviado=null;mostra('Não consegui salvar na nuvem')}
}
function aplica(r){
  try{
    const o=JSON.parse(r);if(!Array.isArray(o.wk)||!Array.isArray(o.week))return;
    localStorage.setItem('plannerAntes',JSON.stringify(S));
    Object.assign(S,o);save();marca(JSON.stringify(S));
    document.querySelector('#ini')?.remove();if(S.cad)document.querySelector('#cad')?.remove();
    if(!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))draw();
  }catch(e){mostra('Cópia da nuvem com defeito')}
}
function recebe(snap){
  if(snap.metadata.fromCache||snap.metadata.hasPendingWrites)return;
  if(!snap.exists()){pronto=true;envia();return}
  const r=snap.data().json,local=JSON.stringify(S),m=ler(),base=m.uid===user.uid?m.base:null;
  pronto=true;
  if(r===local){marca(r);mostra('Sincronizado');return}
  if(local===base||(!base&&!S.cad)){aplica(r);mostra('Sincronizado')}
  else if(r===base){envia()}
  else if(confirm('Os dados deste aparelho e os da nuvem são diferentes.\n\nOK: usar os da NUVEM\nCancelar: usar os DESTE APARELHO')){aplica(r);mostra('Sincronizado')}
  else{marca(r);enviado=null;envia()}
}
onAuthStateChanged(auth,u=>{
  off?.();off=null;user=u;pronto=false;enviado=null;
  if(u){ref=doc(db,'planners',u.uid);mostra('Conectando…');off=onSnapshot(ref,{includeMetadataChanges:true},recebe,()=>mostra('Sem acesso à nuvem. Confira as regras.'))}
  else mostra('');
  draw();
});
setInterval(envia,3000);
window.sairDaNuvem=async()=>{if(!user)return;await envia();await signOut(auth)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)envia()});

const base=draw;
draw=()=>{base();if(tab!='Mais')return;
  document.querySelector('#app h1').insertAdjacentHTML('afterend',`<h2>Sincronização</h2><div class="box"><p>${user?'Conectado: '+esc(user.email||''):'Entre para usar os mesmos dados no celular e no PC.'}</p><p id="st">${status}</p><p><button class="p" data-nuvem="${user?'sair':'entrar'}">${user?'Sair':'Entrar com Google'}</button></p></div>`)};
new MutationObserver(()=>{const t=document.querySelector('#cad #tenho');if(t&&!user&&!document.querySelector('#cad [data-nuvem]'))t.insertAdjacentHTML('afterend','<p><button data-nuvem="entrar">Entrar com Google</button></p>')}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('click',async e=>{
  const a=e.target.closest('[data-nuvem]')?.dataset.nuvem;if(!a)return;
  if(a==='sair'){await envia();await signOut(auth);return}
  try{await signInWithPopup(auth,new GoogleAuthProvider())}
  catch(x){alert('Não consegui entrar: '+x.code)}
});
draw();
