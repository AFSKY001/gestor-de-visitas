# Continuidade — Gestor de Visitas

Este arquivo registra o que já foi feito, o que falta e serve de referência técnica para quem continuar o desenvolvimento (inclusive uma futura sessão do Claude Code).

## Status atual

- **Fase 1 — Fundação:** concluída. Login por e-mail/senha, recuperação de senha, banco com RLS, tema claro/escuro, layout responsivo.
- **Fase 2 — Fornecedores:** concluída. Cadastro (nome + razão social), busca, perfil, histórico, ativar/desativar sem perder registros.
- **Fase 3 — Contatos e visitas:** concluída. Chegada e saída com pergunta de compra e duração; WhatsApp e ligação com estados de negociação; edição de registros.
- **Fase 4 — Rotina:** concluída. Agenda de visitas programadas, pendências (com prazo, lembrete e responsável), condições comerciais, ocorrências (só as duas categorias do briefing) e entregas (chegada, previsão, nota fiscal).
- **Fase 5 — Inteligência (sem IA externa):** concluída. Padrões por fornecedor (dia habitual, horário, intervalo, frequência), sugestões "Comprar / Adiar / Não precisa", alerta de atraso e de mudança de dia, e a lista "Próximos passos" com prioridade e motivo.
- **Fase 6 — Relatórios:** concluída. Mensal e anual, pontualidade, frequência em gráfico, tabela por fornecedor, exportação em Excel e PDF (via impressão do navegador).
- **PWA:** manifesto, service worker e ícone de primeira versão. O cache guarda só a estrutura do app. Dados nunca são copiados para o celular.
- **Fase 7 — Consolidação:** em andamento. Escopo reduzido: testes automatizados e backup/restauração. Modo offline com sincronização foi retirado do escopo (decisão do usuário). A primeira extração da lógica e os testes iniciais estão preparados na branch `fase-7-testes-logica`; ainda aguardam execução local do Node e revisão antes de integrar à `main`.

## Fase 7 — andamento dos testes automatizados

### Primeira alteração preparada (branch `fase-7-testes-logica`)

- Criado `web/logica.mjs` com funções puras de padrões de visitas/entregas, sugestões do dia, atrasos, mudanças de dia, próximos passos, classificação de entrega e cálculo dos relatórios.
- `web/index.html` passou a importar o módulo e delegar os cálculos a ele. A integração com Supabase e a interface permanecem no HTML.
- Criado `tests/logica.test.mjs` com 14 cenários iniciais, usando apenas dados fictícios e o runner nativo do Node.
- O script principal foi convertido para módulo ES (`type="module"`) para compartilhar as mesmas funções entre navegador e testes.
- Nenhuma tabela, política RLS ou dado do Supabase foi alterado.
- A branch `fase-7-testes-logica` foi integrada à `main` pela PR #1 em 21/12/2026 (merge commit `1f52509dfc06eada185a137375011be209bf8eff`). O deployment de produção ainda precisa ser confirmado no Cloudflare.

### Como executar os testes

Na raiz do repositório, com Node.js instalado:

```bash
TZ=America/Recife node --test tests/
```

No Windows PowerShell:

```powershell
$env:TZ = "America/Recife"
node --test tests/
```

**Situação da verificação (21/12/2026):** o usuário executou no Android/Termux `TZ=America/Recife node --test ./tests/logica.test.mjs`; resultado real: **14 testes aprovados, 0 falhas**. A revisão estática também confirmou que os 86 nomes de funções/constantes detectáveis no `index.html` original continuam presentes na versão modular; as 10 funções extraídas são exportadas por `logica.mjs`. O script principal mantém a inicialização do Supabase, autenticação e operações de dados no HTML. Nenhuma tabela, política RLS, migração ou dado foi alterado. A revisão estática não substitui a validação real no navegador: login, navegação, fornecedores, agenda, próximos passos, relatórios e exportações ainda precisam ser testados pelo usuário após a publicação autorizada.

### Próximos passos

1. Testes automatizados: concluídos, 14/14 aprovados no Android/Termux.
2. Revisão estática de integração: concluída; nenhuma função da aplicação foi removida, e o código Supabase/autenticação permanece no script principal.
3. Integração na `main`: concluída pela PR #1. A configuração Cloudflare Pages usa `main`, raiz `web`, sem comando de build. Deploys de preview estão desativados (`preview_deployment_setting: none`).
4. Deployment de produção confirmado no Cloudflare: `d0d420d5-730b-49e1-aeac-f0452b781c6f`, etapa `deploy: success`, URL `https://d0d420d5.gestor-de-visitas-bor.pages.dev` (alias principal `https://gestor-de-visitas-bor.pages.dev`).
5. Validar no celular login, navegação, fornecedores, agenda, pendências, próximos passos, relatórios e exportações. Reverter para o deployment anterior se houver falha bloqueante.
6. Depois da validação da versão publicada, iniciar a parte de backup e restauração, que continua pendente na Fase 7.

## Decisões

- **Sem modo offline.** O app depende de internet para carregar e salvar dados. Não há fila local nem sincronização. Decisão do usuário, registrada em dezembro de 2026.
- **Sem NORA com IA externa por enquanto.** A inteligência é por regras sobre o histórico, para não enviar dados do supermercado a terceiros (o briefing proíbe) e não depender de serviço pago. Se um dia houver IA, ela deve ser opcional e desligável.
- **Chave publicável do Supabase no `web/index.html`.** É pública por desenho. A proteção dos dados é feita pelas regras de acesso (RLS) no banco. O briefing pede que não haja credenciais no repositório público, então esta decisão precisa ser revista se o projeto passar a ter dados sensíveis de outras pessoas.
- **Relatórios sem biblioteca de PDF.** O PDF é gerado pela impressão do navegador, para não depender de componentes externos.

## Infraestrutura

- **Repositório:** https://github.com/AFSKY001/gestor-de-visitas
  - `prototype/gestor-de-visitas.html` — protótipo visual (dados de demonstração, só funciona dentro do Claude).
  - `web/index.html` — versão real, conectada ao Supabase. É o arquivo publicado em produção.
  - `web/manifest.json`, `web/sw.js`, `web/icon.svg` — PWA.
- **Banco de dados:** Supabase, projeto `gestor-de-visitas` (plano gratuito). Tabelas: `fornecedores`, `interacoes`, `condicoes_comerciais`, `ocorrencias`, `entregas`, `pendencias`, `decisoes_agenda`. Todas com RLS por `user_id`.
- **Hospedagem:** Cloudflare Pages, projeto conectado ao GitHub (branch `main`, diretório raiz `web/`). O deploy automático a partir do GitHub nem sempre dispara; quando não dispara, é preciso acionar um deployment manual da branch `main`.
  **https://gestor-de-visitas-bor.pages.dev**

