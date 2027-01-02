// ===== Dados =====
const K = 'planner2027';
const item = (t) => ({ t, d: false });
let S = {
  tasks: [],
  habits: [],
  log: {},
  water: {},
  week: [[], [], [], [], [], [], []],
  money: 0,
  goal: 0,
  routine: [],
  sups: [],
  took: {},
  sleep: {},
  q: 0,
  goals: [],
};
try {
  Object.assign(S, JSON.parse(localStorage.getItem(K)) || {});
} catch (e) {}
// Campos que faltam. Não mudar a ordem: a sincronização compara o texto salvo.
for (const [k, v] of Object.entries({
  name: '',
  color: '',
  n: { sleep: 8, water: 8, train: 5 },
  loads: [],
  streaks: [],
  mood: {},
  dep: {},
  wk: [[], [], [], [], [], [], []],
  wkd: {},
  ml: {},
  rev: {},
  spent: [],
  names: Array(7).fill(''),
  nota: '',
  fundo: 'aba',
  lemb: ['10:00', '14:30', '17:30', '15:00', '21:15'],
  hist: {},
  ativ: [],
  presets: [],
  meds: [],
  escola: [],
  ganhos: [],
}))
  if (!S[k]) S[k] = v;
const save = () => {
  try {
    localStorage.setItem(K, JSON.stringify(S));
  } catch (e) {}
};

// ===== Utilidades =====
const $ = (s) => document.querySelector(s),
  esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let tab = 'Hoje',
  mo = new Date().getMonth(),
  ano = new Date().getFullYear();
const hrs = ([a, b]) => {
  const m = (t) => +t.slice(0, 2) * 60 + +t.slice(3);
  return ((m(b) - m(a) + 1440) % 1440) / 60;
};
const fh = (x) => Math.floor(x) + 'h' + String(Math.round((x % 1) * 60)).padStart(2, '0');
const today = () => new Date().toLocaleDateString('sv');
const row = (o, a, x) =>
  `<div class="row ${o.d ? 'done' : ''}"><input type="checkbox" aria-label="Concluir ${esc(o.t)}" data-c="${a}" ${o.d ? 'checked' : ''}><span>${esc(o.t)}</span><button data-x="${x}" aria-label="Apagar">×</button></div>`;
const add = (k, ph) =>
  `<form data-f="${k}"><input type="text" required placeholder="${ph}" aria-label="${ph}"><button class="p">Adicionar</button></form>`;
const at = (p) => p.reduce((o, k) => o[k], S);
const box = (x) => `<div class="box">${x}</div>`,
  brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const frm = (k, f, l) => `<form data-g="${k}">${f}<button class="p">${l}</button></form>`,
  inp = (ph, t = 'text') => `<input type="${t}" required placeholder="${ph}" aria-label="${ph}">`;
const M = () => ano + '-' + String(mo + 1).padStart(2, '0');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  out = 'cubic-bezier(.2,.8,.2,1)';

// ===== Ações gerais (cliques, caixas e formulários) =====
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (b.id == 'q') {
    S.q++;
  } else if (d.m) {
    const x = new Date(ano, mo + +d.m);
    mo = x.getMonth();
    ano = x.getFullYear();
  } else if (d.t) {
    tab = d.t;
    scrollTo(0, 0);
  } else if (d.x) {
    const p = d.x.split('.'),
      i = p.pop();
    at(p).splice(i, 1);
  } else if (d.th) S.theme = d.th;
  else if (b.id == 'rs') {
    if (b.dataset.ok) {
      apagarAparelho();
    } else {
      b.dataset.ok = 1;
      b.textContent = 'Toque de novo para confirmar';
    }
    return;
  } else return;
  save();
  draw();
});
document.addEventListener('change', (e) => {
  const c = e.target.dataset.c;
  if (!c) return;
  const [k, a, b] = c.split('.'),
    v = e.target.checked;
  if (k == 'escola') at(c.split('.')).d = v;
  if (k == 't') S.tasks[a].d = v;
  if (k == 'w') S.week[a][b].d = v;
  if (k == 'g') S.goals[a].s[b].d = v;
  if (k == 's') {
    const d = today(),
      n = S.sups[a];
    S.took[d] = (S.took[d] || []).filter((x) => x != n);
    if (v) S.took[d].push(n);
  }
  if (k == 'h') {
    const d = today(),
      n = S.habits[a];
    S.log[d] = (S.log[d] || []).filter((x) => x != n);
    if (v) S.log[d].push(n);
  }
  save();
  draw();
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  const k = e.target.dataset.f;
  if (!k) return;
  const v = e.target.querySelector('input').value.trim();
  if (!v) return;
  if (k == 'sleep') {
    S.sleep[today()] = [...e.target.querySelectorAll('input')].map((i) => i.value);
    save();
    draw();
    return;
  }
  if (k == 'money') dep(+v);
  else if (k == 'goal') S.goal = +v;
  else
    at(k.split('.')).push(
      k == 'habits' || k == 'sups' || k == 'routine' ? v : k == 'goals' ? { n: v, s: [] } : item(v),
    );
  save();
  draw();
});
document.addEventListener('submit', (e) => {
  const k = e.target.dataset.g;
  if (!k || k == 'ex') return;
  const [a, b] = [...e.target.querySelectorAll('input')].map((i) => i.value.trim());
  if (!a) return;
  if (k == 'streak') S.streaks.push({ n: a, from: today() });
  else if (k == 'name') S.name = a;
  else if (k == 'bk') {
    try {
      const o = JSON.parse(a);
      if (!Array.isArray(o.wk) && !Array.isArray(o.week)) return;
      const antes = JSON.stringify(S);
      Object.assign(S, o);
      try {
        for (const t in V) V[t]();
      } catch (x) {
        Object.assign(S, JSON.parse(antes));
        return;
      }
    } catch (x) {
      return;
    }
  } else S.n[k] = +a;
  save();
  draw();
});
document.addEventListener(
  'click',
  (e) => {
    const b = e.target.closest('button[data-x]');
    if (!b || !/^goals\.\d+$/.test(b.dataset.x) || b.dataset.ok) return;
    e.stopImmediatePropagation();
    b.dataset.ok = 1;
    b.textContent = 'Toque de novo para apagar';
  },
  true,
);
document.addEventListener('submit', (e) => {
  if (e.target.dataset.cad == null) return;
  const f = e.target.elements,
    n = f.n.value.trim();
  if (!n) return;
  S.name = n;
  S.gen = f.sx.value;
  S.niver = f.d.value && f.m.value ? f.m.value.padStart(2, '0') + '-' + f.d.value.padStart(2, '0') : '';
  const novo = !S.cad;
  S.cad = 1;
  if (f.a.value) S.n.ml = +f.a.value;
  const g = f.g ? f.g.value.trim() : '';
  if (g) S.goals.push({ n: g, s: [] });
  save();
  novo ? perso() : fecha();
});

