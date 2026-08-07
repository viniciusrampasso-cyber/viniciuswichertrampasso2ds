/* ============================================================
   História da Copa do Mundo FIFA — app em JavaScript puro
   ============================================================ */

const API = "https://dxustiwnnmrnnqqhwqxn.supabase.co/rest/v1";
const KEY = "sb_publishable_PGlqaKHP0xOaBAMKBNKt6g_2S9SqgG9";

const DB = { copas: [], selecoes: [], jogadores: [], jogos: [] };

async function fetchTable(name, query = "") {
  const res = await fetch(`${API}/${name}?select=*${query}`, {
    headers: { apikey: KEY, Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`Falha ao carregar ${name}`);
  return res.json();
}

/* ---------------- utilidades ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const num = (n) => (n == null ? "—" : Number(n).toLocaleString("pt-BR"));
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const slug = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
const arr = (v) => (Array.isArray(v) ? v : []);

/* ---------------- favoritos ---------------- */
const FAV_KEY = "copa_favoritos";
const getFavs = () => JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
const isFav = (id) => getFavs().some((f) => f.id === id);
function toggleFav(id, label, href) {
  const favs = getFavs();
  const i = favs.findIndex((f) => f.id === id);
  if (i >= 0) favs.splice(i, 1);
  else favs.push({ id, label, href });
  localStorage.setItem(FAV_KEY, JSON.stringify(favs));
}
function favBtn(id, label, href) {
  return `<button class="fav ${isFav(id) ? "on" : ""}" data-fav="${esc(id)}" data-label="${esc(label)}" data-href="${esc(href)}" title="Favoritar">${isFav(id) ? "★" : "☆"}</button>`;
}

/* ---------------- menu ---------------- */
const MENU = [
  ["#/", "Início"],
  ["#/copas", "Todas as Copas"],
  ["#/campeoes", "Campeões"],
  ["#/vices", "Vices"],
  ["#/selecoes", "Seleções"],
  ["#/artilheiros", "Artilheiros"],
  ["#/jogadores", "Jogadores"],
  ["#/finais", "Finais"],
  ["#/sedes", "Sedes & Estádios"],
  ["#/jogos", "Jogos históricos"],
  ["#/recordes", "Recordes"],
  ["#/linha-do-tempo", "Linha do tempo"],
  ["#/curiosidades", "Curiosidades"],
  ["#/comparador", "Comparador"],
  ["#/quiz", "Quiz"],
  ["#/favoritos", "Favoritos"],
];

function renderNav() {
  $("#nav").innerHTML = MENU.map(([h, l]) => `<a href="${h}">${l}</a>`).join("");
}

function markActive() {
  const base = "#" + (location.hash.replace(/^#/, "").split("?")[0] || "/");
  document.querySelectorAll("nav.main a").forEach((a) => {
    a.classList.toggle("active", a.getAttribute("href") === base);
  });
}

/* ============================================================
   PÁGINAS
   ============================================================ */

function pageHome() {
  const copas = DB.copas;
  const total = copas.length;
  const gols = copas.reduce((s, c) => s + (c.gols || 0), 0);
  const jogos = copas.reduce((s, c) => s + (c.jogos || 0), 0);
  const publico = copas.reduce((s, c) => s + Number(c.publico || 0), 0);
  const ultima = copas[copas.length - 1];
  const campeoes = ranking().slice(0, 5);

  return `
  <section class="hero">
    <img class="bg" src="/site/img/hero.jpg" alt="Taça da Copa do Mundo iluminada em um estádio à noite" width="1920" height="1080" />
    <div class="container">
      <span class="eyebrow">1930 — 2022 · 22 edições</span>
      <h1>A história completa<br />da Copa do Mundo FIFA</h1>
      <p class="lead">Todas as edições, campeões, finais, artilheiros, seleções, estádios, recordes e curiosidades do maior torneio de futebol do planeta — reunidos em um só lugar.</p>
      <div class="btn-row">
        <a class="btn btn-primary" href="#/copas">Explorar todas as Copas</a>
        <a class="btn btn-ghost" href="#/quiz">Testar meus conhecimentos</a>
      </div>
    </div>
  </section>

  <section class="block container">
    <div class="grid g4">
      ${statCard(total, "Edições")}
      ${statCard(jogos, "Partidas")}
      ${statCard(gols, "Gols")}
      ${statCard(num(publico), "Torcedores nos estádios")}
    </div>
  </section>

  <section class="block container">
    <div class="section-head">
      <div><h2>Últimas edições</h2><p>Da consagração de Messi no Catar às Copas que definiram gerações.</p></div>
      <a class="btn btn-ghost" href="#/copas">Ver todas</a>
    </div>
    <div class="grid g3">${copas.slice(-6).reverse().map(cardCopa).join("")}</div>
  </section>

  <section class="block container">
    <div class="section-head"><div><h2>Ranking de títulos</h2><p>Os cinco maiores campeões da história.</p></div>
    <a class="btn btn-ghost" href="#/campeoes">Ranking completo</a></div>
    <div class="grid g2">
      ${campeoes
        .map(
          (s, i) => `<div class="card fade-in">
        <div style="display:flex;align-items:center;gap:14px">
          <span class="pos">${i + 1}º</span>
          <div style="flex:1">
            <h3 style="margin:0">${s.bandeira || ""} ${esc(s.nome)}</h3>
            <span class="host">${s.titulos} título(s) · ${s.participacoes} participações</span>
          </div>
          <a class="chip gold" href="#/selecao/${s.id}">Ver perfil</a>
        </div>
        <div class="bar" style="margin-top:14px"><i style="width:${(s.titulos / 5) * 100}%"></i></div>
      </div>`
        )
        .join("")}
    </div>
  </section>

  <section class="block container">
    <div class="section-head"><div><h2>Destaque: ${ultima ? ultima.ano : ""}</h2><p>${esc(ultima ? ultima.destaque : "")}</p></div></div>
    <div class="card fade-in">
      <div class="kv">
        ${kv("Campeão", `${esc(ultima.campeao)}`)}
        ${kv("Final", esc(ultima.final?.placar))}
        ${kv("Artilheiro", `${esc(ultima.artilheiro)} (${ultima.artilheiro_gols})`)}
        ${kv("Melhor jogador", esc(ultima.melhor_jogador))}
      </div>
      <div style="margin-top:18px"><a class="btn btn-primary" href="#/copa/${ultima.ano}">Abrir a Copa de ${ultima.ano}</a></div>
    </div>
  </section>`;
}

const statCard = (v, l) => `<div class="card stat fade-in"><b>${typeof v === "number" ? num(v) : v}</b><span>${l}</span></div>`;
const kv = (k, v) => `<div><small>${k}</small><strong>${v || "—"}</strong></div>`;

function cardCopa(c) {
  return `<a class="card fade-in" href="#/copa/${c.ano}">
    <div class="year">${c.ano}</div>
    <div class="host">${c.bandeira || ""} ${esc(c.sede)}</div>
    <div class="champ">🏆 ${esc(c.campeao)}</div>
    <div class="host">Vice: ${esc(c.vice)}</div>
    <div style="margin-top:12px"><span class="chip">${c.participantes} seleções</span> <span class="chip gold">${c.gols} gols</span></div>
  </a>`;
}

function pageCopas() {
  return `<section class="block container">
    <div class="section-head"><div><h2>Todas as Copas</h2><p>De Montevidéu 1930 a Lusail 2022: clique em uma edição para ver todos os detalhes.</p></div></div>
    <div class="grid g3">${DB.copas.slice().reverse().map(cardCopa).join("")}</div>
  </section>`;
}

function pageCopa(ano) {
  const c = DB.copas.find((x) => String(x.ano) === String(ano));
  if (!c) return notFound();
  const f = c.final || {};
  return `<section class="block container">
    <div class="section-head">
      <div>
        <span class="eyebrow">${c.bandeira || ""} ${esc(c.sede)}</span>
        <h2>Copa do Mundo de ${c.ano} ${favBtn("copa-" + c.ano, "Copa de " + c.ano, "#/copa/" + c.ano)}</h2>
        <p>${esc(c.destaque)}</p>
      </div>
      <a class="btn btn-ghost" href="#/copas">← Todas as Copas</a>
    </div>

    <div class="grid g4" style="margin-bottom:22px">
      ${statCard(c.participantes, "Seleções")}
      ${statCard(c.jogos, "Jogos")}
      ${statCard(c.gols, "Gols")}
      ${statCard(num(c.publico), "Público total")}
    </div>

    <h3>Classificação final</h3>
    <div class="table-wrap" style="margin-bottom:26px">
      <table><tbody>
        <tr><td class="pos">1º</td><td>🏆 <strong>${esc(c.campeao)}</strong></td></tr>
        <tr><td class="pos">2º</td><td>🥈 ${esc(c.vice)}</td></tr>
        <tr><td class="pos">3º</td><td>🥉 ${esc(c.terceiro)}</td></tr>
        <tr><td class="pos">4º</td><td>${esc(c.quarto)}</td></tr>
      </tbody></table>
    </div>

    <h3>A final</h3>
    <div class="card" style="margin-bottom:26px">
      <div style="font-family:var(--font-title);font-size:1.9rem;color:var(--gold)">${esc(f.placar)}</div>
      <div class="kv" style="margin-top:14px">
        ${kv("Estádio", esc(f.estadio))}
        ${kv("Data", esc(f.data))}
        ${kv("Público", num(f.publico))}
        ${kv("Gols", esc(f.gols))}
      </div>
    </div>

    <h3>Prêmios individuais</h3>
    <div class="kv" style="margin-bottom:26px">
      ${kv("Artilheiro", `${esc(c.artilheiro)}${c.artilheiro_gols ? " — " + c.artilheiro_gols + " gols" : ""}`)}
      ${kv("Melhor jogador", esc(c.melhor_jogador))}
      ${kv("Melhor goleiro", esc(c.melhor_goleiro))}
      ${kv("Melhor jovem", esc(c.melhor_jovem))}
      ${kv("Técnico campeão", esc(c.tecnico_campeao))}
    </div>

    <h3>Organização</h3>
    <div class="kv" style="margin-bottom:26px">
      ${kv("País-sede", `${c.bandeira || ""} ${esc(c.sede)}`)}
      ${kv("Formato", esc(c.formato))}
      ${kv("Bola oficial", esc(c.bola))}
      ${kv("Mascote", esc(c.mascote))}
    </div>

    <div class="grid g2" style="margin-bottom:26px">
      <div class="card"><h3>Cidades-sede</h3><p style="color:var(--muted);margin:0">${arr(c.cidades).map(esc).join(" · ") || "—"}</p></div>
      <div class="card"><h3>Estádios</h3><p style="color:var(--muted);margin:0">${arr(c.estadios).map(esc).join(" · ") || "—"}</p></div>
    </div>

    <div class="grid g2">
      <div class="card"><h3>Curiosidades</h3><ul class="bullets">${arr(c.curiosidades).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <div class="card"><h3>Recordes da edição</h3><ul class="bullets">${arr(c.recordes).map((x) => `<li>${esc(x)}</li>`).join("") || "<li>—</li>"}</ul></div>
    </div>

    <div class="btn-row">
      ${c.ano > 1930 ? `<a class="btn btn-ghost" href="#/copa/${prevAno(c.ano)}">← Copa de ${prevAno(c.ano)}</a>` : ""}
      ${nextAno(c.ano) ? `<a class="btn btn-ghost" href="#/copa/${nextAno(c.ano)}">Copa de ${nextAno(c.ano)} →</a>` : ""}
    </div>
  </section>`;
}

function prevAno(a) {
  const i = DB.copas.findIndex((c) => c.ano === a);
  return i > 0 ? DB.copas[i - 1].ano : null;
}
function nextAno(a) {
  const i = DB.copas.findIndex((c) => c.ano === a);
  return i >= 0 && i < DB.copas.length - 1 ? DB.copas[i + 1].ano : null;
}

const ranking = () =>
  DB.selecoes.filter((s) => s.titulos > 0).sort((a, b) => b.titulos - a.titulos || b.vices - a.vices);

function pageCampeoes() {
  return `<section class="block container">
    <div class="section-head"><div><h2>Campeões do mundo</h2><p>Apenas oito seleções levantaram a taça em 22 edições.</p></div></div>
    <div class="table-wrap"><table>
      <thead><tr><th>#</th><th>Seleção</th><th>Títulos</th><th>Anos</th><th>Vices</th><th></th></tr></thead>
      <tbody>${ranking()
        .map(
          (s, i) => `<tr>
        <td class="pos">${i + 1}</td>
        <td>${s.bandeira || ""} <a href="#/selecao/${s.id}"><strong>${esc(s.nome)}</strong></a></td>
        <td>${s.titulos}</td>
        <td>${arr(s.anos_titulos).join(", ")}</td>
        <td>${s.vices}</td>
        <td>${favBtn("sel-" + s.id, s.nome, "#/selecao/" + s.id)}</td>
      </tr>`
        )
        .join("")}</tbody>
    </table></div>
  </section>`;
}

function pageVices() {
  const v = DB.selecoes.filter((s) => s.vices > 0).sort((a, b) => b.vices - a.vices);
  const finais = DB.copas.map((c) => `${c.ano} — ${esc(c.vice)}`);
  return `<section class="block container">
    <div class="section-head"><div><h2>Vice-campeões</h2><p>Quem chegou perto do título mundial — e quantas vezes.</p></div></div>
    <div class="table-wrap" style="margin-bottom:26px"><table>
      <thead><tr><th>#</th><th>Seleção</th><th>Vices</th><th>Títulos</th></tr></thead>
      <tbody>${v
        .map(
          (s, i) => `<tr><td class="pos">${i + 1}</td><td>${s.bandeira || ""} <a href="#/selecao/${s.id}">${esc(s.nome)}</a></td><td>${s.vices}</td><td>${s.titulos}</td></tr>`
        )
        .join("")}</tbody>
    </table></div>
    <div class="card"><h3>Vice de cada edição</h3><p style="color:var(--muted)">${finais.join(" · ")}</p></div>
  </section>`;
}

function pageSelecoes() {
  const list = DB.selecoes.slice().sort((a, b) => b.titulos - a.titulos || b.jogos - a.jogos);
  return `<section class="block container">
    <div class="section-head"><div><h2>Ranking histórico de seleções</h2><p>Desempenho acumulado em todas as Copas do Mundo.</p></div></div>
    <div class="table-wrap"><table>
      <thead><tr><th>#</th><th>Seleção</th><th>Part.</th><th>J</th><th>V</th><th>E</th><th>D</th><th>GP</th><th>GC</th><th>Títulos</th></tr></thead>
      <tbody>${list
        .map(
          (s, i) => `<tr>
          <td class="pos">${i + 1}</td>
          <td>${s.bandeira || ""} <a href="#/selecao/${s.id}"><strong>${esc(s.nome)}</strong></a></td>
          <td>${s.participacoes}</td><td>${s.jogos}</td><td>${s.vitorias}</td><td>${s.empates}</td><td>${s.derrotas}</td>
          <td>${s.gols_pro}</td><td>${s.gols_contra}</td><td>${s.titulos}</td>
        </tr>`
        )
        .join("")}</tbody>
    </table></div>
  </section>`;
}

function pageSelecao(id) {
  const s = DB.selecoes.find((x) => x.id === id);
  if (!s) return notFound();
  const finaisJogadas = DB.copas.filter((c) => c.campeao === s.nome || c.vice === s.nome);
  const aproveitamento = s.jogos ? Math.round(((s.vitorias * 3 + s.empates) / (s.jogos * 3)) * 100) : 0;
  return `<section class="block container">
    <div class="section-head">
      <div><h2>${s.bandeira || ""} ${esc(s.nome)} ${favBtn("sel-" + s.id, s.nome, "#/selecao/" + s.id)}</h2>
      <p>${esc(s.historia)}</p></div>
      <a class="btn btn-ghost" href="#/selecoes">← Seleções</a>
    </div>
    <div class="grid g4" style="margin-bottom:22px">
      ${statCard(s.titulos, "Títulos")}
      ${statCard(s.participacoes, "Participações")}
      ${statCard(s.jogos, "Jogos")}
      ${statCard(aproveitamento + "%", "Aproveitamento")}
    </div>
    <div class="kv" style="margin-bottom:26px">
      ${kv("Confederação", esc(s.confederacao))}
      ${kv("Estreia", s.estreia)}
      ${kv("Vitórias / Empates / Derrotas", `${s.vitorias} / ${s.empates} / ${s.derrotas}`)}
      ${kv("Saldo de gols", `${s.gols_pro} - ${s.gols_contra} (${s.gols_pro - s.gols_contra})`)}
      ${kv("Títulos em", arr(s.anos_titulos).join(", ") || "—")}
      ${kv("Vice-campeonatos", s.vices)}
    </div>
    <h3>Finais disputadas</h3>
    <div class="table-wrap"><table>
      <thead><tr><th>Ano</th><th>Sede</th><th>Resultado</th><th>Final</th></tr></thead>
      <tbody>${
        finaisJogadas
          .map(
            (c) =>
              `<tr><td><a href="#/copa/${c.ano}">${c.ano}</a></td><td>${esc(c.sede)}</td><td>${c.campeao === s.nome ? "🏆 Campeã" : "🥈 Vice"}</td><td>${esc(c.final?.placar)}</td></tr>`
          )
          .join("") || `<tr><td colspan="4">Nenhuma final disputada.</td></tr>`
      }</tbody>
    </table></div>
  </section>`;
}

function pageArtilheiros() {
  const geral = DB.jogadores.slice().sort((a, b) => b.gols - a.gols);
  return `<section class="block container">
    <div class="section-head"><div><h2>Artilheiros</h2><p>Os maiores goleadores da história e o artilheiro de cada edição.</p></div></div>
    <h3>Ranking geral</h3>
    <div class="table-wrap" style="margin-bottom:30px"><table>
      <thead><tr><th>#</th><th>Jogador</th><th>País</th><th>Gols</th><th>Jogos</th><th>Copas</th></tr></thead>
      <tbody>${geral
        .map(
          (p, i) => `<tr><td class="pos">${i + 1}</td><td><a href="#/jogador/${p.id}"><strong>${esc(p.nome)}</strong></a></td><td>${esc(p.pais)}</td><td>${p.gols}</td><td>${p.jogos}</td><td>${arr(p.copas).join(", ")}</td></tr>`
        )
        .join("")}</tbody>
    </table></div>
    <h3>Artilheiro por Copa</h3>
    <div class="table-wrap"><table>
      <thead><tr><th>Ano</th><th>Artilheiro</th><th>Gols</th><th>Sede</th></tr></thead>
      <tbody>${DB.copas
        .slice()
        .reverse()
        .map(
          (c) => `<tr><td><a href="#/copa/${c.ano}">${c.ano}</a></td><td>${esc(c.artilheiro)}</td><td>${c.artilheiro_gols ?? "—"}</td><td>${esc(c.sede)}</td></tr>`
        )
        .join("")}</tbody>
    </table></div>
  </section>`;
}

function pageJogadores() {
  const p = DB.jogadores.slice().sort((a, b) => b.jogos - a.jogos);
  return `<section class="block container">
    <div class="section-head"><div><h2>Jogadores lendários</h2><p>Partidas, gols, assistências e títulos em Copas do Mundo.</p></div></div>
    <div class="grid g3">${p
      .map(
        (j) => `<div class="card fade-in">
        <div style="display:flex;justify-content:space-between;align-items:start">
          <h3 style="margin:0"><a href="#/jogador/${j.id}">${esc(j.nome)}</a></h3>
          ${favBtn("jog-" + j.id, j.nome, "#/jogador/" + j.id)}
        </div>
        <div class="host">${esc(j.pais)} · ${esc(j.posicao)}</div>
        <div class="kv" style="margin-top:14px;grid-template-columns:repeat(3,1fr)">
          ${kv("Gols", j.gols)}${kv("Jogos", j.jogos)}${kv("Assist.", j.assistencias)}
        </div>
      </div>`
      )
      .join("")}</div>
  </section>`;
}

function pageJogador(id) {
  const j = DB.jogadores.find((x) => x.id === id);
  if (!j) return notFound();
  return `<section class="block container">
    <div class="section-head">
      <div><h2>${esc(j.nome)} ${favBtn("jog-" + j.id, j.nome, "#/jogador/" + j.id)}</h2><p>${esc(j.bio)}</p></div>
      <a class="btn btn-ghost" href="#/jogadores">← Jogadores</a>
    </div>
    <div class="grid g4" style="margin-bottom:22px">
      ${statCard(j.gols, "Gols")}${statCard(j.jogos, "Partidas")}${statCard(j.assistencias, "Assistências")}${statCard(j.titulos, "Títulos")}
    </div>
    <div class="kv">
      ${kv("País", esc(j.pais))}${kv("Posição", esc(j.posicao))}
      ${kv("Média de gols", j.jogos ? (j.gols / j.jogos).toFixed(2) + " por jogo" : "—")}
    </div>
    <h3 style="margin-top:26px">Copas disputadas</h3>
    <div class="grid g4">${arr(j.copas)
      .map((a) => `<a class="card stat" href="#/copa/${a}"><b>${a}</b><span>${esc((DB.copas.find((c) => c.ano === a) || {}).sede || "")}</span></a>`)
      .join("")}</div>
  </section>`;
}

function pageFinais() {
  return `<section class="block container">
    <div class="section-head"><div><h2>Todas as finais</h2><p>Placar, estádio, público e artilheiro de cada decisão.</p></div></div>
    <div class="table-wrap"><table>
      <thead><tr><th>Ano</th><th>Final</th><th>Estádio</th><th>Público</th><th>Data</th></tr></thead>
      <tbody>${DB.copas
        .slice()
        .reverse()
        .map(
          (c) => `<tr>
        <td><a href="#/copa/${c.ano}"><strong>${c.ano}</strong></a></td>
        <td>${esc(c.final?.placar)}</td>
        <td>${esc(c.final?.estadio)}</td>
        <td>${num(c.final?.publico)}</td>
        <td>${esc(c.final?.data)}</td>
      </tr>`
        )
        .join("")}</tbody>
    </table></div>
  </section>`;
}

function pageSedes() {
  const sedes = {};
  DB.copas.forEach((c) => {
    sedes[c.sede] = sedes[c.sede] || { anos: [], bandeira: c.bandeira, cidades: new Set(), estadios: new Set() };
    sedes[c.sede].anos.push(c.ano);
    arr(c.cidades).forEach((x) => sedes[c.sede].cidades.add(x));
    arr(c.estadios).forEach((x) => sedes[c.sede].estadios.add(x));
  });
  const tecnicos = DB.copas.map((c) => `<tr><td>${c.ano}</td><td><strong>${esc(c.tecnico_campeao)}</strong></td><td>${esc(c.campeao)}</td></tr>`).join("");
  return `<section class="block container">
    <div class="section-head"><div><h2>Países-sede e estádios históricos</h2><p>Onde a Copa foi disputada e os palcos que entraram para a história.</p></div></div>
    <div class="grid g2" style="margin-bottom:30px">${Object.entries(sedes)
      .map(
        ([nome, d]) => `<div class="card fade-in">
      <h3>${d.bandeira || ""} ${esc(nome)}</h3>
      <div style="margin-bottom:10px">${d.anos.map((a) => `<a class="chip gold" href="#/copa/${a}">${a}</a>`).join(" ")}</div>
      <small style="color:var(--muted)">Cidades: ${[...d.cidades].map(esc).join(", ")}</small><br />
      <small style="color:var(--muted)">Estádios: ${[...d.estadios].map(esc).join(", ")}</small>
    </div>`
      )
      .join("")}</div>
    <h3>Técnicos campeões</h3>
    <div class="table-wrap"><table><thead><tr><th>Ano</th><th>Técnico</th><th>Seleção</th></tr></thead><tbody>${tecnicos}</tbody></table></div>
  </section>`;
}

function pageJogos() {
  const goleadas = DB.jogos.filter((j) => j.tipo === "goleada");
  const hist = DB.jogos.filter((j) => j.tipo !== "goleada");
  const linha = (j) => `<tr><td><a href="#/copa/${j.ano}">${j.ano}</a></td><td>${esc(j.fase)}</td>
    <td><strong>${esc(j.time_a)} ${esc(j.placar)} ${esc(j.time_b)}</strong></td><td>${esc(j.estadio)}</td><td>${esc(j.descricao)}</td></tr>`;
  return `<section class="block container">
    <div class="section-head"><div><h2>Jogos históricos e maiores goleadas</h2><p>As partidas que ficaram para sempre na memória do futebol.</p></div></div>
    <h3>Jogos históricos</h3>
    <div class="table-wrap" style="margin-bottom:30px"><table><thead><tr><th>Ano</th><th>Fase</th><th>Partida</th><th>Estádio</th><th>Por quê</th></tr></thead><tbody>${hist.map(linha).join("")}</tbody></table></div>
    <h3>Maiores goleadas</h3>
    <div class="table-wrap"><table><thead><tr><th>Ano</th><th>Fase</th><th>Partida</th><th>Estádio</th><th>Detalhe</th></tr></thead><tbody>${goleadas.map(linha).join("")}</tbody></table></div>
  </section>`;
}

function pageRecordes() {
  const maisGols = DB.copas.slice().sort((a, b) => b.gols - a.gols)[0];
  const maisPublico = DB.copas.slice().sort((a, b) => Number(b.publico) - Number(a.publico))[0];
  const media = (c) => (c.gols / c.jogos).toFixed(2);
  const maiorMedia = DB.copas.slice().sort((a, b) => media(b) - media(a))[0];
  const art = DB.jogadores.slice().sort((a, b) => b.gols - a.gols)[0];
  const jogosRec = DB.jogadores.slice().sort((a, b) => b.jogos - a.jogos)[0];
  return `<section class="block container">
    <div class="section-head"><div><h2>Recordes individuais e coletivos</h2><p>Números que definem a história das Copas.</p></div></div>
    <div class="grid g3" style="margin-bottom:26px">
      ${statCard(art.gols, "Gols de " + art.nome)}
      ${statCard(jogosRec.jogos, "Jogos de " + jogosRec.nome)}
      ${statCard(13, "Gols de Fontaine em 1958")}
      ${statCard(maisGols.gols, "Mais gols: " + maisGols.ano)}
      ${statCard(num(maisPublico.publico), "Maior público: " + maisPublico.ano)}
      ${statCard(media(maiorMedia), "Melhor média de gols (" + maiorMedia.ano + ")")}
    </div>
    <div class="grid g2">
      <div class="card"><h3>Recordes coletivos</h3><ul class="bullets">
        <li>Brasil é o único país presente em todas as 22 edições.</li>
        <li>Brasil é o maior campeão, com 5 títulos.</li>
        <li>Alemanha e Itália somam 4 títulos cada.</li>
        <li>Maior goleada: Hungria 10 x 1 El Salvador (1982).</li>
        <li>Maior público em um jogo: 173.850 no Maracanã (1950).</li>
        <li>Alemanha 7 x 1 Brasil é a maior goleada em uma semifinal.</li>
      </ul></div>
      <div class="card"><h3>Recordes individuais</h3><ul class="bullets">
        <li>Miroslav Klose: 16 gols, maior artilheiro da história.</li>
        <li>Lionel Messi: 26 partidas, recordista de jogos.</li>
        <li>Just Fontaine: 13 gols em uma única edição (1958).</li>
        <li>Pelé: único tricampeão mundial como jogador.</li>
        <li>Geoff Hurst e Kylian Mbappé: hat-tricks em finais.</li>
        <li>Oliver Kahn: único goleiro eleito melhor jogador de uma Copa.</li>
      </ul></div>
    </div>
    <h3 style="margin-top:30px">Recordes por edição</h3>
    <div class="table-wrap"><table><thead><tr><th>Ano</th><th>Marcas</th></tr></thead><tbody>
      ${DB.copas
        .slice()
        .reverse()
        .map((c) => `<tr><td><a href="#/copa/${c.ano}">${c.ano}</a></td><td>${arr(c.recordes).map(esc).join(" · ") || "—"}</td></tr>`)
        .join("")}
    </tbody></table></div>
  </section>`;
}

function pageCuriosidades() {
  return `<section class="block container">
    <div class="section-head"><div><h2>Curiosidades</h2><p>Histórias, polêmicas e detalhes que só quem ama a Copa conhece.</p></div></div>
    <div class="grid g2">${DB.copas
      .slice()
      .reverse()
      .map(
        (c) => `<div class="card fade-in"><h3><a href="#/copa/${c.ano}">${c.ano} — ${esc(c.sede)}</a></h3>
      <ul class="bullets">${arr(c.curiosidades).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`
      )
      .join("")}</div>
  </section>`;
}

function pageTimeline() {
  return `<section class="block container">
    <div class="section-head"><div><h2>Linha do tempo</h2><p>Quase um século de história, edição por edição.</p></div></div>
    <div class="timeline">${DB.copas
      .map(
        (c) => `<div class="item fade-in">
      <h3 style="margin-bottom:2px"><a href="#/copa/${c.ano}">${c.ano} · ${c.bandeira || ""} ${esc(c.sede)}</a></h3>
      <div style="color:var(--muted)">🏆 ${esc(c.campeao)} — ${esc(c.final?.placar)}</div>
      <div style="color:var(--muted);font-size:0.9rem">${esc(c.destaque)}</div>
    </div>`
      )
      .join("")}</div>
  </section>`;
}

function pageComparador() {
  const opts = DB.selecoes.map((s) => `<option value="${s.id}">${esc(s.nome)}</option>`).join("");
  return `<section class="block container">
    <div class="section-head"><div><h2>Comparador de seleções</h2><p>Escolha duas seleções e compare o desempenho histórico em Copas.</p></div></div>
    <div class="grid g2" style="margin-bottom:22px">
      <select id="cmpA">${opts}</select>
      <select id="cmpB">${opts}</select>
    </div>
    <div id="cmpOut"></div>
  </section>`;
}

function renderCompare() {
  const a = DB.selecoes.find((s) => s.id === $("#cmpA").value);
  const b = DB.selecoes.find((s) => s.id === $("#cmpB").value);
  if (!a || !b) return;
  const rows = [
    ["Títulos", "titulos"],
    ["Vices", "vices"],
    ["Participações", "participacoes"],
    ["Jogos", "jogos"],
    ["Vitórias", "vitorias"],
    ["Empates", "empates"],
    ["Derrotas", "derrotas"],
    ["Gols marcados", "gols_pro"],
    ["Gols sofridos", "gols_contra"],
  ];
  $("#cmpOut").innerHTML = `<div class="table-wrap"><table>
    <thead><tr><th>${a.bandeira || ""} ${esc(a.nome)}</th><th style="text-align:center">Comparação</th><th style="text-align:right">${esc(b.nome)} ${b.bandeira || ""}</th></tr></thead>
    <tbody>${rows
      .map(([label, k]) => {
        const va = a[k] || 0,
          vb = b[k] || 0;
        const inv = k === "derrotas" || k === "gols_contra";
        const wa = inv ? va < vb : va > vb;
        const wb = inv ? vb < va : vb > va;
        return `<tr><td style="${wa ? "color:var(--gold);font-weight:700" : ""}">${va}</td>
        <td style="text-align:center;color:var(--muted)">${label}</td>
        <td style="text-align:right;${wb ? "color:var(--gold);font-weight:700" : ""}">${vb}</td></tr>`;
      })
      .join("")}</tbody></table></div>`;
}

function pageFavoritos() {
  const favs = getFavs();
  return `<section class="block container">
    <div class="section-head"><div><h2>Meus favoritos</h2><p>Copas, seleções e jogadores que você salvou neste navegador.</p></div></div>
    ${
      favs.length
        ? `<div class="grid g3">${favs
            .map((f) => `<a class="card fade-in" href="${esc(f.href)}"><h3 style="margin:0">★ ${esc(f.label)}</h3></a>`)
            .join("")}</div>`
        : `<div class="card"><p style="margin:0;color:var(--muted)">Nenhum favorito ainda. Toque na estrela ☆ em uma Copa, seleção ou jogador para salvar aqui.</p></div>`
    }
  </section>`;
}

/* ---------------- busca global ---------------- */
function search(term) {
  const t = slug(term);
  if (!t) return [];
  const out = [];
  DB.copas.forEach((c) => {
    if (slug(`${c.ano} ${c.sede} ${c.campeao} ${c.vice} ${c.artilheiro} ${arr(c.estadios).join(" ")} ${arr(c.cidades).join(" ")}`).includes(t))
      out.push({ tipo: "Copa", nome: `Copa de ${c.ano} — ${c.sede}`, href: `#/copa/${c.ano}` });
  });
  DB.selecoes.forEach((s) => {
    if (slug(s.nome).includes(t)) out.push({ tipo: "Seleção", nome: s.nome, href: `#/selecao/${s.id}` });
  });
  DB.jogadores.forEach((p) => {
    if (slug(`${p.nome} ${p.pais}`).includes(t)) out.push({ tipo: "Jogador", nome: p.nome, href: `#/jogador/${p.id}` });
  });
  DB.jogos.forEach((j) => {
    if (slug(`${j.time_a} ${j.time_b} ${j.estadio} ${j.descricao}`).includes(t))
      out.push({ tipo: "Jogo", nome: `${j.time_a} ${j.placar} ${j.time_b} (${j.ano})`, href: `#/jogos` });
  });
  const estadios = new Set();
  DB.copas.forEach((c) => arr(c.estadios).forEach((e) => slug(e).includes(t) && estadios.add(e + "|" + c.ano)));
  estadios.forEach((e) => {
    const [nome, ano] = e.split("|");
    out.push({ tipo: "Estádio", nome: `${nome} (${ano})`, href: `#/copa/${ano}` });
  });
  return out;
}

function pageBusca(q) {
  const res = search(q);
  return `<section class="block container">
    <div class="section-head"><div><h2>Resultados para “${esc(q)}”</h2><p>${res.length} resultado(s) encontrados.</p></div></div>
    ${
      res.length
        ? `<div class="grid g3">${res
            .map(
              (r) => `<a class="card fade-in" href="${r.href}"><span class="chip">${r.tipo}</span><h3 style="margin:10px 0 0">${esc(r.nome)}</h3></a>`
            )
            .join("")}</div>`
        : `<div class="card"><p style="margin:0;color:var(--muted)">Nada encontrado. Tente por ano (1970), seleção (Brasil), jogador (Pelé) ou estádio (Maracanã).</p></div>`
    }
  </section>`;
}

/* ---------------- quiz ---------------- */
function buildQuiz() {
  const c = DB.copas;
  const pick = (n, arrx) => arrx.slice().sort(() => Math.random() - 0.5).slice(0, n);
  const paises = [...new Set(c.map((x) => x.campeao))];
  const qs = [];
  pick(5, c).forEach((x) => {
    qs.push({
      q: `Quem foi campeão da Copa de ${x.ano}?`,
      a: x.campeao,
      opts: pick(3, paises.filter((p) => p !== x.campeao)).concat(x.campeao),
    });
  });
  pick(3, c).forEach((x) => {
    qs.push({
      q: `Quem foi o artilheiro da Copa de ${x.ano}?`,
      a: x.artilheiro,
      opts: pick(3, c.map((y) => y.artilheiro).filter((p) => p !== x.artilheiro)).concat(x.artilheiro),
    });
  });
  pick(2, c).forEach((x) => {
    qs.push({
      q: `Qual país sediou a Copa de ${x.ano}?`,
      a: x.sede,
      opts: pick(3, c.map((y) => y.sede).filter((p) => p !== x.sede)).concat(x.sede),
    });
  });
  return qs.sort(() => Math.random() - 0.5).map((q) => ({ ...q, opts: q.opts.sort(() => Math.random() - 0.5) }));
}

let quizState = null;

function pageQuiz() {
  quizState = { qs: buildQuiz(), i: 0, score: 0 };
  return `<section class="block container">
    <div class="section-head"><div><h2>Quiz da Copa do Mundo</h2><p>10 perguntas sobre campeões, artilheiros e sedes. Consegue acertar todas?</p></div></div>
    <div id="quizBox" class="card"></div>
  </section>`;
}

function renderQuiz() {
  const box = $("#quizBox");
  if (!box || !quizState) return;
  const { qs, i, score } = quizState;
  if (i >= qs.length) {
    box.innerHTML = `<h3>Você acertou ${score} de ${qs.length}</h3>
      <p style="color:var(--muted)">${score >= 8 ? "Craque! Você respira Copa do Mundo." : score >= 5 ? "Bom desempenho — dá para melhorar." : "Hora de revisar a história das Copas."}</p>
      <button class="btn btn-primary" id="restart">Jogar novamente</button>`;
    $("#restart").onclick = () => {
      quizState = { qs: buildQuiz(), i: 0, score: 0 };
      renderQuiz();
    };
    return;
  }
  const q = qs[i];
  box.innerHTML = `<div class="chip gold">Pergunta ${i + 1} de ${qs.length}</div>
    <h3 style="margin:14px 0 18px">${esc(q.q)}</h3>
    ${q.opts.map((o) => `<button class="quiz-opt" data-o="${esc(o)}">${esc(o)}</button>`).join("")}
    <div class="bar" style="margin-top:10px"><i style="width:${(i / qs.length) * 100}%"></i></div>`;
  box.querySelectorAll(".quiz-opt").forEach((btn) => {
    btn.onclick = () => {
      const ok = btn.dataset.o === q.a;
      if (ok) quizState.score++;
      box.querySelectorAll(".quiz-opt").forEach((b) => {
        b.disabled = true;
        if (b.dataset.o === q.a) b.classList.add("right");
        else if (b === btn) b.classList.add("wrong");
      });
      setTimeout(() => {
        quizState.i++;
        renderQuiz();
      }, 850);
    };
  });
}

const notFound = () => `<section class="block container"><h2>Página não encontrada</h2>
  <p style="color:var(--muted)">O conteúdo que você procura não existe. <a href="#/" style="color:var(--gold)">Voltar ao início</a>.</p></section>`;

/* ============================================================
   ROTEADOR
   ============================================================ */
function render() {
  const raw = location.hash.replace(/^#/, "") || "/";
  const [path, query] = raw.split("?");
  const parts = path.split("/").filter(Boolean);
  const app = $("#app");
  let html = "";

  switch (parts[0]) {
    case undefined: html = pageHome(); break;
    case "copas": html = pageCopas(); break;
    case "copa": html = pageCopa(parts[1]); break;
    case "campeoes": html = pageCampeoes(); break;
    case "vices": html = pageVices(); break;
    case "selecoes": html = pageSelecoes(); break;
    case "selecao": html = pageSelecao(parts[1]); break;
    case "artilheiros": html = pageArtilheiros(); break;
    case "jogadores": html = pageJogadores(); break;
    case "jogador": html = pageJogador(parts[1]); break;
    case "finais": html = pageFinais(); break;
    case "sedes": html = pageSedes(); break;
    case "jogos": html = pageJogos(); break;
    case "recordes": html = pageRecordes(); break;
    case "linha-do-tempo": html = pageTimeline(); break;
    case "curiosidades": html = pageCuriosidades(); break;
    case "comparador": html = pageComparador(); break;
    case "favoritos": html = pageFavoritos(); break;
    case "quiz": html = pageQuiz(); break;
    case "busca": html = pageBusca(decodeURIComponent((query || "").replace(/^q=/, ""))); break;
    default: html = notFound();
  }

  app.innerHTML = html;
  window.scrollTo({ top: 0 });
  markActive();
  $("#nav").classList.remove("open");

  if (parts[0] === "quiz") renderQuiz();
  if (parts[0] === "comparador") {
    const a = $("#cmpA"), b = $("#cmpB");
    a.value = DB.selecoes[0]?.id;
    b.value = DB.selecoes[1]?.id;
    a.onchange = b.onchange = renderCompare;
    renderCompare();
  }

  app.querySelectorAll("[data-fav]").forEach((btn) => {
    btn.onclick = (e) => {
      e.preventDefault();
      toggleFav(btn.dataset.fav, btn.dataset.label, btn.dataset.href);
      btn.classList.toggle("on");
      btn.textContent = btn.classList.contains("on") ? "★" : "☆";
    };
  });
}

/* ---------------- tema ---------------- */
function initTheme() {
  const saved = localStorage.getItem("copa_tema") || "dark";
  document.documentElement.dataset.theme = saved;
  $("#theme").textContent = saved === "dark" ? "🌙" : "☀️";
  $("#theme").onclick = () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("copa_tema", next);
    $("#theme").textContent = next === "dark" ? "🌙" : "☀️";
  };
}

/* ---------------- boot ---------------- */
async function boot() {
  renderNav();
  initTheme();

  $("#burger").onclick = () => $("#nav").classList.toggle("open");
  $("#searchform").onsubmit = (e) => {
    e.preventDefault();
    const v = $("#q").value.trim();
    document.querySelector(".searchbox").classList.add("expand");
    if (v) location.hash = `#/busca?q=${encodeURIComponent(v)}`;
  };
  document.querySelector(".searchbox").addEventListener("click", () =>
    document.querySelector(".searchbox").classList.add("expand")
  );

  try {
    const [copas, selecoes, jogadores, jogos] = await Promise.all([
      fetchTable("copas", "&order=ano.asc"),
      fetchTable("selecoes", "&order=titulos.desc"),
      fetchTable("jogadores", "&order=gols.desc"),
      fetchTable("jogos_historicos", "&order=ano.asc"),
    ]);
    DB.copas = copas;
    DB.selecoes = selecoes;
    DB.jogadores = jogadores;
    DB.jogos = jogos;
  } catch (err) {
    $("#app").innerHTML = `<section class="block container"><h2>Não foi possível carregar os dados</h2>
      <p style="color:var(--muted)">${esc(err.message)}. Atualize a página para tentar novamente.</p></section>`;
    return;
  }

  window.addEventListener("hashchange", render);
  render();
}

boot();