## Como testar

1. Abrir a URL acima no Chrome do celular (não funciona dentro do visualizador do Claude, que bloqueia chamadas externas).
2. Criar uma conta pelo próprio formulário (e-mail/senha).
3. Roteiro sugerido:
   - Cadastrar um fornecedor e abrir o perfil.
   - "Visita chegou agora", depois "Registrar saída" com a resposta sobre compra.
   - Registrar um WhatsApp com estado e observação; tocar nele para editar.
   - Agendar uma visita, marcar a chegada pela Agenda.
   - Criar uma pendência com prazo passado (deve aparecer como vencida em "Próximos passos") e resolvê-la.
   - Em Relatórios, trocar entre mensal e anual, filtrar por fornecedor e exportar Excel.
4. Para instalar como app: no Chrome, menu → "Instalar aplicativo" ou "Adicionar à tela inicial".

## Limitações conhecidas

- **Sem modo offline:** sem internet, os dados não carregam e registros não são salvos (a tela avisa). Fora do escopo por decisão do usuário.
- **Ícone:** a versão atual é SVG. Alguns navegadores Android pedem PNG para oferecer instalação; se a opção não aparecer, falta gerar os PNG 192 e 512.
- **Tempo de resposta do fornecedor:** não é medido. O app não registra a hora em que a resposta chega.
- **Entregas previstas:** o app só registra a entrega na chegada, então não mostra o que ainda vai chegar.
- **Notificações:** ainda não existem.
- **Testes automatizados:** 14 cenários iniciais em `tests/logica.test.mjs`; todos executados e aprovados em Node.js 24.24.0 no Android/Termux (14 pass, 0 fail). Ainda não há teste automatizado de interface/browser nem validação manual integral.

---

## Referência de padrões de navegação (vídeo de inspiração)

O usuário compartilhou um vídeo com 10 padrões de navegação/UX usados para deixar apps mobile com "cara profissional". Abaixo, cada um com uma explicação e um exemplo de código no mesmo estilo do projeto (HTML/CSS/JS puro, sem framework). São referências para aplicar nas próximas fases, não implementações já feitas.

### 1. Encolhe ao rolar a tela
O cabeçalho/lista reduz de tamanho conforme a rolagem, dando mais espaço útil.
```css
.header { transition: padding .2s ease, font-size .2s ease; }
.header.scrolled { padding: 8px 18px; font-size: 0.9rem; }
```
```js
main.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', main.scrollTop > 20);
});
```

### 2. Pílula flutuante
Em vez de uma barra reta colada na borda, a navegação inferior vira uma cápsula flutuante, afastada das bordas.
```css
.bottomnav {
  position: fixed; left: 50%; transform: translateX(-50%);
  bottom: calc(16px + env(safe-area-inset-bottom, 0px));
  border-radius: 999px; padding: 8px 18px; display: flex; gap: 20px;
  background: var(--surface); box-shadow: 0 6px 20px rgba(0,0,0,.18);
}
```
Referência de conceito: padrão "floating pill navbar", comum em componentes como `capsule_nav_bar` (pub.dev) e "Floating Pill Navbar" (Framer Marketplace).

### 3. Botão que cresce e vira menu
O botão de ação flutuante (FAB) se expande num pequeno menu de atalhos, em vez de abrir uma tela nova.
```css
.fab { width:52px; height:52px; border-radius:999px; overflow:hidden; transition: all .25s ease; }
.fab.open { width: 220px; height: 170px; border-radius: 20px; }
```
```js
fab.onclick = () => fab.classList.toggle('open');
```
Conceito conhecido como "speed dial" (Material Design).

### 4. Deslizar pro lado troca de aba
Em vez de só tocar nos ícones da navegação, arrastar o dedo para os lados também troca de aba.
```js
let startX = 0;
view.addEventListener('touchstart', e => { startX = e.changedTouches[0].screenX; });
view.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].screenX - startX;
  if (Math.abs(dx) > 50) dx < 0 ? nextTab() : prevTab();
});
```
Referência: padrão de detecção de swipe em JS puro (ex.: gist "A simple swipe detection on vanilla js", github.com/SleepWalker).

### 5. Ícone que anima ao tocar
O ícone tocado ganha uma pequena animação (pulso/escala), dando feedback visual imediato.
```css
.icon-btn { transition: transform .15s ease; }
.icon-btn.pulse { animation: pulse .3s ease; }
@keyframes pulse { 50% { transform: scale(1.3); } }
```
```js
btn.onclick = () => {
  btn.classList.remove('pulse');
  void btn.offsetWidth; // reinicia a animação
  btn.classList.add('pulse');
};
```

### 6. Busca fixa embaixo, no alcance do dedão
A busca fica fixa na parte inferior da tela, perto do polegar, em vez de no topo.
```css
.search-bar {
  position: fixed; left: 16px; right: 16px;
  bottom: calc(76px + env(safe-area-inset-bottom, 0px));
  border-radius: 999px; padding: 10px 16px; background: var(--surface);
  box-shadow: 0 4px 14px rgba(0,0,0,.12);
}
```
*(O Gestor de Visitas já usa busca fixa, mas no topo da lista — dá pra mover para o rodapé se fizer sentido.)*

### 7. Menu lateral que empurra a tela
Ao abrir o menu lateral, a tela inteira desliza para o lado (em vez do menu simplesmente sobrepor o conteúdo).
```css
#app { transition: transform .25s ease; }
#app.menu-open { transform: translateX(240px); }
.side-menu {
  position: fixed; top:0; left:-240px; width:240px; height:100%;
  transition: left .25s ease; background: var(--surface); z-index: 30;
}
.side-menu.open { left: 0; }
```
```js
function toggleMenu(open) {
  app.classList.toggle('menu-open', open);
  sideMenu.classList.toggle('open', open);
}
```

### 8. Segurar a aba abre atalhos
Um toque longo (long-press) num item da navegação abre um menu de atalhos rápidos para aquela área.
```js
let pressTimer;
tabBtn.addEventListener('touchstart', () => {
  pressTimer = setTimeout(() => showShortcuts(tabBtn), 500);
});
['touchend', 'touchmove'].forEach(ev =>
  tabBtn.addEventListener(ev, () => clearTimeout(pressTimer))
);
```

