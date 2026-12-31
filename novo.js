// Treino por tipo, escola, medicamentos, hábitos prontos e avisos
const TIPOS = { Corrida: '🏃', Musculação: '🏋️', Outro: '✏️' };
const EXERCICIOS = {
  Peito: ['Supino reto', 'Supino inclinado', 'Crucifixo', 'Peck deck', 'Flexão'],
  Costas: ['Puxada frontal', 'Remada curvada', 'Remada baixa', 'Barra fixa', 'Levantamento terra'],
  Pernas: ['Agachamento', 'Leg press', 'Cadeira extensora', 'Mesa flexora', 'Panturrilha', 'Stiff'],
  Ombro: ['Desenvolvimento', 'Elevação lateral', 'Elevação frontal', 'Crucifixo inverso', 'Encolhimento'],
  Braço: ['Rosca direta', 'Rosca martelo', 'Tríceps pulley', 'Tríceps testa', 'Rosca punho'],
  Abdômen: ['Abdominal', 'Prancha', 'Elevação de pernas'],
};
const HABITOS = ['Beber água', 'Ler 20 min', 'Alongar', 'Dormir cedo', 'Estudar', 'Meditar'];
let tipoSel = 'Corrida';
try {
  tipoSel = localStorage.getItem('plannerTipo') || tipoSel;
} catch (e) {}
if (!TIPOS[tipoSel]) tipoSel = 'Corrida';
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const campo = (name, ph, extra = 'type="text"') =>
  `<input name="${name}" placeholder="${ph}" aria-label="${ph}" ${extra}>`;
const apagar = (p) => `<button data-x="${p}" aria-label="Apagar">×</button>`;

const chip = (ex) => `<button type="button" data-ag="${ex}" aria-pressed="false">${ex}</button>`;
const OUTROS = [
  'Natação',
  'Caminhada',
  'Ciclismo',
  'Futebol',
  'Vôlei',
  'Basquete',
  'Dança',
  'Yoga',
  'Pilates',
  'Alongamento',
  'Calistenia',
  'Luta',
  'Escalada',
  'Skate',
];
const semAcento = (t) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
// sugestões: lista pronta + o que a pessoa já registrou antes
function sugestoes(tipo) {
  const l =
    tipo == 'ex'
      ? [
          ...Object.values(EXERCICIOS).flat(),
          ...Object.keys(S.hist),
          ...S.ativ.flatMap((a) => (a.ex || []).map((x) => x.nome || x.n)),
        ]
      : [...OUTROS, ...S.ativ.map((a) => a.tipo).filter((t) => !TIPOS[t])];
  return [...new Map(l.map((x) => [semAcento(x), x])).values()];
}
const comPrevisao = (tipo, input) =>
  `<div>${input}<div class="box previsao" data-previsao="${tipo}" hidden></div></div>`;
const musculos =
  () => `${comPrevisao('ex', '<input type="text" data-busca="ex" placeholder="Digite o exercício…" aria-label="Digite o exercício" autocomplete="off" enterkeyhint="done">')}<p class="dica">1. Escolha a área</p><div class="chips">${Object.keys(
    EXERCICIOS,
  )
    .map((a) => `<button type="button" data-area="${a}">${a}</button>`)
    .join('')}</div>
${Object.entries(EXERCICIOS)
  .map(
    ([a, l]) =>
      `<div data-grupo="${a}" hidden><p class="dica">2. Toque nos exercícios que fez</p><div class="chips">${l.map(chip).join('')}</div></div>`,
  )
  .join('')}<div id="feitos"></div>`;
