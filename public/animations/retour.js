try { if (localStorage.getItem('techno-nc:dys')) document.documentElement.dataset.dys = ''; } catch (e) {}
// Une animation ouverte depuis une activité ramène à cette activité, pas à la liste.
(function () {
  var a = document.querySelector('header a'), d = document.referrer;
  if (!a || !d) return;
  var u = new URL(d);
  if (u.origin === location.origin && /\/20\d\d\/seq\d+\/s\d-a\d+-\deme\/?$/.test(u.pathname)) {
    a.href = u.pathname;
    a.textContent = '← Retour à mon activité';
  }
})();
