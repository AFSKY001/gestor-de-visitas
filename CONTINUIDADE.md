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



## Diretriz de trabalho — auditoria e simplificação geral (29/12/2026)

### Solicitação do usuário

O usuário considera que o aplicativo ainda tem funcionalidades, opções e telas em excesso e pediu avaliar se o Gestor de Visitas pode ser simplificado como um todo. A intenção é reduzir a complexidade da experiência sem perder funcionalidades úteis nem informações.

### Processo obrigatório antes de propor ou implementar mudanças

- Pesquisar primeiro referências reais e atuais de aplicativos profissionais e diretrizes reconhecidas de UX/UI.
- Considerar especialmente Apple Human Interface Guidelines, Material Design/Google e Nielsen Norman Group, além de produtos reais comparáveis quando relevantes.
- Comparar os princípios encontrados com os fluxos e telas existentes no Gestor de Visitas.
- Auditar o aplicativo completo: navegação, telas, menus, formulários, campos, botões, estados, ações repetidas, dados e indicadores.
- Identificar o que pode ser removido, combinado, simplificado, automatizado ou mantido, justificando cada recomendação com evidências e impacto no uso.
- Não decidir a estrutura final de navegação antes da pesquisa e da auditoria. A proposta anterior de quatro menus (Início, Fornecedores, Pedidos e Relatórios) foi apenas uma hipótese inicial do assistente e **não foi aprovada pelo usuário**.
- Apresentar primeiro diagnóstico e proposta consolidada para aprovação. Não implementar código, alterar banco ou publicar sem autorização explícita.
- Atualizar este arquivo ao fim de cada etapa relevante, distinguindo claramente decisões aprovadas, hipóteses, recomendações, pendências e alterações efetivamente realizadas.

### Princípios de simplificação desejados

- Menos etapas e opções desnecessárias; ações frequentes fáceis de localizar.
- Uma informação registrada uma vez deve ser refletida automaticamente em todos os locais pertinentes.
- Menus e telas com finalidade clara, evitando duplicidade de funções.
- Linguagem, estados, botões e padrões de interação coerentes em todo o aplicativo.
- Preservar histórico, rastreabilidade, dados e segurança; simplificar a experiência sem empobrecer a capacidade funcional.
- Manter a arquitetura atual online com Supabase e autenticação. Não introduzir modo offline nem armazenamento local como substituição.

### Regra funcional aprovada — pedidos sem fornecedor

Existem dois casos distintos que precisam permanecer separados nos dados e indicadores:

1. **Pedido vinculado a fornecedor:** possui fornecedor associado; deve integrar o histórico e os indicadores daquele fornecedor.
2. **Lembrete pessoal de compra sem fornecedor:** serve para lembrar o usuário de comprar um produto; pode ser criado sem selecionar fornecedor. Deve aparecer nos Pedidos e nos indicadores gerais, mas nunca ser contabilizado no histórico, nas visitas, nos contatos ou nas métricas de qualquer fornecedor.

Não atribuir fornecedor automaticamente a um lembrete sem fornecedor. Uma eventual conversão futura para pedido vinculado deverá ser explicitamente definida e confirmada pelo usuário antes de ser projetada.

### Auditoria inicial já realizada (somente leitura)

- A inspeção anterior de `web/index.html` e `web/logica.mjs` identificou fluxos e fontes de dados separados para interações, pedidos do dia e registros legados de pedidos pelo site.
- O resultado de um contato/visita e a conclusão de um pedido ainda não se propagam de forma uniforme entre histórico do fornecedor, Início e Relatórios. Há pontos em que o vínculo é inferido por correspondência, o que exige cuidado para não atualizar uma interação errada.
- As entregas, pendências, agenda, histórico do fornecedor, pedidos legados e relatórios ainda precisam ser mapeados integralmente para concluir a auditoria.
- A auditoria de dados consultou contagens agregadas no Supabase, sem modificar registros: 16 fornecedores, 5 interações, 11 pedidos do dia, 1 pedido legado pelo site, 0 entregas e 0 pendências. Esses números são um retrato da consulta realizada em 29/12/2026, não uma garantia de contagens atuais.
- Os 11 pedidos do dia existentes na consulta tinham fornecedor associado; a regra de lembrete sem fornecedor foi aprovada como requisito para novos registros e para a modelagem futura.
- Nenhum código, esquema, registro do banco ou deployment foi alterado durante essa auditoria inicial.

### Próxima etapa

Concluir a pesquisa comparativa de referências e mapear os fluxos atuais de todas as áreas. Em seguida, produzir um diagnóstico de excesso/duplicidade e uma proposta de simplificação de ponta a ponta, sem iniciar implementação antes da aprovação do usuário.



## Pesquisa de referências e auditoria inicial da experiência — 29/12/2026

### Referências consultadas

Pesquisa realizada antes de definir qualquer proposta de reorganização:

1. Apple Human Interface Guidelines — Tab bars: https://developer.apple.com/design/human-interface-guidelines/tab-bars/
   - Tab bars são para navegar entre seções principais, não para executar ações.
   - Devem permanecer consistentes e visíveis durante a navegação.
   - A quantidade deve ser deliberada; mais abas aumentam a complexidade de navegação.
2. Apple Human Interface Guidelines — Toolbars: https://developer.apple.com/design/human-interface-guidelines/toolbars/
   - Barra de ferramentas combina título, controles de navegação e ações da tela.
   - Os comandos devem ser escolhidos deliberadamente para evitar excesso.
3. Apple Human Interface Guidelines — Lists and tables: https://developer.apple.com/design/human-interface-guidelines/lists-and-tables/
   - Listas devem ter textos concisos; itens podem mostrar títulos resumidos e revelar detalhes ao abrir.
4. Material Design 3 — Navigation bar: https://m3.material.io/components/navigation-bar/overview
   - A barra móvel é destinada a 3–5 destinos principais de importância semelhante.
   - Mais de cinco destinos não devem ser colocados na barra; destinos secundários podem ser organizados em abas internas ou navegação alternativa.
   - Os destinos devem ser consistentes e não mudar entre telas.
5. Material Design 3 — Navigation rail: https://m3.material.io/components/navigation-rail/overview
   - Para telas maiores, a navegação lateral se adapta melhor; a navegação deve responder ao tamanho da janela.
   - Não se deve exibir barra inferior e rail simultaneamente.
6. Nielsen Norman Group — Basic Patterns for Mobile Navigation: https://www.nngroup.com/articles/mobile-navigation-patterns/
   - Menus escondidos podem passar despercebidos; se usados, devem existir caminhos de descoberta e acesso alternativos.
7. Nielsen Norman Group — Heuristic Evaluation Workbook: https://media.nngroup.com/media/articles/attachments/Heuristic_Evaluation_Workbook_-_Nielsen_Norman_Group.pdf
   - Reconhecimento deve ser favorecido em vez de exigir que a pessoa memorize onde as informações estão.
   - Prevenção de erros é preferível a depender apenas de mensagens depois do erro.
8. Referências de produtos de vendas externas:
   - Oro Field Sales: https://doc.oroinc.com/user/concept-guides/field-sales-app/
   - Vtiger Field Sales Mobile: https://help.vtiger.com/article/156533957-Field-Sales-Mobile-App
   - Os exemplos documentam fluxos de visitas, registro de resultados, pedidos e consulta de histórico a partir do cadastro do cliente/conta. Servem como referência de organização funcional, não como prova de que o Gestor deve copiar a mesma navegação.

### Conclusões da pesquisa aplicáveis ao projeto