// ===== Hoje =====
const Q = [
  'Comece pequeno, mas comece hoje.',
  'Um treino ruim ainda conta mais que nenhum.',
  'Constância vence empolgação.',
  'Descansar também faz parte do plano.',
  'O ano é feito de terças-feiras comuns.',
  'Perdeu um dia? Volte no próximo.',
  'Meta sem próximo passo é só desejo.',
];
// Primeiro dia com algum registro (não cria campo novo nos dados)
const diaNoPlanner = () => {
  const d = [S.log, S.ml, S.water, S.wkd, S.sleep, S.took, S.mood].flatMap((o) => Object.keys(o));
  d.push(...S.spent.map((g) => g.d), ...S.ativ.map((x) => x.d), today());
  return Math.round((new Date(today()) - new Date(d.sort()[0])) / 864e5) + 1;
};
// selo girando e faixa de texto da capa
const selo = `<svg class="selo" viewBox="0 0 100 100" aria-hidden="true"><path id="volta" d="M50 12a38 38 0 1 1-.1 0" fill="none"/><text><textPath href="#volta" textLength="236">UM DIA DE CADA VEZ ✦ BORA ✦</textPath></text><text class="meio" x="50" y="60">★</text></svg>`;
const faixa = `<div class="faixa" aria-hidden="true"><div>${'<span>HOJE É DIA ✦ SEM DESCULPA ✦ </span>'.repeat(6)}</div></div>`;
// comemoração ao concluir algo na aba Hoje
const FRASES = ['NADA MAL!', 'BOA!', 'ARRASOU!', 'MAIS UM!'];
document.addEventListener('change', (e) => {
  if (tab != 'Hoje' || e.target.type != 'checkbox' || !e.target.checked) return;
  const s = document.createElement('div');
  s.className = 'adesivo';
  s.setAttribute('role', 'status');
  s.textContent = FRASES[Math.floor(Math.random() * FRASES.length)];
  document.body.append(s);
  setTimeout(() => s.remove(), 1300);
});
const topoHoje = () => {
  const n = new Date(),
    w = Math.min(51, Math.floor((n - new Date(n.getFullYear(), 0, 1)) / 6048e5));
  return `<div class="hero">${selo}${faixa}<h1>${n.getFullYear()}</h1><p>${n.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}. Seu dia ${diaNoPlanner()} no planner. Cada quadrado é uma semana.</p>
<div class="year" aria-hidden="true">${Array.from({ length: 52 }, (_, i) => `<i class="${i < w ? 'past' : i == w ? 'now' : ''}"></i>`).join('')}</div><p>“${Q[S.q % Q.length]}”</p><button class="p" id="q">Outra frase</button></div>`;
};
const agua = () => {
  const ml = S.ml[today()] || 0,
    meta = S.n.ml || 2000;
  return `<h2>Água: ${ml} de ${meta} ml</h2><progress max="${meta}" value="${ml}"></progress><p><button class="p" data-ml="200">Copo +200 ml</button> <button class="p" data-ml="500">Garrafinha +500 ml</button> <button data-ml="-200">−200 ml</button></p>`;
};
const resumoTreino = () => {
  const done = S.wkd[today()] || [];
  return `<div><h2>Treino de hoje</h2>${box(S.wk[(new Date().getDay() + 6) % 7].map((x) => `<div class="row"><span>${done.includes(x.n) ? '✓ ' : ''}<b>${esc(x.n)}</b><br>${esc(x.r)}${x.kg ? ', ' + x.kg + ' kg' : ''}</span></div>`).join('') || '<p>Nenhum exercício para hoje.</p>')}<p><button data-t="Treino">Abrir treino</button></p></div>`;
};
const habitos = () => {
  const h = S.log[today()] || [];
  return `<h2>Hábitos de hoje</h2><div class="box">${S.habits.map((t, i) => row({ t, d: h.includes(t) }, 'h.' + i, 'habits.' + i)).join('')}</div>${add('habits', 'Novo hábito')}`;
};
const tarefas = () =>
  `<h2>Tarefas</h2>${add('tasks', 'Ex.: revisar física às 15h')}<div class="box">${S.tasks.map((t, i) => row(t, 't.' + i, 'tasks.' + i)).join('') || '<p>Nada pendente. Adicione a primeira tarefa.</p>'}</div>`;
const sono = () => {
  const d = today(),
    sl = S.sleep[d] || ['22:00', '05:40'];
  const bars = [6, 5, 4, 3, 2, 1, 0]
    .map((k) => {
      const x = new Date(Date.now() - k * 864e5),
        v = S.sleep[x.toLocaleDateString('sv')];
      return `<div><i style="height:${Math.min(v ? hrs(v) : 0, 10) * 8 + 3}px"></i>${x.toLocaleDateString('pt-BR', { weekday: 'narrow' })}</div>`;
    })
    .join('');
  return `<h2>Sono: ${fh(hrs(sl))}${S.sleep[d] ? '' : ' (planejado)'}</h2><form data-f="sleep"><input type="time" required value="${sl[0]}" aria-label="Deitei"><input type="time" required value="${sl[1]}" aria-label="Acordei"><button class="p">Salvar</button></form><div class="bars">${bars}</div>`;
};
const suplementos = () => {
  const tk = S.took[today()] || [];
  return `<h2>Suplementos</h2><div class="box">${S.sups.map((t, i) => row({ t, d: tk.includes(t) }, 's.' + i, 'sups.' + i)).join('') || '<p>Adicione os que você já usa.</p>'}</div>${add('sups', 'Nome do suplemento')}`;
};
const rotina = () => {
  fix();
  return `<h2>Sua rotina</h2><p>Toque na hora para abrir o relógio.</p><div class="box">${
    S.routine
      .sort((a, b) => a.h.localeCompare(b.h))
      .map(
        (r, i) =>
          `<div class="row"><input type="time" value="${r.h}" data-rh="${i}" aria-label="Horário" style="width:118px;flex:none;font-weight:800"><input type="text" value="${esc(r.t)}" data-rt="${i}" aria-label="Atividade"><button data-x="routine.${i}" aria-label="Apagar">×</button></div>`,
      )
      .join('') || '<p>Adicione o primeiro horário.</p>'
  }</div><form data-rf><input type="time" required aria-label="Horário" style="width:118px;flex:none"><input type="text" required placeholder="Atividade" aria-label="Atividade"><button class="p">+</button></form>`;
};
const humor = () =>
  `<h2>Humor de hoje</h2>${['Mal', 'Ok', 'Bem', 'Ótimo'].map((x) => `<button class="${S.mood[today()] == x ? 'p' : ''}" data-h="${x}">${x}</button>`).join(' ')}`;