### 9. Título grande que encolhe ao rolar
Título grande no topo da tela (estilo "large title" do iOS) que encolhe para uma barra compacta ao rolar a lista.
```css
.large-title { font-size: 1.8rem; transition: font-size .2s ease, padding .2s ease; }
.large-title.compact { font-size: 1.1rem; padding: 10px 0; }
```
```js
main.addEventListener('scroll', () => {
  title.classList.toggle('compact', main.scrollTop > 40);
});
```

### 10. Deslizar pra voltar de qualquer parte
Arrastar o dedo da borda esquerda da tela para a direita volta para a tela anterior, de qualquer lugar do app.
```js
let startX = 0;
document.addEventListener('touchstart', e => { startX = e.touches[0].clientX; });
document.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - startX;
  if (startX < 24 && dx > 80) goBack(); // só conta se começou perto da borda
});
```
*(O Gestor de Visitas já tem um botão "voltar" no perfil do fornecedor — esse gesto complementaria, sem substituir o botão.)*

---

## Sugestão de aplicação

Os padrões que mais combinam com o app, para quando chegarmos lá:
- **#2 (pílula flutuante)** e **#7 (menu lateral que empurra)** — alternativas à barra inferior atual, para o computador poder usar o menu lateral recolhível já previsto no briefing.
- **#4 e #10 (gestos de deslizar)** — trocar de área e voltar do perfil do fornecedor sem precisar tocar em botões, bom para uso com uma mão só no celular.
- **#3 (botão que cresce)** — encaixa com as "ações rápidas" do Início (registrar visita, novo contato, chegou mercadoria, nova pendência) descritas no briefing original.


## Ponto de retorno da publicação (21/12/2026)

- O usuário autorizou substituir a versão principal pela Fase 7 após as verificações.
- Projeto Cloudflare Pages `gestor-de-visitas`: produção vinculada à branch `main`, diretório raiz `web/`; prévias de branches estão desativadas.
- Deployment de produção atualmente identificado antes da atualização: `e1be8827-4092-4b50-aac0-17ff17279540`, commit `0014ed3255c6d6d4f5160be2516d457e2d89a624`, URL `https://e1be8827.gestor-de-visitas-bor.pages.dev`. Esse deployment deve ser usado como retorno se a nova versão apresentar falha.
- A integração na `main` foi concluída pela PR #1 (merge commit `1f52509dfc06eada185a137375011be209bf8eff`). O Cloudflare confirmou deployment de produção com sucesso: `d0d420d5-730b-49e1-aeac-f0452b781c6f`, URL `https://d0d420d5.gestor-de-visitas-bor.pages.dev`. A validação manual no navegador continua pendente.


## Registro de pedidos feitos pelo site (22/12/2026)

- Implementação preparada na branch `feat/atalhos-acoes-rapidas`; **não integrada à main e não publicada**.
- Criada no Supabase a tabela `public.pedidos_site`, com fornecedor, usuário, horário de início, horário de finalização e status (`em_andamento` / `finalizado`). O banco registra automaticamente o início; o app grava o horário de conclusão.
- RLS habilitada e quatro políticas para SELECT, INSERT, UPDATE e DELETE, limitando cada registro ao usuário autenticado e validando que o fornecedor pertence a ele.
- Índices por usuário/data e fornecedor/data. A tabela foi verificada no catálogo do banco, com RLS ativa, e a consulta inicial confirmou zero registros.
- Na interface: ação rápida na tela Início para escolher fornecedor e iniciar; botão no perfil do fornecedor; histórico do perfil com estado em andamento/finalizado, início, duração e botão para finalizar. O app impede iniciar outro pedido enquanto já houver um em andamento para o mesmo fornecedor.
- Nenhum site ou endereço de portal é solicitado ou cadastrado.
- Verificação de políticas: quatro políticas presentes e vinculadas ao papel `authenticated`. O relatório de advisories não apontou alerta novo para `pedidos_site`; os avisos listados são anteriores, em outras tabelas, além da proteção de senha vazada desativada.
- **Verificação concluída:** revisão estática confirmou os cinco carregamentos do perfil, início e finalização no banco, atalho no Início, botão no perfil e histórico/filtro. Comparação com `main`: branch 3 commits à frente, 0 atrás; somente `web/index.html` e `CONTINUIDADE.md` aparecem alterados. A tentativa de executar Node/testes localmente não foi possível porque o ambiente de execução não conseguiu acessar o GitHub.
- **Pendente:** teste real no navegador/celular, incluindo iniciar, sair da tela, voltar e finalizar o pedido; confirmar duração e persistência. Não fazer merge nem publicar sem autorização expressa do usuário.


---

## Atualização de implementação — 26/12/2026

### Frequência configurada e pedidos do dia

- Repositório em produção: `AFSKY001/gestor-de-visitas`, branch `main`, commit anterior a esta etapa `78d64aeb1e79b3595010b79c5f1f65d775b7bde9`.
- Aplicativo real: `web/index.html`, hospedado no Cloudflare Pages `gestor-de-visitas-bor.pages.dev`, com dados no Supabase `xfkyxssykcbduwdcceuj`. O app publicado atual usa autenticação e banco Supabase; não é a versão local sem login descrita em uma decisão inicial anterior.
- A implementação desta etapa foi preparada na branch `feat/frequencia-e-pedidos-diarios`.
- Banco: adicionados campos opcionais `frequencia_atendimento` e `proxima_visita_em` em fornecedores; criada tabela `pedidos_dia`, com data, fornecedor opcional, descrição, observação, status, horário/responsável de conclusão e origem da baixa.
- Segurança: RLS por usuário autenticado, validação de que o fornecedor selecionado pertence ao usuário e privilégios de escrita/leitura apenas para `authenticated`.
- Frequência: semanal (7 dias), quinzenal (14 dias) e mensal (mesmo dia do mês, ajustado para o último dia em meses curtos). A data de referência é informada pelo usuário; nenhuma frequência antiga é presumida nem gravada automaticamente.
- Pedidos do dia: lista por data, inclusão manual, estados pendente/em andamento/concluído, reabertura e exclusão com confirmação. Fornecedores previstos pela frequência aparecem como sugestões para adicionar à lista.
- Reconhecimento: ao finalizar um pedido pelo site, o app procura tarefas abertas do mesmo fornecedor e dia. Só conclui automaticamente se houver exatamente uma tarefa aberta; com zero ou várias tarefas, não dá baixa automática. Conclusões registram origem manual ou pedido pelo site.
- Histórico do fornecedor passa a incluir tarefas do dia.
- Testes de lógica adicionados para frequência semanal, quinzenal, mensal, fornecedores previstos e baixa automática sem ambiguidade.
- Próximos passos: executar os testes automatizados e revisão estática; conferir RLS e colunas no Supabase; abrir/mesclar PR; acionar deployment de produção do Cloudflare; verificar status e URL; validar a navegação e as duas funções no celular.
- Rollback: deployment de produção anterior à atualização: `376e26d5-5cdd-40c2-81cf-249864cf1ce6` (commit `78d64aeb1e79b3595010b79c5f1f65d775b7bde9`).


