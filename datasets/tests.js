// Lists the tests; clicking one shows only that test and renders only its math.
(function () {
  const main = document.querySelector('main');
  if (!main) return;

  // title always goes first, then the line and the "Below are the tests..." heading
  const h1 = main.querySelector('h1');
  if (h1) main.prepend(h1);
  const intro = [...main.querySelectorAll('h1 ~ *, h2, h4, p')]
    .find(e => /Below are the tests/i.test(e.textContent) && !e.querySelector('h3'));

  // wrap each test (an <h3> and everything after it up to the next <h3>) in its own hidden box,
  // wherever the <h3> sits inside <main>
  const tests = [];
  for (const h3 of main.querySelectorAll('h3')) {
    const box = document.createElement('section');
    box.id = h3.textContent.trim().replace(/\s+/g, '-');
    box.style.display = 'none';
    h3.before(box);
    let node = h3;
    while (node && node.nodeName !== 'H3' || node === h3) {
      const next = node.nextSibling;
      box.appendChild(node);
      node = next;
      if (!node) break;
    }
    tests.push({ box, name: h3.textContent.trim(), rendered: false });
  }
  if (!tests.length) return;

  // keep everything as wide as the page, and let a math line that's too wide scroll sideways
  const css = document.createElement('style');
  css.textContent =
    'main section { width: 100%; min-width: 0; }' +
    'main h1 { white-space: normal !important; max-width: 100% !important; overflow-wrap: anywhere; }' +
    'main section, main section * { max-width: 100% !important; box-sizing: border-box; }' +
    'main section p { overflow-x: auto; overflow-y: hidden; }' +
    'main section mjx-container { max-width: 100%; overflow-x: auto; overflow-y: hidden; }' +
    'main section mjx-container:not([display]) { display: inline-block; vertical-align: middle; }';
  document.head.appendChild(css);

  // list of tests right above the first test, hidden while a test is open
  const menu = document.createElement('ul');
  for (const t of tests) {
    const li = document.createElement('li');
    li.innerHTML = `<a href="#${t.box.id}">${t.name}</a>`;
    menu.appendChild(li);
  }
  tests[0].box.before(menu);

  function show() {
    const t = tests.find(x => '#' + x.box.id === decodeURIComponent(location.hash));
    tests.forEach(x => x.box.style.display = x === t ? '' : 'none');
    menu.style.display = t ? 'none' : '';
    if (intro) intro.style.display = t ? 'none' : '';
    if (t && !t.rendered) {
      t.rendered = true;
      MathJax.startup.promise.then(() => MathJax.typesetPromise([t.box]));
    }
    scrollTo(0, 0);
  }

  window.addEventListener('hashchange', show);
  show();
})();