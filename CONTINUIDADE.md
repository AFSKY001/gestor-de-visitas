# Continuidade — Central de aplicativos

Este arquivo guia qualquer pessoa ou sessão (inclusive o Claude) que for continuar o trabalho. Está organizado nesta ordem: regras, estado atual, pendências e próximo passo, e o que foi concluído recentemente.

## 1. Antes de prosseguir: leia este arquivo inteiro

- Leia este arquivo inteiro antes de mudar qualquer coisa.
- **Antes de qualquer edição no código, pesquise referências e boas práticas atualizadas** nas fontes oficiais do Google e da Apple e em outras fontes confiáveis e pertinentes ao assunto. Consulte primeiro a documentação oficial (por exemplo, Material Design/Android e Apple Human Interface Guidelines); complemente com estudos, padrões reconhecidos e referências especializadas quando necessário. Compare as alternativas, considere acessibilidade, usabilidade, desempenho e compatibilidade com o projeto, e registre brevemente as referências e a decisão técnica no planejamento ou na continuidade. Não comece a editar o código antes dessa pesquisa. Se não houver referência aplicável, explique isso em vez de inventar uma.
- Confirme em qual branch você está. `main` é a produção. Os branches de trabalho são listados na seção 3.
- Ao terminar cada bloco de trabalho, atualize este arquivo: a seção 3 (pendências e próximo passo) e a seção 4 (concluídos). Remova o que deixou de ser pendente.
- Não declare nada como testado se não foi testado no navegador. Quem testa no navegador é o usuário, no celular.

## 2. Regras para criar, editar e excluir apps

### Criar um app novo

- Pasta própria em `web/<nome-do-app>/`, com `index.html`.
- Use o padrão visual comum: carregue `/assets/gv.js` no `<head>` e `/assets/gv.css`. Não crie estilo próprio para o que já existe no padrão (ver seção 2.4).
- Sem login próprio. O app usa a sessão da Central (mesmo projeto Supabase, mesma origem). Se não houver sessão, volte para `/`.
- Verificação de acesso: consulte `acessos_apps` pelo id do app, para o usuário logado. Sem acesso, mostre a tela "Sem acesso liberado". Faça essa consulta fora do callback de `onAuthStateChange` (dentro do callback, a consulta fica presa no Supabase).
- Cadastre o app na tabela `apps` com `id`, `nome`, `descricao`, `url` relativa (ex.: `/nome-do-app/`) e `situacao = 'disponivel'`. Libere o acesso em `acessos_apps` para quem deve ver.
- Tabelas novas: sempre com RLS e políticas por `user_id = auth.uid()`. Nunca crie tabela sem RLS.
- Um banco só: projeto Supabase `gestor-de-visitas` (id `xfkyxssykcbduwdcceuj`, região sa-east-1). Não crie outro projeto sem decisão do usuário.

### Editar um app

- Visual: altere só `web/assets/gv.css` e `web/assets/gv.js`. Uma mudança ali vale para todos os apps.
- Lógica da tela: altere só o arquivo do app.
- Código sem uso é apagado, nunca deixado no arquivo nem sobreposto a outra regra.
- Antes de ir para a produção, teste no preview (seção 2.5). Não publique na produção sem autorização do usuário.
- Alteração que muda dados (tabela, coluna, RLS) precisa de migration e de confirmação do usuário antes de aplicar em produção.

### Excluir um app

- Ação irreversível: confirme com o usuário antes.
- Remova a pasta do app, marque o app como `desativado` na tabela `apps` (ou remova a linha) e revogue as liberações em `acessos_apps`.
- Não apague dados de tabelas sem autorização explícita do usuário.

### 2.4 Padrão visual (obrigatório para todos os apps)