### Consolidação após publicação — 26/12/2026

- **PR #3 integrada à `main`** por squash merge. Commit publicado no GitHub: `a39e00729338de8c2c09b7d198a227f47b806939`.
- **Migração aplicada no Supabase** e registrada como `20261226155933_frequencia_fornecedores_pedidos_dia`. Campos novos em fornecedores permanecem nulos até configuração manual; os 13 fornecedores existentes e seus dados foram preservados.
- **Tabela `pedidos_dia` verificada:** RLS ativa; `anon` sem SELECT/INSERT; `authenticated` com SELECT/INSERT/UPDATE/DELETE. Teste transacional de escrita/atualização/exclusão executado com papel authenticated e rollback, sem manter dados de teste. A tabela estava vazia após o teste.
- **Verificação de código:** script principal e arquivo de testes passaram na verificação de sintaxe. Os novos cálculos foram executados em testes isolados com resultados esperados (semanal, quinzenal, mensal, fornecedores previstos e baixa automática não ambígua). Os 14 testes anteriores já haviam sido aprovados no Android/Termux. O conjunto completo de 19 testes via `node --test` ainda precisa ser executado em ambiente Node com acesso ao repositório.
- **Cloudflare Pages:** deployment de produção `58979b35-9854-4df3-a49c-a6e04f0fbcc3`, status `deploy: success`, commit `a39e007`, URL direta `https://58979b35.gestor-de-visitas-bor.pages.dev`. Domínio principal do projeto: `https://gestor-de-visitas-bor.pages.dev`.
- **Rollback:** deployment anterior preservado: `376e26d5-5cdd-40c2-81cf-249864cf1ce6`.
- **Pendente de validação do usuário no celular:** configurar frequência em um fornecedor de teste; conferir a previsão na área Pedidos; cadastrar, iniciar, concluir e reabrir um pedido; testar a baixa automática ao finalizar um pedido pelo site com exatamente uma tarefa aberta; confirmar que, com duas ou mais tarefas abertas do mesmo fornecedor/dia, nenhuma é concluída automaticamente.
- **Arquitetura mantida:** esta publicação preserva o app atual com autenticação e Supabase online. Não converte o projeto para armazenamento local/offline nesta entrega, para não substituir o sistema de acesso e dados que já está publicado.


### Ajuste — descrição opcional nos pedidos do dia — 28/12/2026

- O campo “O que precisa pedir?” deixou de ser obrigatório no formulário.
- Pedidos podem ser salvos sem descrição; data continua obrigatória e fornecedor/observação continuam opcionais.
- A coluna `pedidos_dia.descricao` aceita nulo e vazio; removida a validação SQL que exigia texto.
- Na lista, itens sem descrição aparecem como “Pedido sem descrição”.
- Alteração solicitada pelo usuário.


### Ajuste — usar fornecedor como título quando descrição estiver vazia — 28/12/2026

- Na lista de Pedidos do Dia, quando a descrição estiver vazia e houver fornecedor selecionado, o título do item passa a ser o nome do fornecedor.
- Nessa situação, o fornecedor não é repetido na linha de apoio; ela mostra apenas o estado/origem do pedido.
- Se houver descrição, ela continua sendo o título e o fornecedor permanece na linha de apoio.
- Se descrição e fornecedor estiverem ausentes, permanece “Pedido sem descrição”.
- Alteração aplicada diretamente na `main`, commit `0f5a6184dcffbd977b29fc19c41935de83368125`. Publicação pendente de confirmação no Cloudflare Pages.



## Atualização — painel inicial e pedidos unificados (28/12/2026)

- Implementação preparada na branch `feat/resumo-pedidos-unificados`; ainda não integrada à `main` nem publicada.
- **Início:** resumo compacto com agenda de hoje, respostas aguardadas, pedidos a concluir e pendências abertas. Os pedidos do dia são carregados separadamente, sem depender da data selecionada anteriormente no menu Pedidos.
- **Pedidos:** menu renomeado para “Pedidos”. A lista distingue itens a iniciar, em andamento e concluídos. Ao iniciar, o usuário escolhe o canal: WhatsApp, ligação, visita presencial, site/portal ou outro. Também é possível registrar como já concluído, escolhendo o canal.
- **Unificação:** os novos pedidos passam a usar a tabela `pedidos_dia`; o atalho separado “Pedido pelo site” foi retirado da tela inicial e do perfil. O histórico antigo em `pedidos_site` foi preservado e continua com suporte de finalização para registros legados; nenhuma linha antiga foi apagada.
- **Banco Supabase:** migração `pedidos_canal_inicio` aplicada com sucesso no projeto `xfkyxssykcbduwdcceuj`. Foram adicionadas as colunas opcionais `canal_pedido` e `iniciado_em`, restrição de valores permitidos e índice parcial de conclusão. RLS e políticas existentes foram mantidas. Verificação após migração: tabela `pedidos_dia` manteve os 9 registros existentes (1 concluído e 8 em aberto); nenhuma linha foi alterada pela migração.
- **Relatórios:** `pedidos_dia` incluído no carregamento dos relatórios. Pedidos concluídos passam a ser contabilizados pela data de conclusão, com distribuição por canal e totais por fornecedor; itens antigos sem canal aparecem em “Sem canal registrado”. Pedidos ainda abertos aparecem em indicador separado. Exportação Excel também recebe os novos indicadores.
- **Pendente:** revisão estática final, checagem de sintaxe/build, criação e revisão da PR, integração à `main`, deployment do Cloudflare Pages e validação manual no celular (iniciar por cada canal, concluir, reabrir, verificar relatório e preservar histórico).
- **Rollback:** manter o deployment de produção anterior já registrado neste documento até a nova publicação ser confirmada.


### Consolidação da publicação — painel inicial e pedidos unificados (28/12/2026)