const sequencias = () => {
  const d = today();
  return `<h2>Sequências</h2>${box(
    S.streaks
      .map((s, i) => {
        const n = Math.round((new Date(d) - new Date(s.from)) / 864e5);
        return `<div class="row"><span>${esc(s.n)}: <b>${n} dias</b> (próxima marca: ${[7, 14, 30, 60, 90, 180, 365, 730].find((m) => m > n) || (Math.floor(n / 365) + 1) * 365})</span><button data-r="${i}">Zerar</button><button data-x="streaks.${i}" aria-label="Apagar">×</button></div>`;
      })
      .join('') || '<p>Conte dias seguidos, como “sem açúcar”.</p>',
  )}${frm('streak', inp('Nova sequência'), 'Criar')}`;
};
const dica = () => {
  const d = today(),
    sl = S.sleep[d];
  const tip =
    sl && hrs(sl) < S.n.sleep
      ? 'Você dormiu menos que a meta. Tente deitar um pouco mais cedo hoje.'
      : (S.log[d] || []).length < S.habits.length
        ? 'Escolha um hábito pendente e faça agora.'
        : 'Hábitos do dia completos. Bom trabalho.';
  return `<h2>Dica do dia</h2>${box('<p>' + tip + '</p>')}`;
};
document.addEventListener(
  'toggle',
  (e) => {
    if (e.target.tagName == 'DETAILS') {
      S.more = e.target.open;
      save();
    }
  },
  true,
);
document.addEventListener('click', (e) => {
  const d = e.target.closest('button')?.dataset;
  if (!d) return;
  if (d.h) S.mood[today()] = d.h;
  else if (d.r) S.streaks[d.r].from = today();
  else if (d.k != null) S.color = d.k;
  else if (d.$) dep(+d.$);
  else return;
  save();
  draw();
});
document.addEventListener('click', (e) => {
  const v = e.target.closest('button')?.dataset.ml;
  if (!v) return;
  const t = today();
  S.ml[t] = Math.max(0, (S.ml[t] || 0) + +v);
  save();
  draw();
});
const saudacao = () => {
  const d = today(),
    h = new Date().getHours(),
    l = [
      ...S.habits.map((x) => (S.log[d] || []).includes(x)),
      ...S.sups.map((x) => (S.took[d] || []).includes(x)),
      ((S.ml || {})[d] || 0) >= (S.n.ml || 2000),
    ],
    n = l.filter(Boolean).length;
  return `<h2 style="margin-top:0">${h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'}${S.name ? ', ' + esc(S.name) : ''}</h2><p>${n} de ${l.length} feitos hoje</p><progress max="${l.length}" value="${n}" style="margin-bottom:14px"></progress>`;
};
const fix = () => {
  S.routine = S.routine.map((r) => {
    if (typeof r != 'string') return r;
    const m = r.match(/^(\d{1,2})h(\d{2})?\s*(.*)$/);
    return m ? { h: m[1].padStart(2, '0') + ':' + (m[2] || '00'), t: m[3] } : { h: '12:00', t: r };
  });
};
document.addEventListener('change', (e) => {
  const d = e.target.dataset,
    v = e.target.value;
  if (d.rt != null) S.routine[d.rt].t = v;
  else if (d.rh != null && v) S.routine[d.rh].h = v;
  else return;
  save();
});
document.addEventListener('submit', (e) => {
  if (e.target.dataset.rf == null) {
    return;
  }
  const [h, t] = [...e.target.querySelectorAll('input')].map((i) => i.value.trim());
  if (!h || !t) return;
  S.routine.push({ h, t });
  save();
  draw();
});
const aniversario = () =>
  S.niver && today().slice(5) == S.niver
    ? `<div class="box"><p>🎂 Feliz aniversário, ${esc(S.name)}!</p></div>`
    : '';
const dedicacao = () => {
  const d = today(),
    ok = S.habits.length && S.habits.every((h) => (S.log[d] || []).includes(h));
  return ok
    ? `<div class="box"><p>${G('Você está dedicado hoje', 'Você está dedicada hoje', 'Muita dedicação hoje')}: hábitos completos! 👏</p></div>`
    : '';
};

// ===== Semana =====
const mesNumeros = () => {
  const m = M(),
    days = Object.keys(S.log).filter((k) => k.startsWith(m) && S.log[k].length),
    done = days.reduce((a, k) => a + S.log[k].length, 0);
  const tr = diasDeTreino().filter((k) => k.startsWith(m)).length,
    w = S.week.flat();
  return `<h2>O mês em números</h2>${box(
    [
      ['Dias marcados', days.length],
      ['Hábitos feitos', done],
      ['Dias com treino ou corrida', tr],
      ['Meta de treinos por semana', S.n.train],
      ['Guardado no mês', brl(S.dep[m] || 0)],
      ['Compromissos da semana feitos', w.filter((x) => x.d).length + ' de ' + w.length],
    ]
      .map(([a, b]) => `<div class="row"><span>${a}</span><b>${b}</b></div>`)
      .join(''),
  )}`;
};
const revisao = () => {
  const r = S.rev[M()] || {};
  return `<h2>Revisão do mês</h2>${[
    ['a', 'O que deu certo?'],
    ['b', 'O que travou?'],
    ['c', 'O que quero repetir?'],
  ]
    .map(([k, q]) => `<p>${q}</p><textarea data-rv="${k}" aria-label="${q}">${esc(r[k] || '')}</textarea>`)
    .join(
      '',
    )}<p>Nota do mês</p>${[1, 2, 3, 4, 5].map((i) => `<button data-nt="${i}" class="${r.n == i ? 'p' : ''}">${i}</button>`).join(' ')}`;
};
const rv = (k, v) => {
  (S.rev[M()] = S.rev[M()] || {})[k] = v;
  save();
};
document.addEventListener('input', (e) => {
  const k = e.target.dataset.rv;
  if (k) rv(k, e.target.value);
});
document.addEventListener('click', (e) => {
  const v = e.target.closest('button')?.dataset.nt;
  if (v) {
    rv('n', +v);
    draw();
  }
});

// ===== Dinheiro =====
const dinheiroMes = () => {
  const v = Array.from(
      { length: 12 },
      (_, i) => S.dep[new Date().getFullYear() + '-' + String(i + 1).padStart(2, '0')] || 0,
    ),
    mx = Math.max(1, ...v);
  return `<h2>Atalhos</h2>${[50, 100, 250].map((x) => `<button data-$="${x}">+ R$ ${x}</button>`).join(' ')}<h2>Mês a mês em ${new Date().getFullYear()}</h2><div class="bars">${v.map((x, i) => `<div title="${brl(x)}"><i style="height:${(Math.max(0, x) / mx) * 80 + 3}px"></i>${'JFMAMJJASOND'[i]}</div>`).join('')}</div>`;
};
const dep = (v) => {
  v = Math.round(Math.max(v, -S.money) * 100) / 100;
  const k = today().slice(0, 7);
  S.money = Math.round((S.money + v) * 100) / 100;
  S.dep[k] = (S.dep[k] || 0) + v;
};
const gastos = () => {
  return `<h2>Retirar do guardado</h2><p>Para emergências.</p><form data-out><input type="number" min="0.01" step="0.01" max="${Math.max(0, S.money)}" required placeholder="Valor em R$" aria-label="Valor a retirar"><input type="text" required placeholder="Motivo" aria-label="Motivo"><button>Retirar</button></form>`;
};
document.addEventListener('submit', (e) => {
  const f = e.target.dataset,
    [a, b] = [...e.target.querySelectorAll('input')].map((i) => i.value.trim());
  if (f.out != null) {
    const v = Math.min(+a, S.money);
    if (!(v > 0)) return;
    dep(-v);
    S.spent.push({ t: 'Retirada: ' + b, v, d: today() });
  } else return;
  save();
  draw();
});
let lm = S.money;
function rolaSaldo() {
  if (tab != 'Dinheiro') return;
  const up = S.money > lm,
    from = brl(lm),
    to = brl(S.money),
    ch = lm != S.money;
  lm = S.money;
  if (!ch || calm) return;
  const h = $('#app h1');
  h.setAttribute('aria-label', to);
  h.style.cssText = 'display:flex;white-space:pre;height:1.1em;line-height:1.1;overflow:hidden';
  h.innerHTML = [...to]
    .map((c, i) => {
      if (!/\d/.test(c)) return `<span>${c}</span>`;
      const o = from[from.length - to.length + i],
        a = /\d/.test(o) ? +o : 0,
        n = (((up ? +c - a : a - +c) + 10) % 10) + 10;
      const q = Array.from({ length: n + 1 }, (_, k) => (((a + (up ? k : -k)) % 10) + 10) % 10);
      if (!up) q.reverse();
      return `<span aria-hidden="true"><span data-rl="${n}" style="display:block">${q.map((x) => `<span style="display:block;height:1.1em">${x}</span>`).join('')}</span></span>`;
    })
    .join('');
  [...h.querySelectorAll('[data-rl]')].forEach((el, i) => {
    const end = `translateY(${-el.dataset.rl * 1.1}em)`,
      p = [{ transform: 'none' }, { transform: end }];
    if (!up) p.reverse();
    el.style.transform = p[1].transform;
    el.animate(p, { duration: 900 + i * 120, easing: 'cubic-bezier(.15,.85,.25,1)' });
  });
  h.animate([{ color: up ? '#1f9d63' : '#d9483b' }, { color: getComputedStyle(h).color }], {
    duration: 1600,
  });
}

