(function(){var P=new URLSearchParams(window.location.search);if(!P.has("auth"))return;var R={tipo:P.get("auth"),search:window.location.search,entregue:false};window.__retornoOAuth=R;if(window.opener){try{if(R.tipo==="instagram_pending_map"){window.opener.postMessage({type:"instagram_pending_map",search:R.search},"*");}else if(typeof window.opener.testarConexaoSupabase==="function"){window.opener.testarConexaoSupabase();}else{window.opener.location.reload();}R.entregue=true;window.close();}catch(_){}}})();

let CANAIS_DINAMICOS = [];

const PLATAFORMAS=["youtube","instagram","tiktok"];
// TikTok ATIVO. Para desativar de novo, troque para false.
const TIKTOK_HABILITADO=true;
const REDES_BLOQUEADAS=TIKTOK_HABILITADO?[]:["tiktok"];
const REDES_ATIVAS=PLATAFORMAS.filter((p)=>!REDES_BLOQUEADAS.includes(p));
window.REDES_BLOQUEADAS=REDES_BLOQUEADAS;
const estadoCanais={};
const processandoAgendamento={};
const processandoExclusao={};
let processandoDisparoGlobal=false;
let draggingCanalId=null;
const PRESETS_HORARIO={1:"11:00",2:"18:00"};
const INTERVALO_MINUTOS=5;
let PRESET_ATIVO=Number(localStorage.getItem("preset_horario"))===2?2:1;

const CORES={info:"#22d3ee",ok:"#34d399",erro:"#fb7185",aviso:"#fbbf24"};
const ICONS={rocket:'<svg class="icon" viewBox="0 0 24 24"><path d="M12 2.5c2.6 2 4.2 5.1 4.2 8.6 0 2-.6 3.9-1.7 5.5l-2.5 3-2.5-3a9.4 9.4 0 0 1-1.7-5.5c0-3.5 1.6-6.6 4.2-8.6z"/><circle cx="12" cy="10.5" r="1.7"/><path d="M8.7 16.3L6 18l.6-3"/><path d="M15.3 16.3L18 18l-.6-3"/></svg>',camera:'<svg class="icon" viewBox="0 0 24 24"><path d="M4 8h3.2l1.8-2h6l1.8 2H20v11H4z"/><circle cx="12" cy="13.5" r="3.3"/></svg>',save:'<svg class="icon" viewBox="0 0 24 24"><path d="M4 4h12l4 4v12H4z"/><path d="M8 4v5h7V4"/><path d="M7 20v-7h10v7"/></svg>',film:'<svg class="icon icon-sm" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="7" y1="4" x2="7" y2="20"/><line x1="17" y1="4" x2="17" y2="20"/><line x1="3" y1="9" x2="7" y2="9"/><line x1="3" y1="15" x2="7" y2="15"/><line x1="17" y1="9" x2="21" y2="9"/><line x1="17" y1="15" x2="21" y2="15"/></svg>',link:'<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M9.5 14.5l5-5"/><path d="M8 11.5l-2 2a3 3 0 0 0 4.2 4.2l2-2"/><path d="M16 12.5l2-2a3 3 0 0 0-4.2-4.2l-2 2"/></svg>',paperclip:'<svg class="icon icon-lg icon-default" viewBox="0 0 24 24"><path d="M17.5 9L10 16.5a2.8 2.8 0 0 1-4-4L13.5 5a4.2 4.2 0 1 1 6 6L11 19.5a5.6 5.6 0 1 1-8-8"/></svg>',check:'<svg class="icon icon-lg icon-success" viewBox="0 0 24 24"><polyline points="4 12.5 9 17.5 20 6"/></svg>',checkCircle:'<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="8 12.5 11 15.5 16 9.5"/></svg>',xCircle:'<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/></svg>',alert:'<svg class="icon" viewBox="0 0 24 24"><path d="M12 3.5l9.5 16.5H2.5z"/><line x1="12" y1="9.5" x2="12" y2="14"/><circle cx="12" cy="16.8" r=".6" fill="currentColor" stroke="none"/></svg>',loader:'<svg class="icon icon-spin" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke-dasharray="40 16"/></svg>',grip:'<svg class="icon icon-sm" viewBox="0 0 24 24" fill="currentColor" stroke="none"><circle cx="8" cy="6" r="1.6"/><circle cx="16" cy="6" r="1.6"/><circle cx="8" cy="12" r="1.6"/><circle cx="16" cy="12" r="1.6"/><circle cx="8" cy="18" r="1.6"/><circle cx="16" cy="18" r="1.6"/></svg>'};
const ICONE_TIPO={info:ICONS.loader,ok:ICONS.checkCircle,erro:ICONS.xCircle,aviso:ICONS.alert};

function setMsg(text,isError=false){const el=document.getElementById("msg");if(!el)return;el.innerHTML=`${isError?ICONE_TIPO.erro:ICONE_TIPO.info}<span>${text}</span>`;el.style.color=isError?CORES.erro:CORES.info;}
function setCardStatus(canalId,text,tipo="info"){const el=document.getElementById(`card-status-${canalId}`);if(!el)return;if(!text){el.innerHTML="";return;}el.innerHTML=`${ICONE_TIPO[tipo]||ICONE_TIPO.info}<span>${text}</span>`;el.style.color=CORES[tipo]||CORES.info;}
const SUPA_PADRAO={url:"https://shqynpdnbgpxcxflufqq.supabase.co",key:"sb_publishable__EEWbxz15F1iCFognl72-g_ikd4hhmT",admin:"790458597"};
function getCreds(){return{url:localStorage.getItem("supa_url")||SUPA_PADRAO.url,key:localStorage.getItem("supa_key")||SUPA_PADRAO.key,admin:localStorage.getItem("admin_secret")||SUPA_PADRAO.admin};}
function obterDataPadrao(){const d=new Date();d.setDate(d.getDate()+1);const ano=d.getFullYear();const mes=String(d.getMonth()+1).padStart(2,"0");const dia=String(d.getDate()).padStart(2,"0");return `${ano}-${mes}-${dia}`;}
function iniciarRelogio(){const el=document.getElementById("liveClock");if(!el)return;const tick=()=>{el.textContent=new Date().toLocaleTimeString("pt-BR",{hour12:false});};tick();setInterval(tick,1000);}
function somarMinutos(hhmm,minutos){const[h,m]=hhmm.split(":").map(Number);let total=h*60+m+minutos;total=((total%1440)+1440)%1440;const H=String(Math.floor(total/60)).padStart(2,"0");const M=String(total%60).padStart(2,"0");return `${H}:${M}`;}

function renderizarTrilho(faixa,containerId){
  const el=document.getElementById(containerId);
  if(!el)return;
  const canaisDaFaixa=CANAIS_DINAMICOS.filter((c)=>c.faixa===faixa);
  el.innerHTML=canaisDaFaixa.map((c)=>`<div class="launch-beacon" title="${c.nome} agenda-se às ${c.horario}"><span class="beacon-time">${c.horario}</span><span class="beacon-dot"></span><span class="beacon-name">${c.nome}</span></div>`).join("");
}

function atualizarFaixasRange(){
  const calc=(faixa,elId)=>{
    const el=document.getElementById(elId);
    if(!el)return;
    const hrs=CANAIS_DINAMICOS.filter(c=>c.faixa===faixa&&c.horario&&c.horario!=="--:--").map(c=>c.horario).sort();
    if(hrs.length)el.textContent=`${hrs[0]} → ${hrs[hrs.length-1]}`;
  };
  calc("manha","range-manha");
  calc("noite","range-noite");
}