- PR #4 integrada à `main` por squash merge. Commit: `919557e2a7290e0560385c0986cb2c02d3e27ac0`.
- Migração aplicada no Supabase e registrada como `20261228120056_pedidos_canal_inicio`. Arquivo versionado no repositório com o mesmo prefixo: `supabase/migrations/20261228120056_pedidos_canal_inicio.sql`.
- **Cloudflare Pages:** deployment de produção `84bffb14-fab6-468b-9b9e-ae45ff833a9c`, status `deploy: success`, commit `919557e`, URL direta `https://84bffb14.gestor-de-visitas-bor.pages.dev`. O domínio principal continua `https://gestor-de-visitas-bor.pages.dev`.
- **Rollback:** deployment imediatamente anterior preservado: `40b7ac2d-8f3b-4a0c-83bf-655ee4816286` (commit `846741f5811d9be897028afac0b41a8d7da8b7ab`).
- **Verificação do banco:** a tabela `pedidos_dia` continua com 9 registros (1 concluído e 8 em aberto); a migração adicionou apenas colunas/restrição/índice e não alterou os dados. RLS e políticas existentes permanecem ativas.
- **Validação pendente do usuário no celular:** abrir Início e conferir os quatro indicadores; criar um pedido, iniciar escolhendo WhatsApp, ligação, visita presencial e site/portal; concluir, reabrir e confirmar a contabilização nos relatórios e na exportação Excel. Testar também o histórico legado de pedido pelo site.
- **Limitação da validação técnica:** o deployment do Pages concluiu build e publicação com sucesso, mas como o projeto é estático sem comando de build/teste configurado, isso não substitui o teste funcional real no navegador.


## Implementação inicial da consolidação — 29/12/2026

O usuário autorizou iniciar a implementação em 29/12/2026. O trabalho está sendo feito em branch separada, sem merge, sem deploy e sem alteração do banco de produção.

### Branch e commits

- Branch de implementação: `feat/consolidacao-fluxos-2026-12-29`, criada a partir de `main`.
- Commits desta etapa:
  - `5b74be6f7147a5192f778858fb4a1c7bedffb95d` — separação lógica entre pedidos vinculados e lembretes pessoais.
  - `1964c356474974ea836cf6158f53a260abced741` — testes para classificação e métricas separadas.
  - `01766d3b2f5ccbde22b412ce938d8371cbee9ee0` — finalização de pedido legado sem baixa heurística; agrupamento de ações do perfil.
  - `5e6d89cb9fb14763c0ba6940a262a8c8f9637d21` — navegação com quatro destinos e subáreas de Operação.
  - `5c09a5b03785efe3f13305db5b7a06401ce3a3d6` — separação visual de pedidos de fornecedor e lembretes pessoais.
  - `d40df4fc89f8745d801de720a82df0286cc5ab4c` — simplificação de Hoje como painel de atenção.
  - `4f8cc24217edc818e143c4569b87555fadd53699` e `18ff3a0974d50ce33ed6d299d3ac4b6f9a1d27b4` — remoção da função/teste de baixa automática por tarefa única.
  - `ba282fec5eba7e590b397ce1027bed91b4ee5fdc` — correção da fixture de teste de pedido legado com data no período.

### Mudanças já preparadas no código

- `web/logica.mjs`: pedidos com fornecedor são contabilizados separadamente de lembretes pessoais sem fornecedor; registros antigos de `pedidos_site` ficam em indicador próprio e respeitam o período do relatório. Criadas funções puras de classificação/separação.
- `tests/logica.test.mjs`: adicionados cenários de classificação e relatório sem misturar lembretes pessoais nas métricas por fornecedor; removido teste da antiga heurística de tarefa única.
- `web/index.html`:
  - navegação principal reduzida a Hoje, Fornecedores, Operação e Relatórios;
  - Agenda, Pedidos e Pendências aparecem como subáreas de Operação;
  - Hoje foi reduzido a resumo e itens que exigem atenção, sem repetir listas completas;
  - Pedidos separa visualmente pedidos de fornecedor e lembretes pessoais;
  - perfil do fornecedor agrupa atividades em “Registrar atividade”, mantendo “Registrar saída” em destaque quando há visita aberta;
  - finalizar pedido legado pelo site atualiza somente `pedidos_site`; não procura nem conclui pedidos do dia por coincidência;
  - chegada registrada a partir da Agenda atualiza o ID escolhido, valida usuário/canal e trata registro já atualizado como indisponível, sem criar outra visita;
  - Relatórios carregam e exibem separadamente registros legados do site, lembretes pessoais e pedidos de fornecedor; resumo Excel também distingue as categorias;
  - layout adaptado a telas maiores, com navegação lateral e largura de conteúdo ampliada.

### Verificações e limitações atuais

- Os arquivos foram relidos no GitHub após as alterações e os marcadores funcionais esperados foram confirmados.
- **Os testes automatizados ainda não foram executados** nesta sessão; não declarar aprovação até execução real de `TZ=America/Recife node --test tests/`.
- Ainda falta revisão de sintaxe e fluxo completo no navegador, especialmente navegação, perfil, pedidos, relatórios e exportações.
- Nenhuma migration, SQL, tabela, política RLS ou dado do Supabase foi alterado.
- Nenhum merge na `main`, PR integrada ou deployment foi feito.
- A próxima etapa é revisão estática completa e execução dos testes; depois corrigir falhas encontradas antes de iniciar vínculos opcionais no banco.


### Complemento da primeira rodada — navegação, Hoje e exportações (29/12/2026)

- A navegação principal foi reduzida para quatro destinos: Hoje, Fornecedores, Operação e Relatórios. Operação contém abas visíveis para Agenda, Pedidos e Pendências.
- Hoje agora mostra indicadores compactos e a lista priorizada de itens que exigem atenção; foram removidas as listas duplicadas de visitas, sugestões, atrasos e mudanças de dia, que continuam nas áreas próprias.
- Pedidos agora apresenta seções distintas para pedidos vinculados a fornecedores e lembretes pessoais sem fornecedor, inclusive contagens de abertos/concluídos.
- Relatórios passaram a carregar os registros de `pedidos_site` separadamente. A exportação Excel inclui abas distintas para Pedidos fornecedor, Lembretes pessoais e Pedidos site legado.
- Ajustado o filtro temporal dos registros legados no relatório; a fixture de teste inclui data de início para validar essa regra.
- A navegação lateral em tablet/desktop e a largura de conteúdo foram preparadas por CSS responsivo; a navegação inferior permanece no celular.
- Reforçada a validação de propriedade do usuário em atualizações de visita, contato, pendência, fornecedor e remoção de agendamento.
- O CSS de impressão oculta as abas de Operação.

**Estado de validação:** leitura posterior confirmou os novos marcadores e arquivos atualizados. A tentativa de clonar o repositório para executar Node falhou porque o ambiente desta sessão não conseguiu resolver/acessar `github.com`. Portanto, os testes continuam **não executados** nesta sessão. Não declarar que passaram; executar no Termux com `TZ=America/Recife node --test tests/` assim que o branch estiver disponível localmente.

