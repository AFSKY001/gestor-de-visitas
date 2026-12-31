import { test } from 'node:test';
import * as logica from '../web/gestor/logica.mjs';
import assert from 'node:assert/strict';
import {
  classificaEntrega, padroesVisitas, padroesEntregas,
  sugeridosHoje, atrasados, mudancas, proximosPassos, calcular,
  proximaOcorrencia, fornecedoresPrevistos, classificarPedidoDia, separarPedidosDia
} from '../web/gestor/logica.mjs';

const visita = (id, chegada) => ({ fornecedor_id: id, chegada });
const fornecedor = (id, nome = id) => ({ id, nome, ativo: true });
const fixNow = new Date(2026, 0, 21, 12).getTime(); // quarta-feira, America/Recife

test('exige três visitas para formar um padrão', () => {
  const r = padroesVisitas({ fid:'f1', historico:{visitas:[visita('f1','2026-01-05T10:00:00-03:00'),visita('f1','2026-01-12T10:00:00-03:00')]}, now:fixNow });
  assert.equal(r.poucos, true); assert.equal(r.habitual, null);
});
test('reconhece dia habitual quando atinge 50%', () => {
  const datas = ['2026-01-05','2026-01-12','2026-01-20','2026-01-27'];
  const r = padroesVisitas({ fid:'f1', historico:{visitas:datas.map(d=>visita('f1',d+'T10:00:00-03:00'))}, now:fixNow });
  assert.equal(r.habitual, 1); assert.equal(r.share, 0.5);
});
test('não cria dia habitual quando nenhum dia atinge metade', () => {
  const datas = ['2026-01-05','2026-01-06','2026-01-07','2026-01-08'];
  const r = padroesVisitas({ fid:'f1', historico:{visitas:datas.map(d=>visita('f1',d+'T10:00:00-03:00'))}, now:fixNow });
  assert.equal(r.habitual, null);
});
test('calcula intervalo médio usando dias únicos', () => {
  const datas = ['2026-01-05T09:00:00-03:00','2026-01-05T14:00:00-03:00','2026-01-12T09:00:00-03:00','2026-01-19T09:00:00-03:00'];
  const r = padroesVisitas({ fid:'f1', historico:{visitas:datas.map(d=>visita('f1',d))}, now:fixNow });
  assert.equal(r.intervalo, 7);
});
test('mudança exige as três últimas visitas no mesmo dia, diferente do habitual', () => {
  const datas = ['2026-01-05','2026-01-12','2026-01-19','2026-01-06','2026-01-13','2026-01-20'];
  const r = padroesVisitas({ fid:'f1', historico:{visitas:datas.map(d=>visita('f1',d+'T10:00:00-03:00'))}, now:fixNow });
  assert.equal(r.habitual, 1); assert.equal(r.mudouPara, 2);
});
test('classifica entregas antecipadas, no prazo, atrasadas e sem previsão', () => {
  assert.equal(classificaEntrega({chegada:'2026-01-04T10:00:00-03:00',previsao:'2026-01-05T10:00:00-03:00'}),'Antecipada');
  assert.equal(classificaEntrega({chegada:'2026-01-05T23:00:00-03:00',previsao:'2026-01-05T08:00:00-03:00'}),'No prazo');
  assert.equal(classificaEntrega({chegada:'2026-01-06T10:00:00-03:00',previsao:'2026-01-05T10:00:00-03:00'}),'Atrasada');
  assert.equal(classificaEntrega({chegada:'2026-01-06T10:00:00-03:00'}),'Sem previsão');
});
test('padrão de entrega só aparece a partir de três registros', () => {
  const entregas = ['2026-01-05','2026-01-12','2026-01-19'].map(d=>({fornecedor_id:'f1',chegada:d+'T10:00:00-03:00'}));
  assert.equal(padroesEntregas({fid:'f1',entregas:entregas.slice(0,2)}).habitual,null);
  assert.equal(padroesEntregas({fid:'f1',entregas}).habitual,1);
});
test('sugere fornecedor no dia habitual quando não há agenda, visita ou decisão', () => {
  const historico={visitas:['2025-12-31','2026-01-07','2026-01-14'].map(d=>visita('f1',d+'T10:00:00-03:00'))};
  assert.equal(sugeridosHoje({fornecedores:[fornecedor('f1')],historico,agenda:[],decisoesHoje:[],now:fixNow}).length,1);
  assert.equal(sugeridosHoje({fornecedores:[fornecedor('f1')],historico,agenda:[{fornecedor_id:'f1',programada_para:'2026-01-21T15:00:00-03:00'}],decisoesHoje:[],now:fixNow}).length,0);
});
test('atraso só ocorre acima de 1,5 vez o intervalo', () => {
  const historico={visitas:['2026-01-01','2026-01-08','2026-01-15'].map(d=>visita('f1',d+'T10:00:00-03:00'))};
  const r=atrasados({fornecedores:[fornecedor('f1')],historico,now:new Date(2026,0,25,12).getTime()});
  assert.equal(r.length,0);
  const passouDoLimite=atrasados({fornecedores:[fornecedor('f1')],historico,now:new Date(2026,0,26,22).getTime()});
  assert.equal(passouDoLimite.length,1);
});
test('mudancas retorna apenas fornecedores com mudança detectada', () => {
  const datas=['2026-01-05','2026-01-12','2026-01-19','2026-01-06','2026-01-13','2026-01-20'];
  const historico={visitas:datas.map(d=>visita('f1',d+'T10:00:00-03:00'))};
  assert.equal(mudancas({fornecedores:[fornecedor('f1')],historico,now:fixNow}).length,1);
});
test('próximos passos prioriza pendência vencida', () => {
  const result=proximosPassos({fornecedores:[],pendencias:[{id:'p1',estado:'pendente',descricao:'Teste',data_limite:'2026-01-20'}],agenda:[],contatosAbertos:[],historico:{visitas:[]},decisoesHoje:[],nomeForn:()=>'',fmtData:x=>x,fmtDataHora:x=>x,diasSemana:[],hoje:()=> '2026-01-21',addDias:()=> '2026-01-24',now:fixNow});
  assert.equal(result[0].prio,100); assert.equal(result[0].id,'p1');
});
test('próximos passos limita a lista a oito itens', () => {
  const pendencias=Array.from({length:9},(_,i)=>({id:'p'+i,estado:'pendente',descricao:'Teste '+i,data_limite:'2026-01-20'}));
  const result=proximosPassos({fornecedores:[],pendencias,agenda:[],contatosAbertos:[],historico:{visitas:[]},decisoesHoje:[],nomeForn:()=>'',fmtData:x=>x,fmtDataHora:x=>x,diasSemana:[],hoje:()=> '2026-01-21',addDias:()=> '2026-01-24',now:fixNow});
  assert.equal(result.length,8); assert.ok(result.every(x=>x.prio===100));
});
test('relatório filtra por fornecedor e classifica pontualidade com 15 minutos', () => {
  const dados={interacoes:[
    {fornecedor_id:'f1',canal:'presencial',chegada:'2026-01-05T10:15:00-03:00',programada_para:'2026-01-05T10:00:00-03:00',houve_compra:true,saida:'2026-01-05T10:45:00-03:00'},
    {fornecedor_id:'f2',canal:'presencial',chegada:'2026-01-06T10:16:00-03:00',programada_para:'2026-01-06T10:00:00-03:00',houve_compra:false}
  ],condicoes:[],ocorrencias:[],entregas:[],pendencias:[]};
  const r=calcular({dados,modo:'mes',mes:'2026-01',ano:'2026',fornecedorId:'f1',fornecedores:[fornecedor('f1'),fornecedor('f2')],abertos:['aberta'],noPeriodo:x=>x?.startsWith('2026-01'),agora:new Date(2026,0,21,12),hoje:()=> '2026-01-21'});
  assert.equal(r.visitas,1); assert.equal(r.comCompra,1); assert.equal(r.duracaoMedia,30); assert.equal(r.noHorario,1); assert.equal(r.porForn.length,1);
});
test('relatório anual monta série de doze meses e ignora outro ano', () => {
  const dados={interacoes:[
    {fornecedor_id:'f1',canal:'presencial',chegada:'2026-02-05T10:00:00-03:00',houve_compra:true},
    {fornecedor_id:'f1',canal:'presencial',chegada:'2026-12-06T10:00:00-03:00',houve_compra:false},
    {fornecedor_id:'f1',canal:'presencial',chegada:'2025-12-06T10:00:00-03:00',houve_compra:false}
  ],condicoes:[],ocorrencias:[],entregas:[],pendencias:[]};
  const r=calcular({dados,modo:'ano',mes:'2026-01',ano:'2026',fornecedorId:'',fornecedores:[fornecedor('f1')],abertos:['aberta'],noPeriodo:x=>x?.startsWith('2026'),agora:new Date(2026,11,31,12),hoje:()=> '2026-12-31'});
  assert.equal(r.visitas,2); assert.equal(r.serie.length,12); assert.equal(r.serie[1],1); assert.equal(r.serie[11],1);
});