- A barra inferior atual com seis destinos ultrapassa a recomendação de 3–5 destinos do Material Design 3.
- Reduzir o número de destinos não deve esconder funções importantes num menu pouco descoberto.
- Ações de uma área devem ser apresentadas no contexto do registro relacionado; não precisam virar destinos de navegação independentes só porque são funcionalidades.
- Detalhes e filtros avançados podem ser revelados sob demanda, desde que as ações principais permaneçam fáceis de encontrar.
- A navegação móvel e a de telas maiores devem ser adaptativas, sem duplicar elementos de navegação.
- A mesma informação pode aparecer em contextos diferentes para consulta, mas deve ter uma única origem de gravação e atualização.

### Auditoria do código atual — versão main consultada em 29/12/2026

Arquivo analisado: `web/index.html` (HTML/CSS/JS com Supabase), mais estrutura e funções de `web/logica.mjs`. Esta é uma auditoria estática de código; não foi um teste de usabilidade com usuários nem uma inspeção visual completa em navegador.

#### Navegação e estrutura
- A barra inferior possui seis destinos fixos: Início, Fornecedores, Agenda, Pedidos, Pendências e Relatórios.
- O botão flutuante de adicionar muda de função conforme a tela: cadastrar fornecedor, agendar visita, criar pendência ou criar pedido. O mesmo app também oferece ações rápidas no Início e botões de registro no perfil do fornecedor.
- Ao abrir o perfil do fornecedor, a barra inferior e o botão flutuante desaparecem; a pessoa depende do botão Voltar.
- O layout atual limita o conteúdo principal a 480px mesmo em telas maiores. A experiência desktop ainda precisa de avaliação específica.

#### Início
- Reúne resumo numérico, alertas, Próximos passos, cinco ações rápidas, visitas de hoje, fornecedores previstos, fornecedores atrasados e possíveis mudanças de dia.
- Algumas dessas informações já têm áreas próprias (Agenda e Pendências) e também aparecem no perfil do fornecedor.
- O Início pode estar tentando ser painel, agenda, central de tarefas e menu de ações ao mesmo tempo.

#### Fornecedores e perfil
- A listagem de fornecedores é simples, com busca e ativação/desativação.
- O perfil reúne dados básicos, frequência configurada, padrões inferidos, nove ações de registro e histórico com dois filtros (tipo e período).
- O histórico combina visitas, contatos, condições comerciais, ocorrências, entregas, pedidos e pendências.
- A concentração de nove ações no bloco Registrar é forte candidata a simplificação contextual; a revisão precisa distinguir ações frequentes de ações ocasionais, sem remover capacidade funcional.

#### Agenda
- Apresenta fornecedores previstos para o dia, visitas com chegada não registrada, visitas de hoje e futuras.
- A seção de fornecedores previstos também aparece em Pedidos e no Início.
- É necessário decidir, após análise dos fluxos, se Agenda é uma área principal ou uma visão de compromissos dentro de outra área.

#### Pendências
- É uma área própria com listas separadas: vencidas, próximas do vencimento, sem prazo/prazo longo e resolvidas recentemente.
- As pendências também aparecem no Início e no histórico do fornecedor.
- Criar pendência permite fornecedor opcional, prazo, lembrete e responsável. O formulário tem mais campos do que a ação básica de anotar algo; avaliar revelação progressiva dos detalhes opcionais.

#### Pedidos
- A tela possui seletor de data, três contadores, botão de adicionar, fornecedores previstos, lista em aberto e lista de concluídos.
- Pedidos vinculados a fornecedor e lembretes de compra sem fornecedor ainda precisam ser distinguidos visualmente e nos indicadores, conforme regra aprovada acima.
- A frequência de atendimento aparece como sugestão para adicionar pedido, enquanto os mesmos fornecedores previstos também aparecem no Início e na Agenda. Isso pode gerar repetição e confusão entre previsão de visita e necessidade de fazer pedido.

#### Relatórios
- A área concentra filtros de período e fornecedor, indicadores de visitas, pontualidade, duração, frequência, negociações, condições, mudanças, pedidos, entregas, pendências, tabela por fornecedor e exportações.
- É uma área de consulta e análise, não precisa competir com as ações operacionais diárias.
- A quantidade de indicadores pode ser organizada em grupos e detalhes sob demanda, sem eliminar dados.

#### Formulários e ações
- Há formulários separados para contato, visita/agenda, condições, ocorrências, entrega, pendência, pedido e frequência.
- Diversos campos são opcionais; em algumas ações, os campos de detalhe podem ser secundários e aparecer apenas quando necessários.
- O perfil oferece ações distintas para WhatsApp e ligação, embora compartilhem boa parte do formulário.
- Existem diferentes estados de contato e pedido. A auditoria funcional precisa consolidar nomenclatura e transições antes de propor simplificação visual.

### Oportunidades prioritárias identificadas (ainda não aprovadas como solução)

1. Rever os seis destinos de navegação e separar navegação principal de tarefas/ações contextuais.
2. Evitar que Início, Agenda e Pedidos repitam listas de fornecedores previstos sem deixar claro o propósito de cada uma.
3. Simplificar o perfil do fornecedor, priorizando ações comuns e agrupando registros menos frequentes sem escondê-los de forma difícil de descobrir.
4. Tornar o Início mais orientado ao que requer ação agora, sem replicar telas inteiras.
5. Avaliar se Pendências e Agenda precisam de destinos próprios ou se parte do conteúdo pode ser apresentada por contexto.
6. Enxugar formulários por padrão e revelar campos avançados apenas quando forem necessários.
7. Organizar Relatórios por temas e profundidade, mantendo exportação e histórico.
8. Harmonizar rótulos, estados, botões e feedback de sucesso/erro em todos os fluxos.

### Limites e próximos passos da auditoria

- Não foi feita análise de analytics de uso, gravação de sessão ou telemetria; não sabemos quais ações o usuário mais utiliza.
- Não foi feita observação de uso real com o usuário; frequência e prioridade das ações precisam ser confirmadas.
- Não foram modificados código, banco de dados, dados de usuário ou deployment.
- Próxima etapa: mapear os fluxos ponta a ponta e as relações de dados (contato/visita, pedido, entrega, pendência e lembrete de compra sem fornecedor); identificar redundâncias reais versus repetições úteis; então apresentar uma arquitetura de informação simplificada com justificativa e exemplos de uso para aprovação.



## Mapeamento dos fluxos e redundâncias — etapa seguinte (29/12/2026)

### Fluxos atuais observados no código

1. **Visita presencial**
   - Pode nascer como agendamento em `interacoes` (canal presencial e `programada_para`) ou como chegada imediata (`chegada`).
   - A chegada pela agenda atualiza o registro existente; a chegada imediata cria novo registro.
   - A saída exige informar se houve compra e grava `saida`, `houve_compra` e observação.
   - A conclusão da visita não está automaticamente vinculada a um pedido específico. Portanto, não se deve inferir que qualquer pedido concluído representa compra daquela visita.
2. **Contato remoto**
   - WhatsApp e ligação criam registros em `interacoes`, com estado da negociação e observação.
   - Contatos abertos há pelo menos três dias geram sugestão no bloco Próximos passos.
   - Contato e pedido são registros diferentes; a conclusão de um pedido não altera automaticamente o estado de uma negociação.
3. **Pedido do dia**
   - `pedidos_dia` permite data, fornecedor opcional, descrição e observação.
   - Status: pendente, em andamento e concluído; ao iniciar/concluir, escolhe-se canal.
   - O fornecedor é opcional no formulário, preservando o lembrete de compra pessoal sem fornecedor.
   - A tela de Pedidos é filtrada por um único dia; o Início mostra contagem dos pedidos de hoje.
