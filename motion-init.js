// Runs before first paint (blocking, same-origin). Marks the page as "motion capable" so CSS can set
// initial hidden states ONLY when the motion engine will actually run. No JS or reduced motion = plain visible page.
// Safety net: if the motion bundle has not started within 2.5 s (slow network, blocked script), drop back to the
// plain visible page instead of leaving hidden content on screen. motion.js then sees no .motion and stays off.
(function () {
  var root = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.classList.add('motion');
  setTimeout(function () { if (!root.hasAttribute('data-motion-on')) root.classList.remove('motion'); }, 2500);
})();
