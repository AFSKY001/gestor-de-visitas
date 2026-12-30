// Lógica pura do Gestor de Visitas.
// Sem DOM, window, localStorage ou chamadas ao Supabase.
// Datas são interpretadas no fuso local, preservando o comportamento do app.
const pad = n => String(n).padStart(2, '0');
export function ymdLocal(value) {
  const d = new Date(value);
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}
export function diaDe(value) { return ymdLocal(value); }
export function classificaEntrega(e) {
  if (!e.previsao) return 'Sem previsão';
  const chegada = diaDe(e.chegada), previsao = diaDe(e.previsao);
  return chegada < previsao ? 'Antecipada' : chegada > previsao ? 'Atrasada' : 'No prazo';
}
export function padroesVisitas({ fid, historico, now = Date.now() }) {
  const vs = historico.visitas.filter(v => v.fornecedor_id === fid);
  const n = vs.length;
  if (n < 3) return { n, poucos: true, habitual: null, mudouPara: null, freq90: 0 };
  const dias = vs.map(v => new Date(v.chegada).getDay());
  const cont = [0, 0, 0, 0, 0, 0, 0];
  dias.forEach(d => cont[d]++);
  const top = cont.indexOf(Math.max(...cont));
  const share = cont[top] / n;
  const habitual = share >= 0.5 ? top : null;
  const datas = [...new Set(vs.map(v => diaDe(v.chegada)))].sort();
  let intervalo = null;
  if (datas.length >= 2) {
    const difs = [];
    for (let i = 1; i < datas.length; i++) difs.push((new Date(datas[i]) - new Date(datas[i - 1])) / 864e5);
    intervalo = Math.round(difs.reduce((a, b) => a + b, 0) / difs.length);
  }
  const mins = vs.map(v => { const d = new Date(v.chegada); return d.getHours() * 60 + d.getMinutes(); }).sort((a, b) => a - b);
  const med = mins[Math.floor(mins.length / 2)];
  const ult3 = dias.slice(-3);
  const mudouPara = habitual !== null && ult3.every(d => d === ult3[0]) && ult3[0] !== habitual ? ult3[0] : null;
  const corte = now - 90 * 864e5;
  const freq90 = vs.filter(v => new Date(v.chegada) >= corte).length;
  const ultima = vs[n - 1].chegada;
  return { n, poucos: false, habitual, share, intervalo, mudouPara, freq90, ultima,
    horario: pad(Math.floor(med / 60)) + ':' + pad(med % 60) };
}
export function padroesEntregas({ fid, entregas }) {
  const es = entregas.filter(e => e.fornecedor_id === fid);
  const n = es.length;
  const atrasadas = es.filter(e => classificaEntrega(e) === 'Atrasada').length;
  if (n < 3) return { n, habitual: null, atrasadas };
  const cont = [0, 0, 0, 0, 0, 0, 0];
  es.forEach(e => cont[new Date(e.chegada).getDay()]++);
  const top = cont.indexOf(Math.max(...cont));
  return { n, habitual: cont[top] / n >= 0.5 ? top : null, atrasadas };
}
export function sugeridosHoje({ fornecedores, historico, agenda, decisoesHoje, now = Date.now() }) {
  const hoje = ymdLocal(now), wd = new Date(now).getDay();
  return fornecedores.filter(f => f.ativo).filter(f => {
    const p = padroesVisitas({ fid: f.id, historico, now });
    return p.habitual === wd
      && !agenda.some(a => a.fornecedor_id === f.id && diaDe(a.programada_para) === hoje)
      && !historico.visitas.some(v => v.fornecedor_id === f.id && diaDe(v.chegada) === hoje)
      && !decisoesHoje.some(d => d.fornecedor_id === f.id);
  });
}
export function atrasados({ fornecedores, historico, now = Date.now() }) {
  return fornecedores.filter(f => f.ativo).map(f => ({ f, p: padroesVisitas({ fid: f.id, historico, now }) }))
    .filter(({ p }) => p.intervalo && p.ultima && (now - new Date(p.ultima)) / 864e5 > p.intervalo * 1.5)
    .map(({ f, p }) => ({ f, dias: Math.round((now - new Date(p.ultima)) / 864e5), intervalo: p.intervalo }));
}
export function mudancas({ fornecedores, historico, now = Date.now() }) {
  return fornecedores.filter(f => f.ativo).map(f => ({ f, p: padroesVisitas({ fid: f.id, historico, now }) })).filter(x => x.p.mudouPara !== null);
}
export function proximosPassos(ctx) {
  const { fornecedores, pendencias, agenda, contatosAbertos, historico, decisoesHoje, pedidosDia = [],
    nomeForn, fmtData, fmtDataHora, diasSemana, hoje, addDias, now = Date.now() } = ctx;
  const t = hoje(), lim = addDias(3), itens = [];
  pendencias.filter(p => p.estado === 'pendente').forEach(p => {
    const forn = p.fornecedor_id ? ' · ' + nomeForn(p.fornecedor_id) : '';
    if (p.data_limite && p.data_limite < t) itens.push({ prio: 100, titulo: 'Pendência vencida: ' + p.descricao, detalhe: 'Venceu em ' + fmtData(p.data_limite) + forn, act: 'pend-resolver', id: p.id });
    else if (p.data_limite && p.data_limite <= lim) itens.push({ prio: 85, titulo: 'Pendência vence em breve: ' + p.descricao, detalhe: 'Prazo ' + fmtData(p.data_limite) + forn, act: 'pend-resolver', id: p.id });
  });
  agenda.filter(a => new Date(a.programada_para) < now - 30 * 60000).forEach(a => {
    itens.push({ prio: 95, titulo: 'Visita de ' + nomeForn(a.fornecedor_id) + ' sem chegada registrada',
      detalhe: 'Estava marcada para ' + fmtDataHora(a.programada_para) + '. Registre a chegada ou remova da agenda.', act: 'agenda-chegou', id: a.id });
  });
  sugeridosHoje({ fornecedores, historico, agenda, decisoesHoje, now }).forEach(f => {
    itens.push({ prio: 90, titulo: 'Decidir sobre ' + f.nome,
      detalhe: 'Costuma vir hoje e ainda não tem visita marcada. Escolha Comprar, Adiar ou Não precisa na lista abaixo.', act: 'open-forn', id: f.id });
  });
  (pedidosDia || []).filter(p => p.status !== 'concluido' && p.data_pedido && p.data_pedido < t).forEach(p => {
    const pessoal = !p.fornecedor_id;
    const titulo = p.descricao || (pessoal ? 'Lembrete pessoal' : nomeForn(p.fornecedor_id));
    itens.push({
      prio: 99,
      titulo: (pessoal ? 'Lembrete pessoal em atraso: ' : 'Pedido em atraso: ') + titulo,
      detalhe: (pessoal ? 'Sem fornecedor · ' : nomeForn(p.fornecedor_id) + ' · ') + 'previsto para ' + fmtData(p.data_pedido),
      act: 'open-pedidos',
      id: p.id
    });
  });
  contatosAbertos.forEach(c => {
    const dias = Math.floor((now - new Date(c.criado_em)) / 864e5);
    if (dias >= 3) itens.push({ prio: 80, titulo: 'Negociação aberta há ' + dias + ' dias: ' + nomeForn(c.fornecedor_id),
      detalhe: (c.canal === 'whatsapp' ? 'WhatsApp' : 'Ligação') + ' sem resultado registrado. Vale cobrar resposta ou atualizar o estado.', act: 'open-forn', id: c.fornecedor_id });
  });
  mudancas({ fornecedores, historico, now }).forEach(x => {
    itens.push({ prio: 75, titulo: 'Possível mudança de dia: ' + x.f.nome,
      detalhe: 'As últimas 3 visitas foram às ' + diasSemana[x.p.mudouPara] + 's. Abra o perfil para confirmar.', act: 'open-forn', id: x.f.id });
  });
  atrasados({ fornecedores, historico, now }).forEach(x => {
    itens.push({ prio: 70, titulo: 'Fora do intervalo habitual: ' + x.f.nome,
      detalhe: 'Última visita há ' + x.dias + ' dias. Costuma voltar a cada ~' + x.intervalo + ' dias.', act: 'open-forn', id: x.f.id });
  });
  fornecedores.filter(f => f.ativo).forEach(f => {
    const p = padroesVisitas({ fid: f.id, historico, now });
    if (!p.intervalo || !p.ultima) return;
    const prev = new Date(p.ultima); prev.setDate(prev.getDate() + p.intervalo);
    const prevDia = ymdLocal(prev);
    if (prevDia >= t && prevDia <= lim) itens.push({ prio: 65, titulo: 'Contato previsto para ' + fmtData(prevDia) + ': ' + f.nome,
      detalhe: 'Pela última visita (' + fmtData(p.ultima) + ') e intervalo médio de ~' + p.intervalo + ' dias. É uma estimativa.', act: 'open-forn', id: f.id });
  });
  return itens.sort((a, b) => b.prio - a.prio).slice(0, 8);
}
export function calcular({ dados, modo, mes, ano, fornecedorId, fornecedores, abertos,
  noPeriodo, agora = new Date(), hoje }) {
  const doForn = fid => !fornecedorId || fid === fornecedorId;
  const d = dados, t = hoje();
  const visitas = d.interacoes.filter(i => i.canal === 'presencial' && i.chegada && doForn(i.fornecedor_id) && noPeriodo(i.chegada));
  const comCompra = visitas.filter(v => v.houve_compra === true).length;
  const semCompra = visitas.filter(v => v.houve_compra === false).length;
  const durs = visitas.filter(v => v.saida).map(v => (new Date(v.saida) - new Date(v.chegada)) / 60000);
  const duracaoMedia = durs.length ? Math.round(durs.reduce((a, b) => a + b, 0) / durs.length) : null;
  const programadas = d.interacoes.filter(i => i.canal === 'presencial' && i.programada_para && doForn(i.fornecedor_id) && noPeriodo(i.programada_para));
  const comChegada = programadas.filter(i => i.chegada);
  const noHorario = comChegada.filter(i => new Date(i.chegada) - new Date(i.programada_para) <= 15 * 60000).length;
  const semRegistro = programadas.filter(i => !i.chegada && new Date(i.programada_para) < agora).length;
  const contatos = d.interacoes.filter(i => i.canal !== 'presencial' && doForn(i.fornecedor_id) && noPeriodo(i.criado_em));
  const contatosEnc = contatos.filter(c => !abertos.includes(c.estado)).length;
  const abertosAgora = d.interacoes.filter(i => i.canal !== 'presencial' && abertos.includes(i.estado) && doForn(i.fornecedor_id)).length;
  const condicoes = d.condicoes.filter(c => doForn(c.fornecedor_id) && noPeriodo(c.criado_em));
  const mudancas = d.ocorrencias.filter(o => o.categoria === 'mudou_dia_habitual' && doForn(o.fornecedor_id) && noPeriodo(o.criado_em)).length;
  const entregas = d.entregas.filter(e => doForn(e.fornecedor_id) && noPeriodo(e.chegada));
  const ent = { antecipada: 0, no_prazo: 0, atrasada: 0, sem_previsao: 0 };
  entregas.forEach(e => {
    const c = classificaEntrega(e);
    if (c === 'Antecipada') ent.antecipada++;
    else if (c === 'No prazo') ent.no_prazo++;
    else if (c === 'Atrasada') ent.atrasada++;
    else ent.sem_previsao++;
  });
  const pendCriadas = d.pendencias.filter(p => doForn(p.fornecedor_id) && noPeriodo(p.criado_em)).length;
  const pendResolvidas = d.pendencias.filter(p => p.estado === 'resolvida' && doForn(p.fornecedor_id) && noPeriodo(p.resolvida_em)).length;
  const pendAbertas = d.pendencias.filter(p => p.estado === 'pendente' && doForn(p.fornecedor_id));
  const pendVencidas = pendAbertas.filter(p => p.data_limite && p.data_limite < t).length;
  const pedidosFornecedor = (d.pedidos_dia || []).filter(p => Boolean(p.fornecedor_id) && doForn(p.fornecedor_id));
  const lembretesPessoais = (d.pedidos_dia || []).filter(p => !p.fornecedor_id && !fornecedorId);
  const pedidosConcluidosLista = pedidosFornecedor.filter(p => p.status === 'concluido' && noPeriodo(p.concluido_em || p.data_pedido));
  const pedidosAbertosLista = pedidosFornecedor.filter(p => p.status !== 'concluido');
  const lembretesConcluidosLista = lembretesPessoais.filter(p => p.status === 'concluido' && noPeriodo(p.concluido_em || p.data_pedido));
  const lembretesAbertosLista = lembretesPessoais.filter(p => p.status !== 'concluido');
  const pedidosLegados = (d.pedidos_site || []).filter(p => (!fornecedorId || p.fornecedor_id === fornecedorId) && noPeriodo(p.finalizado_em || p.iniciado_em));
  const pedidosPorCanal = { whatsapp: 0, ligacao: 0, presencial: 0, site: 0, outro: 0, sem_canal: 0 };
  pedidosConcluidosLista.forEach(p => {
    if (p.canal_pedido && Object.prototype.hasOwnProperty.call(pedidosPorCanal, p.canal_pedido)) pedidosPorCanal[p.canal_pedido]++;
    else pedidosPorCanal.sem_canal++;
  });
  let serie, rotulos;
  if (modo === 'ano') {
    serie = Array(12).fill(0);
    rotulos = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    visitas.forEach(v => serie[Number(ymdLocal(v.chegada).slice(5, 7)) - 1]++);
  } else {
    const [y, m] = mes.split('-').map(Number), dias = new Date(y, m, 0).getDate();
    serie = Array(dias).fill(0); rotulos = Array.from({ length: dias }, (_, k) => String(k + 1));
    visitas.forEach(v => serie[Number(ymdLocal(v.chegada).slice(8, 10)) - 1]++);
  }
  const alvo = fornecedorId ? fornecedores.filter(f => f.id === fornecedorId) : fornecedores;
  const porForn = alvo.map(f => {
    const vs = visitas.filter(v => v.fornecedor_id === f.id);
    const pr = programadas.filter(p => p.fornecedor_id === f.id && p.chegada);
    const nh = pr.filter(p => new Date(p.chegada) - new Date(p.programada_para) <= 15 * 60000).length;
    const es = entregas.filter(e => e.fornecedor_id === f.id);
    const cs = contatos.filter(c => c.fornecedor_id === f.id);
    const pedidosForn = pedidosFornecedor.filter(p => p.fornecedor_id === f.id);
    const pedidosConcluidosForn = pedidosForn.filter(p => p.status === 'concluido' && noPeriodo(p.concluido_em || p.data_pedido)).length;
    const pedidosAbertosForn = pedidosForn.filter(p => p.status !== 'concluido').length;
    return { nome: f.nome, visitas: vs.length, comCompra: vs.filter(v => v.houve_compra === true).length,
      pontual: pr.length ? Math.round(nh / pr.length * 100) + '%' : '—',
      entregas: es.length, atrasadas: es.filter(e => classificaEntrega(e) === 'Atrasada').length,
      contatos: cs.length,
      abertos: d.interacoes.filter(i => i.canal !== 'presencial' && i.fornecedor_id === f.id && abertos.includes(i.estado)).length,
      pedidosConcluidos: pedidosConcluidosForn, pedidosAbertos: pedidosAbertosForn,
      pendAbertas: d.pendencias.filter(p => p.fornecedor_id === f.id && p.estado === 'pendente').length };
  });
  return { visitasLista: visitas, visitas: visitas.length, comCompra, semCompra, duracaoMedia,
    programadas: programadas.length, comChegada: comChegada.length, noHorario, semRegistro,
    contatos: contatos.length, contatosEnc, abertosAgora, condicoes, mudancas,
    entregas: entregas.length, ent, pendCriadas, pendResolvidas,
    pendAbertas: pendAbertas.length, pendVencidas,
    pedidosConcluidos: pedidosConcluidosLista.length, pedidosAbertos: pedidosAbertosLista.length, pedidosPorCanal,
    lembretesPessoaisConcluidos: lembretesConcluidosLista.length,
    lembretesPessoaisAbertos: lembretesAbertosLista.length,
    pedidosLegadosSite: pedidosLegados.length,
    serie, rotulos, porForn };
}


