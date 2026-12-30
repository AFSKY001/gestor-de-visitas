/* Padrão comum dos apps: tema claro/escuro (a escolha fica salva em "gv-theme").
   Carregar este arquivo no <head>, antes do CSS, para o tema já valer na primeira tela. */
(function () {
  try { var t = localStorage.getItem('gv-theme'); if (t) document.documentElement.setAttribute('data-theme', t); } catch (e) {}
})();
function gvAtivarCabecalhoCompacto(alvo) {
  var cabecalho = document.querySelector('.topbar');
  if (!cabecalho || !alvo) return;
  var atualizar = function () {
    var posicao = alvo === window ? window.scrollY : alvo.scrollTop;
    cabecalho.classList.toggle('compact', posicao > 40);
  };
  alvo.addEventListener('scroll', atualizar, { passive: true });
  atualizar();
}
function gvAlternarTema() {
  var proximo = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', proximo);
  try { localStorage.setItem('gv-theme', proximo); } catch (e) {}
}