function gerarHTMLCard(c, dataPadrao) {
  const faixaTexto = c.faixa ? c.faixa.toUpperCase() : "SEM FAIXA";
  const horarioTexto = c.horario || "--:--";

  return `<div class="card" id="card-${c.id}" ondragover="handleDragOver(event,'${c.id}')" ondragleave="handleDragLeave(event,'${c.id}')" ondrop="handleDropCard(event,'${c.id}')">
    <div>
      <div class="card-header">
        <span class="drag-handle" draggable="true" title="Arraste para reordenar" ondragstart="handleDragStart(event,'${c.id}')" ondragend="handleDragEnd()">${ICONS.grip}</span>
        <span class="canal-titulo">${c.nome}</span>
        <div class="canal-badge-container">
          <span class="canal-faixa-badge">${faixaTexto}</span>
          <span class="canal-slot">${horarioTexto}</span>
        </div>
      </div>
      <div class="auth-buttons">
        <button class="btn-auth btn-yt" onclick="conectarPlataforma('${c.id}','youtube')">YT</button>
        <button class="btn-auth btn-ig" onclick="conectarPlataforma('${c.id}','instagram')">IG</button>
        <button class="btn-auth btn-tk" ${TIKTOK_HABILITADO?"":'disabled title="TikTok desativado" style="opacity:.35;cursor:not-allowed"'} onclick="conectarPlataforma('${c.id}','tiktok')">TK</button>
      </div>
      <div class="status">
        <span id="st-yt-${c.id}" class="err">YT</span>
        <span id="st-ig-${c.id}" class="err">IG</span>
        <span id="st-tk-${c.id}" class="err">TK</span>
      </div>
      <div class="plataformas-select">
        <label class="chk-plataforma"><input type="checkbox" id="chk-youtube-${c.id}" disabled onchange="atualizarPlataforma('${c.id}','youtube',this.checked)"> YT</label>
        <label class="chk-plataforma"><input type="checkbox" id="chk-instagram-${c.id}" disabled onchange="atualizarPlataforma('${c.id}','instagram',this.checked)"> IG</label>
        <label class="chk-plataforma" ${TIKTOK_HABILITADO?"":'title="TikTok desativado" style="opacity:.35"'}><input type="checkbox" id="chk-tiktok-${c.id}" disabled onchange="atualizarPlataforma('${c.id}','tiktok',this.checked)"> TK</label>
      </div>
      <div class="grupo-select">
        <span class="grupo-label">Dono</span>
        <select class="grupo-sel" id="grupo-${c.id}" onchange="window.definirGrupoCanal&&window.definirGrupoCanal('${c.id}',this.value)">
          <option value="meus"${(window.grupoDoCanal&&window.grupoDoCanal(c.id)==="mae")?"":" selected"}>Meus canais</option>
          <option value="mae"${(window.grupoDoCanal&&window.grupoDoCanal(c.id)==="mae")?" selected":""}>Canais da mãe</option>
        </select>
      </div>
      <div class="agendamento-select">
        <input type="date" class="input-data" id="data-${c.id}" value="${dataPadrao}" onchange="atualizarAgendamento('${c.id}')">
        <input type="time" class="input-hora" id="hora-${c.id}" value="${c.horario !== '--:--' ? c.horario : '00:00'}" onchange="atualizarAgendamento('${c.id}')">
      </div>
    </div>
    <div class="dropzone" id="dz-${c.id}" ondragover="event.preventDefault();event.stopPropagation();this.classList.add('over')" ondragleave="event.stopPropagation();this.classList.remove('over')" ondrop="tratarDropCard(event,'${c.id}')" onclick="document.getElementById('single-${c.id}').click()">
      <span class="dz-icon-wrap">${ICONS.paperclip}${ICONS.check}</span>
      <span class="dz-text" id="dz-text-${c.id}">Vídeo ou JSON</span>
      <div class="detalhes-meta" id="meta-${c.id}"></div>
      <input id="single-${c.id}" type="file" accept="video/*,.json" style="display:none" onchange="tratarSelecaoCard(this,'${c.id}')">
    </div>
    <div class="campos-texto">
      <div class="titulo-yt-wrap">
        <input type="text" class="input-titulo" id="titulo-youtube-${c.id}" placeholder="Título YouTube" oninput="atualizarTitulo('${c.id}','youtube',this.value)">
        <span class="contador-titulo-yt" id="contador-youtube-${c.id}">0/${LIMITE_TITULO_YOUTUBE}</span>
      </div>
      <input type="text" class="input-titulo" id="titulo-instagram-${c.id}" placeholder="Título Instagram" oninput="atualizarTitulo('${c.id}','instagram',this.value)">
      <input type="text" class="input-titulo" id="titulo-tiktok-${c.id}" placeholder="Título TikTok" oninput="atualizarTitulo('${c.id}','tiktok',this.value)">
    </div>

    <div style="display:flex; gap:8px; align-items:center;">
      <button id="btn-apagar-${c.id}" onclick="apagarCanalIndividual('${c.id}')" title="Excluir canal" aria-label="Excluir canal" style="background:transparent; border:none; color:#64748b; cursor:pointer; padding:8px; display:flex; align-items:center; justify-content:center; transition:color 0.2s;" onmouseover="this.style.color='#f87171'" onmouseout="this.style.color='#64748b'">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
      </button>
      <button class="btn-disparar-card" id="btn-agendar-${c.id}" onclick="agendarCanalIndividual('${c.id}')" style="flex:1;">${ICONS.rocket} Agendar Este Canal</button>
    </div>

    <div class="card-status" id="card-status-${c.id}"></div>
  </div>`;
}

async function carregarCanaisDoSupabase(){
  const{url,key}=getCreds();
  const gridManha=document.getElementById("grid-manha");
  const gridNoite=document.getElementById("grid-noite");

  if(!url||!key){
    const hint=`<div class="empty-hint">Configure a URL e a Key do Supabase para carregar os canais dinamicamente.</div>`;
    if(gridManha)gridManha.innerHTML=hint;
    if(gridNoite)gridNoite.innerHTML="";
    setMsg("Configure URL e Key do Supabase para carregar os canais.",true);
    return;
  }

  setMsg("Carregando canais do Supabase...");
  try{
    let res=await fetch(`${url.replace(/\/$/,"")}/rest/v1/conexoes_canais?select=*&order=horario.asc`,{
      headers:{apikey:key,Authorization:`Bearer ${key}`}
    });

    if(!res.ok) {
      res=await fetch(`${url.replace(/\/$/,"")}/rest/v1/conexoes_canais?select=*`,{
        headers:{apikey:key,Authorization:`Bearer ${key}`}
      });
    }

    if(!res.ok)throw new Error(`HTTP ${res.status}`);

    const rows=await res.json();
    const mapaCanais = {};

    (rows || []).forEach(r => {
      const slugCanal = (r.canal_id || r.canal || "").toString().trim().toLowerCase();
      if (!slugCanal) return;

      const nomeExibicao = (r.nome_canal || r.nome || r.title || slugCanal).toString().trim();

      let faixaCanal = (r.faixa || r.faixa_horario || "").toString().trim().toLowerCase();
      let horarioCanal = (r.horario || r.hora || r.horario_postagem || "").toString().trim();

      const faixaValida = !!(faixaCanal && faixaCanal !== "null");
      const horarioValido = !!(horarioCanal && horarioCanal !== "null" && horarioCanal !== "--:--");

      if (!mapaCanais[slugCanal]) {
        mapaCanais[slugCanal] = {
          id: slugCanal,
          nome: nomeExibicao,
          faixa: faixaValida ? faixaCanal : "manha",
          horario: horarioValido ? horarioCanal : "--:--",
          _faixaValida: faixaValida,
          _horarioValida: horarioValido,
          uuids: [],
          raw: r
        };
      } else {
        const alvo = mapaCanais[slugCanal];
        if (!alvo._faixaValida && faixaValida) {
          alvo.faixa = faixaCanal;
          alvo._faixaValida = true;
        }
        if (!alvo._horarioValida && horarioValido) {
          alvo.horario = horarioCanal;
          alvo._horarioValida = true;
        }
        if ((!alvo.nome || alvo.nome === slugCanal) && nomeExibicao && nomeExibicao !== slugCanal) {
          alvo.nome = nomeExibicao;
        }
      }

      if (r.id && !mapaCanais[slugCanal].uuids.includes(r.id)) {
        mapaCanais[slugCanal].uuids.push(r.id);
      }
    });

    CANAIS_DINAMICOS = Object.values(mapaCanais);
    CANAIS_DINAMICOS.forEach(c=>{c.faixa="manha";});
    CANAIS_DINAMICOS.forEach(c=>{c._syncedFaixa=c.faixa;c._syncedHorario=c.horario;});
    recalcularHorariosEmMemoria();

    if(gridManha)gridManha.innerHTML="";
    if(gridNoite)gridNoite.innerHTML="";

    const dataGlobalEl=document.getElementById("dataGlobal");
    const dataPadrao=obterDataPadrao();
    const dataGlobal=(dataGlobalEl&&dataGlobalEl.value)?dataGlobalEl.value:dataPadrao;
    if(dataGlobalEl&&!dataGlobalEl.value)dataGlobalEl.value=dataPadrao;

    let htmlManha="";
    let htmlNoite="";

    CANAIS_DINAMICOS.forEach((c)=>{
      const cardHTML = gerarHTMLCard(c, dataGlobal);
      if(c.faixa==="manha") htmlManha += cardHTML;
      else htmlNoite += cardHTML;
    });

    if(gridManha) gridManha.innerHTML = htmlManha;
    if(gridNoite) gridNoite.innerHTML = htmlNoite;

    CANAIS_DINAMICOS.forEach((c)=>{
      estadoCanais[c.id]={
        arquivo:null,
        videoUrl:null,
        titulo:{youtube:"",instagram:"",tiktok:""},
        plataformas:{youtube:false,instagram:false,tiktok:false},
        agendamento:""
      };
      atualizarAgendamento(c.id);
    });

    renderizarTrilho("manha","rail-manha");
    atualizarFaixasRange();
    atualizarSeletorPadrao();

    await testarConexaoSupabase();

    if(CANAIS_DINAMICOS.length===0) setMsg("Nenhum canal cadastrado.", true);
    else setMsg(`${CANAIS_DINAMICOS.length} canal(is) carregado(s) com sucesso!`);
    if(window.vzAtualizar)window.vzAtualizar();
  }catch(e){
    setMsg("Erro ao carregar canais: "+e.message,true);
    if(gridManha)gridManha.innerHTML=`<div class="empty-hint">Falha ao carregar canais: ${e.message}</div>`;
  }
}