// ---------- Frequência configurada do fornecedor e lista diária de pedidos ----------
function dataLocal(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))
    ? new Date(String(value) + 'T12:00:00')
    : new Date(value);
}
function formatoDataLocal(d) {
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}
function dataDoMes(ano, mes, dia) {
  const ultimo = new Date(ano, mes + 1, 0, 12).getDate();
  return new Date(ano, mes, Math.min(dia, ultimo), 12);
}
export function proximaOcorrencia(frequencia, referencia, aPartirDe) {
  if (!frequencia || !referencia || !aPartirDe) return null;
  const base = dataLocal(referencia);
  const inicio = dataLocal(aPartirDe);
  if (!Number.isFinite(base.getTime()) || !Number.isFinite(inicio.getTime())) return null;
  const alvo = inicio < base ? base : inicio;
  if (frequencia === 'semanal' || frequencia === 'quinzenal') {
    const intervalo = frequencia === 'semanal' ? 7 : 14;
    const d = new Date(base);
    while (d < alvo) d.setDate(d.getDate() + intervalo);
    return formatoDataLocal(d);
  }
  if (frequencia === 'mensal') {
    const dia = base.getDate();
    let d = dataDoMes(alvo.getFullYear(), alvo.getMonth(), dia);
    if (d < alvo) d = dataDoMes(alvo.getFullYear(), alvo.getMonth() + 1, dia);
    if (d < base) d = new Date(base);
    return formatoDataLocal(d);
  }
  return null;
}
export function fornecedoresPrevistos({ fornecedores, data }) {
  return fornecedores.filter(f => f.ativo && f.frequencia_atendimento && f.proxima_visita_em)
    .filter(f => proximaOcorrencia(f.frequencia_atendimento, f.proxima_visita_em, data) === data);
}