- Estilos comuns (cores e tema, topo `.topbar`, botões `.btn-primary`, `.btn-danger`, `.pill-btn`, `.link-btn`, `.theme-btn`, `.back-btn`, `.central-btn`, campos, `.card`, `.row`, `.lista`, `.rel-table`, menu inferior `.bottomnav`, botão flutuante `.fab`, folha de ações `.sheet`, impressão) ficam só em `web/assets/gv.css`.
- Tema claro/escuro: `web/assets/gv.js`, função `gvAlternarTema()`, chave `gv-theme`.
- Navegação: só o menu inferior em pílula. Sem menu lateral. Sem animação de pulso ao tocar nas abas. **Acesso à Central:** substituir o botão textual `← Central` por um botão compacto com ícone de casa (ou ícone equivalente de início), posicionado próximo ao botão de tema no topo. O botão deve levar à página inicial da Central (`/`) e manter aparência, posição e comportamento consistentes em todos os aplicativos. Não usar texto "Voltar à Central" como botão principal. Sair da conta só na Central.
- Gestos (deslizar para trocar de aba e para voltar) e atalhos ao segurar uma aba ficaram no Gestor, mas só entram em outro app depois de decisão do usuário.
- Referências de design: Material Design (Google) e Apple HIG. Os padrões escolhidos para o Gestor foram: menu inferior com 3 a 5 destinos, botão flutuante simples (sem menu de ações com menos de 3 opções), busca fixa no alcance do dedão, título que encolhe ao rolar.

### 2.5 Publicação no Cloudflare Pages

- **Central principal (produção):** projeto `central-de-aplicativos` (id `a2aa46f4-cee4-4d0f-a226-cfe7b237bb52`), branch `main`, raiz `web`, endereço principal `https://central-de-aplicativos-5c2.pages.dev`. Para publicar: `POST /accounts/{id}/pages/projects/central-de-aplicativos/deployments` com `{"branch":"main"}` e aguarde `deploy: success`.
- **Hospedagem anterior do Gestor:** projeto `gestor-de-visitas` (id `d4979268-7c8e-4c3a-8dd4-cb1b28ed84b9`), branch `main`, raiz `web`, endereço antigo `https://gestor-de-visitas-bor.pages.dev`. Mantido sem exclusão; não divulgar como link principal. O Gestor continua acessível em `/gestor/` a partir da Central.
- **Preview:** projeto `central-preview` (domínio `https://central-preview-dgz.pages.dev`). Para testar um branch: `PATCH` no projeto com `production_branch` = branch de teste; depois `POST` em `central-preview/deployments` com `{"branch": "<branch>"}`. Ao final, o preview aponta para o branch escolhido.
- **Lição:** o `POST` com `{branch}` no projeto de produção compila o branch de produção (`main`), não o branch pedido. Por isso o preview tem projeto próprio.
- Outros projetos do Cloudflare (`super-tudo-preview`, `novo-supertudo`) são de outros apps. Não mexer.
- Repositório: o GitHub pelo conector aceita no máximo 64 KB por gravação. Para arquivos grandes, use `git` no clone local (`/home/claude/gestor-de-visitas`).
- Sandbox: o acesso à internet pelo sandbox é bloqueado para os domínios do Cloudflare Pages. Não dá para abrir o site daqui para testar.

### 2.6 Segurança e repositório público

- O repositório é público por decisão do usuário. Nunca coloque nele dados reais: nomes de fornecedores, códigos ou senhas de fornecedor, cotações, tokens, credenciais ou informações pessoais. Registre só contagens e estado.
- A chave publicável do Supabase pode ficar no frontend (é pública por desenho; a proteção é o RLS). Nenhuma chave secreta no frontend.
- Dados de teste: nunca use dados reais em teste.
- Não invente funcionalidades que o usuário não pediu. Não deixe botão sem função. Não esconda erros de gravação.

### 2.7 Decisões registradas

- **Sem modo offline.** Dados dependem de internet. Decisão do usuário.
- **Sem IA externa.** A inteligência é por regras sobre o histórico, para não enviar dados do supermercado a terceiros.
- **Relatórios sem biblioteca de PDF.** PDF pela impressão do navegador.
- **Service Worker:** o Gestor não usa mais Service Worker próprio (causava recarga em loop). O `web/sw.js` da raiz só desliga o Service Worker antigo. Pode ser removido quando não houver mais aparelho com o antigo registrado.


