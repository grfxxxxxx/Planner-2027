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
        `<div class="row"><span><b>${esc(a.tipo)}</b> ${a.d.split('-').reverse().slice(0, 2).join('/')}<br>${duracao(a.min)}${a.km ? ` · ${a.km} km · ${duracao(a.min / a.km)}/km` : ''}${a.fc ? ` · ${a.fc} bpm` : ''}${(a.ex || []).map((x) => '<br>' + esc(x.n)).join('')}</span>${apagar('ativ.' + i)}</div>`,
    )
    .join('');
  const min = roda('min', '⏱️ Tempo');
  const meio = tipoSel == 'Corrida' ? roda('km', '📏 Distância') + min : min + musculos();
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
  return `<h2>Escola</h2><details class="novo"><summary>＋ Nova tarefa ou prova</summary><form class="ficha" data-nf="escola"><div class="chips tipos">${['Tarefa', 'Prova'].map((t, i) => `<label class="opcao"><input type="radio" name="tipo" value="${t}" ${i ? '' : 'checked'}><span>${i ? '📝' : '📚'} ${t}</span></label>`).join('')}</div>
<label>Matéria${campo('mat', 'Ex.: Física', 'type="text" required')}</label><label>O que é? (opcional)${campo('n', 'Ex.: lista de exercícios')}</label>
${data('dia', 'Entrega ou prova', '', 'Escolher o dia')}${relogio('hora', 'Horário', '07:00', false)}<label>O que revisar (opcional)${campo('rev', 'Separe com vírgula')}</label><button class="p">Adicionar</button></form></details>${box(html || '<p>Nada da escola por enquanto.</p>')}`;
}
// ----- seletor de rodinha (tempo e distância) -----
const duracao = (min) => {
  const t = Math.round(min * 60),
    h = Math.floor(t / 3600),
    m = Math.floor(t / 60) % 60,
    s = t % 60;
  return [h && h + ' h', m && m + ' min', s && s + ' s'].filter(Boolean).join(' ') || '0 min';
};
const RODAS = {
  min: {
    titulo: 'Tempo',
    colunas: [
      [23, 'h'],
      [59, 'm'],
      [59, 's'],
    ],
    abrir: (v) => {
      const t = Math.round(v * 60);
      return [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60];
    },
    valor: ([h, m, s]) => +(h * 60 + m + s / 60).toFixed(4),
    texto: duracao,
  },
  km: {
    titulo: 'Distância',
    colunas: [
      [200, 'km'],
      [99, ''],
    ],
    abrir: (v) => {
      const c = Math.round(v * 100);
      return [Math.floor(c / 100), c % 100];
    },
    valor: ([k, c]) => (k * 100 + c) / 100,
    texto: (v) => v.toFixed(2).replace('.', ',') + ' km',
  },
};
const roda = (name, rotulo) =>
  `<div class="data roda"><span>${rotulo}</span><button type="button" data-roda="${name}">Toque para escolher</button><input type="hidden" name="${name}"></div>`;