**Próxima revisão:** revisar todos os fluxos de escrita e estados (principalmente chegada/saída, reabertura, exclusão e mensagens de sucesso), conferir a sintaxe do módulo principal e testar a navegação no navegador. Só depois avançar para migration aditiva de vínculos opcionais. Banco e deployment continuam sem alterações.


### Inspeção do esquema Supabase para os vínculos opcionais (29/12/2026)

Inspeção somente de leitura pelo catálogo Supabase, sem alteração no banco:

- `fornecedores`: RLS habilitada; PK `id uuid`; possui `user_id uuid`.
- `interacoes`: RLS habilitada; `id`, `user_id`, `fornecedor_id` são UUID; ainda não possui referência de pedido.
- `pedidos_dia`: RLS habilitada; `id`, `user_id`, `fornecedor_id` são UUID; `fornecedor_id` é nullable; estados persistidos são `pendente`, `em_andamento`, `concluido`; ainda não possui `interacao_id`.
- `entregas`: RLS habilitada; `id`, `user_id`, `fornecedor_id` são UUID; ainda não possui `pedido_dia_id`.
- `pedidos_site`: RLS habilitada; contém 1 registro legado na consulta de catálogo; não será reconciliado automaticamente.
- Contagens aproximadas exibidas pelo catálogo: fornecedores 21, interações 5, pedidos_dia 14, pedidos_site 1, entregas 0.
- Histórico de migrations listado no projeto termina em `20261228120056_pedidos_canal_inicio`.

### Decisão técnica para a próxima migration (ainda não criada)

A estrutura candidata é:
- adicionar `pedidos_dia.interacao_id uuid null`;
- adicionar `entregas.pedido_dia_id uuid null`;
- criar chaves únicas compostas e FKs compostas para validar simultaneamente ID, usuário e fornecedor;
- constraint para impedir que lembrete pessoal sem fornecedor receba `interacao_id`;
- manter todos os vínculos antigos nulos, sem backfill.

**Bloqueio antes de criar/aplicar:** a chamada de leitura detalhada de constraints e políticas RLS via `execute_sql` falhou internamente duas vezes nesta sessão. Portanto, ainda não foram confirmadas as constraints únicas existentes, definições completas das policies, nem a possibilidade de reutilizar chaves compostas. Não escrever/aplicar SQL até conseguir validar esses itens. A ferramenta `list_tables` confirmou tipos, nulabilidade, RLS habilitada e FKs atuais, mas não substitui a leitura das policies e constraints.

Também não foi criada migration porque a sessão não dispõe do Supabase CLI para gerar o arquivo pelo fluxo oficial `supabase migration new`. Não improvisar nome/timestamp nem alterar produção sem validação.

### Atualização de validação

- Últimos commits de código nesta branch: `d92945675d31bd96e4dec0a28e1228dc71283f1d`, `eb3392e52c4efbdf6b86bd09272ecf7358ed0e0e`, `8b1f963ca3d9781e9171dae168f287954228d174`.
- Testes ainda não executados: o ambiente de execução não conseguiu acessar GitHub para clonar o branch; não há runner de CI configurado no repositório para este branch.
- A branch continua isolada. Nenhum merge, PR integrada, deployment ou alteração do banco foi realizado.


### Verificação adicional de sintaxe e lógica — 29/12/2026

- O JavaScript do script principal de `web/index.html`, o módulo `web/logica.mjs` e o arquivo `tests/logica.test.mjs` foram compilados para verificação sintática: **sem erros de sintaxe**.
- Os 20 cenários do arquivo de testes foram executados por um harness isolado de JavaScript, com shim de fuso `America/Recife`: **20 aprovados, 0 falhas**.
- Essa execução valida os callbacks e regras puras, mas **não substitui** a execução oficial `TZ=America/Recife node --test tests/` no Node 24.24 do Termux, nem testes reais no navegador/Supabase.
- O teste anterior de classificação de entrega depende do fuso local; a execução com fuso Recife confirmou o resultado esperado.
- Últimos commits de código após a inspeção: `eb3392e52c4efbdf6b86bd09272ecf7358ed0e0e` (importação direta dos helpers nos testes) e `8b1f963ca3d9781e9171dae168f287954228d174` (rótulo padrão para lembrete pessoal sem descrição).


### Vínculos explícitos entre pedidos, visitas e entregas — 29/12/2026

A consulta detalhada de constraints e policies do Supabase foi concluída com sucesso em consultas separadas. Resultado:

- `interacoes`, `pedidos_dia`, `entregas` e `fornecedores` têm RLS habilitada.
- As policies atuais restringem os registros ao `auth.uid() = user_id`; pedidos do dia também validam que o fornecedor pertence ao usuário.
- `interacoes` exige fornecedor e possui canal `presencial`, `whatsapp` ou `ligacao`.
- `pedidos_dia.fornecedor_id` é nullable, permitindo lembretes pessoais.
- `entregas.fornecedor_id` é obrigatório.
- As tabelas ainda não tinham os vínculos novos.

#### Migration preparada (não aplicada)

Arquivo: `supabase/migrations/20261229130000_vinculos_explicitos_pedidos_visitas_entregas.sql`

- Cria chave única composta em `interacoes(id,user_id,fornecedor_id)` e `pedidos_dia(id,user_id,fornecedor_id)`.
- Adiciona `pedidos_dia.interacao_id` nullable e FK composta para garantir mesma visita, usuário e fornecedor.
- Adiciona `entregas.pedido_dia_id` nullable e FK composta para garantir mesmo pedido, usuário e fornecedor.
- Impede vínculo de visita em pedido pessoal sem fornecedor.
- Usa `ON DELETE RESTRICT` para não apagar silenciosamente histórico relacionado.
- Adiciona índices parciais nos campos de vínculo.
- Não faz backfill; registros antigos ficam sem vínculo.
- Nenhuma policy RLS precisou ser afrouxada; as FKs compostas completam a validação de identidade/fornecedor.

#### Código de interface preparado

- Novo pedido permite selecionar opcionalmente uma visita presencial existente do mesmo fornecedor. O usuário escolhe explicitamente; não há associação automática.
- A lista de visitas é carregada quando o fornecedor é escolhido; o botão de salvar fica bloqueado durante o carregamento, e resultados antigos de outra seleção são ignorados.
- Lembrete sem fornecedor não oferece vínculo com visita.
- Registro de entrega permite selecionar opcionalmente um pedido daquele fornecedor.
- A tela não conclui pedido ao registrar entrega; a relação é apenas registrada.
- Histórico do fornecedor identifica a visita de origem do pedido e o pedido relacionado à entrega.