function rerenderizarGrids(){
  const gridManha=document.getElementById("grid-manha");
  if(!gridManha)return;
  CANAIS_DINAMICOS.forEach(c=>{
    const cardEl=document.getElementById(`card-${c.id}`);
    if(!cardEl)return;
    const destino=gridManha;
    destino.appendChild(cardEl);
    const faixaBadge=cardEl.querySelector(".canal-faixa-badge");
    const slotBadge=cardEl.querySelector(".canal-slot");
    if(faixaBadge)faixaBadge.textContent=c.faixa.toUpperCase();
    if(slotBadge)slotBadge.textContent=c.horario||"--:--";
    const horaEl=document.getElementById(`hora-${c.id}`);
    if(horaEl){horaEl.value=c.horario&&c.horario!=="--:--"?c.horario:"00:00";atualizarAgendamento(c.id);}
  });
  renderizarTrilho("manha","rail-manha");
  atualizarFaixasRange();
  atualizarSeletorPadrao();
}

function horarioPadraoPorIndice(i){return somarMinutos(PRESETS_HORARIO[PRESET_ATIVO],i*INTERVALO_MINUTOS);}
function atualizarSeletorPadrao(){
  const n=(typeof CANAIS_DINAMICOS!=="undefined")?CANAIS_DINAMICOS.length:0;
  [1,2].forEach(p=>{
    const btn=document.getElementById(`hp-${p}`);
    if(!btn)return;
    const ini=PRESETS_HORARIO[p];
    const fim=n?somarMinutos(ini,(n-1)*INTERVALO_MINUTOS):ini;
    const sp=btn.querySelector("span");
    if(sp)sp.textContent=`${ini} → ${fim}`;
    btn.classList.toggle("ativo",p===PRESET_ATIVO);
  });
}
function aplicarHorarioPadrao(p){
  PRESET_ATIVO=Number(p)===2?2:1;
  try{localStorage.setItem("preset_horario",String(PRESET_ATIVO));}catch(_){}
  if(!CANAIS_DINAMICOS.length){atualizarSeletorPadrao();setMsg("Horário padrão escolhido. Nenhum canal carregado ainda.");return;}
  recalcularHorariosEmMemoria();
  rerenderizarGrids();
  const n=CANAIS_DINAMICOS.length;
  setMsg(`Horário padrão ${PRESET_ATIVO} aplicado: ${PRESETS_HORARIO[PRESET_ATIVO]} → ${horarioPadraoPorIndice(n-1)} (${n} canais, de ${INTERVALO_MINUTOS} em ${INTERVALO_MINUTOS} min).`);
}

function recalcularHorariosEmMemoria(){
  CANAIS_DINAMICOS.forEach((c,i)=>{
    c.horario=horarioPadraoPorIndice(i);
    c._horarioValida=true;
  });
}

async function atualizarFaixaHorarioCanal(canalId,faixa,horario){
  const{url,key}=getCreds();
  const res=await fetch(`${url.replace(/\/$/,"")}/rest/v1/conexoes_canais?canal_id=eq.${encodeURIComponent(canalId)}`,{
    method:"PATCH",
    headers:{"Content-Type":"application/json","apikey":key,"Authorization":`Bearer ${key}`,"Prefer":"return=minimal"},
    body:JSON.stringify({faixa,horario})
  });
  if(!res.ok){const t=await res.text();throw new Error(`HTTP ${res.status}: ${t}`);}
}

async function persistirCanaisAlterados(){
  const alterados=CANAIS_DINAMICOS.filter(c=>c.faixa!==c._syncedFaixa||c.horario!==c._syncedHorario);
  if(alterados.length===0)return{ok:0,falhas:0,total:0};
  let ok=0,falhas=0;
  for(const c of alterados){
    try{
      await atualizarFaixaHorarioCanal(c.id,c.faixa,c.horario);
      c._syncedFaixa=c.faixa;
      c._syncedHorario=c.horario;
      ok++;
    }catch(e){
      falhas++;
      console.error(`Erro ao sincronizar ${c.id}:`,e.message);
    }
  }
  return{ok,falhas,total:alterados.length};
}

async function aplicarReordenacao(){
  recalcularHorariosEmMemoria();
  rerenderizarGrids();
  setMsg("Sincronizando novos horários com o Supabase...");
  const r=await persistirCanaisAlterados();
  if(r.total===0){setMsg("Nenhuma mudança de horário detectada.");return;}
  setMsg(r.falhas===0?`Horários atualizados! ${r.ok} canal(is) sincronizado(s) com o Supabase.`:`Sincronizado parcialmente: ${r.ok} ok, ${r.falhas} com erro.`,r.falhas>0);
}

function handleDragStart(event,canalId){
  draggingCanalId=canalId;
  event.dataTransfer.effectAllowed="move";
  event.dataTransfer.setData("text/plain",canalId);
  const cardEl=document.getElementById(`card-${canalId}`);
  if(cardEl){
    cardEl.classList.add("dragging");
    try{event.dataTransfer.setDragImage(cardEl,cardEl.offsetWidth/2,20);}catch(_){}
  }
}

function handleDragEnd(){
  if(draggingCanalId){
    const cardEl=document.getElementById(`card-${draggingCanalId}`);
    if(cardEl)cardEl.classList.remove("dragging");
  }
  document.querySelectorAll(".card.drag-over-before,.card.drag-over-after").forEach(el=>el.classList.remove("drag-over-before","drag-over-after"));
  draggingCanalId=null;
}

function handleDragOver(event,targetId){
  if(!draggingCanalId||draggingCanalId===targetId)return;
  event.preventDefault();
  event.dataTransfer.dropEffect="move";
  const cardEl=document.getElementById(`card-${targetId}`);
  if(!cardEl)return;
  const rect=cardEl.getBoundingClientRect();
  const antes=(event.clientX-rect.left)<rect.width/2;
  cardEl.classList.toggle("drag-over-before",antes);
  cardEl.classList.toggle("drag-over-after",!antes);
}

function handleDragLeave(event,targetId){
  const cardEl=document.getElementById(`card-${targetId}`);
  if(cardEl&&!cardEl.contains(event.relatedTarget))cardEl.classList.remove("drag-over-before","drag-over-after");
}

async function handleDropCard(event,targetId){
  event.preventDefault();
  event.stopPropagation();
  const draggedId=event.dataTransfer.getData("text/plain")||draggingCanalId;
  const cardEl=document.getElementById(`card-${targetId}`);
  if(cardEl)cardEl.classList.remove("drag-over-before","drag-over-after");
  if(!draggedId||draggedId===targetId)return;
  const draggedCanal=CANAIS_DINAMICOS.find(c=>c.id===draggedId);
  const targetCanal=CANAIS_DINAMICOS.find(c=>c.id===targetId);
  if(!draggedCanal||!targetCanal)return;
  const rect=cardEl?cardEl.getBoundingClientRect():null;
  const inserirAntes=rect?(event.clientX-rect.left)<rect.width/2:true;
  const idxAtual=CANAIS_DINAMICOS.indexOf(draggedCanal);
  CANAIS_DINAMICOS.splice(idxAtual,1);
  let idxAlvo=CANAIS_DINAMICOS.indexOf(targetCanal);
  idxAlvo=inserirAntes?idxAlvo:idxAlvo+1;
  draggedCanal.faixa=targetCanal.faixa;
  CANAIS_DINAMICOS.splice(idxAlvo,0,draggedCanal);
  await aplicarReordenacao();
}

function attachGridDropHandlers(){
  ["grid-manha","grid-noite"].forEach(gridId=>{
    const el=document.getElementById(gridId);
    if(!el)return;
    el.addEventListener("dragover",(e)=>{
      if(!draggingCanalId||e.target!==el)return;
      e.preventDefault();
      e.dataTransfer.dropEffect="move";
    });
    el.addEventListener("drop",async(e)=>{
      if(!draggingCanalId||e.target!==el)return;
      e.preventDefault();
      const faixaAlvo=gridId==="grid-manha"?"manha":"noite";
      const draggedCanal=CANAIS_DINAMICOS.find(c=>c.id===draggingCanalId);
      if(!draggedCanal)return;
      const idxAtual=CANAIS_DINAMICOS.indexOf(draggedCanal);
      CANAIS_DINAMICOS.splice(idxAtual,1);
      draggedCanal.faixa=faixaAlvo;
      CANAIS_DINAMICOS.push(draggedCanal);
      await aplicarReordenacao();
    });
  });
}

function montarInterface(){
  const{url,key,admin}=getCreds();
  if(document.getElementById("supaUrl"))document.getElementById("supaUrl").value=url;
  if(document.getElementById("supaKey"))document.getElementById("supaKey").value=key;
  if(document.getElementById("adminSecret"))document.getElementById("adminSecret").value=admin;
  const dataGlobalEl=document.getElementById("dataGlobal");
  if(dataGlobalEl&&!dataGlobalEl.value)dataGlobalEl.value=obterDataPadrao();

  const overlay=document.getElementById("modal-canal");
  if(overlay)overlay.addEventListener("click",(e)=>{if(e.target===overlay)fecharModalCanal();});

  iniciarRelogio();
  inicializarGlobalDropzone();
  attachGridDropHandlers();

  carregarCanaisDoSupabase();
}