function abrirRoda(botao) {
  const r = RODAS[botao.dataset.roda],
    input = botao.nextElementSibling,
    ini = r.abrir(+input.value || 0);
  const d = document.createElement('dialog');
  d.className = 'seletor';
  d.setAttribute('aria-label', r.titulo);
  d.innerHTML = `<h2>${r.titulo}</h2><div class="rodas">${r.colunas.map(([max, un], c) => `${c && botao.dataset.roda == 'km' ? '<b>,</b>' : ''}<div class="coluna" tabindex="0" aria-label="${un || 'centésimos'}">${Array.from({ length: max + 1 }, (_, i) => `<div data-v="${i}">${botao.dataset.roda == 'km' && c ? String(i).padStart(2, '0') : i}${un ? ' ' + un : ''}</div>`).join('')}</div>`).join('')}</div><p><button type="button" data-cancela>Cancelar</button> <button type="button" class="p" data-pronto>OK</button></p>`;
  document.body.append(d);
  d.showModal();
  const cols = [...d.querySelectorAll('.coluna')];
  const atual = (c) => Math.round(c.scrollTop / 44);
  const marcar = (c) => [...c.children].forEach((x, i) => x.classList.toggle('sel', i == atual(c)));
  cols.forEach((c, i) => {
    c.scrollTop = ini[i] * 44;
    marcar(c);
    c.onscroll = () => marcar(c);
    c.onclick = (e) =>
      e.target.dataset.v != null && c.scrollTo({ top: e.target.dataset.v * 44, behavior: 'smooth' });
    c.onkeydown = (e) => {
      const passo = { ArrowUp: -1, ArrowDown: 1 }[e.key];
      if (!passo) return;
      e.preventDefault();
      c.scrollTop = (atual(c) + passo) * 44;
    };
  });
  const fechar = () => d.remove();
  d.oncancel = fechar;
  d.querySelector('[data-cancela]').onclick = fechar;
  d.querySelector('[data-pronto]').onclick = () => {
    const v = r.valor(cols.map(atual));
    input.value = v || '';
    botao.textContent = v ? r.texto(v) : 'Toque para escolher';
    fechar();
  };
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-roda]');
  if (b) abrirRoda(b);
});

// aceita "8", "8h", "8h30", "800", "08:00", separados por vírgula ou "e"
const lerHorarios = (texto) => [...new Set(texto.toLowerCase().split(/[,;]|\se\s|\s+(?=\d)/).map((t) => {
  const m = t.replace(/\s/g, '').match(/^(\d{1,2})(?:[:h.]?(\d{2}))?(?:h|hs|horas)?$/);
  return m && +m[1] < 24 && +(m[2] || 0) < 60 ? m[1].padStart(2, '0') + ':' + (m[2] || '00') : null;
}).filter(Boolean))].sort();
// ----- relógio para escolher a hora -----
const pilulas = (lista, varios) => lista.map((h) => `<button type="button" data-relogio="${h}">🕒 ${h}</button>${varios ? `<button type="button" data-remove="${h}" aria-label="Tirar ${h}">×</button>` : ''}`).join(' ') + (varios || !lista.length ? ' <button type="button" data-relogio="">＋ Escolher hora</button>' : '');
const relogio = (name, rotulo, valor, varios) => `<div class="data hora" data-varios="${varios ? 1 : ''}"><span>${rotulo}</span><div class="pilulas">${pilulas(valor ? [valor] : [], varios)}</div><input type="hidden" name="${name}" value="${valor}"></div>`;
const dois = (n) => String(n).padStart(2, '0');
function abrirRelogio(inicial, pronto) {
  let [h, m] = (inicial || '08:00').split(':').map(Number), modo = 'h';
  const d = document.createElement('dialog');
  d.className = 'seletor';
  d.setAttribute('aria-label', 'Escolher hora');
  const ponto = (texto, i, raio, valor, sel) => {
    const a = (i * Math.PI) / 6;
    return `<button type="button" class="num${sel ? ' sel' : ''}" data-v="${valor}" style="left:${50 + raio * Math.sin(a)}%;top:${50 - raio * Math.cos(a)}%">${texto}</button>`;
  };
  const desenhar = () => {
    const nums = Array.from({ length: 12 }, (_, i) =>
      modo == 'h'
        ? ponto(i || 12, i, 41, i || 12, h == (i || 12)) + ponto(i ? i + 12 : '00', i, 26, i ? i + 12 : 0, h == (i ? i + 12 : 0))
        : ponto(dois(i * 5), i, 41, i * 5, m == i * 5),
    ).join('');
    const giro = modo == 'h' ? (h % 12) * 30 : m * 6, tam = modo == 'h' && (h == 0 || h > 12) ? 26 : 41;
    d.innerHTML = `<div class="visor"><button type="button" data-modo="h" class="${modo == 'h' ? 'p' : ''}">${dois(h)}</button><b>:</b><button type="button" data-modo="m" class="${modo == 'm' ? 'p' : ''}">${dois(m)}</button></div>
<p class="dica">Arraste o ponteiro ${modo == 'h' ? 'até a hora' : 'até os minutos'}</p><div class="mostrador"><i style="height:${tam}%;rotate:${giro}deg"><b></b></i>${nums}</div>${modo == 'm' ? '<div class="ajuste"><button type="button" data-soma="-1">− 1 min</button><button type="button" data-soma="1">+ 1 min</button></div>' : ''}<p><button type="button" data-cancela>Cancelar</button> <button type="button" class="p" data-ok>OK</button></p>`;
  };
  d.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    e.stopPropagation();
    if (b.dataset.modo) modo = b.dataset.modo;
    if (b.dataset.v != null && e.detail == 0) {
      if (modo == 'h') {
        h = +b.dataset.v;
        modo = 'm';
      } else m = +b.dataset.v;
    }
    if (b.dataset.soma) m = (m + +b.dataset.soma + 60) % 60;
    if (b.dataset.cancela != null) return d.remove();
    if (b.dataset.ok != null) {
      pronto(dois(h) + ':' + dois(m));
      return d.remove();
    }
    desenhar();
  };
  // arrastar o ponteiro: o ângulo escolhe o número; perto do centro são as horas de dentro
  d.onpointerdown = (e) => {
    const area = e.target.closest('.mostrador')?.getBoundingClientRect();
    if (!area) return;
    e.preventDefault();
    const apontar = (p) => {
      const x = p.clientX - area.left - area.width / 2, y = p.clientY - area.top - area.height / 2;
      const volta = (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1;
      if (modo == 'm') m = Math.round(volta * 60) % 60;
      else {
        const i = Math.round(volta * 12) % 12, dentro = Math.hypot(x, y) < area.width * 0.335;
        h = dentro ? (i ? i + 12 : 0) : i || 12;
      }
      desenhar();
    };
    const soltar = () => {
      removeEventListener('pointermove', apontar);
      removeEventListener('pointerup', soltar);
      removeEventListener('pointercancel', soltar);
      if (modo == 'h') modo = 'm';
      desenhar();
    };
    addEventListener('pointermove', apontar);
    addEventListener('pointerup', soltar);
    addEventListener('pointercancel', soltar);
    apontar(e);
  };
  d.oncancel = () => d.remove();
  desenhar();
  document.body.append(d);
  d.showModal();
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-relogio],[data-remove]');
  const bloco = b?.closest('.hora');
  if (!bloco) return;
  const input = bloco.querySelector('input'), varios = !!bloco.dataset.varios;
  const lista = input.value ? input.value.split(',') : [];
  const gravar = (nova) => {
    input.value = [...new Set(nova)].sort().join(',');
    bloco.querySelector('.pilulas').innerHTML = pilulas(input.value ? input.value.split(',') : [], varios);
  };
  if (b.dataset.remove) return gravar(lista.filter((x) => x != b.dataset.remove));
  const antigo = b.dataset.relogio;
  abrirRelogio(antigo, (novo) => gravar(varios ? [...lista.filter((x) => x != antigo), novo] : [novo]));
});