- **Regra permanente de qualidade visual e UX — todos os aplicativos:** trabalhar com padrão de engenheiro sênior, não com aparência de template genérico produzido por IA. Não aceitar interfaces genéricas, cartões enormes sem necessidade, espaços vazios excessivos, campos gigantes, excesso de contornos, botões de voltar improvisados ou telas longas que poderiam ser divididas por hierarquia. Antes de desenhar ou alterar uma interface, pesquisar referências reais e atuais (Google/Android, Apple HIG e fontes especializadas), observar padrões de produtos profissionais e decidir com critério. A referência serve para aprender princípios; não copiar telas nem adotar automaticamente o estilo de uma IA. Priorizar clareza, densidade adequada, alinhamento, consistência, acessibilidade, ergonomia móvel e identidade visual própria do produto. Cada elemento deve ter função clara; evitar enfeites e componentes só para preencher espaço. Esta regra vale para Central, Gestor de Visitas, Cotação, Novo-Supertudo e qualquer outro aplicativo futuro.
- **Padrão transversal obrigatório:** toda modificação de interface, navegação, componentes ou UX deve ser pensada como padrão compartilhado entre todos os aplicativos, não como correção isolada do app em que surgiu. Antes de implementar, identificar quais aplicativos usam o mesmo padrão, avaliar os impactos e aplicar a solução coerentemente nos aplicativos relacionados, respeitando diferenças funcionais legítimas. Manter consistência de comportamento, aparência, acessibilidade e qualidade; não duplicar cegamente componentes nem forçar soluções idênticas onde o contexto exigir diferenças. Mudanças locais devem ser explicitamente justificadas quando não fizer sentido propagá-las.
- **Organização de listas de produtos — regra para Cotação e fluxos semelhantes:** separar produtos por categoria quando houver categorias; usar títulos de grupo claros e cartões/linhas compactos. O nome do produto deve ser a âncora visual. Distribuir preço e quantidade próximos; marca e embalagem em campos alinhados e proporcionais; observação, validade e outros detalhes secundários devem ficar recolhidos/expansíveis quando não forem necessários. Evitar formulários altos repetidos para cada produto. No portal do fornecedor, mostrar inicialmente um resumo compacto de cada produto e expandir apenas o produto em edição, preservando indicação clara de preenchido, pendente ou indisponível. No comprador, manter a comparação legível e permitir conferir marca, quantidade e unidade/embalagem, sem confundir menor preço nominal com melhor custo.
- **Navegação e retorno — regra para todos os aplicativos:** o botão de casa no topo serve exclusivamente para ir à Central; ele não substitui o botão Voltar contextual. Em telas internas, oferecer retorno claro ao nível anterior (por exemplo, detalhe → lista; etapa → etapa anterior), mantendo o contexto e sem perder dados preenchidos. Não usar uma seta solta sem rótulo/contexto quando isso gerar dúvida. A posição, aparência, área de toque e comportamento devem ser consistentes entre aplicativos; o destino deve ser previsível e nunca mandar à Central quando a intenção é apenas voltar uma tela. Testar o fluxo de ida e volta em Android e desktop, incluindo teclado/navegação acessível.

- **Pendências persistentes (pedidos e lembretes):** qualquer pedido de fornecedor ou lembrete pessoal que permaneça aberto deve continuar aparecendo nos dias seguintes, até ser concluído ou cancelado. A mudança de data não pode apagar, arquivar nem encerrar automaticamente um item. Quando a data prevista passar, o item continua visível em **Hoje**, identificado como atrasado, e também acessível em **Pendências**. Concluir ou cancelar um item afeta somente aquele item. Pedidos continuam vinculados ao fornecedor quando houver vínculo explícito; lembretes pessoais não pertencem a fornecedor e não alteram indicadores, histórico ou contagens de fornecedores. Essa é uma regra funcional aprovada para orientar a implementação e os testes; não significa que o comportamento já esteja implementado ou validado no aplicativo.

## 3. Estado atual e pendências

### Estado atual