4. **Pedido pelo site (legado)**
   - `pedidos_site` continua sendo exibido no histórico antigo do fornecedor.
   - Ao finalizar, o código tenta localizar uma única tarefa aberta em `pedidos_dia` para o mesmo fornecedor e data atual e concluir essa tarefa. É uma associação por heurística, não um vínculo explícito. Pode deixar de sincronizar se houver zero ou mais de uma tarefa; não deve ser tratado como associação segura.
5. **Agenda e sugestões**
   - A Agenda mostra atrasadas sem chegada, hoje e futuras, além de fornecedores que costumam vir naquele dia.
   - O Início também mostra visitas de hoje e fornecedores habituais do dia.
   - Em Pedidos, a lista de fornecedores previstos aparece novamente, com ação para adicionar pedido.
   - A sugestão de frequência e o compromisso de visita são conceitos diferentes; a interface precisa explicar essa diferença e evitar três listas parecidas.
6. **Pendências**
   - São registros independentes em `pendencias`, podem ter fornecedor opcional, prazo, lembrete e responsável.
   - O Início exibe alertas/contagens e Próximos passos; a área Pendências lista vencidas, próximas, demais abertas e resolvidas recentes; o histórico do fornecedor também inclui as vinculadas.
   - A resolução pode incluir observação. A repetição de consulta é útil; duplicar a criação/edição não é.
7. **Entrega**
   - Registro de entrega é separado do pedido e é exibido no histórico do fornecedor e nos relatórios.
   - O modelo atual não garante vínculo direto com o pedido que originou a entrega. Não associar automaticamente por fornecedor/data sem confirmação.
8. **Condições comerciais e ocorrências**
   - São registros independentes no perfil do fornecedor e no histórico.
   - Condição comercial tem tipo, valor e observação; ocorrência tem categoria e observação.
   - São eventos ocasionais e não precisam necessariamente ocupar espaço de navegação principal.

### Problemas de coerência e oportunidades confirmadas pelo código

- Seis destinos fixos na barra inferior e um botão flutuante cujo significado muda de acordo com a tela. Isso aumenta a carga de descoberta e torna a ação primária variável.
- O Início mistura resumo, alertas, tarefas acionáveis, visitas, sugestões de frequência, busca e cinco ações rápidas; parte dos mesmos conteúdos existe em Agenda, Pedidos e Pendências.
- A Agenda e o Início repetem compromissos e sugestões de fornecedores habituais; Pedidos também repete fornecedores previstos, mas com a intenção de criar tarefa/pedido. O mesmo fornecedor pode aparecer em contextos distintos sem que a diferença de intenção esteja evidente.
- O perfil do fornecedor mostra nove ações de registro ao mesmo tempo. Há uma oportunidade forte para uma ação principal contextual e uma lista secundária de ações, mantendo descoberta e acesso às funções menos frequentes.
- O histórico unificado mistura eventos operacionais e registros de origens diferentes, incluindo o legado de pedidos pelo site. A pessoa precisa de filtros para navegar por um histórico muito heterogêneo.
- O campo de observação e estados semelhantes existem em vários formulários, mas a experiência de criar/editar/concluir varia por entidade. Precisamos padronizar o padrão de interação, não necessariamente fundir os dados.
- A tela de Relatórios apresenta muitos indicadores de uma vez; pode usar resumo inicial e aprofundamento por tema.
- A interface limita o conteúdo a 480px; precisa de uma avaliação própria para tablet/desktop, sem simplesmente esticar a tela de celular.

### Regras de integridade que a simplificação deve preservar

- Não confundir visita, contato, pedido, lembrete pessoal, pendência, entrega, condição comercial e ocorrência. Podem ser relacionados, mas têm significados e ciclos de vida diferentes.
- Não atualizar `houve_compra` de uma visita com base em pedido remoto ou em pedido que não tenha vínculo explícito com aquela visita.
- Não vincular entrega a pedido apenas por coincidência de fornecedor/data.
- Não concluir automaticamente pedido do dia com base em pedido legado do site por correspondência ambígua.
- Lembrete sem fornecedor nunca deve aparecer em métricas ou histórico de fornecedor; deve continuar nos indicadores gerais.
- Repetir a visualização em mais de uma área pode ser útil, desde que a origem do dado seja única e as ações atualizem o mesmo registro.
- Não apagar nem reescrever o histórico legado durante a simplificação.

### Direção de arquitetura de informação para avaliação (hipótese, ainda não aprovada)

A próxima proposta deverá comparar pelo menos duas opções de navegação e avaliar os trade-offs:
- **Opção A:** manter áreas de operação separadas, mas reduzir destinos principais e integrar visualizações contextuais.
- **Opção B:** concentrar a operação em Início + Fornecedores + uma área de trabalho para Pedidos/Pendências/Agenda, mantendo Relatórios como área secundária.
Nenhuma opção está aprovada. Não converter esta hipótese em alteração de interface sem validação.

### Pendências antes de implementar

- Revisar todas as ações delegadas, transições de estado, carregamentos e consultas de dados para detectar fluxos duplicados ou inconsistentes.
- Conferir o esquema real das tabelas e restrições existentes apenas em modo de leitura, sem alterar Supabase.
- Definir como o pedido do site legado será tratado no futuro sem perder histórico e sem associação heurística ambígua.
- Preparar fluxos simplificados para as tarefas mais comuns e testar a quantidade de toques, erros potenciais e clareza dos rótulos.
- A proposta consolidada será apresentada para aprovação antes de alterar código.



## Proposta de simplificação da navegação e modelo de sincronização — para validação (29/12/2026)

### Recomendação de arquitetura de navegação

Recomendação preliminar: quatro destinos principais, com nomes diretos e áreas secundárias organizadas dentro de Operação:

1. **Hoje** — painel de trabalho real: o que exige atenção agora, visitas do dia, tarefas urgentes e atalhos contextuais. Não repetir longas listas de agenda, pedidos e pendências; cada item deve abrir o registro original na área adequada.
2. **Fornecedores** — busca, cadastro e perfil. O perfil passa a priorizar resumo, próxima visita/frequência e histórico. Uma ação principal “Registrar atividade” abre opções organizadas por frequência de uso, em vez de nove botões concorrentes.
3. **Operação** — uma área com três visões internas claramente identificadas: **Agenda**, **Pedidos** e **Pendências**. Cada visão preserva sua função e seus filtros, sem ocupar três destinos fixos na navegação principal. A mudança de visão deve ser óbvia e acessível, sem menu escondido.
4. **Relatórios** — análise e exportação, separada da operação diária. Começa com resumo e permite aprofundar por tema e fornecedor.

A barra principal no celular terá quatro destinos. Em tablet/desktop, usar navegação adaptativa equivalente; não exibir barra inferior e trilho lateral simultaneamente. A largura máxima atual de 480px precisa ser revista para não limitar telas maiores.

### Por que esta opção é preferível

- Reduz de seis para quatro destinos principais sem apagar Agenda, Pedidos ou Pendências.
- Mantém Pedidos como visão própria dentro de Operação, pois é uma tarefa diária central.
- Não esconde recursos em um menu genérico “Mais”.
- Evita transformar o Início em uma segunda Agenda/Pedidos/Pendências.
- Mantém Relatórios fora do caminho das tarefas do dia.
- A estrutura é compatível com a orientação já pesquisada: navegação principal curta, destinos consistentes e conteúdo conciso; ações ficam em contexto, não na barra de navegação.

Esta é a recomendação técnica do projeto, mas ainda precisa de validação antes de alterar interface.

### Fluxo proposto por área

