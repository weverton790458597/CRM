// visualizacoes.js — Pílulas de visualizações (Canais Mãe / Meus Canais) + painel detalhado.
// Só LÊ dados. Depende do app.js (CANAIS_DINAMICOS, getCreds, setMsg) e da função
// "metricas-views" no Supabase (veja supabase/functions/metricas-views).
//
// Demo (sem backend, só para ver o visual):  adicione ?vzdemo=1 na URL.
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);

  const QTD_VIDEOS = 6;                       // últimos N vídeos por rede
  const AUTO_REFRESH_MS = 10 * 60 * 1000;     // atualiza sozinho a cada 10 min
  const REDES = [
    { id: "youtube", sigla: "YT", nome: "YouTube" },
    { id: "instagram", sigla: "IG", nome: "Instagram" },
    { id: "tiktok", sigla: "TK", nome: "TikTok" }
  ];
  const GRUPOS = {
    mae: { nome: "Canais da Mãe", curto: "Mãe" },
    meus: { nome: "Meus Canais", curto: "Meus canais" }
  };
  const DEMO = new URLSearchParams(location.search).has("vzdemo");

  let dados = null;        // { canais: { [canal_id]: { youtube:{...}, instagram:{...}, tiktok:{...} } }, atualizadoEm }
  let carregando = false;
  let erroGeral = "";
  let grupoAberto = "meus";
  let redeAberta = {};     // { "canal|rede": true }

  // ---------- utilidades ----------
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => (typeof n === "number" && isFinite(n)) ? new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 }).format(n) : "—";
  const fmtFull = (n) => (typeof n === "number" && isFinite(n)) ? new Intl.NumberFormat("pt-BR").format(n) : "—";
  function relativo(iso) {
    const t = Date.parse(iso); if (!t) return "";
    const h = (Date.now() - t) / 36e5;
    if (h < 1) return "agora há pouco";
    if (h < 24) return "há " + Math.floor(h) + " h";
    const d = Math.floor(h / 24);
    return d === 1 ? "ontem" : "há " + d + " dias";
  }
  const canais = () => (typeof CANAIS_DINAMICOS !== "undefined" ? CANAIS_DINAMICOS : []);

  // ---------- grupo (mãe / meus) ----------
  // Fonte: coluna "grupo" em conexoes_canais (se existir); senão, memória local do navegador.
  const LS_GRUPO = "vz_grupos";
  const lerLS = () => { try { return JSON.parse(localStorage.getItem(LS_GRUPO) || "{}"); } catch (_) { return {}; } };
  // Lista padrão (por nome/slug do canal). Vale quando não há escolha manual nem coluna "grupo".
  const norm = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const PADRAO_MEUS = ["alvox", "flux", "loopx", "lunax", "maxx", "most", "post", "primordial", "topx", "vibex"];
  const PADRAO_MAE = ["cris", "hyper", "apex", "kortex", "matrix", "polaris", "nexus", "central", "vortex", "zenith"];
  function grupoDoCanal(id) {
    const c = canais().find((x) => x.id === id);
    const doBanco = c && c.raw && c.raw.grupo;
    if (doBanco === "mae" || doBanco === "meus") return doBanco;
    const manual = lerLS()[id];
    if (manual === "mae" || manual === "meus") return manual;
    const chaves = [norm(id), norm(c && c.nome)];
    if (chaves.some((k) => PADRAO_MAE.includes(k))) return "mae";
    return "meus";
  }
  async function definirGrupoCanal(id, grupo) {
    const m = lerLS(); m[id] = grupo;
    try { localStorage.setItem(LS_GRUPO, JSON.stringify(m)); } catch (_) {}
    const c = canais().find((x) => x.id === id);
    if (c && c.raw) c.raw.grupo = grupo;
    renderPilulas();
    // Tenta gravar no Supabase também (se a coluna "grupo" existir). Falhar aqui não atrapalha.
    try {
      const { url, key } = getCreds();
      await fetch(`${url.replace(/\/$/, "")}/rest/v1/conexoes_canais?canal_id=eq.${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", apikey: key, Authorization: `Bearer ${key}`, Prefer: "return=minimal" },
        body: JSON.stringify({ grupo })
      });
    } catch (_) {}
    if (document.getElementById("vz-ov")?.classList.contains("on")) renderPainel();
  }
  window.grupoDoCanal = grupoDoCanal;
  window.definirGrupoCanal = definirGrupoCanal;

  // ---------- dados ----------
  function demo() {
    const out = {}; let seed = 7;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    canais().forEach((c) => {
      out[c.id] = {};
      REDES.forEach((r) => {
        if (r.id === "tiktok" && rnd() > .6) { out[c.id][r.id] = { conectado: false }; return; }
        const base = Math.floor(rnd() * (r.id === "youtube" ? 9000 : 30000)) + 300;
        const videos = Array.from({ length: QTD_VIDEOS }, (_, i) => ({
          titulo: `Vídeo de exemplo ${i + 1} — ${c.nome}`,
          views: Math.floor(base * (0.3 + rnd()) / (1 + i * .25)),
          publicado_em: new Date(Date.now() - (i * 26 + 5) * 36e5).toISOString(),
          url: "#"
        }));
        out[c.id][r.id] = { conectado: true, views: videos.reduce((a, v) => a + v.views, 0), videos };
      });
    });
    return { canais: out, atualizadoEm: new Date().toISOString(), demo: true };
  }

  async function carregar(forcar) {
    if (carregando) return;
    if (!forcar && dados && Date.now() - Date.parse(dados.atualizadoEm) < 60000) return;
    carregando = true; erroGeral = "";
    renderPilulas(); renderPainel();
    try {
      if (DEMO) { await new Promise((r) => setTimeout(r, 500)); dados = demo(); }
      else {
        const { url, key, admin } = getCreds();
        const res = await fetch(`${url.replace(/\/$/, "")}/functions/v1/metricas-views`, {
          method: "POST",
          headers: { apikey: key, Authorization: `Bearer ${key}`, "x-admin-secret": admin, "Content-Type": "application/json" },
          body: JSON.stringify({ canais: canais().map((c) => c.id), videos: QTD_VIDEOS })
        });
        if (res.status === 404) throw new Error("A função metricas-views ainda não foi publicada no Supabase.");
        if (!res.ok) { const j = await res.json().catch(() => ({})); throw new Error(j.error || "HTTP " + res.status); }
        const j = await res.json();
        dados = { canais: j.canais || {}, atualizadoEm: j.atualizado_em || new Date().toISOString() };
      }
    } catch (e) { erroGeral = e.message || String(e); }
    carregando = false;
    renderPilulas(); renderPainel();
  }

  function totalDaRede(grupo, rede) {
    let soma = 0, algum = false;
    canais().filter((c) => grupoDoCanal(c.id) === grupo).forEach((c) => {
      const r = dados && dados.canais[c.id] && dados.canais[c.id][rede];
      if (r && r.conectado !== false && typeof r.views === "number") { soma += r.views; algum = true; }
    });
    return algum ? soma : null;
  }
  const qtdCanais = (grupo) => canais().filter((c) => grupoDoCanal(c.id) === grupo).length;

  // ---------- pílulas ----------
  function htmlPilula(grupo, lado) {
    const nets = REDES.map((r) => {
      const t = totalDaRede(grupo, r.id);
      return `<span class="vz-net vz-${r.id}"><b>${r.sigla}</b><i>${carregando && !dados ? "…" : fmt(t)}</i></span>`;
    }).join("");
    const soma = REDES.reduce((a, r) => a + (totalDaRede(grupo, r.id) || 0), 0);
    return `<button type="button" class="vz-pill vz-${lado}" data-grupo="${grupo}" title="Ver visualizações — ${esc(GRUPOS[grupo].nome)}">
      <span class="vz-label">${esc(GRUPOS[grupo].curto)}</span>
      <span class="vz-nets">${nets}</span>
      <span class="vz-total">${carregando && !dados ? "…" : fmt(soma)}</span>
    </button>`;
  }
  function renderPilulas() {
    const a = $("#vz-pill-mae"), b = $("#vz-pill-meus");
    if (a) a.innerHTML = htmlPilula("mae", "esq");
    if (b) b.innerHTML = htmlPilula("meus", "dir");
  }

  // ---------- painel ----------
  function htmlVideos(lista) {
    if (!lista || !lista.length) return `<div class="vz-vazio-mini">Nenhum vídeo recente.</div>`;
    return `<ul class="vz-videos">${lista.slice(0, QTD_VIDEOS).map((v) => `
      <li><a ${v.url && v.url !== "#" ? `href="${esc(v.url)}" target="_blank" rel="noopener"` : ""}>
        <span class="vz-v-tit">${esc(v.titulo || "(sem título)")}<small>${esc(relativo(v.publicado_em))}</small></span>
        <span class="vz-v-views" title="${fmtFull(v.views)} visualizações">${fmt(v.views)}</span>
      </a></li>`).join("")}</ul>`;
  }

  function htmlCanal(c) {
    const d = (dados && dados.canais[c.id]) || {};
    const rows = REDES.map((r) => {
      const x = d[r.id];
      const key = c.id + "|" + r.id, aberto = !!redeAberta[key];
      let valor, cls = "";
      if (carregando && !dados) valor = `<span class="vz-skel"></span>`;
      else if (!x || x.conectado === false) { valor = `<em>não conectado</em>`; cls = "off"; }
      else if (x.erro) { valor = `<em title="${esc(x.erro)}">erro</em>`; cls = "err"; }
      else valor = `<b>${fmt(x.views)}</b>`;
      const clic = cls === "off" ? "" : `data-toggle="${esc(key)}"`;
      return `<div class="vz-rede-wrap ${aberto ? "aberto" : ""}">
        <button type="button" class="vz-rede vz-${r.id} ${cls}" ${clic}>
          <span class="vz-badge">${r.sigla}</span><span class="vz-rede-nome">${r.nome}</span>
          <span class="vz-rede-val">${valor}</span><span class="vz-chev">›</span>
        </button>
        ${aberto && x ? (x.erro ? `<div class="vz-vazio-mini">${esc(x.erro)}</div>` : htmlVideos(x.videos)) : ""}
      </div>`;
    }).join("");
    const total = REDES.reduce((a, r) => { const x = d[r.id]; return a + (x && x.conectado !== false && typeof x.views === "number" ? x.views : 0); }, 0);
    return `<article class="vz-canal">
      <header><h4>${esc(c.nome)}</h4><span class="vz-canal-total" title="${fmtFull(total)} visualizações">${carregando && !dados ? "…" : fmt(total)}</span></header>
      ${rows}
    </article>`;
  }

  function renderPainel() {
    const box = $("#vz-main"); if (!box) return;
    const lista = canais().filter((c) => grupoDoCanal(c.id) === grupoAberto);
    $("#vz-titulo").textContent = GRUPOS[grupoAberto].nome;
    document.querySelectorAll("#vz-tabs button").forEach((b) => b.classList.toggle("on", b.dataset.g === grupoAberto));
    const quando = dados ? `Atualizado ${relativo(dados.atualizadoEm) || "agora"}${dados.demo ? " · DADOS DE EXEMPLO" : ""}` : "";
    $("#vz-quando").textContent = quando;
    $("#vz-refresh").classList.toggle("spin", carregando);

    const resumo = REDES.map((r) => {
      const t = totalDaRede(grupoAberto, r.id);
      return `<div class="vz-stat vz-${r.id}"><span class="vz-badge">${r.sigla}</span><div><small>${r.nome}</small><b>${carregando && !dados ? "…" : fmt(t)}</b></div></div>`;
    }).join("");

    let corpo;
    if (erroGeral) corpo = `<div class="vz-aviso err"><b>Não consegui buscar as visualizações.</b><br>${esc(erroGeral)}</div>`;
    else if (!lista.length) corpo = `<div class="vz-aviso">Nenhum canal neste grupo. Em cada card de canal existe o seletor <b>Dono</b> (Meus canais / Canais da mãe).</div>`;
    else corpo = `<div class="vz-grid">${lista.map(htmlCanal).join("")}</div>`;

    box.innerHTML = `<div class="vz-resumo">${resumo}</div>
      <p class="vz-nota">Soma das visualizações dos últimos ${QTD_VIDEOS} vídeos de cada canal. Clique numa rede para ver a lista.</p>${corpo}`;
  }

  function abrirPainel(grupo) {
    grupoAberto = grupo || grupoAberto;
    $("#vz-ov").classList.add("on");
    renderPainel();
    carregar(false);
  }
  const fecharPainel = () => $("#vz-ov").classList.remove("on");

  // ---------- montagem ----------
  function montar() {
    const mk = (id, lado) => { const w = document.createElement("div"); w.id = id; w.className = "vz-slot vz-slot-" + lado; document.body.appendChild(w); return w; };
    mk("vz-pill-mae", "esq"); mk("vz-pill-meus", "dir");
    document.body.insertAdjacentHTML("beforeend", `
      <div id="vz-ov"><div id="vz-box" role="dialog" aria-label="Visualizações">
        <div id="vz-head">
          <div><h3 id="vz-titulo">Visualizações</h3><span id="vz-quando"></span></div>
          <div id="vz-tabs"><button type="button" data-g="mae">Mãe</button><button type="button" data-g="meus">Meus canais</button></div>
          <button type="button" id="vz-refresh" title="Atualizar agora" aria-label="Atualizar">⟳</button>
          <button type="button" id="vz-x" aria-label="Fechar">✕</button>
        </div>
        <div id="vz-main"></div>
      </div></div>`);

    document.addEventListener("click", (e) => {
      const p = e.target.closest(".vz-pill"); if (p) { abrirPainel(p.dataset.grupo); return; }
      const t = e.target.closest("[data-toggle]");
      if (t) { const k = t.dataset.toggle; redeAberta[k] = !redeAberta[k]; renderPainel(); return; }
      const g = e.target.closest("#vz-tabs button"); if (g) { grupoAberto = g.dataset.g; renderPainel(); return; }
      if (e.target.id === "vz-ov" || e.target.id === "vz-x") fecharPainel();
      if (e.target.closest("#vz-refresh")) carregar(true);
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharPainel(); });

    renderPilulas();
    // espera os canais carregarem do Supabase; o app.js também chama vzAtualizar() ao terminar
    let tent = 0;
    const espera = setInterval(() => {
      if (canais().length || ++tent > 40) { clearInterval(espera); if (canais().length) carregar(false); }
    }, 500);
    setInterval(() => carregar(true), AUTO_REFRESH_MS);
  }

  window.vzAtualizar = () => { renderPilulas(); carregar(true); };
  window.abrirVisualizacoes = abrirPainel;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", montar); else montar();
})();