#### Verificações desta rodada

- Sintaxe do script principal e de `web/logica.mjs`: sem erros.
- Conferência estática confirmou os dois campos, FKs compostas, ausência de backfill, gravação explícita pela interface e remoção da heurística antiga.
- Não há branch de desenvolvimento Supabase criada; `list_branches` retornou lista vazia.
- **Migration ainda não aplicada** em produção nem em banco de desenvolvimento. Não criar branch Supabase sem confirmar custo e não aplicar migration em produção nesta etapa.
- Os 20 testes de lógica continuam aprovados no harness isolado da rodada anterior; mudanças desta rodada foram no HTML/SQL e não alteraram as funções puras.

#### Próxima etapa

1. Revisar a migration com validação SQL real em ambiente isolado, sem tocar produção.
2. Testar fluxo completo: criar visita, criar vários pedidos vinculados à mesma visita, criar pedido sem vínculo, registrar entrega vinculada e não vinculada, confirmar que nenhuma ação altera automaticamente estado de visita/pedido.
3. Revisar exportações e indicadores para incluir a relação sem duplicar contagens.
4. Executar Node oficial e testes de navegador no Termux antes de qualquer deploy.


### Revisão dos vínculos e exportações — 29/12/2026

- O formulário de pedido permite vincular opcionalmente uma visita presencial existente, escolhida pelo usuário. O seletor só carrega visitas do fornecedor escolhido, tem proteção contra respostas atrasadas de uma seleção anterior e bloqueia o salvamento durante o carregamento.
- O formulário de entrega permite vincular opcionalmente um pedido existente do mesmo fornecedor. Falha ao carregar pedidos não impede registrar entrega sem vínculo.
- A relação não altera automaticamente status do pedido nem resultado da visita.
- Histórico do fornecedor exibe a visita de origem do pedido e o pedido relacionado à entrega.
- Excel inclui visita de origem na aba de pedidos, pedido relacionado na aba Entregas e total de pedidos vinculados na aba Visitas.
- Sintaxe verificada novamente após as mudanças: script principal e módulo lógico sem erros.
- Harness isolado em fuso Recife executado novamente: 20/20 testes aprovados.
- Conferência estática da migration confirmou ausência de backfill e as duas FKs compostas. O teste de sintaxe JavaScript não valida a gramática SQL; a migration ainda precisa de validação real em banco de desenvolvimento.
- Nenhuma migration foi aplicada; nenhuma branch Supabase existe; nenhum deploy ou merge foi realizado.


### Conferência de propriedade dos registros existentes — 29/12/2026

Consulta somente de leitura comparou `user_id` de cada registro com o `user_id` do fornecedor relacionado:

- `interacoes`: 0 inconsistências.
- `pedidos_dia`: 0 inconsistências.
- `entregas`: 0 inconsistências.

Assim, os dados atuais não apresentam divergência de proprietário/fornecedor nas três tabelas. A migration mantém a validação adicional de mesma identidade entre registros relacionados. Nenhum dado foi alterado.



### Publicação na versão principal — 29/12/2026

- Por decisão do usuário, a entrega será feita diretamente na branch principal, sem fluxo de versão de teste.
- A migration `20261229130000_vinculos_explicitos_pedidos_visitas_entregas.sql` foi aplicada com sucesso ao projeto Supabase de produção.
- A migration adicionou os vínculos opcionais explícitos entre pedidos e visitas e entre entregas e pedidos. Nenhum registro antigo foi associado automaticamente ou alterado por backfill.
- A integração foi concluída na `main` pelo PR #5 (merge commit `502ee2390c00ab1fed11d9fabb28fd1986dc0b1d`).
- O deployment de produção do Cloudflare Pages foi concluído com sucesso para esse commit, no deployment `49d7fd94-e9c3-425e-adf0-c7c367968973`.
- A migration está registrada no histórico do Supabase como `20261229102415_vinculos_explicitos_pedidos_visitas_entregas`; as colunas `pedidos_dia.interacao_id` e `entregas.pedido_dia_id` foram confirmadas no schema.


### Cadastro de fornecedores com CNPJ e prevenção de duplicidade — 29/12/2026

- Campo CNPJ adicionado ao cadastro de fornecedores e tornado obrigatório para novos cadastros e para quem editar/completar um cadastro antigo.
- A validação aceita CNPJ numérico tradicional e o novo CNPJ alfanumérico de 14 posições, com validação dos dígitos verificadores conforme o padrão divulgado pela Receita Federal.
- O CNPJ é normalizado para letras maiúsculas e sem pontuação antes de salvar.
- Antes de salvar, o app consulta os fornecedores da própria conta e bloqueia um CNPJ que já esteja cadastrado.
- O banco também aplica índice único parcial por `(user_id, cnpj)`, protegendo contra duplicidade mesmo se dois cadastros forem tentados ao mesmo tempo.
- Nome e razão social são comparados para alertar sobre possíveis cadastros repetidos. Como há registros existentes com razão social semelhante usados como cadastros distintos (por exemplo, Gonsil e Gonsil Nestlé), esse alerta permite confirmação em vez de bloquear sem certeza.
- Perfil do fornecedor permite editar nome, razão social e CNPJ; a lista permite pesquisar pelo CNPJ e mostra o número cadastrado.
- Exportação Excel ganhou a aba `Cadastro fornecedores`, com nome, razão social, CNPJ e situação.
- Migration aplicada em produção: `20261229140032_cnpj_fornecedores_bloqueio_duplicidade`; coluna, formato e índice único foram confirmados no schema.
- Os fornecedores antigos permaneceram com CNPJ nulo; não foram inventados nem preenchidos automaticamente. Cada cadastro antigo pode ser completado pelo botão **Editar cadastro** no perfil.
- Verificação atual: 24 fornecedores antigos ainda sem CNPJ; 0 CNPJs duplicados no banco. Os 24 registros existentes serão completados manualmente, sem atribuir números por suposição.
- Teste isolado Node da validação de CNPJ: 5 verificações aprovadas (CNPJ numérico válido, CNPJ alfanumérico válido, inválido, repetido e formatação). A suíte completa do projeto ainda não foi executada nesta rodada.

- Publicação principal desta rodada: Cloudflare Pages deployment `b7b96568-caa9-464c-8ce7-1f2f4775d704`, build e deploy concluídos com sucesso para o commit `08b0e971a4b402db7da5d74c45a7fb10899d23cd`.


### Central de aplicativos e Cotação de preços — 29/12/2026 (branch `central`)

Trabalho separado do Gestor, feito na branch `central` (não integrado à `main`). Sem dados reais neste arquivo: só contagens e estado.

