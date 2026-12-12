// Shows a list of tests; clicking one shows only that test and renders only its math.
(function () {
  const main = document.querySelector('main');

  // wrap each test (an <h3> and everything up to the next <h3>) in its own hidden box
  const tests = [];
  let cur = null;
  for (const node of [...main.childNodes]) {
    if (node.nodeName === 'H3') {
      cur = document.createElement('section');
      cur.id = node.textContent.trim().replace(/\s+/g, '-');
      cur.style.display = 'none';
      node.before(cur);
      tests.push({ box: cur, name: node.textContent.trim(), rendered: false });
    }
    if (cur) cur.appendChild(node);
  }

  // list of tests at the top
  const menu = document.createElement('ul');
  for (const t of tests) {
    const li = document.createElement('li');
    li.innerHTML = `<a href="#${t.box.id}">${t.name}</a>`;
    menu.appendChild(li);
  }
  const back = document.createElement('p');
  back.innerHTML = '<a href="#">&larr; All tests</a>';
  const h1 = main.querySelector('h1');
  if (h1) h1.after(menu, back); else main.prepend(menu, back);

  function show() {
    const t = tests.find(x => '#' + x.box.id === decodeURIComponent(location.hash));
    tests.forEach(x => x.box.style.display = x === t ? '' : 'none');
    menu.style.display = t ? 'none' : '';
    back.style.display = t ? '' : 'none';
    if (t && !t.rendered) {
      t.rendered = true;
      MathJax.startup.promise.then(() => MathJax.typesetPromise([t.box]));
    }
    scrollTo(0, 0);
  }

  window.addEventListener('hashchange', show);
  show();
})();