function salvarSupa(){const url=document.getElementById("supaUrl").value.trim();const key=document.getElementById("supaKey").value.trim();const admin=document.getElementById("adminSecret").value.trim();localStorage.setItem("supa_url",url);localStorage.setItem("supa_key",key);localStorage.setItem("admin_secret",admin);setMsg("Credenciais salvas!");}
function atualizarPlataforma(canalId,platform,checked){if(!estadoCanais[canalId])return;if(REDES_BLOQUEADAS.includes(platform))checked=false;estadoCanais[canalId].plataformas[platform]=checked;}
function atualizarTexto(canalId,campo,valor){if(!estadoCanais[canalId])return;estadoCanais[canalId][campo]=valor;}
const LIMITE_TITULO_YOUTUBE=100;
(function injetarEstiloContador(){
  const st=document.createElement("style");
  st.textContent=`.titulo-yt-wrap{position:relative;display:block;width:100%}
.titulo-yt-wrap .input-titulo{width:100%;box-sizing:border-box;padding-right:64px}
.contador-titulo-yt{position:absolute;right:10px;top:50%;transform:translateY(-50%);font-size:11px;font-family:'JetBrains Mono',monospace;opacity:.65;pointer-events:none}
.titulo-yt-wrap .input-titulo.titulo-excedido{border-color:#ef4444!important;background:rgba(239,68,68,.12)!important;color:#fca5a5!important;box-shadow:0 0 0 1px #ef4444}
.titulo-yt-wrap .contador-titulo-yt.excedido{color:#f87171;opacity:1;font-weight:700}`;
  document.head.appendChild(st);
})();
function atualizarContadorTituloYT(canalId){
  const inp=document.getElementById(`titulo-youtube-${canalId}`);
  const cont=document.getElementById(`contador-youtube-${canalId}`);
  if(!inp||!cont)return;
  const n=inp.value.length;
  const excedeu=n>LIMITE_TITULO_YOUTUBE;
  cont.textContent=excedeu?`${n}/${LIMITE_TITULO_YOUTUBE} (+${n-LIMITE_TITULO_YOUTUBE})`:`${n}/${LIMITE_TITULO_YOUTUBE}`;
  cont.classList.toggle("excedido",excedeu);
  inp.classList.toggle("titulo-excedido",excedeu);
  inp.title=excedeu?`Excede o limite do YouTube em ${n-LIMITE_TITULO_YOUTUBE} caractere(s)`:"";
}
function atualizarTitulo(canalId,plataforma,valor){if(!estadoCanais[canalId])return;if(!estadoCanais[canalId].titulo)estadoCanais[canalId].titulo={};estadoCanais[canalId].titulo[plataforma]=String(valor||"");if(plataforma==="youtube")atualizarContadorTituloYT(canalId);}
function temTitulo(st){if(!st||!st.titulo)return false;return PLATAFORMAS.some((p)=>typeof st.titulo[p]==="string"&&(st.titulo[p]||"").trim()!=="");}

function atualizarAgendamento(canalId){
  const dataEl=document.getElementById(`data-${canalId}`);
  const horaEl=document.getElementById(`hora-${canalId}`);
  if(!dataEl||!horaEl||!estadoCanais[canalId])return;
  const data=dataEl.value;
  const hora=horaEl.value;
  if(data&&hora&&hora!=="--:--"){
    const[ano,mes,dia]=data.split("-").map(Number);
    const[h,m]=hora.split(":").map(Number);
    const dataLocal=new Date(ano,mes-1,dia,h,m,0);
    estadoCanais[canalId].agendamento=dataLocal.toISOString();
  }else{
    estadoCanais[canalId].agendamento="";
  }
}

function aplicarDataATodos(){const dataGlobalEl=document.getElementById("dataGlobal");if(!dataGlobalEl||!dataGlobalEl.value){setMsg("Selecione uma data global antes de aplicar.",true);return;}CANAIS_DINAMICOS.forEach((c)=>{const dataEl=document.getElementById(`data-${c.id}`);if(dataEl){dataEl.value=dataGlobalEl.value;atualizarAgendamento(c.id);}});setMsg("Data aplicada a todos os canais!");}

function aplicarStatusConexao(canalId,platform,conectado){
  const cb=document.getElementById(`chk-${platform}-${canalId}`);
  if(!cb)return;
  if(REDES_BLOQUEADAS.includes(platform)){
    cb.disabled=true;cb.checked=false;cb.dataset.conectado="0";
    if(estadoCanais[canalId]) estadoCanais[canalId].plataformas[platform]=false;
    return;
  }
  cb.disabled=!conectado;
  cb.dataset.conectado=conectado?"1":"0";
  if(conectado){
    cb.checked=true;
    if(estadoCanais[canalId]) estadoCanais[canalId].plataformas[platform]=true;
  }else{
    cb.checked=false;
    if(estadoCanais[canalId]) estadoCanais[canalId].plataformas[platform]=false;
  }
}

function aplicarRedesATodos(){
  const estadoGlobal={};
  PLATAFORMAS.forEach((p)=>{
    const el=document.getElementById(`redeGlobal-${p}`);
    estadoGlobal[p]=!!(el&&el.checked);
  });

  let aplicados=0,ignorados=0;
  CANAIS_DINAMICOS.forEach((c)=>{
    PLATAFORMAS.forEach((p)=>{
      const cb=document.getElementById(`chk-${p}-${c.id}`);
      if(!cb)return;
      if(cb.disabled){
        if(estadoGlobal[p])ignorados++;
        return;
      }
      cb.checked=estadoGlobal[p];
      if(estadoCanais[c.id])estadoCanais[c.id].plataformas[p]=estadoGlobal[p];
      aplicados++;
    });
  });

  setMsg(ignorados>0?`Redes aplicadas a todos os canais! (${ignorados} rede(s) ignorada(s) por falta de conexão)`:"Redes aplicadas a todos os canais!");
}

function selecionarTudoGlobal(){let marcados=0;CANAIS_DINAMICOS.forEach((c)=>{PLATAFORMAS.forEach((p)=>{const cb=document.getElementById(`chk-${p}-${c.id}`);if(cb&&!cb.disabled){cb.checked=true;estadoCanais[c.id].plataformas[p]=true;marcados++;}});});setMsg(marcados>0?"Todas as plataformas conectadas foram selecionadas!":"Nenhuma plataforma conectada para selecionar.");}

async function testarConexaoSupabase(){
  const{url,key}=getCreds();
  if(!url||!key){setMsg("Configure URL e Key do Supabase primeiro!",true);return;}

  const conectadoPorCanal={};
  CANAIS_DINAMICOS.forEach((c)=>{
    conectadoPorCanal[c.id]={youtube:false,instagram:false,tiktok:false};
  });

  try{
    const resposta=await fetch(`${url.replace(/\/$/,"")}/rest/v1/conexoes_canais_status?select=*`,{
      headers:{apikey:key,Authorization:`Bearer ${key}`}
    });

    if(resposta.ok){
      const dados=await resposta.json();
      (dados || []).forEach((row)=>{
        const cid=(row.canal_id || row.canal || "").toLowerCase();
        if(!conectadoPorCanal[cid]) return;

        if(row.provider && row.provider in conectadoPorCanal[cid]){
          const isOk = Boolean(row.conectado || row.status === "ok" || row.status === "connected" || row.token_valid);
          conectadoPorCanal[cid][row.provider] = isOk;
        } else {
          PLATAFORMAS.forEach(p => {
            if(row[p] !== undefined || row[`${p}_status`] !== undefined || row[`status_${p}`] !== undefined) {
              const val = row[p] ?? row[`${p}_status`] ?? row[`status_${p}`];
              conectadoPorCanal[cid][p] = Boolean(val && val !== "NULL" && val !== "false");
            }
          });
        }
      });
    }

    CANAIS_DINAMICOS.forEach((c)=>{
      const conn=conectadoPorCanal[c.id];
      const yt=document.getElementById(`st-yt-${c.id}`);
      const ig=document.getElementById(`st-ig-${c.id}`);
      const tk=document.getElementById(`st-tk-${c.id}`);

      if(yt)yt.className=conn.youtube?"ok":"err";
      if(ig)ig.className=conn.instagram?"ok":"err";
      if(tk)tk.className=conn.tiktok?"ok":"err";

      aplicarStatusConexao(c.id,"youtube",conn.youtube);
      aplicarStatusConexao(c.id,"instagram",conn.instagram);
      aplicarStatusConexao(c.id,"tiktok",conn.tiktok);
    });

    setMsg("Conexão e status verificados com sucesso!");
  }catch(e){
    setMsg("Erro ao testar conexão: "+e.message,true);
  }
}