**Hoje**
- Mostrar somente itens que pedem atenção: visitas agendadas para hoje, atrasos que exigem decisão, pedidos em andamento/pendentes do dia, pendências vencidas ou próximas.
- Cada item abre o registro existente e permite executar a ação nele.
- Sugestões estatísticas (dia habitual, intervalo estimado, mudança de padrão) aparecem em bloco discreto e não se misturam com compromissos confirmados.
- Remover a repetição de listas completas que já existem em Operação.

**Fornecedores**
- Lista com busca e status ativo/inativo.
- Perfil com identificação, frequência configurada, próxima previsão, resumo recente e histórico cronológico.
- Uma ação “Registrar atividade” agrupa: visita, WhatsApp, ligação, pedido, entrega, pendência, condição e ocorrência. A visita em andamento pode ter “Registrar saída” como ação contextual prioritária.
- Histórico com filtros simples; registros continuam sendo criados nas suas entidades próprias.

**Operação > Agenda**
- Apenas compromissos programados, atrasados sem chegada e sugestões de frequência claramente marcadas como estimativas.
- Registrar chegada atualiza o mesmo agendamento; não cria uma segunda visita.
- A lista de fornecedores habituais não deve ser replicada em Hoje e Pedidos.

**Operação > Pedidos**
- Uma única lista por data, com separação visual entre “Pedidos de fornecedor” e “Lembretes pessoais”.
- Estados comuns na interface: A fazer, Em andamento, Concluído. Manter os valores técnicos existentes ou migrá-los com cuidado, sem confundir estados de outras entidades.
- Um pedido sem fornecedor é sempre lembrete pessoal: entra nos totais gerais, nunca no histórico, ranking, métricas ou relatórios de fornecedor.
- Um pedido vinculado entra no histórico e nas métricas daquele fornecedor.
- Ao iniciar/concluir, atualizar um único registro de pedido; qualquer resumo em Hoje ou perfil consulta esse registro.
- A previsão de atendimento pode sugerir fornecedor, mas não deve criar pedido nem pressupor que há compra a fazer.

**Operação > Pendências**
- Lista por urgência: vencidas, próximas, demais abertas e resolvidas.
- A mesma pendência aparece em Hoje quando requer atenção e no perfil quando vinculada a fornecedor; ambas as visualizações apontam para o mesmo ID.
- Campos secundários (lembrete, responsável e observação de resolução) podem aparecer de forma progressiva, sem eliminar capacidade atual.

**Relatórios**
- Separar métricas gerais das métricas por fornecedor.
- No resumo geral, exibir pedidos de fornecedor e lembretes pessoais separadamente.
- Ao filtrar fornecedor, nunca incluir lembretes sem fornecedor.
- Preservar exportações, mas organizar a apresentação por temas: visitas, pedidos, contatos/negociações, entregas e pendências.
- Não contabilizar o pedido antigo pelo site duas vezes.

### Modelo de dados e regras de sincronização recomendadas

Não unificar tabelas distintas só para simplificar a tela. Preservar entidades com ciclo de vida próprio:
- fornecedor;
- interação (visita ou contato);
- pedido do dia (pedido vinculado ou lembrete pessoal);
- entrega;
- pendência;
- condição comercial;
- ocorrência;
- decisão de agenda.

Vínculos explícitos a avaliar em uma migração aditiva:
- Pedido de fornecedor → interação/visita de origem, quando realmente originado naquela interação.
- Entrega → pedido que originou a entrega, quando conhecido.
- Pedido legado do site → pedido do dia correspondente, apenas quando houver confirmação segura; não tentar inferir automaticamente por fornecedor/data.
- Lembrete pessoal sem fornecedor permanece sem vínculo com fornecedor e sem vínculo obrigatório com interação.

Os vínculos devem ser opcionais quando o evento puder existir sozinho. A aplicação deve validar que os registros relacionados pertencem ao mesmo usuário. As políticas RLS atuais devem continuar isolando dados por `auth.uid()`; novas relações exigirão validação equivalente, índices e testes de acesso.

### Padronização de experiência sem fundir estados diferentes

- Padronizar visual, posição e linguagem de ações: abrir, editar quando permitido, iniciar, concluir, reabrir e cancelar/remover com confirmação.
- Não impor um único conjunto de estados de banco a entidades diferentes. Uma visita, uma negociação e uma pendência têm ciclos distintos; padronizar apresentação sem falsificar semântica.
- Formulários devem seguir o mesmo padrão: título claro, campos essenciais primeiro, opcionais secundários, validação junto ao campo, ação principal consistente e cancelamento com aviso se houver alterações.
- Após salvar, atualizar as listas, contagens, perfil e relatórios que dependem do registro, sem inserir cópias.
- Ação de conclusão deve ser idempotente e protegida contra atualização concorrente; falha em atualizar um registro relacionado deve ser apresentada como falha parcial explícita, nunca como sucesso completo.

### Achados técnicos adicionais da inspeção do esquema

- `pedidos_dia.fornecedor_id` é anulável e as políticas de INSERT/UPDATE já aceitam nulo ou fornecedor pertencente ao usuário. Isso sustenta tecnicamente a regra aprovada de lembrete pessoal.
- `pedidos_site` exige fornecedor e possui políticas próprias de leitura/escrita; o fluxo legado deve continuar acessível até existir migração/read-through verificado.
- `interacoes` exige fornecedor e distingue canal, horários, resultado de compra e estado de contato; não deve ser usada para representar lembretes pessoais.
- `entregas` exige fornecedor e não possui hoje coluna de referência a pedido.
- `pendencias.fornecedor_id` é anulável; pendências pessoais também podem existir.
- As políticas consultadas nas tabelas operacionais usam `auth.uid() = user_id` (ou validação equivalente), e a política de pedidos valida que fornecedor informado pertence ao usuário.
- A estrutura atual não mostra vínculos diretos entre pedido e interação nem entre entrega e pedido.
- Os relatórios gerais contam pedidos sem filtrar fornecedor, enquanto a tabela por fornecedor calcula por ID. A nova interface precisa tornar explícita a divisão geral entre pedido vinculado e lembrete pessoal.
- Esta consulta foi somente de leitura. Nenhuma tabela, política, registro ou dado foi alterado.

### Ordem recomendada de implementação após aprovação

1. Especificar regras e testes de aceitação dos fluxos.
2. Corrigir integridade e sincronização com migrações aditivas e retrocompatíveis, incluindo histórico legado.
3. Corrigir relatórios e contagens para separar lembretes pessoais.
4. Simplificar formulários, perfil e histórico.
5. Reorganizar navegação e Hoje.
6. Fazer QA funcional em Android, tablet e desktop; validar RLS, concorrência, reabertura, exclusão e falhas parciais.
7. Só então publicar após autorização expressa e plano de reversão.

Nenhuma implementação, migração, alteração de dados, deploy ou merge foi realizada nesta etapa. A arquitetura de navegação acima é uma recomendação para aprovação, não uma decisão executada.



## Critérios de aceitação para a futura correção geral (29/12/2026)

### Regras de uma única origem de verdade

- Criar um pedido uma única vez deve gerar exatamente um registro e uma identidade estável.
- Alterar status do pedido deve refletir imediatamente em Pedidos, Hoje, histórico do fornecedor (se houver fornecedor) e relatórios.
- Um pedido sem fornecedor deve aparecer em Pedidos e nos totais gerais; não deve aparecer em qualquer perfil, filtro, tabela ou métrica por fornecedor.
- Criar uma visita agendada e registrar a chegada deve preservar o mesmo ID de interação.
- Registrar saída deve atualizar a visita existente, sem gerar nova visita.
- Contato WhatsApp/ligação não deve ser contado como visita presencial.
- Registrar uma entrega deve atualizar a visão do fornecedor e os relatórios sem ser confundida com pedido concluído.
- Resolver/reabrir uma pendência deve atualizar todas as visualizações que mostram aquela pendência, sem criar cópias.
- Condições e ocorrências devem permanecer no histórico e nos relatórios próprios, sem gerar itens falsos em Pedidos ou Agenda.

