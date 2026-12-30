/* Padrão comum dos apps: tema claro/escuro (a escolha fica salva em "gv-theme").
   Carregar este arquivo no <head>, antes do CSS, para o tema já valer na primeira tela. */
(function () {
  try { var t = localStorage.getItem('gv-theme'); if (t) document.documentElement.setAttribute('data-theme', t); } catch (e) {}
})();
function gvAlternarTema() {
  var proximo = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', proximo);
  try { localStorage.setItem('gv-theme', proximo); } catch (e) {}
}