// ----- calendário para escolher datas -----
const br = (d) => d.split('-').reverse().join('/');
const data = (name, rotulo, valor, vazio) =>
  `<div class="data" data-vazio="${vazio}"><span>${rotulo}</span><button type="button" data-abre>📅 ${valor ? br(valor) : vazio}</button><input type="hidden" name="${name}" value="${valor}"><div class="box mini" hidden></div></div>`;
function mes(caixa, ref) {
  const [a, m] = ref.split('-').map(Number),
    ini = new Date(a, m - 1, 1),
    sel = caixa.parentElement.querySelector('input').value;
  const iso = (d) => d.toLocaleDateString('sv');
  const dias = Array.from({ length: new Date(a, m, 0).getDate() }, (_, i) => iso(new Date(a, m - 1, i + 1)));
  caixa.innerHTML = `<div class="topo"><button type="button" data-mes="${iso(new Date(a, m - 2, 1))}" aria-label="Mês anterior">‹</button><b>${ini.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</b><button type="button" data-mes="${iso(new Date(a, m, 1))}" aria-label="Próximo mês">›</button></div>
<div class="grade">${[...'DSTQQSS'].map((x) => `<small>${x}</small>`).join('')}${'<i></i>'.repeat(ini.getDay())}${dias.map((d) => `<button type="button" data-dia="${d}" class="${d == sel ? 'p' : d == today() ? 'hoje' : ''}">${+d.slice(8)}</button>`).join('')}</div>
<button type="button" data-dia="">${caixa.parentElement.dataset.vazio == 'Sem data final' ? 'Sem data final' : 'Limpar'}</button>`;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-abre],[data-mes],[data-dia]');
  const bloco = b?.closest('.data');
  if (!bloco) return;
  const caixa = bloco.querySelector('.mini'),
    input = bloco.querySelector('input');
  if (b.dataset.mes) return mes(caixa, b.dataset.mes);
  if (b.dataset.dia != null) {
    input.value = b.dataset.dia;
    bloco.querySelector('[data-abre]').textContent =
      '📅 ' + (input.value ? br(input.value) : bloco.dataset.vazio);
    caixa.hidden = true;
    return;
  }
  caixa.hidden = !caixa.hidden;
  if (!caixa.hidden) mes(caixa, input.value || today());
});