// Classificação explícita: não inferir fornecedor para lembrete pessoal nem conciliar legado.
export function pedidosAbertosPersistentes(pedidos = [], dataReferencia) {
  return pedidos
    .filter(p => p.status !== 'concluido')
    .map(p => ({ ...p, atrasado: Boolean(dataReferencia && p.data_pedido && p.data_pedido < dataReferencia) }));
}

export function classificarPedidoDia(pedido) {
  return pedido?.fornecedor_id ? 'fornecedor' : 'pessoal';
}
export function separarPedidosDia(pedidos = []) {
  return {
    fornecedor: pedidos.filter(p => classificarPedidoDia(p) === 'fornecedor'),
    pessoal: pedidos.filter(p => classificarPedidoDia(p) === 'pessoal')
  };
}


// CNPJ brasileiro: aceita o padrão numérico legado e o novo padrão alfanumérico.
// Os 12 primeiros caracteres podem ser A-Z/0-9; os dois verificadores são numéricos.
export function normalizarCnpj(valor) {
  return String(valor || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}
export function formatarCnpj(valor) {
  const cnpj = normalizarCnpj(valor);
  if (cnpj.length !== 14) return String(valor || '').toUpperCase();
  return cnpj.slice(0, 2) + '.' + cnpj.slice(2, 5) + '.' + cnpj.slice(5, 8)
    + '/' + cnpj.slice(8, 12) + '-' + cnpj.slice(12);
}
export function validarCnpj(valor) {
  const cnpj = normalizarCnpj(valor);
  if (!/^[A-Z0-9]{12}[0-9]{2}$/.test(cnpj)) return false;
  if (/^(.)\1{13}$/.test(cnpj)) return false;
  const valorCaractere = c => c.charCodeAt(0) - 48;
  const calcular = (base, pesos) => {
    const soma = [...base].reduce((total, caractere, i) => total + valorCaractere(caractere) * pesos[i], 0);
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };
  const dv1 = calcular(cnpj.slice(0, 12), [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const dv2 = calcular(cnpj.slice(0, 12) + dv1, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return cnpj.endsWith(String(dv1) + String(dv2));
}