test('frequência semanal mantém o mesmo dia da semana', () => {
  assert.equal(proximaOcorrencia('semanal', '2026-01-05', '2026-01-07'), '2026-01-12');
});
test('frequência quinzenal respeita a data de referência', () => {
  assert.equal(proximaOcorrencia('quinzenal', '2026-12-14', '2026-12-20'), '2026-12-28');
});
test('frequência mensal ajusta meses curtos sem perder o dia-base', () => {
  assert.equal(proximaOcorrencia('mensal', '2026-01-31', '2026-02-01'), '2026-02-28');
  assert.equal(proximaOcorrencia('mensal', '2026-01-31', '2026-03-01'), '2026-03-31');
});
test('fornecedores previstos considera frequência, data e situação ativa', () => {
  const lista = [
    { id: 'f1', ativo: true, frequencia_atendimento: 'semanal', proxima_visita_em: '2026-12-21' },
    { id: 'f2', ativo: false, frequencia_atendimento: 'semanal', proxima_visita_em: '2026-12-21' },
    { id: 'f3', ativo: true, frequencia_atendimento: 'mensal', proxima_visita_em: '2026-12-25' }
  ];
  assert.deepEqual(fornecedoresPrevistos({ fornecedores: lista, data: '2026-12-28' }).map(f => f.id), ['f1']);
});