const medsDoDia = (d) =>
  S.meds.flatMap((m, i) =>
    (!m.ini || d >= m.ini) && (!m.ate || d <= m.ate) ? m.h.map((h) => ({ m, i, h, k: m.n + '@' + h })) : [],
  );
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
  )}${S.meds.map((m, i) => ((m.ate && m.ate < d) || m.ini > d ? `<div class="row done"><span>${esc(m.n)} · ${m.ini > d ? 'começa em ' + br(m.ini) : 'encerrado'}</span>${apagar('meds.' + i)}</div>` : '')).join('')}<details class="novo"><summary>＋ Novo remédio</summary><form class="ficha" data-nf="med"><label>Nome do remédio${campo('n', 'Ex.: Vitamina D', 'type="text" required')}</label>${relogio('h', 'Horários', '', true)}
<div class="duas">${data('ini', 'Começou em', today(), 'Escolher')}${data('ate', 'Vai até', '', 'Sem data final')}</div><button class="p">Adicionar</button></form></details>`;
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

// ----- dinheiro: lançar e relatório do mês -----
const CATS = {
  Delivery: '🛵',
  Mercado: '🛒',
  Transporte: '🚌',
  Lazer: '🎮',
  Estudos: '📚',
  Saúde: '💊',
  Compras: '🛍️',
  Outros: '📦',
};
const CORES = [
  '#e4572e',
  '#2e4bd8',
  '#17a398',
  '#f3a712',
  '#8e5cd9',
  '#d6498f',
  '#5b8c3a',
  '#7a869a',
  '#8b5e3c',
];
let mesRel = ''; // vazio = mês atual
const opcao = (name, valor, texto, marcado) =>
  `<label class="opcao"><input type="radio" name="${name}" value="${valor}" ${marcado ? 'checked' : ''}><span>${texto}</span></label>`;
const lancar =
  () => `<h2>Movimentar</h2><details class="novo"><summary>＋ Anotar gasto</summary><form class="ficha" data-nf="gasto"><div class="chips">${Object.entries(CATS)
    .map(([c, i], k) => opcao('cat', c, i + ' ' + c, !k))
    .join(
      '',
    )}</div><label>Valor${campo('v', 'R$', 'type="number" min="0.01" step="0.01" inputmode="decimal" required')}</label><label>Detalhe (opcional)${campo('t', 'Ex.: pizza')}</label><button class="p">Anotar gasto</button></form></details>