async function conectarPlataforma(canalId,plataforma){
  const{url,key,admin}=getCreds();
  if(!url||!key||!admin){setMsg("Configure URL, Key e Admin Secret antes de conectar.",true);return;}

  const canal=CANAIS_DINAMICOS.find((c)=>c.id===canalId);
  const faixaCanal=canal?canal.faixa:undefined;
  const horarioCanal=canal?canal.horario:undefined;

  setMsg(`Iniciando conexão com ${plataforma}...`);
  try{
    const res=await fetch(`${url.replace(/\/$/,"")}/functions/v1/auth-${plataforma}`,{
      method:"POST",
      headers:{"apikey":key,"Authorization":`Bearer ${key}`,"x-admin-secret":admin,"Content-Type":"application/json"},
      body:JSON.stringify({
        channel_id:canalId,
        redirect_to:window.location.href.split("?")[0],
        faixa:faixaCanal,
        horario:horarioCanal
      })
    });
    if(!res.ok){const errJson=await res.json().catch(()=>({}));throw new Error(errJson.error||`HTTP ${res.status}`);}
    const data=await res.json();
    if(data.url){
      const popup=window.open(data.url,`auth_${plataforma}`,"width=600,height=700");
      let concluido=false;
      const finalizarConexao=async()=>{
        if(concluido)return;
        concluido=true;
        await carregarCanaisDoSupabase();
        setTimeout(()=>{concluido=false;},2000);
      };
      const onMessage=async(ev)=>{
        if(ev.data&&(ev.data.auth||ev.data.type==="instagram_pending_map")){
          window.removeEventListener("message",onMessage);
          await finalizarConexao();
        }
      };
      window.addEventListener("message",onMessage);
      const timer=setInterval(()=>{
        try{
          if(!popup||popup.closed){
            clearInterval(timer);
            window.removeEventListener("message",onMessage);
            finalizarConexao();
          }
        }catch(_){
          // Aguarda evento ou fechamento sem gerar aviso COOP no console
        }
      },1500);
      setTimeout(()=>{
        clearInterval(timer);
        window.removeEventListener("message",onMessage);
      },180000);
    }else{
      throw new Error("URL de autenticação não retornada pela API.");
    }
  }catch(e){
    setMsg(`Erro ao conectar com ${plataforma}: `+e.message,true);
  }
}

function abrirModalCanal(){const m=document.getElementById("modal-canal");if(m)m.style.display="flex";}
function fecharModalCanal(){const m=document.getElementById("modal-canal");if(m)m.style.display="none";}

async function salvarNovoCanal(){
  const nome=document.getElementById("nc-nome").value.trim();
  const id=document.getElementById("nc-id").value.trim().toLowerCase();
  const faixa=document.getElementById("nc-faixa").value;
  const horario=document.getElementById("nc-horario").value;

  if(!nome||!id||!horario){setMsg("Preencha todos os campos do canal.",true);return;}

  const{url,key}=getCreds();
  if(!url||!key){setMsg("Configure as credenciais do Supabase.",true);return;}

  setMsg("Salvando canal no Supabase...");

  try {
    const res = await fetch(`${url.replace(/\/$/,"")}/rest/v1/conexoes_canais`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": key,
        "Authorization": `Bearer ${key}`,
        "Prefer": "return=minimal"
      },
      body: JSON.stringify({
        canal_id: id,
        nome_canal: nome,
        faixa: faixa,
        horario: horario
      })
    });

    if(!res.ok) {
      const errTxt = await res.text();
      throw new Error(`HTTP ${res.status}: ${errTxt}`);
    }

    fecharModalCanal();
    document.getElementById("nc-nome").value="";
    document.getElementById("nc-id").value="";

    setMsg(`Canal '${nome}' cadastrado com sucesso no Supabase!`);
    await carregarCanaisDoSupabase();
  } catch(e) {
    setMsg(`Erro ao salvar canal: ${e.message}`, true);
  }
}

async function uploadVideo(canalId,file){const{url,key,admin}=getCreds();if(!url||!key||!admin)throw new Error("Credenciais do Supabase ausentes");const base=url.replace(/\/$/,"");const ct=file.type||"video/mp4";const res=await fetch(`${base}/functions/v1/upload-video`,{method:"POST",headers:{"Content-Type":"application/json","apikey":key,"Authorization":`Bearer ${key}`,"x-admin-secret":admin},body:JSON.stringify({canal_id:canalId,file_name:file.name||"video.mp4",content_type:ct})});const out=await res.json().catch(()=>({}));if(!res.ok||!out.ok)throw new Error(out.error||`Upload HTTP ${res.status}`);const put=await fetch(out.upload_url,{method:"PUT",headers:{"Content-Type":ct},body:file});if(!put.ok){const t=(await put.text().catch(()=>"")).slice(0,200);throw new Error(`Envio ao R2 falhou: ${put.status} ${t}`);}return out.url;}

async function distribuirVideosCanais(videos){
  let distribuidos=0;
  const canaisOcupados=new Set();
  const videosNaoAlocados=[];

  for(const video of videos){
    const nomeLow=video.name.toLowerCase();
    const canal=CANAIS_DINAMICOS.find(c=>!canaisOcupados.has(c.id)&&!estadoCanais[c.id]?.videoUrl&&(nomeLow.includes(c.id.toLowerCase())||nomeLow.includes(c.nome.toLowerCase())));
    if(canal){
      await processarArquivo(canal.id,video);
      canaisOcupados.add(canal.id);
      distribuidos++;
    }else{
      videosNaoAlocados.push(video);
    }
  }

  if(videosNaoAlocados.length>0){
    const canaisLivres=CANAIS_DINAMICOS.filter(c=>!canaisOcupados.has(c.id)&&!estadoCanais[c.id]?.videoUrl);
    for(let i=0;i<Math.min(videosNaoAlocados.length,canaisLivres.length);i++){
      await processarArquivo(canaisLivres[i].id,videosNaoAlocados[i]);
      distribuidos++;
    }
  }

  setMsg(`${distribuidos} vídeo(s) distribuído(s) para os canais!`);
}

function inicializarGlobalDropzone(){
  const overlay=document.getElementById("globalDrop");
  let dragCounter=0;
  window.addEventListener("dragover",(e)=>{e.preventDefault();});
  window.addEventListener("dragenter",(e)=>{if(!e.dataTransfer||!Array.from(e.dataTransfer.types||[]).includes("Files"))return;dragCounter++;if(overlay)overlay.classList.add("active");});
  window.addEventListener("dragleave",()=>{dragCounter=Math.max(0,dragCounter-1);if(dragCounter===0&&overlay)overlay.classList.remove("active");});
  window.addEventListener("drop",async(e)=>{
    e.preventDefault();
    dragCounter=0;
    if(overlay)overlay.classList.remove("active");
    if(e.target.closest&&e.target.closest('.dropzone'))return;
    const files=Array.from(e.dataTransfer.files||[]);
    if(files.length===0)return;
    const videos=files.filter((f)=>f.type.startsWith("video/")||f.name.match(/\.(mp4|mov|mkv|avi|webm)$/i));
    const jsonFiles=files.filter((f)=>f.name.toLowerCase().endsWith(".json"));
    if(jsonFiles.length>0){jsonFiles.forEach((jf)=>processarArquivoJson(jf));}
    if(videos.length>0){
      videos.sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true,sensitivity:'base'}));
      await distribuirVideosCanais(videos);
    }
  });
}

async function tratarDropCard(e,id){e.preventDefault();e.stopPropagation();e.currentTarget.classList.remove("over");const files=e.dataTransfer.files;if(!files||files.length===0)return;await processarArquivo(id,files[0]);}
async function tratarSelecaoCard(input,id){if(!input.files||input.files.length===0)return;await processarArquivo(id,input.files[0]);input.value="";}

async function processarArquivosVideo(fileList){
  const files=Array.from(fileList||[]);
  if(files.length===0)return;
  const videos=files.filter((f)=>f.type.startsWith("video/")||f.name.match(/\.(mp4|mov|mkv|avi|webm)$/i)).sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true,sensitivity:'base'}));
  if(videos.length===0){setMsg("Nenhum arquivo de vídeo válido selecionado.",true);return;}
  await distribuirVideosCanais(videos);
}

async function processarArquivo(id,file){if(file.name.toLowerCase().endsWith(".json")){processarArquivoJson(file);return;}estadoCanais[id].arquivo=file.name;estadoCanais[id].videoUrl=null;atualizarVisualContainer(id);setMsg(`Enviando vídeo para ${id}...`);setCardStatus(id,"Enviando vídeo...","info");try{const videoUrl=await uploadVideo(id,file);estadoCanais[id].videoUrl=videoUrl;setMsg(`Vídeo de ${id} enviado com sucesso!`);setCardStatus(id,"Vídeo enviado com sucesso!","ok");}catch(e){setMsg(`Erro ao enviar vídeo de ${id}: ${e.message}`,true);setCardStatus(id,`Erro no upload: ${e.message}`,"erro");}finally{atualizarVisualContainer(id);}}

