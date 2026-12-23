try { if (localStorage.getItem('techno-nc:dys')) document.documentElement.dataset.dys = ''; } catch (e) {}
// Au clavier, un bouton qui disparaît emportait le curseur en haut de la page. On le rend
// au bouton qui a pris sa place, au plus près.
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('button');
  if (!b || document.activeElement !== b) return;
  var vus = function (z) { return [].filter.call(z.querySelectorAll('button'), function (x) { return !x.disabled && x.offsetParent; }); };
  var zones = [], z = b.parentElement;
  for (; z && z !== document.documentElement; z = z.parentElement) zones.push([z, vus(z).indexOf(b)]);
  setTimeout(function () {
    if (document.activeElement && document.activeElement !== document.body) return;
    for (var i = 0; i < zones.length; i++) {
      var l = zones[i][0].isConnected ? vus(zones[i][0]) : [];
      if (l.length) { l[Math.min(zones[i][1], l.length - 1)].focus({ preventScroll: true }); return; }
    }
  }, 0);
}, true);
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