<details class="novo"><summary>＋ Anotar entrada</summary><form class="ficha" data-nf="ganho"><label>Valor${campo('v', 'R$', 'type="number" min="0.01" step="0.01" inputmode="decimal" required')}</label><label>De onde veio (opcional)${campo('t', 'Ex.: mesada, salário')}</label><button class="p">Anotar entrada</button></form></details>`;
const categoria = (g) => g.cat || (g.t.startsWith('Retirada:') ? 'Do guardado' : 'Outros');
function pizza(itens, total) {
  let ang = -Math.PI / 2;
  const ponto = (a, cx, cy) => `${(cx + 90 * Math.cos(a)).toFixed(2)} ${(cy + 90 * Math.sin(a)).toFixed(2)}`;
  const fatias = itens.map(([nome, v], i) => {
    const parte = v / total,
      fim = ang + parte * 2 * Math.PI;
    // a maior fatia sai um pouco do centro
    const d = i == 0 && itens.length > 1 ? 8 : 0,
      meio = (ang + fim) / 2;
    const cx = 100 + d * Math.cos(meio),
      cy = 100 + d * Math.sin(meio);
    const forma =
      itens.length == 1
        ? `<circle cx="100" cy="100" r="90" fill="${CORES[i]}"/>`
        : `<path d="M${cx} ${cy}L${ponto(ang, cx, cy)}A90 90 0 ${parte > 0.5 ? 1 : 0} 1 ${ponto(fim, cx, cy)}Z" fill="${CORES[i]}"/>`;
    ang = fim;
    return forma;
  });
  return `<svg class="pizza" viewBox="0 0 200 200" role="img" aria-label="Gráfico de gastos por categoria">${fatias.join('')}</svg>`;
}
function relatorio() {
  mesRel ||= today().slice(0, 7);
  const doMes = (l) => l.map((x, i) => [x, i]).filter(([x]) => x.d.startsWith(mesRel));
  const saidas = doMes(S.spent),
    entradas = doMes(S.ganhos);
  const soma = (l) => l.reduce((a, [x]) => a + x.v, 0);
  const saiu = soma(saidas),
    entrou = soma(entradas);
  const cats = {};
  for (const [g] of saidas) cats[categoria(g)] = (cats[categoria(g)] || 0) + g.v;
  const itens = Object.entries(cats).sort((a, b) => b[1] - a[1]);
  const [ano, m] = mesRel.split('-');
  const titulo = new Date(ano, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const legenda = itens
    .map(
      ([nome, v], i) =>
        `<div class="row"><i class="cor" style="background:${CORES[i]}"></i><span>${CATS[nome] || '🏦'} ${esc(nome)} · ${Math.round((100 * v) / saiu)}%</span><b>${brl(v)}</b></div>`,
    )
    .join('');
  const lista = [
    ...saidas.map(([x, i]) => [x, 'spent.' + i, '−']),
    ...entradas.map(([x, i]) => [x, 'ganhos.' + i, '+']),
  ]
    .sort((a, b) => b[0].d.localeCompare(a[0].d))
    .map(
      ([x, p, sinal]) =>
        `<div class="row"><span>${esc(x.t)}<br><small>${br(x.d)}</small></span><b>${sinal} ${brl(x.v)}</b>${apagar(p)}</div>`,
    )
    .join('');
  return `<h2>Resumo do mês</h2><div class="navmes"><button data-rel="-1" aria-label="Mês anterior">‹</button><b>${titulo}</b><button data-rel="1" aria-label="Próximo mês">›</button></div>