- **Arquivos na branch `central`:** central de login e lista de aplicativos (`web/central/index.html`), administração de acessos (`web/central/admin.html`), backup e restauração (`web/central/backup.html`), cotação de preços (`web/central/cotacao/index.html`) e página do fornecedor (`web/central/cotacao/fornecedor/index.html`).
- **Banco:** as tabelas da central (`apps`, `perfis`, `acessos_apps`) e da cotação (prefixo `cot_`) foram criadas no mesmo projeto Supabase, com RLS. O acesso à cotação depende de vínculo em `acessos_apps` com o app `cotacao`. Migrations aplicadas: `central_apps_perfis_acessos`, `central_perfil_automatico`, `central_administracao`, `cotacao_tabelas`, `cotacao_login_fornecedor_codigo_senha`.
- **Login do fornecedor:** código + senha definidos no cadastro, validados por funções seguras no banco; o fornecedor não lê as tabelas diretamente.
- **Dados antigos da cotação:** importados do backup anterior apenas para a conta do administrador: 6 modelos com 252 itens, 13 empresas (sem senha) e 1 cotação. Nenhum desses dados está no repositório.
- **Visual da cotação:** alinhado ao Gestor de Visitas (barra inferior/lateral, botão Tema, botão + flutuante, cartões, listas e tabela com rolagem e primeira coluna fixa). Commit `fa29beaa2857d37f46ab6ad3d9de7e858a92ed19` na branch `central`. Prévia disparada em `central-preview` (deployment `5e796804-89fb-4d18-9e3f-5973349989a5`); a conferência visual no navegador ainda é pendente.
- **Decisões:** login separado do Gestor por enquanto, porque a unificação fica para depois (decisão do usuário).
- **Pendências:**
  1. Definir a senha de cada uma das 13 empresas na aba Empresas, antes de o fornecedor conseguir entrar.
  2. Testar no navegador a central, a administração, o backup, a cotação e a página do fornecedor, no celular e no computador.
  3. Portar para o app novo a importação de modelos por Excel e os produtos próprios de cada empresa (`eprods`), que estão só no app antigo.
  4. Decidir se a página de login do fornecedor terá limite de tentativas, porque código curto pode ser adivinhado.
  5. Mover o Gestor para dentro da central e unificar o login (adiado).
- **Limitação:** a conferência técnica foi feita por consultas no banco e pelo status do deployment de prévia; não houve teste de navegador.

## Junção Gestor + Central — 30/12/2026 (branch `gestor-merge`)

Decisões do usuário:
- A Central de aplicativos fica na raiz do site (`web/index.html`).
- O Gestor fica em `web/gestor/` e não tem login próprio: usa a sessão da Central e só abre se houver liberação em `acessos_apps` (app `gestor-visitas`).
- Publicação direta na produção, mas só depois de teste em preview.

Feito neste branch:
- `web/index.html` é a Central. Links de Backup e Administração apontam para `./central/`.
- `web/central/` tem admin, backup e cotação. `web/central/index.html` virou redirecionamento para a raiz.
- Gestor movido para `web/gestor/` (index, logica.mjs, sw.js, manifest.json, icon.svg). Login removido; sem acesso, mostra a tela "Sem acesso liberado".
- Navegação nova do Gestor (menu lateral, pílula, atalhos, gestos) incluída.
- Preview: projeto `central-preview`, branch `gestor-merge`: https://central-preview-dgz.pages.dev (raiz = Central; Gestor em /gestor/).

Antes de ir para a produção (main):
- Atualizar no banco, tabela `apps`: `gestor-visitas.url` de `https://gestor-de-visitas-bor.pages.dev` para `/gestor/`; `cotacao.url` de `./cotacao/` para `/central/cotacao/`.
- Testar no navegador: login, acesso liberado e bloqueado, menu, cotação, admin, backup e o link para o Gestor.

Regras (valem para o Gestor e para os próximos apps):
- Não sobrepor arquivos de CSS nem empilhar código. Quando algo deixa de ser usado, apagar em vez de deixar código morto.
- Referências visuais e de navegação: Material Design (Google) e Apple HIG.

Lições desta sessão:
- A implantação via API em `gestor-de-visitas` com `{branch}` compila o branch de produção (`main`), não o branch pedido. Para preview de outro branch, usar um projeto separado (como `central-preview`).
- Conector do GitHub aceita no máximo 64 KB por gravação; para arquivos grandes, usar `git` no clone.

### Publicação da junção — 30/12/2026
- `main` em 86830a6 (junção Gestor + Central). Deploy de produção do projeto `gestor-de-visitas` concluído (deployment bf3e9d25).
- Banco `apps` atualizado: `gestor-visitas` → `/gestor/`; `cotacao` → `/central/cotacao/`.
- Banco: há dois projetos Supabase. O `gestor-de-visitas` (xfkyxssykcbduwdcceuj) é o único em uso. O `novo-supertudo` (hdrdtmpivgiodsxkqhxq) está inativo e não foi mexido.
- Pendente: teste no navegador (login na raiz, Gestor pelo card sem novo login, conta sem acesso, cotação, admin, backup). Se a tela antiga aparecer, limpar os dados do site (Service Worker antigo registrado na raiz).

## Padrão visual dos apps (regra) — 30/12/2026 (branch `padrao-visual`)

Regra: todo app novo, e toda alteração visual em qualquer app, segue este padrão.
- Estilos comuns ficam só em `web/assets/gv.css`: cores e tema, topo (`.topbar`), botões (`.btn-primary`, `.btn-danger`, `.pill-btn`, `.link-btn`, `.theme-btn`, `.back-btn`, `.central-btn`), campos, `.card`, `.row`, `.lista`, `.rel-table`, menu inferior em pílula (`.bottomnav`), botão flutuante (`.fab`), folha de ações (`.sheet`), impressão.
- Tema claro/escuro: `web/assets/gv.js` (`gvAlternarTema()`), carregado no `<head>` antes do CSS. Chave: `gv-theme`.
- Cada app guarda no próprio arquivo só o específico da tela. Não sobrepor CSS nem deixar regra sem uso: se não é usada, apaga.
- Menu: só o inferior em pílula. Sem menu lateral. Botão "← Central" no topo para voltar à Central (Gestor e cotação). Sair da conta só na Central.
- Mudou um visual em `gv.css`, muda em todos os apps.

Pendências: testar no preview `central-preview-dgz.pages.dev` (raiz, /gestor/, /central/cotacao/, /central/admin.html, /central/backup.html, página do fornecedor); depois juntar `padrao-visual` no `main` e publicar a produção.
