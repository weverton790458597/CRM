/* Aba "Instagram em massa". Usa do app.js: CANAIS_DINAMICOS, getCreds, uploadVideo, escHtmlIG, setMsg */
(function(){
const LIMITE=2200, $=id=>document.getElementById(id), fila=[];
let seq=0, ativos=0, disparando=false; const espera=[];
const norm=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const conectado=id=>!!$(`st-ig-${id}`)?.classList.contains("ok");
const doCanal=id=>fila.filter(v=>v.canal===id);
const ordenar=(a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true,sensitivity:"base"});
const aviso=(t,e)=>setMsg(escHtmlIG(t),e);

/* nome do arquivo -> canal (vence o nome mais longo) */
function canalPorNome(nome){
  const n=norm(nome.replace(/\.[^.]+$/,""));let melhor=null,tam=0;
  CANAIS_DINAMICOS.forEach(c=>[c.id,c.nome].forEach(k=>{const x=norm(k);if(x&&x.length>tam&&n.includes(x)){melhor=c;tam=x.length;}}));
  return melhor;
}

/* horário automático: k-ésimo vídeo do canal */
function horarios(){return $("igm-horas").value.split(/[,; ]+/).filter(h=>/^([01]?\d|2[0-3]):[0-5]\d$/.test(h)).map(h=>h.padStart(5,"0")).sort();}
function quando(canal,k){
  const hs=horarios();if(!hs.length||!$("igm-inicio").value)return"";
  const i=CANAIS_DINAMICOS.findIndex(c=>c.id===canal), passo=Math.max(0,Number($("igm-intervalo").value)||0);
  const [a,m,d]=$("igm-inicio").value.split("-").map(Number), [h,min]=hs[k%hs.length].split(":").map(Number);
  const x=new Date(a,m-1,d+Math.floor(k/hs.length),h,min+i*passo), p=n=>String(n).padStart(2,"0");
  return `${x.getFullYear()}-${p(x.getMonth()+1)}-${p(x.getDate())}T${p(x.getHours())}:${p(x.getMinutes())}`;
}

const agendados=new Set(), pendentes={};
function livre(canal,v){
  if(!horarios().length||!$("igm-inicio").value)return"";
  for(let k=0;;k++){const q=quando(canal,k);if(!agendados.has(canal+q)&&!fila.some(o=>o!==v&&o.canal===canal&&o.quando===q))return q;}
}
function novo(file,canal){
  const v={id:++seq,canal,file,quando:"",manual:false,json:false,legenda:$("igm-legenda").value,url:null,status:"Na fila",tipo:""};
  v.quando=livre(canal,v);fila.push(v);enviar(v);
}
/* entrega as legendas do JSON ainda não usadas, na ordem dos nomes de arquivo */
function aplicarPendentes(){
  Object.entries(pendentes).forEach(([c,l])=>doCanal(c).sort((a,b)=>ordenar(a.file,b.file)).forEach(v=>{if(!v.json&&l.length){v.legenda=l.shift();v.json=true;}}));
}
function recalcular(todos){
  const lista=fila.filter(v=>todos||!v.manual).sort((a,b)=>ordenar(a.file,b.file));
  lista.forEach(v=>{v.quando="";v.manual=false;});lista.forEach(v=>v.quando=livre(v.canal,v));desenhar();
}

function adicionar(files){
  if(!CANAIS_DINAMICOS.length)return aviso("Espere os canais carregarem e tente de novo.",true);
  const todos=Array.from(files).sort(ordenar);
  todos.filter(f=>/\.json$/i.test(f.name)).forEach(importarJson);
  const videos=todos.filter(f=>f.type.startsWith("video/")||/\.(mp4|mov|mkv|avi|webm)$/i.test(f.name));
  if(!videos.length)return;
  const com=videos.map(f=>({f,c:canalPorNome(f.name)})).sort((a,b)=>!!b.c-!!a.c);
  let semNome=0;
  com.forEach(({f,c})=>{
    if(!c){
      const base=CANAIS_DINAMICOS.filter(x=>conectado(x.id));
      c=(base.length?base:CANAIS_DINAMICOS).reduce((a,b)=>doCanal(b.id).length<doCanal(a.id).length?b:a);semNome++;
    }
    novo(f,c.id);
  });
  aplicarPendentes();desenhar();
  aviso(`${videos.length} vídeo(s) distribuído(s).${semNome?` ${semNome} sem nome de canal no arquivo: confira onde caíram.`:""}`,semNome>0);
}

/* upload: no máximo 3 ao mesmo tempo */
function enviar(v){v.url=null;estado(v,"Na fila","");espera.push(v);proximo();}
async function proximo(){
  if(ativos>=3||!espera.length)return;
  const v=espera.shift();if(!fila.includes(v))return proximo();
  ativos++;estado(v,"Enviando…","");
  try{
    const unico=new File([v.file],`${Date.now()}_${v.id}_${v.file.name}`,{type:v.file.type||"video/mp4"});
    v.url=await uploadVideo(v.canal,unico);estado(v,"Enviado","ok");
  }catch(e){estado(v,`Falhou: ${e.message}`,"erro");}
  ativos--;proximo();
}
function estado(v,t,tipo){v.status=t;v.tipo=tipo;const el=$(`igm-st-${v.id}`);if(el){el.textContent=t;el.className="igm-st "+tipo;el.closest(".igm-item").querySelector("[data-acao=reenviar]").hidden=tipo!=="erro";}resumo();}

function problema(v){
  if(!conectado(v.canal))return"Instagram não conectado";
  if(!v.url)return v.tipo==="erro"?"Upload falhou":"Upload em andamento";
  if(!v.quando)return"Sem data e hora";
  if(new Date(v.quando)<=new Date())return"Data e hora no passado";
  if(!v.legenda.trim())return"Sem descrição";
  if(v.legenda.length>LIMITE)return`Descrição passa de ${LIMITE} caracteres`;
  if(fila.some(o=>o!==v&&o.canal===v.canal&&o.quando===v.quando))return"Horário repetido neste canal";
  return"";
}
function resumo(){
  let prontos=0;
  fila.forEach(v=>{const p=problema(v);if(!p)prontos++;const el=$(`igm-pb-${v.id}`);if(el)el.textContent=p;});
  $("igm-resumo").textContent=`${fila.length} vídeo(s), ${prontos} pronto(s), ${fila.length-prontos} com pendência`;
  $("igm-disparar").disabled=disparando||!prontos;
  $("igm-disparar").textContent=disparando?"Agendando…":`Agendar ${prontos} no Instagram`;
}

function desenhar(){
  $("igm-grid").innerHTML=CANAIS_DINAMICOS.map(c=>{
    const lista=doCanal(c.id).sort((a,b)=>a.quando.localeCompare(b.quando));
    return `<section class="igm-card" data-canal="${escHtmlIG(c.id)}"><header><strong>${escHtmlIG(c.nome)}</strong><span class="${conectado(c.id)?"ok":"erro"}">${conectado(c.id)?"IG conectado":"IG desconectado"}</span><em>${lista.length}</em></header>
    ${lista.map(v=>`<div class="igm-item" data-id="${v.id}"><div class="igm-nome"><span title="${escHtmlIG(v.file.name)}">${escHtmlIG(v.file.name)}</span><button data-acao="remover" aria-label="Remover vídeo">✕</button></div>
      <input type="datetime-local" data-campo="quando" value="${v.quando}">
      <textarea data-campo="legenda" rows="3" placeholder="Descrição deste vídeo">${escHtmlIG(v.legenda)}</textarea>
      <select data-campo="canal" aria-label="Mover para outro canal">${CANAIS_DINAMICOS.map(o=>`<option value="${escHtmlIG(o.id)}"${o.id===v.canal?" selected":""}>${escHtmlIG(o.nome)}</option>`).join("")}</select>
      <div><span id="igm-st-${v.id}" class="igm-st ${v.tipo}">${escHtmlIG(v.status)}</span> <button data-acao="reenviar"${v.tipo==="erro"?"":" hidden"}>Tentar de novo</button></div>
      <div id="igm-pb-${v.id}" class="igm-st erro"></div></div>`).join("")||'<p class="igm-vazio">Solte vídeos aqui para este canal.</p>'}</section>`;
  }).join("");
  resumo();
}

/* JSON: [{"canal":"x","legendas":["1º vídeo","2º vídeo"]}] */
async function importarJson(file){
  try{
    const d=JSON.parse(await file.text()),novas={},fora=[];let n=0;
    (Array.isArray(d)?d:[d]).forEach(item=>{
      const c=CANAIS_DINAMICOS.find(c=>[c.id,c.nome].some(k=>norm(k)===norm(item.canal||"")));
      if(!c)return fora.push(item.canal||"(sem canal)");
      const l=[].concat(item.legendas??item.titulos??item.legenda??item.titulo??[]).filter(t=>typeof t==="string");
      (novas[c.id]??=[]).push(...l);n+=l.length;
    });
    Object.entries(novas).forEach(([c,l])=>{pendentes[c]=l;doCanal(c).forEach(v=>v.json=false);});
    aplicarPendentes();desenhar();
    aviso(`${n} legenda(s) lida(s).${fora.length?` Canais não encontrados: ${fora.join(", ")}.`:""}`,!n||fora.length>0);
  }catch(e){aviso("JSON inválido: "+e.message,true);}
}

async function disparar(){
  const prontos=fila.filter(v=>!problema(v));
  if(disparando||!prontos.length)return;
  if(!confirm(`Agendar ${prontos.length} vídeo(s) no Instagram? Os que têm pendência ficam na tela.`))return;
  disparando=true;resumo();
  const{url,key}=getCreds();let ok=0,falhas=0;
  for(const v of prontos){
    if(!fila.includes(v)||problema(v))continue;
    try{
      const t=v.legenda.trim();
      const r=await fetch(`${url.replace(/\/$/,"")}/rest/v1/posts_agendados`,{method:"POST",headers:{"Content-Type":"application/json",apikey:key,Authorization:`Bearer ${key}`,Prefer:"return=minimal"},
        body:JSON.stringify({canal_id:v.canal,video_url:v.url,titulo:{youtube:t,instagram:t,tiktok:t},plataformas:["instagram"],agendado_para:new Date(v.quando).toISOString(),status:"pendente"})});
      if(!r.ok)throw new Error(`HTTP ${r.status}: ${await r.text()}`);
      agendados.add(v.canal+v.quando);fila.splice(fila.indexOf(v),1);ok++;document.querySelector(`.igm-item[data-id="${v.id}"]`)?.remove();resumo();
    }catch(e){estado(v,`Erro ao agendar: ${e.message}`,"erro");falhas++;}
  }
  disparando=false;desenhar();aviso(`${ok} agendado(s)${falhas?`, ${falhas} com erro`:""}.`,falhas>0);
}

function abrir(ig){
  document.body.classList.toggle("modo-ig",ig);
  $("tab-geral").setAttribute("aria-selected",!ig);$("tab-ig").setAttribute("aria-selected",ig);
  if(ig)desenhar();
}

const amanha=new Date(Date.now()+864e5);
$("igm-inicio").value=new Date(amanha-amanha.getTimezoneOffset()*6e4).toISOString().slice(0,10);
$("tab-geral").onclick=()=>abrir(false);$("tab-ig").onclick=()=>abrir(true);
$("igm-add").onclick=()=>$("igm-files").click();
$("igm-files").onchange=e=>{adicionar(e.target.files);e.target.value="";};
$("igm-disparar").onclick=disparar;
$("igm-atualizar").onclick=async()=>{await testarConexaoSupabase();desenhar();};
$("igm-reaplicar").onclick=()=>{
  if(!horarios().length)return aviso("Informe os horários no formato 11:00, 18:00.",true);
  if(!confirm("Recalcular data e hora de todos os vídeos? Ajustes manuais serão perdidos."))return;
  recalcular(true);
};
["igm-inicio","igm-horas","igm-intervalo"].forEach(i=>$(i).addEventListener("change",()=>recalcular(false)));
$("igm-preencher").onclick=()=>{const t=$("igm-legenda").value;fila.forEach(v=>{if(!v.legenda.trim())v.legenda=t;});desenhar();};
$("igm-limpar").onclick=()=>{if(confirm("Remover todos os vídeos desta aba?")){fila.length=0;espera.length=0;Object.keys(pendentes).forEach(k=>delete pendentes[k]);desenhar();}};

const grid=$("igm-grid"), item=e=>fila.find(v=>v.id===Number(e.target.closest(".igm-item")?.dataset.id));
grid.addEventListener("input",e=>{const v=item(e),k=e.target.dataset.campo;if(v&&k&&k!=="canal"){v[k]=e.target.value;if(k==="quando")v.manual=true;resumo();}});
grid.addEventListener("change",e=>{const v=item(e);if(v&&e.target.dataset.campo==="canal"){v.canal=e.target.value;v.manual=false;v.quando=livre(v.canal,v);enviar(v);desenhar();}});
grid.addEventListener("click",e=>{const v=item(e),a=e.target.dataset.acao;if(!v||!a)return;if(a==="remover"){fila.splice(fila.indexOf(v),1);desenhar();}else enviar(v);});

/* arrastar e soltar: intercepta antes da aba principal */
["dragenter","dragover","dragleave","drop"].forEach(tipo=>window.addEventListener(tipo,e=>{
  if(!document.body.classList.contains("modo-ig")||!e.dataTransfer?.types.includes("Files"))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(tipo!=="drop")return;
  const canal=e.target.closest?.(".igm-card")?.dataset.canal;
  if(!canal)return adicionar(e.dataTransfer.files);
  Array.from(e.dataTransfer.files).sort(ordenar).forEach(f=>{
    if(/\.json$/i.test(f.name))importarJson(f);
    else if(f.type.startsWith("video/")||/\.(mp4|mov|mkv|avi|webm)$/i.test(f.name))novo(f,canal);
  });
  aplicarPendentes();desenhar();
},true));
window.addEventListener("beforeunload",e=>{if(fila.length){e.preventDefault();e.returnValue="";}});
})();
