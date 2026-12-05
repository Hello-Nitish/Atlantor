// Runs before first paint (blocking, same-origin). Marks the page as "motion capable" so CSS can set
// initial hidden states ONLY when the motion engine will actually run. No JS or reduced motion = plain visible page.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('motion');