- **Branches:** `main` = produção. `ajuste-botao-inicio` foi integrada pelo PR #7. `corrige-cabecalho-rolagem` foi integrada à `main` após aprovação do usuário; correção do cabeçalho publicada na produção. `reorganiza-cotacao` = reorganização da Cotação em validação no preview; não integrar nem publicar sem aprovação do usuário.
- **Central de aplicativos:** `/` (raiz). Login único. Lista os apps liberados para o usuário. Botões Backup, Administração (só admin), Tema e Sair.
- **Gestor de Visitas:** `/gestor/`. Sem login próprio; usa a sessão da Central.
- **Cotação de preços:** `/central/cotacao/`. Página do fornecedor: `/central/cotacao/fornecedor/`.
- **Administração de acessos:** `/central/admin.html`. **Backup e restauração:** `/central/backup.html`.
- **Banco:** projeto Supabase `Alisson App` (antes `gestor-de-visitas`; o id `xfkyxssykcbduwdcceuj` não mudou). Tabelas: tabelas do Gestor (`fornecedores`, `interacoes`, `condicoes_comerciais`, `ocorrencias`, `entregas`, `pendencias`, `decisoes_agenda`, `pedidos_dia`, `pedidos_site`), da Central (`apps`, `perfis`, `acessos_apps`) e da cotação (prefixo `cot_`). Todas com RLS.
- **Projeto `novo-supertudo`** (id `hdrdtmpivgiodsxkqhxq`): inativo e separado. Não foi migrado.

### Pendências (em ordem)

1. **Concluir a conferência da produção pela Central principal** (`https://central-de-aplicativos-5c2.pages.dev`). Já foram testados no celular: acesso à Central, login e cartões, troca de tema e saída da conta, instalação da Central no Android e abertura do Gestor e da Cotação pelos respectivos cartões. Ainda falta conferir: Backup, Administração e página do fornecedor; no Gestor, conta sem acesso (mensagem "Sem acesso liberado") e confirmação de que a saída ocorre somente pela Central.
2. Validar no celular os recursos do Gestor que ainda não tiveram teste manual confirmado: pedidos do dia (incluir, iniciar, concluir, reabrir e persistência de itens vencidos), pedidos pelo site, painel Hoje, vínculos entre pedidos, visitas e entregas, relatórios e exportações Excel.
3. **Cotação:** portar a importação de modelos por Excel e os produtos próprios de cada empresa (`eprods`) do app antigo.
4. **Cotação:** decidir se a página de login do fornecedor terá limite de tentativas (código curto pode ser adivinhado).
5. **Backup:** validar a restauração de ponta a ponta (exportar, apagar em conta de teste, restaurar).
6. **Ícones PNG 192 e 512** da Central: feitos (`web/assets/icon-192.png`, `icon-512.png`). Falta gerar os do Gestor, se a instalação dele for necessária.
7. **Decisão do usuário:** o que fazer com o projeto `novo-supertudo` (migrar, apagar ou manter).
8. **Botão de início — concluído em produção:** implementado no Gestor e na Cotação, testado e aprovado pelo usuário no preview/celular, integrado à `main` pelo PR #7 e publicado com sucesso na Central principal (deployment `e19e6af8-fb26-460a-b13f-c6a2f2ebfd8a`).
9. **Cabeçalho compacto ao rolar — concluído em produção:** correção aprovada pelo usuário no preview/celular, integrada à `main` pelo PR #8 e publicada com sucesso na Central principal. Deployment registrado na seção 4.
10. Manter `web/sw.js` na raiz: ele é necessário para a instalação.
11. **Cotação — reorganização em validação:** fluxo em quatro etapas no branch `reorganiza-cotacao`; última rodada compactou os produtos no comprador e no portal, e padronizou o retorno contextual no CSS compartilhado, Cotação, portal do fornecedor e perfil do Gestor. Preview atualizado e publicado: `https://71a86d6a.central-preview-dgz.pages.dev` (deployment `71a86d6a-567e-4317-af01-d6ba706f4f83`, status `success`). Aguardando teste manual do usuário. Não houve alteração no banco, migrations, RLS ou produção.

### Decisões de interface aprovadas

- Botão compacto com ícone de casa/início, próximo ao botão de tema, levando à Central: implementado no Gestor e na Cotação, testado no preview pelo usuário e aprovado.
- Cabeçalho reduz a altura e o tamanho do título ao rolar mais de 40 px; retorna ao tamanho normal ao voltar ao topo. O estado compacto usa as classes CSS existentes `.topbar.compact`; a lógica comum fica em `gvAtivarCabecalhoCompacto(alvo)` no `gv.js`, com o elemento de rolagem correto em cada app.