### Vínculos e limites

- Pedido só altera resultado de visita quando houver vínculo explícito com aquela interação; sem vínculo, não alterar `houve_compra`.
- Entrega só aponta para pedido quando o usuário selecionar/confirmar o pedido de origem; não inferir por data, fornecedor ou semelhança de texto.
- Pedido legado pelo site mantém histórico original. Nenhum vínculo automático por fornecedor/data quando a correspondência não for inequívoca e confirmada.
- Nenhuma ação pode associar dados de outro usuário; validar RLS para leitura, inserção, atualização e exclusão.
- Se a operação tiver várias gravações relacionadas e uma delas falhar, informar exatamente o que foi salvo e o que não foi; permitir retomar sem duplicar.

### Navegação e usabilidade

- Quatro destinos principais: Hoje, Fornecedores, Operação e Relatórios.
- Dentro de Operação, Agenda, Pedidos e Pendências ficam visíveis como opções internas, sem exigir menu oculto.
- Ações primárias devem ter rótulos; não depender de um botão “+” cujo significado mude sem explicação.
- No perfil, ações frequentes ficam evidentes e as ocasionais permanecem acessíveis em “Registrar atividade”.
- Hoje não deve repetir listas completas das áreas operacionais; deve mostrar resumo e itens que exigem atenção.
- Em Android, as ações essenciais devem ser executáveis com poucos toques, sem rolagem horizontal involuntária.
- Em tablet/desktop, aproveitar a largura com limites de leitura adequados; não manter o conteúdo inteiro preso a 480px.
- Formulários devem ter a mesma hierarquia, estilo de botões, mensagens de erro e comportamento de cancelamento.

### Cenários mínimos de regressão

1. Criar lembrete pessoal sem fornecedor, iniciar, concluir e reabrir.
2. Criar pedido vinculado, iniciar, concluir e reabrir.
3. Criar dois pedidos para o mesmo fornecedor no mesmo dia; concluir um deles não deve alterar o outro.
4. Criar agendamento, registrar chegada e saída; conferir um único evento no histórico.
5. Registrar contato WhatsApp e ligação; conferir estado e métricas sem contar como visita.
6. Criar e resolver pendência vinculada e pendência pessoal.
7. Registrar entrega sem pedido associado e conferir que nenhum pedido é concluído automaticamente.
8. Registrar entrega associada a pedido escolhido explicitamente.
9. Finalizar registro legado do site e confirmar que nenhum pedido do dia errado ou ambíguo seja concluído.
10. Conferir totais gerais, totais por fornecedor e exportações, sem duplicação e com lembretes pessoais separados.
11. Testar atualização simultânea/repetida de status para impedir dupla conclusão e timestamps incoerentes.
12. Testar RLS com usuário dono e usuário diferente para cada tabela e novo vínculo.
13. Testar falha de rede durante gravação e confirmar que a interface não anuncia sucesso indevido.
14. Testar navegação, formulários, histórico e relatórios em Android, tablet e desktop.

### Critério de pronto

A correção só poderá ser considerada concluída quando os cenários acima passarem, os dados antigos permanecerem íntegros, a sincronização entre telas estiver demonstrada e o comportamento for validado nos tamanhos de tela suportados. Teste visual isolado ou apenas compilação não é suficiente.



## Plano técnico de execução e preservação de dados — etapa de preparação (29/12/2026)

### Estado real da base verificado nesta etapa

Migrations registradas no Supabase:
- `20261219172708_fase1_fundacao`
- `20261219233447_fase3_interacoes`
- `20261219234951_fase4_rotina`
- `20261219235652_fase5_decisoes_agenda`
- `20261222115549_create_pedidos_site`
- `20261223161729_central_apps_perfis_acessos`
- `20261226155933_frequencia_fornecedores_pedidos_dia`
- `20261228120056_pedidos_canal_inicio`

Índices consultados confirmam índices por fornecedor e/ou usuário em interações, pedidos, pedidos pelo site, entregas, fornecedores e pendências. Não foram encontrados triggers de banco nas tabelas operacionais consultadas para sincronizar automaticamente pedidos, visitas ou entregas. Assim, a sincronização atual depende principalmente do código cliente; futuras relações precisam ser explícitas e testadas.

Esta etapa foi somente leitura. Não foi aplicada migration nem alterado dado.

### Plano de preservação e migração

**Fase 0 — congelar referência e inventariar**
- Usar como referência a versão de produção atual e registrar SHA do código e migrations aplicadas antes de qualquer mudança.
- Exportar/consultar contagens por tabela, status, usuário e período; verificar órfãos, duplicidades e associações ambíguas.
- Fazer backup lógico antes de mudanças de esquema/dados, com caminho de restauração testável.
- Não editar dados históricos diretamente na fase de navegação.

**Fase 1 — estabilizar regras no código sem alterar semântica histórica**
- Corrigir fluxos para que cada ação atualize somente o ID explicitamente selecionado.
- Remover a conclusão heurística de pedido do dia ao finalizar pedido legado pelo site; manter o legado consultável e criar ação explícita de associação/conciliação quando necessário.
- Impedir que pedido concluído altere resultado de visita sem vínculo explícito.
- Manter lembretes sem fornecedor como pedidos pessoais e excluir esses registros de qualquer cálculo por fornecedor.
- Padronizar estados exibidos na interface sem renomear os valores persistidos nesta fase.

**Fase 2 — migrações aditivas de vínculos**
- Avaliar colunas opcionais de referência para associar pedido a interação e entrega a pedido, com chaves estrangeiras e validação de propriedade do usuário.
- Antes de criar FK, verificar tipos, nulabilidade, integridade e compatibilidade de IDs atuais.
- Adicionar índices para as novas referências e índices compostos de consulta somente após examinar planos e volume.
- Não preencher automaticamente referências históricas com base apenas em fornecedor/data/texto. Registros antigos permanecem sem vínculo até conciliação confirmada.
- Considerar integridade entre usuário, fornecedor e entidade relacionada. Uma FK simples por ID não garante por si só que todos pertençam ao mesmo usuário; a validação precisa ser aplicada com segurança no banco/RLS e no fluxo de escrita.
- Aplicar migração em ambiente de teste primeiro; validar RLS para SELECT/INSERT/UPDATE/DELETE, inclusive tentativas de usar IDs de outro usuário.

**Fase 3 — leitura unificada e compatibilidade com legado**
- Criar camada de consulta que apresente pedidos atuais e registros legados sem duplicar eventos.
- Definir chave de conciliação explícita para registros legados somente após confirmação; não usar heurística automática.
- Manter `pedidos_site` em modo histórico/leitura até confirmar que todos os registros relevantes estão representados e exportáveis na nova visão.
- Não apagar tabela ou coluna antiga nesta reformulação.
- Validar que totais históricos antes/depois batem, explicando separadamente diferenças legítimas de classificação.

**Fase 4 — interface e navegação**
- Implementar quatro destinos principais conforme proposta, mantendo Agenda, Pedidos e Pendências como visões visíveis dentro de Operação.
- Reduzir a densidade de Hoje e do perfil do fornecedor, sem retirar funcionalidades.
- Padronizar formulários e ações, mantendo os ciclos de vida próprios de cada entidade.
- Fazer responsividade real para Android, tablet e desktop.