function processarArquivoJson(file){
  if(!file)return;
  const reader=new FileReader();
  reader.onload=(e)=>{
    try{
      const data=JSON.parse(e.target.result);
      const lista=Array.isArray(data)?data:[data];
      lista.forEach((item)=>{
        const c=CANAIS_DINAMICOS.find((c)=>c.id.toLowerCase()===String(item.canal||"").toLowerCase()||c.nome.toLowerCase()===String(item.canal||"").toLowerCase());
        if(!c)return;

        let titulosObj={};
        if(item.titulos&&typeof item.titulos==="object") titulosObj=item.titulos;
        else if(item.titles&&typeof item.titles==="object") titulosObj=item.titles;
        else if(item.titulo&&typeof item.titulo==="object") titulosObj=item.titulo;
        else if(item.title&&typeof item.title==="object") titulosObj=item.title;

        const tituloGeral=(typeof item.titulo==="string"?item.titulo:"")||
                           (typeof item.title==="string"?item.title:"")||
                           (typeof item.legenda==="string"?item.legenda:"")||
                           (typeof item.caption==="string"?item.caption:"");

        PLATAFORMAS.forEach((p)=>{
          const val=(titulosObj[p]&&typeof titulosObj[p]==="string")?titulosObj[p]:tituloGeral;
          if(!estadoCanais[c.id].titulo) estadoCanais[c.id].titulo={};
          estadoCanais[c.id].titulo[p]=val;
          const inp=document.getElementById(`titulo-${p}-${c.id}`);
          if(inp)inp.value=val;
        });
        atualizarContadorTituloYT(c.id);
        atualizarVisualContainer(c.id);
      });
      setMsg("JSON de títulos importado!");
    }catch(err){
      setMsg("JSON inválido: "+err.message,true);
    }
  };
  reader.readAsText(file);
}

function atualizarVisualContainer(id){const dz=document.getElementById(`dz-${id}`);const st=estadoCanais[id];if(dz){if(st.arquivo)dz.classList.add("cheio");else dz.classList.remove("cheio");}let html="";if(st.arquivo)html+=`<span class="arquivo" style="font-size:12px;">${ICONS.film}${st.arquivo}</span>`;if(st.videoUrl)html+=`<span class="url-meta">${ICONS.link}Enviado ao Storage</span>`;if(!html)html=`<span class="dz-text">Vídeo ou JSON</span>`;const meta=document.getElementById(`meta-${id}`);if(meta)meta.innerHTML=html;}

function limparCard(canalId){
  if(!estadoCanais[canalId])return;
  estadoCanais[canalId].arquivo=null;
  estadoCanais[canalId].videoUrl=null;
  estadoCanais[canalId].titulo={youtube:"",instagram:"",tiktok:""};

  PLATAFORMAS.forEach((p)=>{
    const inp=document.getElementById(`titulo-${p}-${canalId}`);
    if(inp)inp.value="";
  });

  atualizarContadorTituloYT(canalId);

  const singleInput=document.getElementById(`single-${canalId}`);
  if(singleInput)singleInput.value="";

  atualizarVisualContainer(canalId);
}

async function salvarAgendamentoNoBanco(canalId){
  const{url,key}=getCreds();
  const st=estadoCanais[canalId];
  const plataformasAtivas=REDES_ATIVAS.filter((p)=>st.plataformas[p]);

  if(plataformasAtivas.length===0){
    throw new Error("Selecione ao menos uma plataforma ativa para agendar.");
  }

  const primeiroTituloDisponivel=PLATAFORMAS.map(p=>st.titulo?.[p]).find(t=>typeof t==="string"&&t.trim()!=="")||"";

  const titulosLimpos={};
  PLATAFORMAS.forEach((p)=>{
    let txt=(st.titulo&&typeof st.titulo[p]==="string"&&st.titulo[p].trim()!=="")?st.titulo[p].trim():primeiroTituloDisponivel;
    titulosLimpos[p]=txt;
  });

  if(plataformasAtivas.includes("youtube")&&titulosLimpos.youtube.length>LIMITE_TITULO_YOUTUBE){
    throw new Error(`Título do YouTube excede ${LIMITE_TITULO_YOUTUBE} caracteres (${titulosLimpos.youtube.length}). Reduza o título.`);
  }

  const payload={
    canal_id:canalId,
    video_url:st.videoUrl||"",
    titulo:titulosLimpos,
    plataformas:plataformasAtivas,
    agendado_para:st.agendamento||"",
    status:"pendente"
  };

  const res=await fetch(`${url.replace(/\/$/,"")}/rest/v1/posts_agendados`,{
    method:"POST",
    headers:{
      "Content-Type":"application/json",
      "apikey":key,
      "Authorization":`Bearer ${key}`,
      "Prefer":"return=minimal"
    },
    body:JSON.stringify(payload)
  });

  if(!res.ok){
    const errText=await res.text();
    throw new Error(`HTTP ${res.status}: ${errText}`);
  }

  limparCard(canalId);
  return true;
}

async function agendarCanalIndividual(canalId){
  if(processandoAgendamento[canalId])return;

  const{url,key}=getCreds();
  if(!url||!key){setMsg("Configure URL e Key do Supabase antes de agendar.",true);return;}

  const st=estadoCanais[canalId];
  if(!st)return;
  if(!st.videoUrl){setCardStatus(canalId,"Envie um vídeo antes de agendar.","erro");return;}
  if(!temTitulo(st)){setCardStatus(canalId,"Preencha ao menos um título antes de agendar.","erro");return;}
  if(!st.agendamento){setCardStatus(canalId,"Selecione data e hora.","erro");return;}

  const temPlat=REDES_ATIVAS.some(p=>st.plataformas[p]);
  if(!temPlat){setCardStatus(canalId,"Selecione ao menos uma plataforma ativa.","erro");return;}

  processandoAgendamento[canalId]=true;
  setCardStatus(canalId,"Agendando...","info");

  try{
    await salvarAgendamentoNoBanco(canalId);
    setCardStatus(canalId,"Agendado com sucesso!","ok");
  }catch(e){
    setCardStatus(canalId,`Erro: ${e.message}`,"erro");
  }finally{
    processandoAgendamento[canalId]=false;
  }
}

async function apagarCanalIndividual(canalId){
  if(processandoExclusao[canalId])return;

  const canal=CANAIS_DINAMICOS.find((c)=>c.id===canalId);
  const nomeCanal=canal?canal.nome:canalId;

  const confirmado=window.confirm(`Tem certeza que deseja apagar o canal "${nomeCanal}"?\n\nIsso vai remover TODAS as conexões (YouTube, Instagram, TikTok) e os agendamentos pendentes desse canal. Essa ação não pode ser desfeita.`);
  if(!confirmado)return;

  const{url,key}=getCreds();
  if(!url||!key){setMsg("Configure URL e Key do Supabase antes de apagar.",true);return;}

  processandoExclusao[canalId]=true;
  setCardStatus(canalId,"Apagando canal...","info");
  setMsg(`Apagando canal "${nomeCanal}"...`);

  try{
    const resConexoes=await fetch(`${url.replace(/\/$/,"")}/rest/v1/conexoes_canais?canal_id=eq.${encodeURIComponent(canalId)}`,{
      method:"DELETE",
      headers:{
        "apikey":key,
        "Authorization":`Bearer ${key}`,
        "Prefer":"return=minimal"
      }
    });
    if(!resConexoes.ok){
      const errTxt=await resConexoes.text();
      throw new Error(`Falha ao remover conexões: HTTP ${resConexoes.status}: ${errTxt}`);
    }

    const resAgendamentos=await fetch(`${url.replace(/\/$/,"")}/rest/v1/posts_agendados?canal_id=eq.${encodeURIComponent(canalId)}`,{
      method:"DELETE",
      headers:{
        "apikey":key,
        "Authorization":`Bearer ${key}`,
        "Prefer":"return=minimal"
      }
    });
    if(!resAgendamentos.ok){
      console.warn(`Aviso: falha ao remover agendamentos pendentes de ${canalId}: HTTP ${resAgendamentos.status}`);
    }

    delete estadoCanais[canalId];
    delete processandoAgendamento[canalId];
    CANAIS_DINAMICOS=CANAIS_DINAMICOS.filter((c)=>c.id!==canalId);
    const cardEl=document.getElementById(`card-${canalId}`);
    if(cardEl)cardEl.remove();

    recalcularHorariosEmMemoria();
    rerenderizarGrids();

    setMsg(`Canal "${nomeCanal}" apagado com sucesso!`);
  }catch(e){
    setCardStatus(canalId,`Erro ao apagar: ${e.message}`,"erro");
    setMsg(`Erro ao apagar canal "${nomeCanal}": ${e.message}`,true);
  }finally{
    delete processandoExclusao[canalId];
  }
}