test('separa pedidos de fornecedor de lembretes pessoais sem inferir fornecedor', () => {
  const itens = [
    { id: 'a', fornecedor_id: 'f1', status: 'pendente' },
    { id: 'b', fornecedor_id: null, status: 'pendente' },
    { id: 'c', fornecedor_id: '', status: 'concluido' }
  ];
  assert.equal(classificarPedidoDia(itens[0]), 'fornecedor');
  assert.equal(classificarPedidoDia(itens[1]), 'pessoal');
  const grupos = separarPedidosDia(itens);
  assert.deepEqual(grupos.fornecedor.map(p => p.id), ['a']);
  assert.deepEqual(grupos.pessoal.map(p => p.id), ['b', 'c']);
});

test('relatório não soma lembrete pessoal nas métricas de fornecedor', () => {
  const dados = {
    interacoes: [], condicoes: [], ocorrencias: [], entregas: [], pendencias: [],
    pedidos_dia: [
      { id: 'pf', fornecedor_id: 'f1', status: 'concluido', data_pedido: '2026-01-10', concluido_em: '2026-01-10T12:00:00-03:00' },
      { id: 'pp', fornecedor_id: null, status: 'concluido', data_pedido: '2026-01-10', concluido_em: '2026-01-10T12:00:00-03:00' },
      { id: 'pa', fornecedor_id: 'f1', status: 'pendente', data_pedido: '2026-01-10' }
    ],
    pedidos_site: [{ id: 'legacy', fornecedor_id: 'f1', status: 'finalizado', iniciado_em: '2026-01-08T09:00:00-03:00' }]
  };
  const r = calcular({ dados, modo: 'mes', mes: '2026-01', ano: '2026', fornecedorId: '',
    fornecedores: [fornecedor('f1')], abertos: ['aberta'],
    noPeriodo: x => String(x || '').startsWith('2026-01'),
    agora: new Date(2026, 0, 21, 12), hoje: () => '2026-01-21' });
  assert.equal(r.pedidosConcluidos, 1);
  assert.equal(r.pedidosAbertos, 1);
  assert.equal(r.lembretesPessoaisConcluidos, 1);
  assert.equal(r.lembretesPessoaisAbertos, 0);
  assert.equal(r.pedidosLegadosSite, 1);
  assert.equal(r.porForn[0].pedidosConcluidos, 1);
});