**Fase 5 — validação e publicação**
- Rodar testes unitários de lógica, testes de integração Supabase/RLS e cenários de regressão listados anteriormente.
- Testar falhas parciais, rede interrompida, duplo toque, atualizações simultâneas, reabertura e repetição de ações.
- Comparar contagens e exportações antes/depois; validar que não há perda ou duplicação.
- Fazer teste manual no Android e em telas maiores.
- Preparar rollback de código e migration compatível; migrations aditivas devem permitir voltar a versão anterior do código sem quebrar os dados.
- Publicar somente com autorização expressa.

### Critérios de segurança para mudanças de banco

- Preferir adições opcionais e retrocompatíveis; não renomear/remover colunas em uma única etapa.
- Não adicionar cascatas de exclusão que possam apagar histórico relacionado.
- Não atualizar registros em massa para inventar relações.
- Não criar trigger que mude vários estados implicitamente sem uma regra de negócio confirmada.
- Usar transação/rotina atômica quando uma ação realmente exigir múltiplas gravações; se não for possível, registrar estado de processamento e permitir recuperação idempotente.
- Não confiar apenas na interface para validar propriedade de fornecedor, interação ou pedido.
- Medir o impacto de novas consultas e índices antes de aplicá-los em produção.

### Decisão de escopo desta etapa

O plano de execução foi documentado, mas não é autorização para implementar. A próxima entrega será uma especificação final de mudanças por arquivo/tela e uma lista de migrações propostas (sem SQL aplicado), para que seja possível aprovar o pacote de implementação com escopo e rollback claros.



## Especificação de implementação por arquivo, tela e banco — proposta para aprovação (29/12/2026)

Esta especificação foi elaborada a partir da leitura do `web/index.html`, `web/logica.mjs`, das migrations registradas e do esquema/índices consultados. É um plano de trabalho, não uma alteração já executada. A navegação de quatro destinos continua sendo proposta pendente de aprovação.

### 1. Arquivos previstos

| Arquivo | Mudança prevista |
|---|---|
| `web/index.html` | Reorganizar navegação e telas; centralizar componentes visuais; corrigir fluxos de visita, pedido e entrega; ajustar consultas, indicadores, histórico e formulários. |
| `web/logica.mjs` | Concentrar regras puras de classificação, agrupamento, contagem e transformação de dados; separar pedidos de fornecedor de lembretes pessoais; cobrir regras com testes. |
| `tests/logica.test.mjs` | Ampliar testes de classificação, métricas, datas, pedidos pessoais/vinculados e regressões de agenda. |
| `supabase/migrations/` | Adicionar migrations retrocompatíveis para vínculos opcionais e integridade multiusuário, somente depois de validar tipos e constraints reais. |
| `CONTINUIDADE.md` | Manter decisões, escopo, sequência, resultados dos testes e SHAs confirmados. |

Não está previsto trocar framework, reescrever o aplicativo do zero ou alterar autenticação/arquitetura.

### 2. Mudanças por área da interface

**Hoje (nova tela inicial proposta)**
- Mostrar somente o que exige ação: visitas de hoje/atrasadas, pedidos em aberto, lembretes pessoais, pendências vencidas/próximas e decisões ainda necessárias.
- Cada item abre o registro original, sem criar cópia.
- Separar claramente previsão calculada por frequência de visita realmente agendada.
- Eliminar repetição de listas completas que já pertencem à Agenda, Pedidos e Pendências.

**Fornecedores e perfil**
- Manter busca, ativação/desativação e cadastro.
- Resumo do perfil: dados, frequência configurada, próxima previsão, última atividade e histórico cronológico.
- Agrupar ações menos frequentes em “Registrar atividade”; manter chegada/saída da visita em destaque quando houver visita em andamento.
- No histórico do fornecedor, exibir apenas registros cujo `fornecedor_id` corresponda ao fornecedor aberto. Lembretes sem fornecedor nunca entram no perfil.
- Corrigir o fluxo de chegada: se já existe visita agendada, registrar chegada no ID daquela interação em vez de criar uma segunda interação. A ação de registrar chegada a partir de uma sugestão sem agendamento poderá criar interação nova, mas deve ser explicitamente identificada como tal.

**Operação**
- Área com três destinos internos sempre visíveis: Agenda, Pedidos e Pendências.
- Agenda: separar visitas programadas, chegadas pendentes e sugestões por frequência; não converter sugestão em agendamento sem decisão explícita.
- Pedidos: separar visualmente “Pedidos de fornecedor” e “Lembretes pessoais de compra”. Ambos aceitam pendente/em andamento/concluído/reaberto; somente pedidos com fornecedor entram no histórico e nos indicadores do fornecedor.
- Pendências: manter pessoais e vinculadas, filtros por estado/prazo e ações resolver/reabrir; atualização deve refletir em Hoje e no perfil correto.
- Remover duplicação de listas de fornecedores previstos em telas diferentes, mantendo a sugestão em um único lugar primário.

**Relatórios**
- Filtros por período e fornecedor.
- Indicadores de fornecedor calculados apenas com registros vinculados.
- Bloco global separado para lembretes pessoais de compra, sem atribuição a fornecedor.
- Exibir pedidos de fornecedor e lembretes pessoais em linhas/indicadores distintos; exportações devem preservar a distinção.
- Visitas presenciais, contatos remotos, entregas e pedidos permanecem conceitos separados.

**Layout e navegação**
- Proposta: Hoje, Fornecedores, Operação, Relatórios; Agenda/Pedidos/Pendências como subáreas visíveis de Operação.
- No Android, barra inferior com quatro destinos; em telas maiores, navegação lateral adaptativa, sem duplicar os dois padrões ao mesmo tempo.
- Revisar o limite atual de largura de 480px e adotar largura confortável conforme tela, preservando boa leitura.
- Manter temas claro/escuro e identidade visual atual nesta primeira rodada; revisão visual mais ampla só se aprovada separadamente.

### 3. Regras de negócio e correções de lógica

1. **Pedido sem fornecedor:** continua em `pedidos_dia` com `fornecedor_id = null`; é lembrete pessoal. Não aparece em histórico, frequência, pontualidade, ranking ou métricas de fornecedor.
2. **Pedido com fornecedor:** aparece em Pedidos globais e no histórico/relatórios daquele fornecedor.
3. **Finalização pelo site:** finalizar `pedidos_site` não pode concluir tarefa de `pedidos_dia` por fornecedor/data ou por “tarefa única”. A associação deve ser feita por ID explicitamente escolhido.
4. **Visita e pedido:** concluir pedido não altera `interacoes.houve_compra` sem referência explícita à visita de origem.
5. **Chegada:** agendamento e chegada pertencem ao mesmo registro `interacoes`; não inserir uma nova visita quando já existe agendamento selecionado.
6. **Saída:** atualizar somente o ID da interação e validar `user_id`; não permitir que registro de outro usuário seja alterado.
7. **Entrega:** permanece independente; só pode ser ligada a pedido escolhido explicitamente.
8. **Pendência:** resolver/reabrir deve atualizar o registro original e os resumos derivados.
9. **Repetição/concorrência:** updates de estado devem usar condição do estado anterior quando aplicável e verificar retorno; impedir duplo clique de criar ou concluir duas vezes.
10. **Falhas parciais:** mensagens devem distinguir falha total de uma operação parcialmente concluída; oferecer recuperação sem duplicar.

### 4. Migrations propostas — nomes ilustrativos, SQL ainda não aprovado