### Concluído nesta atualização

- Testes no celular confirmados pelo usuário: Central (acesso/login e cartões), troca de tema, saída da conta, instalação da Central no Android e abertura do Gestor e da Cotação pela Central.
- Cotação: senhas definidas para as 13 empresas importadas.
- Cadastros: CNPJs preenchidos para os 24 fornecedores antigos que estavam sem essa informação.

## 4. Concluído recentemente

- **30/12/2026 — Acordeão exclusivo por produto:** solicitado pelo usuário: ao sair de um produto e abrir outro, o cartão anterior deve fechar automaticamente. Implementado tanto na etapa Preços do comprador quanto no portal do fornecedor: somente um produto pode permanecer expandido por vez. Os detalhes internos de observação/validade não fecham indevidamente o produto externo. Scripts inline dos dois arquivos passaram na verificação de sintaxe. Preview pendente de atualização; sem alteração de banco, migrations, RLS ou produção.

- **30/12/2026 — Segunda rodada da Cotação (preview pendente):** após o feedback do usuário, os produtos do comprador foram convertidos em linhas expansíveis compactas, com nome, categoria e status no resumo; preço e quantidade ficam lado a lado, marca e embalagem na segunda linha e observação em área secundária. A lista de produtos é separada visualmente por categoria. No portal do fornecedor, todos os produtos começam recolhidos; ao abrir um, os campos essenciais aparecem em grade compacta e observação/validade ficam em seção secundária. O status resumido acompanha preço ou “Não tem”. O botão contextual de retorno recebeu padrão compartilhado em `web/assets/gv.css`; aplicado na Cotação, no portal do fornecedor e no perfil do Gestor (retorno identificado como “Fornecedores”). O botão de casa continua separado e leva à Central. Referências consultadas nesta rodada: [Android — Touch target size](https://support.google.com/accessibility/android/answer/7101858) e [Android Developers — App accessibility](https://developer.android.com/guide/topics/ui/accessibility/apps) (alvos de toque de 48 dp); [Apple HIG — Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars) (retorno hierárquico consistente e não confundir voltar/fechar); [NN/G — Reduce cognitive load in forms](https://www.nngroup.com/articles/4-principles-reduce-cognitive-load/) (revelação progressiva de campos). Decisão: manter todos os produtos em resumos compactos por padrão, abrir somente o item em edição e preservar os campos atuais e o contrato de gravação existente. Verificações automatizadas: sintaxe dos scripts inline da Cotação e do portal aprovada; referências a IDs conferidas; CSS com chaves balanceadas e sem escapes literais de nova linha. O Gestor também passou na verificação sintática após retirar a declaração de import do teste estático. **Ainda não houve teste visual/funcional no navegador ou celular.** Preview implantado com sucesso em `https://71a86d6a.central-preview-dgz.pages.dev`, deployment `71a86d6a-567e-4317-af01-d6ba706f4f83`. Nenhuma alteração de banco, migrations, RLS ou produção.

- **30/12/2026 — Diretrizes de qualidade visual e navegação (aprovadas como regra permanente):** o usuário reforçou que todos os aplicativos devem ter acabamento profissional de nível sênior e evitar aparência genérica/de template de IA. Registrar pesquisa de referências reais antes de mudanças, sem copiar padrões cegamente; priorizar hierarquia, compactação adequada, alinhamento, consistência, acessibilidade e identidade própria. Para produtos: agrupar por categoria, usar apresentação compacta, nome em destaque, preço e quantidade próximos, marca/embalagem bem distribuídas e detalhes secundários recolhidos. No portal, mostrar resumo e expandir apenas o produto em edição. Para navegação: diferenciar “Voltar” contextual de “Ir para a Central” (ícone de casa), com destinos previsíveis e consistentes em todos os aplicativos. O usuário identificou no preview da Cotação que a apresentação atual dos produtos ainda está alta/desorganizada; portanto, essa parte não está aprovada e precisa ser redesenhada antes de produção. Nenhuma alteração de código foi feita nesta atualização; somente esta continuidade foi atualizada.

- **30/12/2026 — Cotação (em validação, não publicada):** criada a branch `reorganiza-cotacao` e reorganizada a tela do comprador. A cotação agora está dividida em quatro etapas internas: Preparação (nome/data, fornecedores e produtos), Preços (seleção do fornecedor, preenchimento e link do portal), Comparação (tabela lado a lado com aviso para conferir marca, quantidade e embalagem) e Pedidos (itens agrupados por fornecedor, com aviso de revisão). A lista inicial passou a exibir cartões com data, quantidade de produtos e respostas recebidas. A aba “Empresas” foi renomeada para “Fornecedores”. No portal do fornecedor, cada produto pode ser expandido para mostrar os campos, reduzindo a quantidade de formulários abertos ao mesmo tempo; os campos existentes foram preservados. Nenhuma alteração em banco, migrations, RLS ou dados. Preview atualizado no projeto `central-preview`: `https://3fd67c2f.central-preview-dgz.pages.dev`, deployment `3fd67c2f-7508-4434-9ec7-c97ea86baa14`, status `success`. Scripts inline verificados sintaticamente e IDs conferidos, sem erro detectado. **Não integrar à `main` nem publicar em produção antes do teste e autorização do usuário.**
  - Referências consultadas antes da edição: [Google Android Developers — Navigation bar](https://developer.android.com/develop/ui/compose/components/navigation-bar) (3–5 destinos principais, consistentes); [Apple HIG — Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars) (navegação entre áreas principais, não ações); [Apple HIG — Lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables) (listas para hierarquia e tabelas para comparação estruturada); [Apple HIG — Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars) (ações agrupadas e sem excesso); [Nielsen Norman Group — Progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/) (revelar campos secundários quando necessários). Decisão: manter Cotações, Modelos e Fornecedores como áreas principais; dividir o trabalho dentro da cotação em quatro etapas para evitar uma página longa; no portal, recolher os detalhes de cada produto até o fornecedor tocar nele.

- **30/12/2026:** corrigida a ativação do cabeçalho compacto. Diagnóstico: o CSS `.topbar.compact` continuava presente, mas a Cotação não registrava evento de rolagem; no Gestor havia um listener local separado. A lógica foi centralizada em `gvAtivarCabecalhoCompacto(alvo)` no arquivo compartilhado `web/assets/gv.js`. O Gestor aponta para seu contêiner real (`#view`); a Cotação aponta para a rolagem da página (`window`). O listener local antigo foi removido, sem duplicar CSS nem acrescentar regras visuais. O usuário confirmou que funcionou no preview/celular. Integrado à `main` pelo [PR #8](https://github.com/AFSKY001/gestor-de-visitas/pull/8), commit squash `7af3a16bd209758c6fc236054ceb072279f82afa`. Publicado na Central principal: deployment `c80336e4-3b3b-460d-9551-a91d86dc07e5`, status `success`, endereço `https://central-de-aplicativos-5c2.pages.dev`.
  - Referências consultadas: [Google Material Design — Top App Bars](https://github.com/material-components/material-components-android/blob/master/docs/components/TopAppBar.md) (app bars flexíveis podem colapsar em barras compactas); [MDN — Element: scroll event](https://developer.mozilla.org/en-US/docs/Web/API/Element/scroll_event) (o evento deve ser ligado ao elemento que efetivamente rola); [Apple HIG — Scroll views](https://developer.apple.com/design/human-interface-guidelines/scroll-views) (separação visual entre barras e conteúdo rolável).
- **30/12/2026:** implementado o botão de início com ícone de casa no topo do Gestor e da Cotação, próximo ao botão de tema. Substitui o retorno textual/seta e leva à Central (`/`). Estilo compartilhado em `web/assets/gv.css`, área de toque de 48×48 px, rótulo acessível `aria-label="Ir para a Central"`, título e SVG decorativo. Preview publicado e testado pelo usuário no celular; aprovado visualmente nos dois aplicativos. Integrado à `main` pelo PR [#7](https://github.com/AFSKY001/gestor-de-visitas/pull/7), commit `5d7ac0561d7213319af7d2f044d356841c6592ee`. Publicado na produção Cloudflare Pages: deployment `e19e6af8-fb26-460a-b13f-c6a2f2ebfd8a`, status `success`, commit `5d7ac0561d7213319af7d2f044d356841c6592ee`, endereço principal `https://central-de-aplicativos-5c2.pages.dev`.
  - Referências consultadas antes da edição: [Android Developers — IconButton](https://developer.android.com/reference/kotlin/androidx/compose/material3/IconButton.composable), [Apple HIG — Icons](https://developer.apple.com/design/human-interface-guidelines/icons), [Apple HIG — Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons). Decisão: metáfora familiar de casa, ícone vetorial simples e consistente, rótulo acessível, alvo de toque de 48 px.

- **30/12/2026:** conforme confirmação do usuário, testados no celular: acesso à Central, login e cartões, troca de tema e saída da conta, instalação da Central no Android e abertura do Gestor e da Cotação pelos cartões da Central. Também foram definidas as senhas das 13 empresas importadas na Cotação e preenchidos os CNPJs dos 24 fornecedores antigos pendentes. Permanecem pendentes os testes de Backup, Administração, página do fornecedor, permissões/saída pela Central e demais fluxos do Gestor listados na seção 3.
- **30/12/2026:** criado o projeto Cloudflare Pages `central-de-aplicativos` e publicada a Central na raiz com endereço principal `https://central-de-aplicativos-5c2.pages.dev`. Deployment `78a1bfe7-623a-41b2-9691-165b7e13a639`, status `success`, branch `main`, commit `3b0eb393199c8a1e571b6f00eff5fe04be7f7c01`. O projeto anterior `gestor-de-visitas` foi mantido; Novo-Supertudo permanece fora da Central. A Central lista somente Gestor de Visitas e Cotação conforme cadastro de aplicativos/acessos no Supabase.
- **30/12/2026:** pedidos de fornecedor e lembretes pessoais em aberto continuam visíveis depois da data prevista, identificados como atrasados no Hoje e na lista de Pedidos. Concluir um item não afeta os demais. Implementado em `web/gestor/index.html` e `web/gestor/logica.mjs`; testes específicos adicionados em `tests/logica.test.mjs` e verificação funcional da lógica executada no ambiente da sessão. Publicado na produção Cloudflare Pages: deployment `5a211c4d-0443-484d-9a7c-7e0b7a071b38`, status `success`, commit `de02b14d1897319a4c472a01393b83f3ffc46a6c`. Falta teste manual no celular com dados reais do usuário.
- **30/12/2026 (noite):** Central instalável: manifesto na raiz, ícones PNG 192/512, Service Worker de rede (sem cache) em `web/sw.js`. Commit `22d3872` publicado na produção (deployment `591d000b-b423-4a80-acbc-328e112f8c00`, status success).
- **30/12/2026 (tarde):** padrão visual comum integrado à `main` e publicado (deployment `23e1d622-fa29-4d27-992a-e4c925787923`, commit `8d21c50`). Menu inferior do Gestor igual à cotação (pulso removido). Projeto Supabase renomeado para `Alisson App`; cards no banco conferidos.
- **30/12/2026:** Gestor e Central na mesma aplicação: Central na raiz, Gestor em `/gestor/` sem login próprio, verificação de acesso por `acessos_apps`. Publicado na produção.
- **30/12/2026:** links dos cards atualizados no banco (`gestor-visitas` → `/gestor/`, `cotacao` → `/central/cotacao/`).
- **30/12/2026:** Gestor sem menu lateral e sem botão Sair; botão `← Central`; cotação com o mesmo menu inferior.
- **30/12/2026:** correções de carregamento do Gestor (remoção do Service Worker próprio; verificação de acesso fora do callback; referência a botão removido que quebrava a renderização).
- **30/12/2026:** padrão visual comum (`/assets/gv.css` e `/assets/gv.js`) aplicado à Central, Gestor, cotação, administração, backup e página do fornecedor. Em preview, aguardando teste.
- **Fases do Gestor já publicadas (antes de 30/12):** cadastro de fornecedores com CNPJ e prevenção de duplicidade; vínculos explícitos entre pedidos, visitas e entregas; registro de pedidos pelo site; frequência e pedidos do dia; relatórios e exportações; testes automatizados de lógica (`tests/logica.test.mjs`, 14 testes aprovados em Node no Android).