<div class="totais"><div class="box">Entrou<b>${brl(entrou)}</b></div><div class="box">Saiu<b>${brl(saiu)}</b></div><div class="box">${entrou >= saiu ? 'Sobrou' : 'Faltou'}<b>${brl(Math.abs(entrou - saiu))}</b></div></div>
${itens.length ? `<p>Onde mais gastou: <b>${esc(itens[0][0])}</b> (${brl(itens[0][1])})</p>${pizza(itens, saiu)}<div class="box">${legenda}</div>` : '<p>Nenhum gasto neste mês.</p>'}
${lista ? `<details><summary>Ver tudo do mês</summary><div class="box">${lista}</div></details>` : ''}`;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-rel]');
  if (!b) return;
  const [ano, m] = mesRel.split('-').map(Number);
  mesRel = new Date(ano, m - 1 + +b.dataset.rel, 1).toLocaleDateString('sv').slice(0, 7);
  draw();
});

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
  const vazio = tipo == 'ativ' && [...e.target.querySelectorAll('.roda input')].find((i) => !(+i.value > 0));
  if (vazio) return alert(vazio.name == 'km' ? 'Escolha a distância.' : 'Escolha o tempo.');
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
  if (tipo == 'gasto' || tipo == 'ganho') {
    const valor = Math.round(+v.v * 100) / 100;
    if (!(valor > 0)) return;
    const item = {
      id: novoId(),
      t: v.t || v.cat || 'Entrada',
      v: valor,
      d: today(),
      ...(v.cat && { cat: v.cat }),
    };
    (tipo == 'gasto' ? S.spent : S.ganhos).push(item);
    mesRel = today().slice(0, 7);
  }
  if (tipo == 'escola' && !v.dia) return alert('Escolha o dia no calendário.');
  if (tipo == 'escola' && v.mat)
    S.escola.push({
      id: novoId(),
      tipo: v.tipo,
      mat: v.mat,
      n: v.n,
      prazo: v.dia + 'T' + v.hora,
      d: false,
      rev: v.rev
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .map((t) => ({ t, d: false })),
    });
  if (tipo == 'med') {
    const h = lerHorarios(v.h);
    if (v.ate && v.ate < v.ini) return alert('A data final é antes do começo.');
    if (!v.n || !h.length) return alert('Escolha pelo menos um horário no relógio.');
    const m = S.meds.find((x) => x.n.toLowerCase() == v.n.toLowerCase());
    if (m) Object.assign(m, { h: [...new Set([...m.h, ...h])].sort(), ini: v.ini, ate: v.ate });
    else S.meds.push({ n: v.n, h, ini: v.ini, ate: v.ate });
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
// ----- adesivos: a pessoa cola onde quiser, em qualquer aba -----
let colando = false, marcado = null;
const EMOJIS = ['⭐', '❤️', '🔥', '🌸', '🦋', '🍀', '🌈', '✨', '🐱', '🐶', '🎧', '⚽', '🎮', '🍕', '💪', '📚'];
const GRITOS = { Semana: 'Uma semana de cada vez', Metas: 'Mira e vai', Dinheiro: 'Cada real conta', Treino: 'Sem desculpa', Mais: 'Do seu jeito' };
function enfeitar(app) {
  const titulo = app.querySelector('h1');
  if (!GRITOS[tab] || !titulo || app.querySelector('.fita')) return;
  titulo.insertAdjacentHTML('afterend', `<div class="fita" aria-hidden="true"><div>${`${GRITOS[tab]} ✺ `.repeat(8)}</div></div>`);
}
function colarAdesivos() {
  const app = $('#app');
  enfeitar(app);
  app.querySelectorAll('.cola').forEach((x) => x.remove());
  app.classList.toggle('editando', colando);
  for (const a of S.adesivos.filter((a) => a.aba == tab)) {
    const el = document.createElement('div');
    el.className = 'cola' + (a.emoji ? '' : ' texto') + (colando && a.id == marcado ? ' sel' : '');
    el.dataset.id = a.id;
    el.textContent = a.t;
    el.style.cssText = `left:${a.x}%;top:${a.y}px;font-size:${a.s}px;rotate:${a.r}deg`;
    app.append(el);
  }
}
const botaoAdesivos = document.createElement('button');
botaoAdesivos.id = 'abre-adesivos';
botaoAdesivos.textContent = '✨';
botaoAdesivos.setAttribute('aria-label', 'Adesivos');
const painel = document.createElement('div');
painel.id = 'painel';
painel.hidden = true;
painel.innerHTML = `<p>Toque para colar. Arraste para mudar de lugar.</p>${EMOJIS.map((e) => `<button data-cola="${e}">${e}</button>`).join('')}<input type="text" maxlength="24" placeholder="Ou escreva algo…" aria-label="Texto do adesivo"><button data-faz="texto">Colar</button><button data-faz="maior">➕</button><button data-faz="menor">➖</button><button data-faz="girar">🔄</button><button data-faz="tirar">🗑️</button><button class="p" data-faz="pronto">Pronto</button>`;
document.body.append(botaoAdesivos, painel);
function colar(t, emoji) {
  const y = Math.max(40, innerHeight * 0.35 - $('#app').getBoundingClientRect().top);
  marcado = novoId();
  S.adesivos.push({ id: marcado, aba: tab, t, emoji, x: 50, y: Math.round(y), s: emoji ? 56 : 32, r: -6 });
}
botaoAdesivos.onclick = () => {
  colando = !colando;
  painel.hidden = !colando;
  colarAdesivos();
};
painel.onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const a = S.adesivos.find((x) => x.id == marcado), faz = b.dataset.faz, campoTexto = painel.querySelector('input');
  if (b.dataset.cola) colar(b.dataset.cola, true);
  if (faz == 'texto' && campoTexto.value.trim()) {
    colar(campoTexto.value.trim(), false);
    campoTexto.value = '';
  }
  if (faz == 'pronto') return botaoAdesivos.onclick();
  if (a && faz == 'maior') a.s = Math.min(160, a.s + 10);
  if (a && faz == 'menor') a.s = Math.max(16, a.s - 10);
  if (a && faz == 'girar') a.r = (a.r + 15) % 360;
  if (a && faz == 'tirar') S.adesivos.splice(S.adesivos.indexOf(a), 1);
  save();
  colarAdesivos();
};
document.addEventListener('pointerdown', (e) => {
  const el = colando && e.target.closest('.cola');
  if (!el) return;
  e.preventDefault();
  marcado = el.dataset.id;
  const a = S.adesivos.find((x) => x.id == marcado), area = $('#app').getBoundingClientRect();
  document.querySelectorAll('.cola').forEach((x) => x.classList.toggle('sel', x == el));
  const mover = (m) => {
    a.x = +Math.min(95, Math.max(5, ((m.clientX - area.left) / area.width) * 100)).toFixed(1);
    a.y = Math.round(Math.min(area.height, Math.max(20, m.clientY - area.top)));
    el.style.left = a.x + '%';
    el.style.top = a.y + 'px';
  };
  const soltar = () => {
    removeEventListener('pointermove', mover);
    removeEventListener('pointerup', soltar);
    removeEventListener('pointercancel', soltar);
    save();
  };
  addEventListener('pointermove', mover);
  addEventListener('pointerup', soltar);
  addEventListener('pointercancel', soltar);
});

setInterval(checarAvisos, 30000);

// ----- movimento: abertura, cortina entre abas, rolagem e cursor -----
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CORES_ABA = { Hoje: '#e1121c', Semana: '#2a1be0', Metas: '#ff5fc4', Dinheiro: '#c6ff3d', Treino: '#ff5a1f', Mais: '#ffd400' };
function cortina(nome, classe) {
  const c = document.createElement('div');
  c.className = `cortina ${classe} t-${nome}`;
  c.setAttribute('aria-hidden', 'true');
  c.style.background = CORES_ABA[nome] || '#2a1be0';
  c.innerHTML = `<b>${esc(nome)}</b>`;
  document.body.append(c);
  setTimeout(() => c.remove(), classe == 'entrada' ? 1500 : 750);
}
if (!calmo) {
  addEventListener('DOMContentLoaded', () => {
    try {
      if (sessionStorage.getItem('plannerAbriu')) return;
      sessionStorage.setItem('plannerAbriu', '1');
    } catch (e) {}
    cortina('Planner', 'entrada');
  });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-t]')?.dataset.t;
    if (t && t != tab) cortina(t, 'troca');
  }, true);
  // letras e faixas reagem à rolagem
  let antes = 0, espera = false;
  addEventListener('scroll', () => {
    if (espera) return;
    espera = true;
    requestAnimationFrame(() => {
      const s = document.documentElement.style;
      s.setProperty('--sy', Math.min(scrollY, 600));
      s.setProperty('--sk', Math.max(-10, Math.min(10, (scrollY - antes) / 4)) + 'deg');
      antes = scrollY;
      espera = false;
      clearTimeout(cortina.parar);
      cortina.parar = setTimeout(() => s.setProperty('--sk', '0deg'), 120);
    });
  }, { passive: true });
}