// ===== Treino =====
let wd = (new Date().getDay() + 6) % 7;
const DS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const treinoDia = () => {
  const t = today(),
    isT = wd == (new Date().getDay() + 6) % 7,
    done = S.wkd[t] || [];
  return `<p>${DS.map((d, i) => `<button data-d="${i}" class="${i == wd ? 'p' : ''}" style="padding:8px 9px">${d}</button>`).join(' ')}</p><div id="semana">${semanaTreino()}</div><h2>${isT ? 'Treino de hoje' : 'Treino de ' + DS[wd]}${S.names[wd] ? ' · ' + esc(S.names[wd]) : ''}</h2><input type="text" data-nm value="${esc(S.names[wd])}" placeholder="Nome do treino de ${DS[wd]}" aria-label="Nome do treino">${box(S.wk[wd].map((e, i) => `<div class="row">${isT ? `<input type="checkbox" data-e="${esc(e.n)}" ${done.includes(e.n) ? 'checked' : ''} aria-label="Feito">` : ''}<span><b>${esc(e.n)}</b><br>${esc(e.r)}</span><input type="number" step="0.5" value="${e.kg}" data-kg="${i}" aria-label="Carga em kg" style="width:76px">kg<button data-x="wk.${wd}.${i}" aria-label="Apagar">×</button></div>`).join('') || '<p>Nenhum exercício neste dia.</p>')}
<h2>Adicionar exercício</h2><form data-g="ex">${inp('Exercício ou corrida')}<input type="text" required placeholder="Séries x reps, ou tempo" aria-label="Séries"><button class="p">+</button></form>`;
};
document.addEventListener('click', (e) => {
  const d = e.target.closest('button')?.dataset.d;
  if (d != null) {
    wd = +d;
    draw();
  }
});
document.addEventListener('change', (e) => {
  const x = e.target.dataset;
  if (x.kg != null) S.wk[wd][x.kg].kg = +e.target.value;
  else if (x.e != null) {
    const t = today();
    S.wkd[t] = (S.wkd[t] || []).filter((n) => n != x.e);
    if (e.target.checked) S.wkd[t].push(x.e);
  } else return;
  save();
});
document.addEventListener('submit', (e) => {
  if (e.target.dataset.g != 'ex') return;
  const [n, r] = [...e.target.querySelectorAll('input')].map((i) => i.value.trim());
  if (!n || !r) return;
  S.wk[wd].push({ n, r, kg: 0 });
  save();
  draw();
});
const cargasAntigas = () =>
  S.loads.length
    ? `<h2>Cargas anotadas antes</h2>${box(S.loads.map((l, i) => `<div class="row"><span>${esc(l.n)}: <b>${l.kg} kg</b></span><button data-x="loads.${i}" aria-label="Apagar">×</button></div>`).join(''))}`
    : '';
const observacoes = () =>
  `<h2>Observações</h2><textarea data-nota aria-label="Observações">${esc(S.nota)}</textarea>`;
document.addEventListener('change', (e) => {
  const d = e.target.dataset;
  if (d.nm != null) {
    S.names[wd] = e.target.value.trim();
    save();
  } else if (d.nota != null) {
    S.nota = e.target.value;
    save();
  }
});
const anota = (n, kg) => {
  const l = (S.hist[n] = S.hist[n] || []),
    d = today();
  if (l.length && l[l.length - 1][0] == d) l.pop();
  if (kg > 0) l.push([d, kg]);
};
document.addEventListener('change', (e) => {
  const i = e.target.dataset.kg;
  if (i == null) return;
  const x = S.wk[wd][i];
  anota(x.n, x.kg);
  save();
  const el = $('#hist');
  if (el) el.innerHTML = evo();
});
const evo = () => {
  const l = S.wk[wd].filter((x) => (S.hist[x.n] || []).length);
  return box(
    l
      .map((x) => {
        const v = S.hist[x.n],
          dif = Math.round((v[v.length - 1][1] - v[0][1]) * 10) / 10;
        return `<div class="row"><span><b>${esc(x.n)}</b><br><small>${v
          .slice(-5)
          .map(([d, k]) => `${d.slice(8)}/${d.slice(5, 7)}: ${k} kg`)
          .join(' → ')}</small></span><b>${dif > 0 ? '+' : ''}${dif} kg</b></div>`;
      })
      .join('') || '<p>Anote uma carga para começar o histórico.</p>',
  );
};
const evolucao = () => `<h2>Evolução das cargas</h2><div id="hist">${evo()}</div>`;
// Dia com treino: exercício marcado na aba Treino ou hábito de treino/corrida
function diasDeTreino() {
  const dias = new Set(Object.keys(S.wkd).filter((k) => S.wkd[k].length));
  for (const k in S.log) if (S.log[k].some((x) => /treino|corrida/i.test(x))) dias.add(k);
  S.ativ.forEach((a) => dias.add(a.d));
  return [...dias];
}
function semanaTreino() {
  const agora = new Date(),
    seg = new Date(
      agora.getFullYear(),
      agora.getMonth(),
      agora.getDate() - ((agora.getDay() + 6) % 7),
    ).toLocaleDateString('sv'),
    n = diasDeTreino().filter((k) => k >= seg && k <= today()).length,
    meta = S.n.train || 5;
  return `<p>${n} de ${meta} treinos nesta semana</p><progress max="${meta}" value="${Math.min(n, meta)}"></progress>`;
}
document.addEventListener('change', (e) => {
  if (e.target.dataset.e != null) $('#semana').innerHTML = semanaTreino();
});