function registrarTreino() {
  const botoes = Object.entries(TIPOS)
    .map(([t, i]) => `<button class="${t == tipoSel ? 'p' : ''}" data-tp="${t}">${i}<br>${t}</button>`)
    .join('');
  const lista = S.ativ
    .map((a, i) => [a, i])
    .sort((x, y) => y[0].d.localeCompare(x[0].d))
    .slice(0, 5)
    .map(
      ([a, i]) =>
        `<div class="row"><span><b>${esc(a.tipo)}</b> ${a.d.split('-').reverse().slice(0, 2).join('/')}<br>${a.min} min${a.km ? ` · ${a.km} km · ${(a.min / a.km).toFixed(1)} min/km` : ''}${a.fc ? ` · ${a.fc} bpm` : ''}${(a.ex || []).map((x) => '<br>' + esc(x.n)).join('')}</span>${apagar('ativ.' + i)}</div>`,
    )
    .join('');
  const min = campo('min', 'Quantos minutos?', 'type="number" min="1" required');
  const meio =
    tipoSel == 'Corrida'
      ? campo('km', 'Quantos km?', 'type="number" step="0.01" min="0.01" required') +
        min +
        campo('fc', 'Batimentos (opcional)', 'type="number" min="30"')
      : tipoSel == 'Outro'
        ? comPrevisao(
            'outro',
            campo(
              'qual',
              'Qual exercício? Ex.: natação',
              'type="text" required autocomplete="off" data-busca="outro"',
            ),
          ) + min
        : min + musculos();
  return `<h1>Treinos</h1><h2>Registrar treino</h2><div class="chips tipos">${botoes}</div><form class="treino" data-nf="ativ">${meio}<button class="p">Salvar treino</button></form>${box(lista || '<p>Nenhum treino registrado.</p>')}`;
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
    const ex = [...e.target.querySelectorAll('[data-nome]')].map((l) => {
      const [series, reps, kg] = [...l.querySelectorAll('input')].map((i) => +i.value || 0);
      const nome = l.dataset.nome;
      if (kg) anota(nome, kg); // entra no gráfico de cargas
      return {
        n: nome + (series && reps ? ` ${series}x${reps}` : '') + (kg ? ` · ${kg} kg` : ''),
        nome,
        s: series,
        r: reps,
        kg: kg || null,
      };
    });
    return registrar({
      tipo: tipoSel == 'Outro' ? v.qual : tipoSel,
      min: +v.min,
      ...(v.km && { km: +v.km }),
      ...(v.fc && { fc: +v.fc }),
      ...(ex.length && { ex }),
    });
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
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-area],[data-ag]');
  if (!b) return;
  const f = b.closest('form');
  if (b.dataset.area) {
    f.querySelectorAll('[data-area]').forEach((x) => x.classList.toggle('p', x == b));
    f.querySelectorAll('[data-grupo]').forEach((g) => (g.hidden = g.dataset.grupo != b.dataset.area));
    return;
  }
  alternar(f, b.dataset.ag);
});
// marca ou desmarca um exercício (vale pra toque e pra digitação)
function alternar(f, nome) {
  const ja = [...f.querySelectorAll('[data-nome]')].find((x) => x.dataset.nome == nome);
  f.querySelectorAll('[data-ag]').forEach((b) => {
    if (b.dataset.ag != nome) return;
    b.classList.toggle('p', !ja);
    b.setAttribute('aria-pressed', !ja);
  });
  if (ja) return ja.remove();
  const num = (rotulo, valor) =>
    `<label>${rotulo}<input type="number" min="0" step="any" inputmode="decimal" value="${valor}"></label>`;
  f.querySelector('#feitos').insertAdjacentHTML(
    'beforeend',
    `<div class="box serie" data-nome="${esc(nome)}"><b>${esc(nome)}</b>${num('Séries', 3)}${num('Reps', 10)}${num('Kg', '')}</div>`,
  );
}
function escolher(input, nome) {
  const f = input.closest('form');
  input.closest('form').querySelector(`[data-previsao="${input.dataset.busca}"]`).hidden = true;
  if (input.dataset.busca == 'outro') return (input.value = nome);
  input.value = '';
  if (![...f.querySelectorAll('[data-nome]')].some((x) => x.dataset.nome == nome)) alternar(f, nome);
}
document.addEventListener('input', (e) => {
  const tipo = e.target.dataset.busca;
  if (!tipo) return;
  const caixa = e.target.closest('form').querySelector(`[data-previsao="${tipo}"]`),
    q = semAcento(e.target.value);
  const todas = sugestoes(tipo);
  // primeiro quem começa com o que foi digitado
  const achou = todas
    .filter((x) => semAcento(x).includes(q))
    .sort((a, b) => semAcento(b).startsWith(q) - semAcento(a).startsWith(q))
    .slice(0, 5);
  if (q && tipo == 'ex' && !todas.some((x) => semAcento(x) == q)) achou.push(e.target.value.trim());
  caixa.hidden = !q || !achou.length;
  caixa.innerHTML = achou
    .map((x) => `<button type="button" data-sug="${esc(x)}">${esc(x)}</button>`)
    .join('');
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-sug]');
  if (b) escolher(b.closest('.previsao').parentElement.querySelector('[data-busca]'), b.dataset.sug);
});
document.addEventListener('keydown', (e) => {
  if (e.key != 'Enter' || e.target.dataset.busca != 'ex') return;
  e.preventDefault(); // Enter adiciona o exercício, não salva o treino
  const primeiro = e.target.parentElement.querySelector('[data-sug]');
  if (e.target.value.trim() && primeiro) escolher(e.target, primeiro.dataset.sug);
});
setInterval(checarAvisos, 30000);
