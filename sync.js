import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js';
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js';
import {getFirestore,doc,onSnapshot,runTransaction} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js';

const app=initializeApp({
  apiKey:"AIzaSyAvFABob-01WovGAYl1CMSMm9q392STnTY",
  authDomain:"planner-2e27f.firebaseapp.com",
  projectId:"planner-2e27f",
  storageBucket:"planner-2e27f.firebasestorage.app",
  messagingSenderId:"255413179056",
  appId:"1:255413179056:web:878c496055fe1264bf6175"
});
const auth=getAuth(app),db=getFirestore(app);
let user=null,ref=null,off=null,pronto=false,status='';
const ler=()=>{try{return JSON.parse(localStorage.getItem('plannerSync'))||{}}catch(e){return {}}};
const marca=j=>{try{localStorage.setItem('plannerSync',JSON.stringify({uid:user.uid,base:j}))}catch(e){}};
function mostra(t){status=t;const el=document.querySelector('#st');if(el)el.textContent=t}

// ===== Juntar dados: base (última sincronização) + este aparelho + nuvem =====
const canon=v=>JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).sort()):x);
const igual=(a,b)=>canon(a)===canon(b);
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const POSICAO=['week','wk','names','lemb']; // listas em que a posição importa
function porChave(a){
  const m=new Map(),n={};
  for(const x of a){
    const k=typeof x!=='object'?String(x):x.id?x.id:Array.isArray(x)?x[0]:[x.t,x.n,x.h,x.d&&x.v!=null?x.d+x.v:''].join('|');
    n[k]=(n[k]||0)+1;m.set(k+'#'+n[k],x);
  }
  return m;
}
function junta(b,l,r,c=[]){
  if(igual(l,r))return l;
  if(b!==undefined){if(igual(l,b))return r;if(igual(r,b))return l}
  if(l===undefined)return r;
  if(r===undefined)return l;
  // dinheiro e água: soma o que cada lado mudou
  if(b!==undefined&&typeof l==='number'&&typeof r==='number'&&['money','dep','ml'].includes(c[0]))
    return Math.round((l+r-b)*100)/100;
  if(c[0]==='sleep'&&c.length===2)return l;
  if(Array.isArray(l)&&Array.isArray(r)){
    if(c.length===1&&POSICAO.includes(c[0]))return l.map((x,i)=>junta(b?.[i],x,r[i],[...c,i]));
    const B=porChave(b||[]),L=porChave(l),R=porChave(r),saida=[];
    for(const k of new Set([...L.keys(),...R.keys()])){
      const x=L.get(k),y=R.get(k),z=B.get(k);
      if(x!==undefined&&y!==undefined)saida.push(junta(z,x,y,[...c,k]));
      else{const v=x!==undefined?x:y;if(z===undefined||!igual(v,z))saida.push(v)} // apagado de um lado sai
    }
    return saida;
  }
  if(obj(l)&&obj(r)){
    const o={};
    for(const k of new Set([...Object.keys(l),...Object.keys(r)])){
      let z=b?.[k];if(z===undefined&&obj(b)&&(c[0]==='ml'||c[0]==='dep'))z=0; // dia/mês novo parte do zero
      const v=junta(z,l[k],r[k],[...c,k]);
      if(v!==undefined)o[k]=v;
    }
    return o;
  }
  // primeira vez (sem base): vale a nuvem, menos se ela estiver vazia. Depois: vale este aparelho
  return b===undefined&&r!==''&&r!==0?r:l;
}
const copia=()=>JSON.parse(JSON.stringify(S));
function aplica(o){
  if(igual(o,S))return;
  localStorage.setItem('plannerAntes',JSON.stringify(S));
  Object.assign(S,o);if(S.money<0)S.money=0;save();
  document.querySelector('#ini')?.remove();if(S.cad)document.querySelector('#cad')?.remove();
  if(!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))draw();
}
const valida=o=>Array.isArray(o.wk)&&Array.isArray(o.week);

let enviando=false;
async function envia(){
  if(!user||!pronto||enviando)return;
  const inicio=copia(),m=ler(),base=m.uid===user.uid&&m.base?JSON.parse(m.base):undefined;
  if(base&&igual(inicio,base))return;
  enviando=true;mostra('Enviando…');
  try{
    // transação: lê a nuvem na hora de gravar, pra um aparelho não apagar o outro
    const novo=await runTransaction(db,async t=>{
      const snap=await t.get(ref),o=snap.exists()?junta(base,inicio,JSON.parse(snap.data().json)):inicio;
      t.set(ref,{json:JSON.stringify(o),t:Date.now()});return o;
    });
    aplica(junta(inicio,copia(),novo));marca(JSON.stringify(novo));mostra('Sincronizado');
  }catch(e){mostra('Não consegui salvar na nuvem')}
  enviando=false;
}
function recebe(snap){
  if(snap.metadata.fromCache||snap.metadata.hasPendingWrites)return;
  if(!snap.exists()){pronto=true;envia();return}
  try{
    const r=snap.data().json,nuvem=JSON.parse(r),m=ler();
    if(!valida(nuvem))return;
    const outraConta=m.uid&&m.uid!==user.uid;
    const base=!outraConta&&m.base?JSON.parse(m.base):undefined;
    pronto=true;
    if(outraConta){
      if(confirm('Outra conta entrou neste aparelho.\n\nOK: usar os dados desta conta\nCancelar: copiar os do aparelho para ela'))aplica(nuvem);
    }else aplica(!base&&!S.cad?nuvem:junta(base,copia(),nuvem));
    marca(r);mostra('Sincronizado');
    if(!igual(S,nuvem))envia();
  }catch(e){mostra('Cópia da nuvem com defeito')}
}
onAuthStateChanged(auth,u=>{
  off?.();off=null;user=u;pronto=false;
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