**Migration A — vínculos opcionais**
- `pedidos_dia.interacao_id` (nullable): interação/visita que originou aquele pedido, quando conhecida.
- `entregas.pedido_dia_id` (nullable): pedido ao qual a entrega se refere, quando escolhido.
- `pedidos_site.pedido_dia_id` (nullable): conciliação explícita do registro legado com um pedido do dia, caso a interface de conciliação seja aprovada.
- Criar índices nas referências opcionais.
- Preservar todos os registros antigos com referências nulas.

**Migration B — integridade de propriedade e fornecedor**
- Verificar chaves únicas compostas necessárias e criar FKs compostas que impeçam referência cruzada entre usuários.
- Quando a relação exigir fornecedor, incluir fornecedor na chave referenciada para impedir vincular pedido de um fornecedor à interação/entrega de outro.
- Para lembrete sem fornecedor, `interacao_id` deve permanecer nulo; lembrete pessoal não se liga a interação de fornecedor.
- Avaliar constraint/validação específica para garantir que `pedido_dia_id` de entrega aponte para pedido do mesmo usuário e fornecedor.
- Rever RLS e políticas de escrita para cada nova coluna; FK não substitui RLS.

As migrations A/B são propostas condicionais: os tipos, chaves atuais e possibilidade de FKs compostas precisam ser confirmados diretamente no catálogo antes de escrever SQL. Não executar em produção nesta fase.

### 5. Estratégia de compatibilidade e liberação

- Primeiro publicar código que continue funcionando com as colunas antigas e trate referências opcionais ausentes.
- Aplicar migration aditiva antes de habilitar recursos que gravem novos vínculos.
- Fazer deploy gradual: banco compatível com versão antiga e nova; depois ativar escrita dos vínculos.
- Não remover `pedidos_site` nem apagar histórico.
- Se houver rollback de código, as novas colunas permanecem nulas/ignoradas e a versão anterior continua operando.
- Somente considerar remoção/desativação de legado em projeto futuro, com inventário, exportação e autorização específica.

### 6. Critérios de aceite adicionais por tela

- Hoje não duplica registros e cada cartão abre a entidade original.
- Perfil do fornecedor nunca mostra lembrete sem fornecedor.
- Agendamento com chegada não gera duas visitas.
- Pedido pelo site finalizado não conclui pedido do dia sem vínculo explícito.
- Relatórios gerais separam pedidos vinculados e lembretes pessoais; filtro de fornecedor exclui lembretes pessoais.
- Exportação mantém tipo de registro, fornecedor (quando houver), data, estado e identificador.
- Em todos os fluxos, falhas de rede não exibem confirmação falsa.
- Navegação proposta deve ser validada com o usuário antes da implementação.

### 7. Limites e decisões ainda pendentes

- Aprovação da navegação em quatro destinos e da organização Operação > Agenda/Pedidos/Pendências.
- Aprovação do agrupamento de ações no perfil do fornecedor.
- Definição de como o usuário fará a conciliação manual de registros legados do site (ou decisão de manter apenas o histórico sem conciliação).
- Confirmação se pedidos do site devem ser integrados como pedidos de fornecedor no relatório global ou exibidos como histórico legado separado até conciliação.
- Confirmação da relação entre uma visita e vários pedidos: a proposta permite vários pedidos apontarem para uma interação, sem impor exclusividade.
- Confirmação se entregas podem ser registradas sem pedido associado (proposta: sim).

Nenhum código, dado, schema, migration, deployment ou branch principal foi alterado por esta especificação.


## Aprovação da navegação oficial — 29/12/2026

O usuário aprovou expressamente a proposta de reorganização da navegação em quatro destinos principais:

1. **Hoje** — resumo de itens que exigem atenção, sem duplicar listas completas.
2. **Fornecedores** — cadastro, busca, perfil, frequência, atividades e histórico.
3. **Operação** — área com três opções internas visíveis: **Agenda**, **Pedidos** e **Pendências**.
4. **Relatórios** — indicadores, filtros e exportações, distinguindo pedidos de fornecedor de lembretes pessoais.

### Regras de apresentação

- Android: navegação inferior com os quatro destinos.
- Tablet/desktop: navegação adaptativa adequada à largura, sem exibir simultaneamente barra inferior e lateral.
- Agenda, Pedidos e Pendências continuam acessíveis e identificáveis dentro de Operação; não serão escondidos em menus pouco descobríveis.
- Hoje funciona como painel de atenção e atalhos para os registros originais, não como cópia das demais áreas.
- A aprovação desta estrutura não autoriza mudanças de código, banco, migrations, publicação ou merge. Essas etapas continuam condicionadas à autorização específica e aos critérios de preservação/teste já registrados.

### Estado

- Decisão de navegação: **APROVADA pelo usuário em 29/12/2026**.
- Implementação: ainda não iniciada.
- Próximo trabalho de preparação: fechar as decisões funcionais remanescentes da seção anterior, especialmente agrupamento de ações do perfil, conciliação dos pedidos legados do site e tratamento de múltiplos pedidos originados de uma mesma visita.


## Aprovação do agrupamento de ações no perfil do fornecedor — 29/12/2026

O usuário aprovou agrupar as ações do perfil em uma ação principal **“Registrar atividade”**, para reduzir a quantidade de botões simultâneos sem retirar funcionalidades.

### Comportamento aprovado

- “Registrar atividade” abre uma lista clara de atividades disponíveis: visita, WhatsApp, ligação, pedido, entrega, pendência, condição comercial e ocorrência.
- A lista deve usar nomes diretos e descrições curtas quando necessárias; não criar categorias artificiais nem esconder funcionalidades importantes.
- Quando houver visita em andamento, **“Registrar saída”** permanece em destaque e acessível diretamente no perfil, sem obrigar o usuário a abrir “Registrar atividade”.
- O agrupamento é uma mudança de organização visual e fluxo; não deve alterar os tipos de registro nem misturar seus ciclos de vida.
- Cada atividade deve continuar gravando/atualizando sua entidade original, preservando histórico, fornecedor, usuário e timestamps.
- Ações contextuais podem aparecer diretamente quando forem relevantes ao estado atual; não duplicar a mesma ação em vários lugares sem necessidade.

### Estado e limites

- Agrupamento de ações no perfil: **APROVADO pelo usuário em 29/12/2026**.
- Implementação no código: não iniciada.
- Nenhuma migration, alteração de dados, publicação ou merge foi autorizada por esta aprovação.
- Próxima especificação: decidir a conciliação dos pedidos antigos registrados pelo site e formalizar a regra de múltiplos pedidos associados a uma mesma visita. A recomendação técnica é manter os registros antigos preservados e sem associação automática; permitir que vários pedidos apontem para a mesma visita quando cada vínculo for escolhido explicitamente.


## Aprovação das regras para pedidos legados do site e pedidos originados em visitas — 29/12/2026

O usuário aprovou expressamente as regras abaixo.

### Pedidos antigos registrados pelo site

- Preservar integralmente os registros antigos de `pedidos_site` e seu histórico.
- Não associar automaticamente um pedido antigo a `pedidos_dia` por fornecedor, data, descrição ou coincidência de quantidade.
- Até que haja conciliação explícita, exibir os pedidos legados em categoria separada nos relatórios, sem somá-los novamente como pedidos unificados.
- Novos pedidos devem seguir o fluxo unificado de Pedidos, independentemente do canal usado para iniciar/fazer o pedido.
- Qualquer futura ferramenta de conciliação deverá permitir identificar claramente os dois registros antes de confirmar o vínculo, preservando IDs e histórico.

### Relação entre visita e pedidos

