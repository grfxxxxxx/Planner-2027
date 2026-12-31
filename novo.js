// Treino por tipo, escola, medicamentos, hábitos prontos e avisos
const TIPOS = ['Corrida', 'Musculação', 'Jiu-Jitsu'];
const HABITOS = ['Beber água', 'Ler 20 min', 'Alongar', 'Dormir cedo', 'Estudar', 'Meditar'];
let tipoSel = TIPOS[0];
try {
  tipoSel = localStorage.getItem('plannerTipo') || tipoSel;
} catch (e) {}
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const campo = (name, ph, extra = 'type="text"') =>
  `<input name="${name}" placeholder="${ph}" aria-label="${ph}" ${extra}>`;
const apagar = (p) => `<button data-x="${p}" aria-label="Apagar">×</button>`;

function registrarTreino() {
  const tipos = [...TIPOS, ...S.presets];
  if (!tipos.includes(tipoSel)) tipoSel = TIPOS[0];
  const c = tipoSel == 'Corrida';
  const chips = tipos
    .map((t) => `<button class="${t == tipoSel ? 'p' : ''}" data-tp="${esc(t)}">${esc(t)}</button>`)
    .join(' ');
  const lista = S.ativ
    .map((a, i) => [a, i])
    .sort((x, y) => y[0].d.localeCompare(x[0].d))
    .slice(0, 5)
    .map(
      ([a, i]) =>
        `<div class="row"><span><b>${esc(a.tipo)}</b> ${a.d.split('-').reverse().slice(0, 2).join('/')}<br>${a.min} min${a.km ? ` · ${a.km} km · ${(a.min / a.km).toFixed(1)} min/km` : ''}${a.fc ? ` · ${a.fc} bpm` : ''}${(a.ex || []).map((x) => '<br>' + esc(x.n)).join('')}</span>${apagar('ativ.' + i)}</div>`,
    )
    .join('');
  return `<h2>Registrar treino</h2><p>${chips}${S.presets.includes(tipoSel) ? ` <button data-x="presets.${S.presets.indexOf(tipoSel)}" aria-label="Apagar tipo ${esc(tipoSel)}">× apagar tipo</button>` : ''}</p><form data-nf="ativ">${c ? campo('km', 'km', 'type="number" step="0.01" min="0.01" required') : ''}${campo('min', 'minutos', 'type="number" min="1" required')}${c ? campo('fc', 'FC (opcional)', 'type="number" min="30"') : ''}<button class="p">Registrar</button>${tipoSel == 'Musculação' ? '<details><summary>Especificar exercícios</summary><textarea name="ex" placeholder="Um por linha: Supino 4x8 60" aria-label="Exercícios"></textarea></details>' : ''}</form>
<form data-nf="preset">${campo('n', 'Novo tipo: grip, core…', 'type="text" required')}<button>Criar</button></form>${box(lista || '<p>Nenhum treino registrado.</p>')}<p><label>Importar do relógio (arquivo GPX): <input type="file" accept=".gpx" data-gpx></label></p>`;
}
function escola() {
  const itens = S.escola.map((x, i) => [x, i]).sort((a, b) => a[0].prazo.localeCompare(b[0].prazo));
  const html = itens
    .map(
      ([x, i]) =>
        row(
          {
            t: `${x.tipo}: ${x.n ? x.n + ' (' + x.mat + ')' : x.mat} · ${new Date(x.prazo).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}`,
            d: x.d,
          },
          'escola.' + i,
          'escola.' + i,
        ) + (x.rev || []).map((r, j) => row(r, `escola.${i}.rev.${j}`, `escola.${i}.rev.${j}`)).join(''),
    )
    .join('');
  return `<h2>Escola</h2><form data-nf="escola"><select name="tipo" aria-label="Tipo"><option>Tarefa</option><option>Prova</option></select>${campo('mat', 'Matéria', 'type="text" required')}${campo('n', 'Nome (tarefa)')}${campo('prazo', 'Prazo', 'type="datetime-local" required')}${campo('rev', 'Revisão: tópicos com vírgula')}<button class="p">Adicionar</button></form>${box(html || '<p>Nada da escola por enquanto.</p>')}`;
}
const medsDoDia = (d) =>
  S.meds.flatMap((m, i) => (!m.ate || d <= m.ate ? m.h.map((h) => ({ m, i, h, k: m.n + '@' + h })) : []));
