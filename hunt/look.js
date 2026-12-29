// The parts around every question: the top of the page, the comment box, the CSS, and the script that notes how the page is used.
export const HEAD = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
    <script type="text/javascript">
    (function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(window, document, "clarity", "script", "zp42njd3bg");
</script>
    <!-- Privacy-friendly analytics by Plausible -->
<script async src="https://plausible.canine.tools/js/pa-C_YkA0wsQbnwdcupWAgKJ.js"></script>
<script>
  window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};
  plausible.init()
</script>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{TITLE}</title>
  <link rel="stylesheet" href="/style.css">
  <link rel="stylesheet" href="/postcards/postcards.css">
  <link rel="preconnect" href="https://fonts.bunny.net">
  <link href="https://fonts.bunny.net/css?family=alike:400" rel="stylesheet">
  <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🥟</text></svg>">
</head>
<body>
  <header>
    <h1>{TITLE}</h1>
    <p>{SUB}</p>
  </header>
  `;

export const COMMENTS = `<section id="comments" data-page="{ID}">
  <h2>Comments</h2>
  <p id="comment-status"></p>
  <div id="comment-list"></div>

  <form method="post" action="https://dumplingcomments.jhxaybzc.workers.dev/comments">
    <input type="hidden" name="page" value="{ID}">
    <input type="hidden" name="return" value="">
    <p>
      <label for="c-name">Name (optional)</label><br>
      <input id="c-name" name="name" maxlength="40">
    </p>
    <p>
      <label for="c-body">Comment</label><br>
      <textarea id="c-body" name="body" rows="5" maxlength="2000" required></textarea>
    </p>
    <p hidden>
      <label>Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label>
    </p>
    <p><button type="submit">Post</button></p>
  </form>
</section>

<script>
(function () {
  var api = "https://dumplingcomments.jhxaybzc.workers.dev/comments";
  var box = document.getElementById("comments");
  var page = box.dataset.page;
  box.querySelector('input[name="return"]').value = location.href.split("#")[0].split("?")[0];

  var messages = {
    sent: "Thanks for commenting!",
    slow: "You're posting a lot. Please wait a few minutes.",
    error: "Something was wrong with that comment. Please try again."
  };
  var status = new URLSearchParams(location.search).get("comment");
  if (messages[status]) document.getElementById("comment-status").textContent = messages[status];

  fetch(api + "?page=" + encodeURIComponent(page))
    .then(function (r) { return r.json(); })
    .then(function (comments) {
      var list = document.getElementById("comment-list");
      if (!comments.length) { list.textContent = "No comments yet."; return; }
      comments.forEach(function (c) {
        var div = document.createElement("div");
        div.className = "comment";
        var who = document.createElement("p");
        var b = document.createElement("b");
        b.textContent = c.name;
        who.appendChild(b);
        who.appendChild(document.createTextNode(" " + new Date(c.created * 1000).toISOString().slice(0, 10)));
        var text = document.createElement("p");
        text.textContent = c.body;
        text.style.whiteSpace = "pre-wrap";
        div.appendChild(who);
        div.appendChild(text);
        list.appendChild(div);
      });
    })
    .catch(function () {
      document.getElementById("comment-list").textContent = "Couldn't load comments.";
    });
})();
</script>
    `;

export const CSS = `main { max-width: 900px; margin: 0 auto; padding: 0 16px; }
main img { max-width: 100%; height: auto; }
main ol { display: inline-block; text-align: left; }
.big { font-family: monospace; font-size: 1.6em; }
.cards { margin: 0 auto; border-collapse: collapse; text-align: left; }
.cards th, .cards td { border: 1px solid #75715e; padding: 6px 10px; }
`;

export const CLIENT = `// Notes how the page was used and sends it to the hunt. The start page tells players about this.
(function () {
  var step = Number(document.currentScript.dataset.step), s;
  function reset() { s = { step: step, active: 0, away: 0, copies: 0, moves: 0, strokes: 0, straight: 0, jumps: 0, input: 0 }; }
  reset();
  function send() { if (navigator.webdriver) s.bot = 1; navigator.sendBeacon("/postcards/log", JSON.stringify(s)); reset(); }
  setTimeout(send, 1500);
  setInterval(function () { if (!document.hidden) s.active++; }, 1000);
  document.addEventListener("visibilitychange", function () { if (document.hidden) { if (!leaving) s.away++; endStroke(); send(); } });
  document.addEventListener("copy", function () { s.copies++; });
  document.addEventListener("submit", function (e) { if (e.target.closest("main")) { endStroke(); send(); } });
  ["keydown", "wheel", "touchstart", "scroll"].forEach(function (n) { addEventListener(n, function () { s.input++; }, { passive: true }); });
  addEventListener("beforeunload", function () { leaving = true; });
  addEventListener("pageshow", function () { leaving = false; });
  var stroke = [], last = null, since = 0, clicked = false, leaving = false;
  // One stroke is a mouse movement with no pause in it. Hands curve and change speed.
  function endStroke() {
    var p = stroke, path = 0, v = []; stroke = [];
    if (p.length < 6) return;
    for (var i = 1; i < p.length; i++) { var d = Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y); path += d; v.push(d / Math.max(1, p[i].t - p[i - 1].t)); }
    if (path < 80) return;
    var ends = Math.hypot(p[p.length - 1].x - p[0].x, p[p.length - 1].y - p[0].y);
    var m = v.reduce(function (a, b) { return a + b; }) / v.length;
    var sd = Math.sqrt(v.reduce(function (a, b) { return a + (b - m) * (b - m); }, 0) / v.length);
    s.strokes++;
    if (ends / path > 0.998 && sd / m < 0.5) s.straight++;
  }
  addEventListener("mousemove", function (e) {
    if (last && e.timeStamp - last > 120) endStroke();
    last = e.timeStamp; s.moves++; since++; stroke.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
  }, { passive: true });
  addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse" && !clicked && since < 3) s.jumps++; clicked = true; s.input++; }, { passive: true });
})();
`;