- Uma visita/interação pode originar vários pedidos.
- Cada pedido pode ter vínculo opcional com a visita de origem, escolhido explicitamente.
- Um pedido sem vínculo continua válido e independente.
- Concluir, reabrir ou editar um pedido não conclui, reabre nem altera automaticamente os demais pedidos associados à mesma visita.
- Concluir um pedido não altera automaticamente `interacoes.houve_compra`; o resultado da visita é uma informação própria, atualizada separadamente ou por uma ação explícita e claramente confirmada.
- A relação não deve impor exclusividade de pedido por visita.

### Estado e limites

- Regras para pedidos legados e relação visita–múltiplos pedidos: **APROVADAS pelo usuário em 29/12/2026**.
- Implementação: não iniciada.
- Não houve alteração de código, banco, dados, migration, deployment ou merge.
- A aprovação funcional não substitui a autorização específica para iniciar implementação e aplicar mudanças técnicas.
- Próxima etapa de preparação: consolidar todas as decisões aprovadas em uma especificação final de implementação, revisar riscos e critérios de aceite e apresentar o pacote completo antes de alterar o aplicativo.


## Pacote consolidado de implementação — pronto para autorização (29/12/2026)

Este pacote consolida as decisões aprovadas e transforma a auditoria em uma sequência executável. **É uma especificação pronta para revisão/autorização; não é autorização para iniciar a implementação.**

### Escopo funcional consolidado

1. **Hoje:** painel enxuto de atenção; cada item abre o registro original. Não replicar listas completas da Agenda, Pedidos ou Pendências. Distinguir visita agendada de previsão calculada por frequência.
2. **Fornecedores:** busca, cadastro, perfil e histórico. Agrupar atividades em “Registrar atividade” (visita, WhatsApp, ligação, pedido, entrega, pendência, condição comercial e ocorrência). Se houver visita em andamento, “Registrar saída” fica diretamente visível.
3. **Operação:** três áreas internas sempre identificáveis: Agenda, Pedidos e Pendências. Não repetir listas de fornecedores previstos em várias telas.
4. **Pedidos:** separar pedidos vinculados a fornecedor de lembretes pessoais sem fornecedor. Ambos permanecem no fluxo global; somente os vinculados alimentam histórico e métricas de fornecedor.
5. **Relatórios:** separar pedidos atuais de fornecedor, lembretes pessoais e registros legados de pedidos pelo site. Filtros e exportações devem manter a classificação.
6. **Responsividade:** Android com quatro destinos inferiores; tablet/desktop com navegação adaptada à largura, sem duas navegações simultâneas. Rever o limite de 480px sem sacrificar legibilidade. Preservar identidade e temas atuais nesta primeira rodada.

### Regras de integridade obrigatórias

- Nenhum vínculo histórico inferido por fornecedor, data, descrição ou coincidência.
- Registros antigos de `pedidos_site` permanecem preservados e em categoria separada até conciliação explícita.
- Uma visita pode originar vários pedidos; cada pedido pode apontar opcionalmente para a visita escolhida.
- Concluir/reabrir um pedido não altera outros pedidos nem o resultado da visita.
- Pedido pessoal sem fornecedor não aparece em perfil, histórico ou métricas de fornecedor.
- Registrar chegada em visita agendada atualiza a interação selecionada; não cria duplicata.
- WhatsApp e ligação não contam como visita presencial.
- Entrega pode existir sem pedido associado; só altera pedido se o usuário escolher explicitamente o pedido.
- Atualizações repetidas/concor­rentes devem ser idempotentes; falhas parciais nunca podem ser comunicadas como sucesso total.
- Toda nova relação deve validar propriedade do usuário no banco/RLS, não apenas na interface.

### Sequência técnica proposta

**Etapa 0 — preparação e linha de base**
- Confirmar branch/base e estado atual de `main`, migrations e esquema real.
- Registrar contagens e amostras anonimizadas/IDs necessários para comparar integridade antes/depois.
- Conferir os fluxos atuais e identificar funções/consultas afetadas. Não alterar dados.

**Etapa 1 — lógica e testes**
- Ajustar `web/logica.mjs` para classificar pedidos pessoais, pedidos vinculados e legado; centralizar contagens e agrupamentos.
- Ampliar `tests/logica.test.mjs` para cobrir as 14 regressões já listadas, mais filtros/exportações e cenários de repetição.
- Não mudar o banco nesta etapa.

**Etapa 2 — banco aditivo**
- Validar tipos, constraints, índices, políticas e ownership no catálogo real.
- Propor/adicionar somente referências opcionais necessárias: `pedidos_dia.interacao_id` e `entregas.pedido_dia_id`; a referência de conciliação de `pedidos_site` só será criada se a experiência de conciliação explícita for aprovada em detalhe.
- Preservar registros antigos com referências nulas; sem backfill automático.
- Testar RLS e tentativas de associação cruzada entre usuários/fornecedores em ambiente seguro antes de produção.

**Etapa 3 — fluxos e interface**
- Reorganizar `web/index.html` conforme a navegação aprovada.
- Corrigir chegada/saída, associação explícita de pedidos à visita e associação explícita de entrega ao pedido.
- Unificar a experiência de pedidos sem misturar pedido de fornecedor com lembrete pessoal.
- Remover a baixa heurística entre `pedidos_site` e `pedidos_dia`.
- Ajustar relatórios, histórico, filtros, exportações, mensagens de erro e estados de carregamento.
- Manter compatibilidade com dados e registros legados.

**Etapa 4 — validação**
- Rodar testes automatizados, integração/RLS, regressões, falhas de rede, duplo toque, concorrência e reabertura.
- Comparar contagens e exportações antes/depois; confirmar ausência de perda ou duplicação.
- Validar manualmente Android, tablet e desktop, temas claro/escuro e navegação completa.

**Etapa 5 — liberação controlada**
- Preparar branch/PR e rollback de código e banco.
- Confirmar que a versão antiga continua compatível com migrations aditivas.
- Só integrar à `main` e publicar no Cloudflare após autorização específica do usuário e aceite dos testes.

### Arquivos e superfícies afetados

- `web/index.html`: navegação, formulários, fluxos, histórico, consultas e relatórios.
- `web/logica.mjs`: regras puras, classificação, agregações e filtros.
- `tests/logica.test.mjs`: testes unitários/regressões.
- `supabase/migrations/`: somente migrations aditivas aprovadas e validadas.
- `CONTINUIDADE.md`: decisões, execução, testes, hashes e rollback.

Não está previsto trocar framework, reescrever o aplicativo, mudar autenticação, habilitar modo offline ou alterar o projeto Novo-Supertudo.

### Critérios mínimos de aceite

- Os 14 cenários de regressão já especificados passam.
- Nenhum registro legado é apagado, duplicado ou associado automaticamente.
- Totais globais, por fornecedor e exportações reconciliam com a classificação correta.
- Cada ação atualiza somente o registro selecionado e mostra o resultado real da gravação.
- RLS impede leitura/escrita e vínculos entre usuários diferentes.
- Layout e fluxos são utilizáveis em Android, tablet e desktop.
- Rollback documentado e testado; nenhuma publicação sem autorização.

### Decisões restantes antes da execução

As decisões funcionais centrais estão aprovadas. Antes de implementar, falta apenas a autorização explícita para iniciar o pacote técnico. A conciliação manual de registros legados permanece opcional e fora da primeira entrega; até uma definição posterior, os legados ficam preservados e separados. Não será criada interface de conciliação nem vínculo de banco para isso nesta primeira rodada.

### Estado em 29/12/2026

- Especificação consolidada: pronta.
- Código, banco, migrations, dados de produção, `main` e deployment: não alterados por este pacote.
- Branch documental: `docs/auditoria-simplificacao-2026-12-29`.
