# Continuidade — Gestor de Visitas

Este arquivo registra o que já foi feito, o que falta e serve de referência técnica para quem continuar o desenvolvimento (inclusive uma futura sessão do Claude Code).

## Status atual

- **Fase 1 — Fundação:** concluída. Autenticação por e-mail/senha (Supabase Auth), banco Postgres com RLS, tema claro/escuro, layout responsivo.
- **Fase 2 — Fornecedores:** concluída. Cadastro (nome + razão social) em bottom sheet, busca por nome/razão social, perfil do fornecedor com histórico (placeholder), ativar/desativar sem perder o registro.
- **Fases 3 a 7:** ainda não iniciadas (contatos/visitas, rotina, inteligência/NORA, relatórios, consolidação).

## Infraestrutura

- **Repositório:** https://github.com/AFSKY001/gestor-de-visitas
  - `prototype/gestor-de-visitas.html` — protótipo visual (dados de demonstração, só funciona dentro do Claude).
  - `web/index.html` — versão real, conectada ao Supabase. É o arquivo publicado em produção.
- **Banco de dados:** Supabase, projeto `gestor-de-visitas` (plano gratuito), tabela `fornecedores` com RLS por `user_id`.
- **Hospedagem:** Cloudflare Pages, projeto conectado ao GitHub (branch `main`, diretório raiz `web/`). Todo push em `web/index.html` publica automaticamente em:
  **https://gestor-de-visitas-bor.pages.dev**

## Como testar

1. Abrir a URL acima no Chrome do celular (não funciona dentro do visualizador do Claude, que bloqueia chamadas externas).
2. Criar uma conta pelo próprio formulário (e-mail/senha).
3. Cadastrar um fornecedor e verificar se aparece na lista e no perfil.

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