// ===== Mais (ajustes e lembretes) =====
const ajustes = () => `<h2>Seu nome</h2>${frm('name', inp('Como te chamar'), 'Salvar')}
<h2>Seus números</h2>${[
  ['sleep', 'Horas de sono'],
  ['ml', 'Água por dia (ml)'],
  ['train', 'Treinos por semana'],
]
  .map(
    ([k, l]) =>
      `<p>${l}: ${S.n[k] || 2000}</p>${frm(k, `<input type="number" min="1" max="${k == 'ml' ? 6000 : 16}" required value="${S.n[k] || 2000}" aria-label="${l}">`, 'Salvar')}`,
  )
  .join('')}
<h2>Cópia dos dados</h2><p>Copie o texto para guardar. Para restaurar, cole e toque em Restaurar.</p><button class="p" id="cp">Copiar cópia dos dados</button>${frm('bk', `<input type="text" id="bk" value="${esc(JSON.stringify(S))}" onfocus="this.select()" aria-label="Cópia">`, 'Restaurar')}`;
document.addEventListener('click', async (e) => {
  const b = e.target.closest('#cp');
  if (!b) return;
  const i = $('#bk');
  let ok = false;
  try {
    await navigator.clipboard.writeText(i.value);
    ok = true;
  } catch (x) {
    i.select();
    try {
      ok = document.execCommand('copy');
    } catch (y) {}
  }
  b.textContent = ok ? 'Copiado' : 'Segure o texto abaixo para copiar';
});
const LB = [
  ['Beber água', '10:00'],
  ['Beber água', '14:30'],
  ['Beber água', '17:30'],
  ['Treino', '15:00'],
  ['Preencher o planner', '21:15'],
];
const lembretes = () =>
  `<h2>Lembretes</h2><p>Ajuste os horários, baixe o arquivo e abra para adicionar à agenda.</p><div class="box">${LB.map(([n], i) => `<div class="row"><span>${n}</span><input type="time" data-lb="${i}" value="${S.lemb[i]}" aria-label="${n}" style="width:140px;flex:none"></div>`).join('')}</div><p><button class="p" id="ics">Baixar lembretes</button></p>`;
document.addEventListener('change', (e) => {
  const i = e.target.dataset.lb;
  if (i != null && e.target.value) {
    S.lemb[i] = e.target.value;
    save();
  }
});
document.addEventListener('click', (e) => {
  if (!e.target.closest('#ics')) return;
  const d = today().replace(/-/g, '');
  const ev = LB.map(([n], i) =>
    [
      'BEGIN:VEVENT',
      `UID:planner2027-${i}@planner`,
      `DTSTAMP:${d}T000000Z`,
      `DTSTART:${d}T${S.lemb[i].replace(':', '')}00`,
      'DURATION:PT5M',
      'RRULE:FREQ=DAILY',
      'TRANSP:TRANSPARENT',
      `SUMMARY:${n}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${n}`,
      'TRIGGER:PT0M',
      'END:VALARM',
      'END:VEVENT',
    ].join('\r\n'),
  );
  baixarCalendario(
    ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Planner 2027//PT', ...ev, 'END:VCALENDAR'],
    'lembretes-planner.ics',
  );
});
// Apaga só este aparelho. Sai da conta antes, pra nuvem não ser sobrescrita nem voltar na hora.
async function apagarAparelho() {
  try {
    await Promise.race([window.sairDaNuvem?.(), new Promise((ok) => setTimeout(ok, 4000))]);
  } catch (e) {}
  try {
    [K, 'plannerSync', 'plannerAntes', 'plannerAvisados', 'plannerTipo'].forEach((k) =>
      localStorage.removeItem(k),
    );
  } catch (e) {}
  location.reload();
}

// ===== Instalar como app =====
let pedido = null; // convite do Chrome/Edge
const instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const iOS = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const dispensou = () => {
  try {
    return !!localStorage.getItem('plannerInstalarDepois');
  } catch (e) {
    return false;
  }
};
const avisoInstalar = () =>
  instalado() || dispensou()
    ? ''
    : `<div class="box"><p><b>📲 Instale o Planner</b><br>Abre direto da tela inicial, como um app.</p><p><button class="p" data-inst="sim">Instalar app</button> <button data-inst="nao">Agora não</button></p></div>`;
const blocoInstalar = () =>
  instalado() ? '' : `<h2>Instalar</h2><button class="p" data-inst="sim">Instalar app</button>`;
function passos() {
  const l = iOS()
    ? [
        'Abra este link no <b>Safari</b>.',
        'Toque em <b>Compartilhar</b> (quadrado com seta ↑).',
        'Escolha <b>Adicionar à Tela de Início</b>.',
        'Abra pelo ícone novo e entre com Google.',
      ]
    : /Android/.test(navigator.userAgent)
      ? [
          'Abra este link no <b>Chrome</b>.',
          'Toque no menu <b>⋮</b>.',
          'Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.',
        ]
      : [
          'Abra este link no <b>Chrome</b> ou <b>Edge</b>.',
          'Clique no ícone de <b>instalar</b> na barra de endereço, ou no menu do navegador.',
          'Confirme em <b>Instalar</b>.',
        ];
  const d = document.createElement('dialog');
  d.className = 'box';
  d.style.cssText =
    'max-width:340px;color:var(--ink);background:var(--bg);border:0;border-radius:20px;padding:20px';
  d.innerHTML = `<h2 style="margin-top:0">Como instalar</h2><ol style="padding-left:20px;line-height:1.7">${l.map((x) => `<li>${x}</li>`).join('')}</ol><button class="p" data-ok>Entendi</button>`;
  d.querySelector('[data-ok]').onclick = () => d.remove();
  d.addEventListener('cancel', () => d.remove());
  document.body.append(d);
  d.showModal();
}
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  pedido = e;
});
addEventListener('appinstalled', () => draw());
document.addEventListener('click', async (e) => {
  const a = e.target.closest('[data-inst]')?.dataset.inst;
  if (!a) return;
  if (a == 'nao') {
    try {
      localStorage.setItem('plannerInstalarDepois', 1);
    } catch (x) {}
    draw();
  } else if (pedido) {
    pedido.prompt();
    pedido = null;
  } else passos();
});