function remedios() {
  const d = today(),
    tomou = S.took[d] || [];
  return `<h2>Medicamentos</h2>${box(
    medsDoDia(d)
      .map(
        (x) =>
          `<div class="row"><button class="${tomou.includes(x.k) ? 'p' : ''}" data-dose="${esc(x.k)}">${tomou.includes(x.k) ? '✓' : 'Tomar'}</button><span><b>${esc(x.m.n)}</b> ${x.h}${x.m.ate ? ' · até ' + x.m.ate.split('-').reverse().join('/') : ''}</span>${apagar('meds.' + x.i)}</div>`,
      )
      .join('') || '<p>Nenhum medicamento ativo.</p>',
  )}${S.meds.map((m, i) => (m.ate && m.ate < d ? `<div class="row done"><span>${esc(m.n)} · encerrado</span>${apagar('meds.' + i)}</div>` : '')).join('')}<form data-nf="med">${campo('n', 'Nome', 'type="text" required')}${campo('h', 'Horários: 08:00, 20:00', 'type="text" required')}<label>Até (vazio = contínuo) ${campo('ate', 'Até', 'type="date"')}</label><button class="p">Adicionar</button></form>`;
}
const habitosProntos = () =>
  `<p>${HABITOS.filter((h) => !S.habits.includes(h))
    .map((h) => `<button data-hab="${h}">+ ${h}</button>`)
    .join(' ')}</p>`;

function baixarCalendario(linhas, nome) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([linhas.join('\r\n')], { type: 'text/calendar' }));
  a.download = nome;
  document.body.append(a);
  a.click();
  a.remove();
}

// ----- avisos -----
function alarmes() {
  const lista = [];
  for (const x of S.escola.filter((x) => !x.d))
    for (const [min, txt] of [
      [1440, 'em 1 dia'],
      [300, 'em 5 horas'],
      [30, 'em 30 min'],
      [0, 'agora'],
    ])
      lista.push({ k: x.id + min, q: new Date(x.prazo) - min * 6e4, t: `${x.tipo} ${txt}: ${x.n || x.mat}` });
  for (const x of medsDoDia(today()))
    if (!(S.took[today()] || []).includes(x.k))
      lista.push({ k: today() + x.k, q: +new Date(today() + 'T' + x.h), t: 'Remédio: ' + x.m.n });
  return lista;
}
async function avisar(t) {
  const r = await navigator.serviceWorker?.getRegistration();
  if (r) r.showNotification('Planner', { body: t, icon: 'icone-192.png' });
  else new Notification('Planner', { body: t });
}
function checarAvisos() {
  if (window.Notification?.permission != 'granted') return;
  let feitos = [];
  try {
    feitos = JSON.parse(localStorage.getItem('plannerAvisados')) || [];
  } catch (e) {}
  for (const a of alarmes())
    if (a.q <= Date.now() && a.q > Date.now() - 6e5 && !feitos.includes(a.k)) {
      feitos.push(a.k);
      avisar(a.t);
    }
  try {
    localStorage.setItem('plannerAvisados', JSON.stringify(feitos.slice(-200)));
  } catch (e) {}
}
function agenda() {
  const f = (d) => new Date(d).toISOString().replace(/[-:]|\.\d{3}/g, '');
  const txt = (t) => t.replace(/[\\;,]/g, '\\$&');
  const ev = (uid, q, t, extra = '') =>
    `BEGIN:VEVENT\r\nUID:${uid}@planner\r\nDTSTAMP:${f(Date.now())}\r\nDTSTART:${f(q)}\r\nSUMMARY:${txt(t)}\r\n${extra}`;
  const al = (min) =>
    `BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Aviso\r\nTRIGGER:-PT${min}M\r\nEND:VALARM\r\n`;
  let s = '';
  for (const x of S.escola.filter((x) => !x.d))
    s +=
      ev(x.id, x.prazo, `${x.tipo}: ${x.n || x.mat}`) +
      [1440, 300, 30, 0].map(al).join('') +
      'END:VEVENT\r\n';
  for (const x of medsDoDia(today()))
    s +=
      ev(
        encodeURIComponent(x.k),
        today() + 'T' + x.h,
        'Remédio: ' + x.m.n,
        `RRULE:FREQ=DAILY${x.m.ate ? ';UNTIL=' + f(x.m.ate + 'T23:59') : ''}\r\n`,
      ) +
      al(0) +
      'END:VEVENT\r\n';
  baixarCalendario(
    ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:planner', s + 'END:VCALENDAR', ''],
    'planner-alarmes.ics',
  );
}
const blocoAvisos = () => {
  const p = window.Notification?.permission;
  return `<h2>Avisos</h2><p>${!p ? 'Este navegador não mostra notificações. No iPhone, instale o app primeiro.' : p == 'denied' ? 'Notificações bloqueadas. Libere nas configurações do site.' : p == 'granted' ? 'Ativas enquanto o app estiver aberto.' : 'Ainda não ativadas.'}</p><p><button class="p" data-av="ativar">Ativar e testar</button> <button data-av="agenda">Pôr alarmes no calendário</button></p><p>Para remédio e prova, use o calendário: ele avisa com o app fechado.</p>`;
};