async function dispararProgramacao(){
  if(processandoDisparoGlobal)return;

  const{url,key}=getCreds();
  if(!url||!key){setMsg("Configure URL e Key do Supabase antes de disparar.",true);return;}

  const prontos=CANAIS_DINAMICOS.filter((c)=>{
    const st=estadoCanais[c.id];
    const temPlat=st&&REDES_ATIVAS.some(p=>st.plataformas[p]);
    return st&&st.videoUrl&&temTitulo(st)&&st.agendamento&&temPlat;
  });

  if(prontos.length===0){setMsg("Nenhum canal está pronto (vídeo + título + data/hora + plataforma) para disparo.",true);return;}

  processandoDisparoGlobal=true;
  setMsg(`Disparando programação para ${prontos.length} canal(is)...`);
  let sucesso=0;
  let falhas=0;

  for(const c of prontos){
    setCardStatus(c.id,"Agendando...","info");
    try{
      await salvarAgendamentoNoBanco(c.id);
      setCardStatus(c.id,"Agendado com sucesso!","ok");
      sucesso++;
    }catch(e){
      setCardStatus(c.id,`Erro: ${e.message}`,"erro");
      falhas++;
    }
  }

  setMsg(falhas===0?`Programação disparada! ${sucesso} canal(is) agendado(s) com sucesso.`:`Programação concluída: ${sucesso} agendado(s), ${falhas} com erro.`,falhas>0);
  processandoDisparoGlobal=false;
}