// ===== Cadastro, aparência e abertura =====
const C = { '': 'Azul', '#7b3fc4': 'Uva', '#14805e': 'Mata', '#b8457a': 'Pitanga', '#8a5a2b': 'Café' };
const FD = {
  Oceano: ['#1565ff', '#00c2c7'],
  Aurora: ['#8b3ff0', '#14c98b'],
  'Pôr do sol': ['#ff5e62', '#ffb020'],
  Floresta: ['#14804a', '#a3c614'],
  Rosa: ['#e8488a', '#8f6bff'],
  Brasa: ['#d9381e', '#ff8a00'],
  Grafite: ['#59627a', '#9aa3b8'],
};
function cadastro() {
  document.querySelector('#cad')?.remove();
  const el = document.createElement('div');
  el.id = 'cad';
  const [mm, dd] = (S.niver || '-').split('-');
  el.innerHTML = `<div>${arte}<h1 id="bv">${G('Bem-vindo', 'Bem-vinda', 'Boas-vindas')}</h1><form data-cad><p>Como devo te chamar?</p><input type="text" name="n" required maxlength="30" placeholder="Seu nome ou apelido" aria-label="Nome ou apelido" value="${esc(S.name || '')}"><p>Gênero</p><select name="sx" aria-label="Gênero">${[
    ['', 'Prefiro não responder'],
    ['h', 'Homem'],
    ['m', 'Mulher'],
  ]
    .map(([v, t]) => `<option value="${v}" ${(S.gen || '') == v ? 'selected' : ''}>${t}</option>`)
    .join(
      '',
    )}</select><p>Quando é seu aniversário?</p><input type="number" name="d" min="1" max="31" placeholder="Dia" aria-label="Dia" value="${dd ? +dd : ''}"><input type="number" name="m" min="1" max="12" placeholder="Mês" aria-label="Mês" value="${mm ? +mm : ''}">${S.cad ? '' : '<p>Qual sua principal meta?</p><input type="text" name="g" maxlength="60" placeholder="Ex.: ler 12 livros" aria-label="Meta principal">'}<p>Quanta água quer beber por dia? (ml)</p><input type="number" name="a" min="200" max="6000" step="100" value="${S.n.ml || 2000}" aria-label="Água por dia em ml"><button class="p">${S.cad ? 'Salvar' : 'Começar'}</button></form>${S.cad ? '' : '<button id="tenho">Já tenho uma cópia dos dados</button>'}</div>`;
  document.body.append(el);
  if (!calm) {
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
    [...el.firstElementChild.children].forEach((c, i) =>
      c.animate(
        [
          { opacity: 0, transform: 'translateY(22px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 500, delay: 120 + i * 80, easing: out, fill: 'backwards' },
      ),
    );
  }
}
function fecha() {
  const el = $('#cad');
  draw();
  if (calm) {
    el.remove();
    return;
  }
  el.style.pointerEvents = 'none';
  el.animate(
    [
      { opacity: 1, transform: 'none' },
      { opacity: 0, transform: 'translateY(-40px) scale(1.04)' },
    ],
    { duration: 450, easing: 'ease-in', fill: 'forwards' },
  );
  $('#app').animate(
    [
      { opacity: 0, transform: 'translateY(40px)' },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 600, delay: 200, easing: out, fill: 'backwards' },
  );
  setTimeout(() => el.remove(), 460);
}
document.addEventListener('click', (e) => {
  if (e.target.closest('#tenho')) {
    tab = 'Mais';
    fecha();
  } else if (e.target.closest('#edcad')) cadastro();
});
const botaoCadastro = '<h2>Cadastro</h2><button id="edcad">Editar nome e aniversário</button>';
const arte = `<svg class="arte" viewBox="0 0 200 200" aria-hidden="true"><g class="g" fill="none"><circle cx="100" cy="100" r="86" stroke="#ff7a3d" stroke-width="7" stroke-linecap="round" stroke-dasharray="150 390"/><circle cx="186" cy="100" r="9" fill="#ffb020"/></g><g class="g g2" fill="none"><circle cx="100" cy="100" r="70" stroke="#14c98b" stroke-width="6" stroke-linecap="round" stroke-dasharray="110 330"/><circle cx="30" cy="100" r="7" fill="#14c98b"/></g><circle cx="100" cy="100" r="52" fill="#2f4bd8"/><text x="100" y="118" text-anchor="middle" font-size="50" font-weight="800" fill="#fff">27</text></svg>`;
function abertura() {
  const el = document.createElement('div');
  el.id = 'ini';
  const hr = new Date().getHours(),
    oi = S.cad
      ? `${hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite'}, ${esc(S.name)}!`
      : 'Seu ano, um dia de cada vez.';
  el.innerHTML =
    `${arte}<h1>Planner 2027</h1><p>${oi}</p><div class="barra"><b></b></div>` +
    Array.from(
      { length: 14 },
      (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${(i % 7) * 0.15}s"></i>`,
    ).join('');
  document.body.append(el);
  if (!calm)
    [...el.querySelectorAll(':scope>:not(i)')].forEach((c, i) =>
      c.animate(
        [
          { opacity: 0, transform: 'translateY(24px) scale(.9)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 600, delay: i * 220, easing: out, fill: 'backwards' },
      ),
    );
  let foi = false;
  const sai = () => {
    if (foi) return;
    foi = true;
    if (!S.cad) cadastro();
    setTimeout(cor, 480);
    if (calm) {
      el.remove();
      return;
    }
    el.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(1.08)' }], {
      duration: 450,
      fill: 'forwards',
    });
    setTimeout(() => el.remove(), 450);
  };
  el.onclick = sai;
  setTimeout(sai, 2200);
}
function perso() {
  const el = $('#cad'),
    ja = !!el.querySelector('#prev');
  draw();
  const nomes = Object.keys(FD),
    [p1, p2] = FD[S.fundo] || FD[nomes[0]];
  const op = (t, attr, lista, atual) =>
    `<p>${t}</p><div class="op">${lista.map(([v, n]) => `<button ${attr}="${v}" class="${v == atual ? 'p' : ''}">${n}</button>`).join('')}</div>`;
  el.innerHTML = `<div><h1>Do seu jeito</h1><div id="prev" style="--p1:${p1};--p2:${p2}"><div class="h">2027</div><div>${esc(S.name)}, é assim que vai ficar<i></i></div><div>✓ Beber água <button class="p" type="button" tabindex="-1">Botão</button></div></div>${op('Cor', 'data-pc', Object.entries(C), S.color || '')}${op('Fundo', 'data-pf', [['aba', 'Muda a cada aba'], ...nomes.map((n) => [n, n])], S.fundo)}${op(
    'Tema',
    'data-pt',
    [
      ['light', 'Claro'],
      ['dark', 'Escuro'],
    ],
    S.theme,
  )}<button class="p" id="pronto">Concluir</button></div>`;
  el.scrollTop = 0;
  if (!calm && !ja)
    el.firstElementChild.animate(
      [
        { opacity: 0, transform: 'translateX(50px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 450, easing: out },
    );
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('#cad button,#perso');
  if (!b) return;
  const d = b.dataset;
  if (b.id == 'pronto') {
    deMais ? fecha() : tudo();
    deMais = false;
    return;
  }
  if (b.id == 'perso') {
    deMais = true;
    cadastro();
    perso();
    return;
  }
  if (d.pc != null) S.color = d.pc;
  else if (d.pf) S.fundo = d.pf;
  else if (d.pt) S.theme = d.pt;
  else return;
  save();
  const y = $('#cad').scrollTop;
  perso();
  $('#cad').scrollTop = y;
});
function tudo() {
  const el = $('#cad');
  draw();
  el.innerHTML = `<div role="status" style="min-height:75vh;display:flex;flex-direction:column;justify-content:center;align-items:center">${arte}<h1>Tudo pronto!</h1><p>${G('Você está pronto', 'Você está pronta', 'Está tudo certo')}. Bom ano, ${esc(S.name)}.</p></div>`;
  el.scrollTop = 0;
  if (calm) {
    setTimeout(fecha, 1200);
    return;
  }
  [...el.firstElementChild.children].forEach((c, i) =>
    c.animate(
      [
        { opacity: 0, transform: 'translateY(30px) scale(.85)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 550, delay: i * 180, easing: out, fill: 'backwards' },
    ),
  );
  setTimeout(() => festa(innerWidth / 2, innerHeight * 0.35, 36), 300);
  setTimeout(fecha, 1900);
}
function G(h, m, n) {
  return S.gen == 'h' ? h : S.gen == 'm' ? m : n;
}
document.addEventListener('change', (e) => {
  if (e.target.name != 'sx') return;
  const g = S.gen;
  S.gen = e.target.value;
  $('#bv').textContent = G('Bem-vindo', 'Bem-vinda', 'Boas-vindas');
  S.gen = g;
});
let deMais = false;

// ===== Efeitos =====
let pt = null;
function animar(prev, same, dir) {
  if (!same) {
    (matchMedia('(min-width:900px)').matches ? [...$('#app').children] : [$('#app')]).forEach((el, i) =>
      el.animate(
        [
          {
            opacity: 0,
            transform: matchMedia('(min-width:900px)').matches
              ? `translateY(${28 * dir}px) scale(.98)`
              : `translate(${24 * dir}px,8px)`,
          },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 340, delay: Math.min(i, 8) * 35, easing: out, fill: 'backwards' },
      ),
    );
    document.querySelectorAll('.bars i').forEach((b, i) => {
      b.style.transformOrigin = 'bottom';
      b.animate([{ transform: 'scaleY(0)' }, { transform: 'none' }], {
        duration: 450,
        delay: 150 + i * 30,
        easing: out,
        fill: 'backwards',
      });
    });
  }
  document.querySelectorAll('progress').forEach((p, i) => {
    const to = p.value,
      from = same ? prev[i] || 0 : 0;
    if (from == to) return;
    const t0 = performance.now(),
      step = (t) => {
        const k = Math.min(1, (t - t0) / 500);
        p.value = from + (to - from) * (1 - (1 - k) ** 3);
        if (k < 1) requestAnimationFrame(step);
      };
    p.value = from;
    requestAnimationFrame(step);
  });
}
document.addEventListener('change', (e) => {
  const x = e.target;
  if (x.type != 'checkbox' || !x.checked || calm) return;
  const a = ['c', 'e'].find((k) => x.dataset[k] != null);
  if (!a) return;
  const n = [...document.querySelectorAll('input[type=checkbox]')].find((i) => i.dataset[a] == x.dataset[a]);
  if (!n) return;
  n.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], {
    duration: 350,
    easing: out,
  });
  n.closest('.row').animate(
    [{ transform: 'translateX(0)' }, { transform: 'translateX(6px)' }, { transform: 'none' }],
    { duration: 350, easing: out },
  );
});
let ult = null,
  pos = null;
document.addEventListener(
  'click',
  (e) => {
    if (e.target.closest('[data-t]')) pos = $('#app').getBoundingClientRect();
  },
  true,
);
function prepararSaida() {
  const troca = ult !== null && ult != tab && !calm && pos && matchMedia('(min-width:900px)').matches,
    g = troca ? $('#app').cloneNode(true) : null,
    dir = troca && Object.keys(V).indexOf(tab) < Object.keys(V).indexOf(ult) ? 1 : -1;
  ult = tab;
  return () => {
    if (!g) return;
    document.querySelectorAll('.saindo').forEach((x) => x.remove());
    g.removeAttribute('id');
    g.className = 'saindo';
    g.inert = true;
    g.setAttribute('aria-hidden', 'true');
    g.style.cssText = `position:fixed;top:${pos.top}px;left:${pos.left}px;width:${pos.width}px;margin:0;padding:24px 16px;pointer-events:none;z-index:0`;
    document.body.append(g);
    pos = null;
    const v = matchMedia('(min-width:900px)').matches;
    g.animate(
      [
        { opacity: 1, transform: 'none' },
        {
          opacity: 0,
          transform: v ? `translateY(${60 * dir}px) scale(.94)` : `translateX(${70 * dir}px) scale(.94)`,
        },
      ],
      { duration: 260, easing: 'ease-in', fill: 'forwards' },
    );
    setTimeout(() => g.remove(), 280);
  };
}
function pintarFundo() {
  const n = Object.keys(FD),
    [a, b] = FD[S.fundo] || FD[n[Math.max(0, Object.keys(V).indexOf(tab)) % n.length]];
  document.body.style.setProperty('--f1', a);
  document.body.style.setProperty('--f2', b);
}
document.addEventListener('click', (e) => {
  const f = e.target.closest('button')?.dataset.fd;
  if (f) {
    S.fundo = f;
    save();
    draw();
  }
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) draw();
});
function festa(x, y, n) {
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'),
      a = (Math.PI * 2 * i) / n,
      r = 34 + Math.random() * (n > 20 ? 120 : 40);
    p.style.cssText = `position:fixed;left:${x - 4}px;top:${y - 4}px;width:8px;height:8px;border-radius:${i % 2 ? '50%' : '2px'};background:${['#2f4bd8', '#ff7a3d', '#14c98b', '#ffb020'][i % 4]};pointer-events:none;z-index:20`;
    document.body.append(p);
    p.animate(
      [
        { transform: 'none', opacity: 1 },
        {
          transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) rotate(200deg)`,
          opacity: 1,
          offset: 0.6,
        },
        { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r + 30}px) scale(.2)`, opacity: 0 },
      ],
      { duration: 800, easing: 'cubic-bezier(.2,.8,.3,1)' },
    );
    setTimeout(() => p.remove(), 820);
  }
}
document.addEventListener('change', (e) => {
  const c = e.target.dataset.c;
  if (!c || c[0] != 'g' || !e.target.checked || calm) return;
  const el = $(`[data-c="${c}"]`);
  if (!el) return;
  const g = S.goals[c.split('.')[1]],
    fim = g.s.every((s) => s.d),
    r = el.getBoundingClientRect();
  festa(r.left + r.width / 2, r.top + r.height / 2, fim ? 36 : 12);
  el.closest('.row').animate(
    [{ background: 'color-mix(in srgb,var(--a) 28%,transparent)' }, { background: 'transparent' }],
    { duration: 900 },
  );
  if (fim) {
    const t = document.createElement('div');
    t.textContent = 'Meta concluída! 🎉';
    t.setAttribute('role', 'status');
    t.style.cssText =
      'position:fixed;top:30%;left:50%;translate:-50% 0;background:var(--a);color:var(--on);padding:16px 24px;border-radius:99px;font-weight:800;white-space:nowrap;z-index:21;pointer-events:none';
    document.body.append(t);
    t.animate(
      [
        { opacity: 0, transform: 'scale(.6)' },
        { opacity: 1, transform: 'scale(1.06)', offset: 0.15 },
        { opacity: 1, transform: 'none', offset: 0.85 },
        { opacity: 0, transform: 'translateY(-20px)' },
      ],
      { duration: 1800 },
    );
    setTimeout(() => t.remove(), 1800);
  }
});
const wide = matchMedia('(min-width:900px)');
const colunas = (p) => {
  const kids = [...p.children],
    i = kids.findIndex((e, n) => e.tagName == 'H2' && !(tab == 'Hoje' && n == 0));
  if (i < 0) return;
  const box = document.createElement('div');
  box.className = 'cols';
  let s;
  for (const e of kids.slice(i)) {
    if (e.tagName == 'DETAILS') {
      p.insertBefore(box, e);
      colunas(e);
      return;
    }
    if (e.tagName == 'H2') {
      s = document.createElement('section');
      box.append(s);
    }
    s.append(e);
  }
  p.append(box);
};
if (wide.addEventListener) wide.addEventListener('change', () => draw());
const cor = () => {
  let m = document.querySelector('meta[name=theme-color]');
  if (!m) {
    m = document.createElement('meta');
    m.name = 'theme-color';
    document.head.append(m);
  }
  m.content = $('#ini')
    ? '#101632'
    : getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
};
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', cor);

// ===== Telas e desenho =====
const B = {
  Semana() {
    const first = (new Date(ano, mo, 1).getDay() + 6) % 7,
      len = new Date(ano, mo + 1, 0).getDate();
    const cal = `<h2>${new Date(ano, mo).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</h2><div class="cal">${['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((x) => `<b>${x}</b>`).join('')}${'<i></i>'.repeat(first)}${Array.from(
      { length: len },
      (_, i) => {
        const k = new Date(ano, mo, i + 1).toLocaleDateString('sv');
        return `<span class="${(S.log[k] || []).length ? 'm' : ''} ${k == today() ? 't' : ''}">${i + 1}</span>`;
      },
    ).join(
      '',
    )}</div><p>Dias pintados têm pelo menos um hábito feito.</p><button data-m="-1" aria-label="Mês anterior">‹</button> <button data-m="1" aria-label="Próximo mês">›</button>`;
    return (
      '<h1>Semana</h1>' +
      ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']
        .map(
          (d, j) =>
            `<h2>${d}</h2><div class="box">${S.week[j].map((t, i) => row(t, `w.${j}.${i}`, `week.${j}.${i}`)).join('') || '<p>Livre</p>'}</div>${add('week.' + j, 'Compromisso')}`,
        )
        .join('') +
      cal
    );
  },
  Metas() {
    const all = S.goals.map((g) => (g.s.length ? g.s.filter((x) => x.d).length / g.s.length : 0));
    return (
      `<h1>Metas</h1><p>Progresso geral: ${Math.round((100 * all.reduce((a, b) => a + b, 0)) / (all.length || 1))}%</p>` +
      S.goals
        .map((g, j) => {
          const n = g.s.filter((x) => x.d).length;
          return `<h2>${esc(g.n)}</h2><progress max="${g.s.length || 1}" value="${n}"></progress><p>${n} de ${g.s.length} passos</p><div class="box">${g.s.map((t, i) => row(t, `g.${j}.${i}`, `goals.${j}.s.${i}`)).join('')}</div>${add(`goals.${j}.s`, 'Novo passo')}<button data-x="goals.${j}">Apagar meta</button>`;
        })
        .join('') +
      '<h2>Nova meta</h2>' +
      add('goals', 'Nome da meta')
    );
  },
  Dinheiro() {
    const f = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    return `<h1>${f(S.money)}</h1><p>guardados${S.goal ? ' de ' + f(S.goal) : ''}</p><progress max="${S.goal || 1}" value="${S.goal ? S.money : 0}"></progress>
<h2>Guardei agora</h2><form data-f="money"><input type="number" step="0.01" required placeholder="Valor em R$" aria-label="Valor"><button class="p">Guardar</button></form><p>Use um valor negativo para corrigir.</p>
<h2>Objetivo</h2><form data-f="goal"><input type="number" min="0" required placeholder="Ex.: 3000" aria-label="Objetivo"><button>Definir</button></form>`;
  },
  Mais() {
    return `<h1>Ajustes</h1><h2>Aparência</h2><button class="p" id="perso">Cor, fundo e tema</button><h2>Recomeçar</h2><p>Apaga os dados deste aparelho. A cópia na nuvem continua: entre com Google para trazer de volta.</p><button id="rs">Apagar meus dados</button>`;
  },
};
const ic = (d) =>
  `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:middle"><path d="${d}"/></svg>`;
const I = {
  Hoje: ic(
    'M12 8a4 4 0 100 8 4 4 0 000-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.500 17.500L19 19M5 19l1.500-1.500M17.500 6.500L19 5',
  ),
  Semana: ic('M4 5h16v15H4zM4 10h16M8 3v4M16 3v4'),
  Metas: ic('M12 3a9 9 0 100 18 9 9 0 000-18M12 8a4 4 0 100 8 4 4 0 000-8'),
  Dinheiro: ic('M3 6h18v12H3zM12 9a3 3 0 100 6 3 3 0 000-6'),
  Treino: ic('M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12'),
  Mais: ic('M5 12h.01M12 12h.01M19 12h.01'),
};
const V = {
  Hoje: () =>
    dedicacao() +
    aniversario() +
    saudacao() +
    topoHoje() +
    avisoInstalar() +
    agua() +
    resumoTreino() +
    escola() +
    remedios() +
    habitos() +
    habitosProntos() +
    tarefas() +
    `<details ${S.more ? 'open' : ''}><summary>Mais do seu dia</summary>${sono() + suplementos() + rotina() + humor() + sequencias() + dica()}</details>`,
  Semana: () => B.Semana() + mesNumeros() + revisao(),
  Metas: () => B.Metas(),
  Dinheiro: () => B.Dinheiro() + dinheiroMes() + lancar() + relatorio() + gastos(),
  Treino: () => registrarTreino() + treinoDia() + cargasAntigas() + observacoes() + evolucao(),
  Mais: () => B.Mais() + ajustes() + botaoCadastro + lembretes() + blocoAvisos() + blocoInstalar(),
};
function draw() {
  const sair = prepararSaida(),
    prev = [...document.querySelectorAll('progress')].map((p) => p.value),
    same = pt == tab,
    ks = Object.keys(V),
    dir = ks.indexOf(tab) >= ks.indexOf(pt) ? 1 : -1;
  pt = tab;
  document.documentElement.dataset.tab = tab;
  $('#app').innerHTML = V[tab]();
  $('#nav').innerHTML = ks
    .map((k) => `<button data-t="${k}" ${k == tab ? 'aria-current="page"' : ''}><b>${I[k]}</b>${k}</button>`)
    .join('');
  if (S.theme) document.documentElement.dataset.theme = S.theme;
  const s = document.documentElement.style;
  if (S.color) {
    s.setProperty('--a', S.color);
    s.setProperty('--on', '#fff');
  } else {
    s.removeProperty('--a');
    s.removeProperty('--on');
  }
  if (!calm) animar(prev, same, dir);
  rolaSaldo();
  sair();
  pintarFundo();
  if (wide.matches) colunas($('#app'));
  cor();
}

// ===== Início =====
fix();
abertura();
cor();
S.wk.flat().forEach((x) => {
  if (x.kg > 0 && !S.hist[x.n]) anota(x.n, x.kg);
});
draw();