test('valida CNPJ numérico tradicional e normaliza máscara', () => {
  assert.equal(logica.validarCnpj('11.222.333/0001-81'), true);
  assert.equal(logica.normalizarCnpj('11.222.333/0001-81'), '11222333000181');
  assert.equal(logica.formatarCnpj('11222333000181'), '11.222.333/0001-81');
});
test('valida CNPJ alfanumérico conforme o novo padrão', () => {
  assert.equal(logica.validarCnpj('12.ABC.345/01DE-35'), true);
  assert.equal(logica.normalizarCnpj('12.abc.345/01de-35'), '12ABC34501DE35');
});
test('rejeita CNPJ com dígito verificador inválido ou formato incompleto', () => {
  assert.equal(logica.validarCnpj('11.222.333/0001-80'), false);
  assert.equal(logica.validarCnpj('11.222.333/0001'), false);
  assert.equal(logica.validarCnpj('11.111.111/1111-11'), false);
});


test('pedidos e lembretes em aberto persistem após a data e concluídos não reaparecem', () => {
  const itens = [
    { id: 'forn-atrasado', fornecedor_id: 'f1', status: 'pendente', data_pedido: '2026-12-28' },
    { id: 'pessoal-atrasado', fornecedor_id: null, status: 'em_andamento', data_pedido: '2026-12-29' },
    { id: 'concluido', fornecedor_id: 'f1', status: 'concluido', data_pedido: '2026-12-28' },
    { id: 'hoje', fornecedor_id: null, status: 'pendente', data_pedido: '2026-12-30' }
  ];
  const abertos = logica.pedidosAbertosPersistentes(itens, '2026-12-30');
  assert.deepEqual(abertos.map(p => p.id), ['forn-atrasado', 'pessoal-atrasado', 'hoje']);
  assert.equal(abertos[0].atrasado, true);
  assert.equal(abertos[1].atrasado, true);
  assert.equal(abertos[2].atrasado, false);
  assert.equal(abertos[0].fornecedor_id, 'f1');
  assert.equal(abertos[1].fornecedor_id, null);
});

test('próximos passos destaca pedido de fornecedor e lembrete pessoal vencidos', () => {
  const result = proximosPassos({
    fornecedores: [], pendencias: [], agenda: [], contatosAbertos: [],
    historico: { visitas: [] }, decisoesHoje: [],
    pedidosDia: [
      { id: 'pedido-1', fornecedor_id: 'f1', descricao: 'Queijo', status: 'pendente', data_pedido: '2026-12-29' },
      { id: 'lembrete-1', fornecedor_id: null, descricao: 'Comprar pilhas', status: 'em_andamento', data_pedido: '2026-12-28' }
    ],
    nomeForn: id => id === 'f1' ? 'Fornecedor A' : 'Fornecedor',
    fmtData: x => x, fmtDataHora: x => x, diasSemana: [],
    hoje: () => '2026-12-30', addDias: () => '2027-01-02',
    now: new Date(2026, 11, 30, 12).getTime()
  });
  assert.equal(result.filter(x => x.act === 'open-pedidos').length, 2);
  assert.ok(result.some(x => x.titulo.includes('Pedido em atraso: Queijo')));
  assert.ok(result.some(x => x.titulo.includes('Lembrete pessoal em atraso: Comprar pilhas')));
});