const CHAVE_HISTORICO="shadowban_historico";const SHADOWBAN_VERSAO="shadowban-v4";
function candidatoHorarioAntiShadowban(){let abs=480+Math.floor(Math.random()*(1410-480+1));const m=abs%60;if(m%15===0||m%10===0){const ajuste=3+Math.floor(Math.random()*9);abs+=(Math.random()<0.5?-1:1)*ajuste;if(abs<480)abs=480+ajuste;if(abs>1410)abs=1410-ajuste;}return abs;}
function absParaHHMM(abs){const h=String(Math.floor(abs/60)).padStart(2,"0");const m=String(abs%60).padStart(2,"0");return `${h}:${m}`;}
function hhmmParaAbs(hhmm){if(!hhmm)return null;const partes=String(hhmm).split(":");const h=Number(partes[0]);const m=Number(partes[1]);if(Number.isNaN(h)||Number.isNaN(m))return null;return h*60+m;}
function carregarHistoricoLocal(){try{const dados=JSON.parse(localStorage.getItem(CHAVE_HISTORICO)||"[]");return Array.isArray(dados)?dados:[];}catch(_){return [];}}
function salvarHistoricoLocal(arr){try{localStorage.setItem(CHAVE_HISTORICO,JSON.stringify(arr));}catch(_){}}
function baixarJSON(dados,nomeArquivo){const blob=new Blob([JSON.stringify(dados,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=nomeArquivo;document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);}
function processarUploadHistoricoJson(files){if(!files||!files.length)return;const historico=carregarHistoricoLocal();let lidos=0;let adicionados=0;Array.from(files).forEach(file=>{const reader=new FileReader();reader.onload=()=>{lidos++;try{const dados=JSON.parse(reader.result);const registros=Array.isArray(dados)?dados:(dados.registros||[]);registros.forEach(r=>{if(r&&r.canal_id&&r.rede_social&&r.horario){historico.push({canal_id:r.canal_id,rede_social:r.rede_social,horario:r.horario,data:r.data||""});adicionados++;}});}catch(_){}if(lidos===files.length){salvarHistoricoLocal(historico);setMsg(`${adicionados} horário(s) histórico(s) adicionado(s)! Total no histórico local: ${historico.length}`);}};reader.readAsText(file);});}
function randomizarHorariosAntiShadowban(){console.log("[Anti-Shadowban] versão em execução:",SHADOWBAN_VERSAO);const dataGlobalEl=document.getElementById("dataGlobal");const dataAlvo=(dataGlobalEl&&dataGlobalEl.value)?dataGlobalEl.value:obterDataPadrao();const historico=carregarHistoricoLocal();const usadosPorRede={youtube:[],instagram:[],tiktok:[]};const registrosGerados=[];CANAIS_DINAMICOS.forEach(c=>{const redesDoCanal=REDES_ATIVAS.filter(p=>{const cb=document.getElementById(`chk-${p}-${c.id}`);return cb&&cb.checked&&!cb.disabled;});const redesParaChecar=redesDoCanal.length?redesDoCanal:REDES_ATIVAS;const historicoConta={};redesParaChecar.forEach(rede=>{historicoConta[rede]=historico.filter(h=>h.canal_id===c.id&&h.rede_social===rede).map(h=>hhmmParaAbs(h.horario)).filter(v=>v!==null&&!Number.isNaN(v));});const colide=(v)=>redesParaChecar.some(rede=>usadosPorRede[rede].some(u=>Math.abs(u-v)<3)||historicoConta[rede].some(h=>Math.abs(h-v)<120));let candidato=candidatoHorarioAntiShadowban();let tentativas=0;while(tentativas<300&&colide(candidato)){tentativas++;candidato=candidatoHorarioAntiShadowban();}const vizinho=redesParaChecar.reduce((prox,rede)=>{const c2=usadosPorRede[rede].filter(u=>Math.abs(u-candidato)<7).sort((a,b)=>Math.abs(a-candidato)-Math.abs(b-candidato))[0];if(c2===undefined)return prox;if(prox===undefined)return c2;return Math.abs(c2-candidato)<Math.abs(prox-candidato)?c2:prox;},undefined);if(vizinho!==undefined){const offset=3+Math.floor(Math.random()*5);candidato=candidato>=vizinho?vizinho+offset:vizinho-offset;if(candidato<480)candidato=480+offset;if(candidato>1410)candidato=1410-offset;}let protecao=0;while(redesParaChecar.some(rede=>usadosPorRede[rede].includes(candidato))&&protecao<200){protecao++;candidato+=1;if(candidato>1410)candidato=480;}redesParaChecar.forEach(rede=>usadosPorRede[rede].push(candidato));const horarioHHMM=absParaHHMM(candidato);const horaEl=document.getElementById(`hora-${c.id}`);if(horaEl){horaEl.value=horarioHHMM;atualizarAgendamento(c.id);}redesParaChecar.forEach(rede=>registrosGerados.push({canal_id:c.id,nome:c.nome,rede_social:rede,data:dataAlvo,horario:horarioHHMM}));});renderizarTrilho("manha","rail-manha");renderizarTrilho("noite","rail-noite");atualizarFaixasRange();const historicoAtualizado=historico.concat(registrosGerados.map(r=>({canal_id:r.canal_id,rede_social:r.rede_social,horario:r.horario,data:r.data})));salvarHistoricoLocal(historicoAtualizado);baixarJSON(registrosGerados,`horarios-${dataAlvo}-${Date.now()}.json`);setMsg(`Horários randomizados e JSON gerado! (${registrosGerados.length} registro(s), histórico local: ${historicoAtualizado.length})`);}

// ============================================================================
// MAPEAMENTO DE CONTAS DO INSTAGRAM (arrastar e soltar) - restaurado
// Fluxo: login Meta -> callback grava as contas em contas_pendentes_meta ->
// painel abre este modal -> você arrasta cada conta para o canal certo ->
// POST /auth-instagram/save-mappings grava os tokens só nos canais escolhidos.
// ============================================================================
function escHtmlIG(v){return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");}

async function carregarContasPendentesIG(batchId){
  const{url,key,admin}=getCreds();
  if(!url||!key){setMsg("Configure URL e Key do Supabase primeiro!",true);return;}
  const base=url.replace(/\/$/,"");
  setMsg("Carregando contas do Instagram...");

  // 1) Rota da edge function (service role: não depende de RLS e não expõe o token)
  try{
    const r=await fetch(`${base}/functions/v1/auth-instagram/pending?batch_id=${encodeURIComponent(batchId)}`,{headers:{apikey:key,Authorization:`Bearer ${key}`,"x-admin-secret":admin}});
    const j=await r.json().catch(()=>({}));
    if(r.ok&&Array.isArray(j.contas)){
      if(!j.contas.length){setMsg("A Meta não retornou nenhuma conta do Instagram Business nesta autorização.",true);return;}
      criarModalMapeamento(batchId,j.contas);
      setMsg(`${j.contas.length} conta(s) do Instagram encontrada(s). Arraste cada uma para o canal certo.`);
      return;
    }
    if(r.status===410){setMsg("Esta sessão de mapeamento expirou ou já foi usada. Conecte o Instagram de novo.",true);return;}
    const rotaNaoExiste=r.status===404&&/Rota n/i.test(String(j.error||""));
    if(!rotaNaoExiste){setMsg("Erro ao carregar contas do Instagram: "+(j.error||`HTTP ${r.status}`),true);return;}
  }catch(e){
    console.warn("[IG] rota /pending indisponível, tentando leitura direta:",e);
  }

  // 2) Plano B (comportamento antigo): leitura direta da tabela via REST
  try{
    const r=await fetch(`${base}/rest/v1/contas_pendentes_meta?batch_id=eq.${encodeURIComponent(batchId)}&select=contas`,{headers:{apikey:key,Authorization:`Bearer ${key}`}});
    const dados=await r.json().catch(()=>null);
    if(!r.ok){setMsg("Erro ao ler contas_pendentes_meta: "+((dados&&(dados.message||dados.error))||`HTTP ${r.status}`),true);return;}
    if(Array.isArray(dados)&&dados.length&&Array.isArray(dados[0].contas)&&dados[0].contas.length){criarModalMapeamento(batchId,dados[0].contas);return;}
    setMsg("Nenhuma conta pendente encontrada (lote vazio). Se a tabela tem RLS ativado, a leitura pelo painel é bloqueada: atualize a edge function com a rota /pending.",true);
  }catch(e){
    setMsg("Erro ao carregar contas para mapeamento: "+e.message,true);
  }
}

function abrirMapeamentoPorSearch(search){
  const batchId=new URLSearchParams(search||"").get("batch_id");
  if(!batchId){setMsg("Retorno do Instagram sem batch_id.",true);return;}
  return carregarContasPendentesIG(batchId);
}

async function processarRetornoOAuth(tipo,search){
  if(tipo==="instagram_pending_map"){await abrirMapeamentoPorSearch(search);return;}
  setMsg("Conexão realizada! Atualizando status...");
  await carregarCanaisDoSupabase();
  testarConexaoSupabase();
}

// Janela principal: recebe o retorno do popup (postMessage quando existe opener,
// BroadcastChannel quando o Facebook cortou o opener por causa do COOP)
window.addEventListener("message",(e)=>{
  if(e.data&&e.data.type==="instagram_pending_map")processarRetornoOAuth("instagram_pending_map",e.data.search);
});
const __bcAuth=(typeof BroadcastChannel!=="undefined")?new BroadcastChannel("evrix-auth"):null;
if(__bcAuth){
  __bcAuth.onmessage=(ev)=>{
    const d=ev.data||{};
    if(d.type==="ack"){window.__ackRetorno=true;return;}
    if(d.type==="retorno"&&!window.__retornoOAuth){__bcAuth.postMessage({type:"ack"});processarRetornoOAuth(d.tipo,d.search);}
  };
}

function marcarVinculoIG(canalId,igUserId,username){
  window._mapeamentoVinculos=window._mapeamentoVinculos||{};
  // uma conta só pode ficar em um canal: ao mover, libera o canal anterior
  Object.keys(window._mapeamentoVinculos).forEach((cid)=>{
    if(cid!==canalId&&window._mapeamentoVinculos[cid]===igUserId)desmarcarVinculoIG(cid);
  });
  window._mapeamentoVinculos[canalId]=igUserId;
  const el=document.getElementById(`target-ig-${canalId}`);
  if(el){el.classList.remove("drag-over");el.classList.add("linked");const s=el.querySelector(".slot-status");if(s)s.textContent=`Conectado: @${username||igUserId}`;}
  atualizarChipsIG();
}
function desmarcarVinculoIG(canalId){
  if(window._mapeamentoVinculos)delete window._mapeamentoVinculos[canalId];
  const el=document.getElementById(`target-ig-${canalId}`);
  if(el){el.classList.remove("linked","drag-over");const s=el.querySelector(".slot-status");if(s)s.textContent="Arraste a conta do IG aqui";}
  atualizarChipsIG();
}
function atualizarChipsIG(){
  const usados=new Set(Object.values(window._mapeamentoVinculos||{}));
  document.querySelectorAll("#lista-chips-ig .ig-account-chip").forEach((chip)=>{chip.style.opacity=usados.has(chip.dataset.igId)?".45":"1";});
}
async function receberDropContaIG(event,canalId){
  event.preventDefault();
  const igUserId=event.dataTransfer.getData("text/plain");
  if(!igUserId||igUserId==="undefined")return;
  const conta=(window._mapeamentoTempContas||[]).find((c)=>String(c.igUserId||c.ig_user_id||c.id||"")===igUserId);
  marcarVinculoIG(canalId,igUserId,conta&&conta.username);
}

async function concluirMapeamentoIG(batchId){
  const{url,key,admin}=getCreds();
  const vinculos=window._mapeamentoVinculos||{};
  if(Object.keys(vinculos).length===0){alert("Vincule pelo menos uma conta antes de salvar.");return;}
  const btn=document.getElementById("btn-salvar-mapeamento-ig");
  if(btn)btn.disabled=true;
  setMsg("Salvando vínculos do Instagram...");
  try{
    const res=await fetch(`${url.replace(/\/$/,"")}/functions/v1/auth-instagram/save-mappings`,{method:"POST",headers:{"apikey":key,"Authorization":`Bearer ${key}`,"x-admin-secret":admin,"Content-Type":"application/json"},body:JSON.stringify({batch_id:batchId,mappings:vinculos})});
    const out=await res.json().catch(()=>({}));
    if(!res.ok)throw new Error(out.error||`HTTP ${res.status}`);
    document.getElementById("modal-mapeamento-ig")?.remove();
    window._mapeamentoVinculos={};
    setMsg(`${Object.keys(vinculos).length} conta(s) do Instagram vinculada(s) com sucesso!`);
    await carregarCanaisDoSupabase();
    testarConexaoSupabase();
  }catch(e){
    if(btn)btn.disabled=false;
    setMsg("Erro ao salvar mapeamento: "+e.message,true);
  }
}

function criarModalMapeamento(batchId,contas){
  const antigo=document.getElementById("modal-mapeamento-ig");if(antigo)antigo.remove();
  window._mapeamentoTempContas=contas;
  window._mapeamentoVinculos={};
  const overlay=document.createElement("div");
  overlay.id="modal-mapeamento-ig";
  overlay.className="modal-overlay";
  const contasHtml=contas.map((acc)=>{
    const idVal=String(acc.igUserId||acc.ig_user_id||acc.id||"");
    return `<div class="ig-account-chip" draggable="true" data-ig-id="${escHtmlIG(idVal)}">${ICONS.camera}<span>@${escHtmlIG(acc.username||idVal)}</span></div>`;
  }).join("");
  const alvosHtml=CANAIS_DINAMICOS.map((c)=>`<div class="drop-target-canal" id="target-ig-${escHtmlIG(c.id)}" data-canal-id="${escHtmlIG(c.id)}" title="Duplo clique para desfazer o vínculo"><span class="target-name">${escHtmlIG(c.nome||c.id)}</span><span class="slot-status">Arraste a conta do IG aqui</span></div>`).join("");
  overlay.innerHTML=`<div class="modal-box"><div class="modal-head"><h2>Vincular Contas do Instagram aos Canais</h2><p>Arraste cada conta da esquerda para o canal certo à direita. Duplo clique em um canal desfaz o vínculo. Só os canais que você vincular serão gravados.</p></div><div class="modal-body"><div class="modal-col-source"><h3>Contas do Instagram (Meta)</h3><div id="lista-chips-ig">${contasHtml}</div></div><div class="modal-col-targets">${alvosHtml}</div></div><div class="modal-foot"><button type="button" id="btn-cancelar-mapeamento-ig" class="btn btn-outline">Cancelar</button><button type="button" id="btn-salvar-mapeamento-ig" class="btn btn-success">${ICONS.save} Salvar Vínculos</button></div></div>`;
  document.body.appendChild(overlay);

  overlay.querySelectorAll(".ig-account-chip").forEach((chip)=>{
    chip.addEventListener("dragstart",(ev)=>{ev.dataTransfer.setData("text/plain",chip.dataset.igId);ev.dataTransfer.effectAllowed="move";});
  });
  overlay.querySelectorAll(".drop-target-canal").forEach((alvo)=>{
    const cid=alvo.dataset.canalId;
    alvo.addEventListener("dragover",(ev)=>{ev.preventDefault();alvo.classList.add("drag-over");});
    alvo.addEventListener("dragleave",()=>alvo.classList.remove("drag-over"));
    alvo.addEventListener("drop",(ev)=>{ev.stopPropagation();receberDropContaIG(ev,cid);});
    alvo.addEventListener("dblclick",()=>desmarcarVinculoIG(cid));
  });
  document.getElementById("btn-salvar-mapeamento-ig").addEventListener("click",()=>concluirMapeamentoIG(batchId));
  document.getElementById("btn-cancelar-mapeamento-ig").addEventListener("click",()=>{overlay.remove();setMsg("Mapeamento cancelado. Nada foi gravado.");});
}

// Boot: esta janela acabou de voltar do login (?auth=...) ----------------------
(function(){
  const R=window.__retornoOAuth;
  if(!R||R.entregue)return;
  const limparUrl=()=>{try{history.replaceState(null,"",location.pathname);}catch(_){}};
  const tratarAqui=()=>{limparUrl();processarRetornoOAuth(R.tipo,R.search);};
  if(!__bcAuth){tratarAqui();return;}
  // tenta entregar para a janela principal; se ninguém confirmar (ou a janela não fechar), trata aqui mesmo
  window.__ackRetorno=false;
  __bcAuth.postMessage({type:"retorno",tipo:R.tipo,search:R.search});
  setTimeout(()=>{
    if(!window.__ackRetorno){tratarAqui();return;}
    try{window.close();}catch(_){}
    setTimeout(tratarAqui,500); // se window.close() foi ignorado (não era popup), não deixa o usuário sem resposta
  },600);
})();

montarInterface();