// ----- ações -----
function registrar(a) {
  S.ativ.push({ id: novoId(), d: today(), ...a });
  save();
  draw();
}
document.addEventListener('submit', (e) => {
  const tipo = e.target.dataset.nf;
  if (!tipo) return;
  e.preventDefault();
  const v = Object.fromEntries([...new FormData(e.target)].map(([k, x]) => [k, x.trim()]));
  if (tipo == 'ativ') {
    const ex = (v.ex || '')
      .split('\n')
      .filter((l) => l.trim())
      .map((l) => {
        const m = l.match(/^(.*?)\s+(\d+)\s*x\s*(\d+)(?:\s+([\d.,]+))?/);
        return m
          ? { n: l.trim(), nome: m[1], s: +m[2], r: +m[3], kg: m[4] ? +m[4].replace(',', '.') : null }
          : { n: l.trim() };
      });
    return registrar({
      tipo: tipoSel,
      min: +v.min,
      ...(v.km && { km: +v.km }),
      ...(v.fc && { fc: +v.fc }),
      ...(ex.length && { ex }),
    });
  }
  if (tipo == 'preset' && v.n) {
    if (![...TIPOS, ...S.presets].includes(v.n)) S.presets.push(v.n);
    tipoSel = v.n;
  }
  if (tipo == 'escola' && v.mat)
    S.escola.push({
      id: novoId(),
      tipo: v.tipo,
      mat: v.mat,
      n: v.n,
      prazo: v.prazo,
      d: false,
      rev: v.rev
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .map((t) => ({ t, d: false })),
    });
  if (tipo == 'med') {
    const h = (v.h.match(/\b([01]?\d|2[0-3]):[0-5]\d\b/g) || []).map((x) => x.padStart(5, '0'));
    if (!v.n || !h.length) return alert('Escreva o horário assim: 08:00');
    const m = S.meds.find((x) => x.n.toLowerCase() == v.n.toLowerCase());
    if (m) Object.assign(m, { h: [...new Set([...m.h, ...h])].sort(), ate: v.ate });
    else S.meds.push({ n: v.n, h, ate: v.ate });
  }
  save();
  draw();
});
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-tp],[data-hab],[data-dose],[data-av]');
  if (!b) return;
  const d = b.dataset;
  if (d.tp) {
    tipoSel = d.tp;
    try {
      localStorage.setItem('plannerTipo', tipoSel);
    } catch (x) {}
  }
  if (d.hab) S.habits.push(d.hab);
  if (d.dose) {
    const l = (S.took[today()] ||= []),
      i = l.indexOf(d.dose);
    i < 0 ? l.push(d.dose) : l.splice(i, 1);
  }
  if (d.av == 'agenda') return agenda();
  if (d.av == 'ativar' && window.Notification && (await Notification.requestPermission()) == 'granted')
    avisar('Notificação de teste funcionando.');
  save();
  draw();
});
document.addEventListener('change', async (e) => {
  if (e.target.dataset.gpx == null || !e.target.files[0]) return;
  const x = new DOMParser().parseFromString(await e.target.files[0].text(), 'text/xml');
  const p = [...x.getElementsByTagName('trkpt')].map((n) => ({
    a: (n.getAttribute('lat') * Math.PI) / 180,
    o: (n.getAttribute('lon') * Math.PI) / 180,
    t: Date.parse(n.getElementsByTagName('time')[0]?.textContent),
  }));
  let km = 0;
  for (let i = 1; i < p.length; i++)
    km +=
      12742 *
      Math.asin(
        Math.sqrt(
          Math.sin((p[i].a - p[i - 1].a) / 2) ** 2 +
            Math.cos(p[i].a) * Math.cos(p[i - 1].a) * Math.sin((p[i].o - p[i - 1].o) / 2) ** 2,
        ),
      );
  const min = Math.round((p.at(-1)?.t - p[0]?.t) / 6e4);
  if (!(min > 0)) return alert('Não li o arquivo. Registre à mão.');
  registrar({
    tipo: 'Corrida',
    min,
    km: +km.toFixed(2),
    d: new Date(p[0].t).toLocaleDateString('sv'),
    fonte: 'gpx',
  });
});
setInterval(checarAvisos, 30000);
