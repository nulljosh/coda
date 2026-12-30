// Landing page: the round you can play in the hero, the poster wall behind it, and the fade-ups. The drive-in in the footer (footer-scene.js) uses codaRound too.
var CODA_ART = 'https://image.tmdb.org/t/p/';

// Runs quotes in `root`. A line is [quote, options, answer, art, kind]. on(name, right, line) hears 'ask' and 'pick'. Loops for as long as they play.
function codaRound(root, lines, on) {
  var $ = function (n) { return root.querySelector('[data-' + n + ']'); };
  var btns = [].slice.call($('opts').children), at = -1, streak = 0, open = false, line;
  function label(b, t) { (b.querySelector('[data-label]') || b).textContent = t; }
  function ask(focus) {
    line = lines[at = (at + 1) % lines.length]; open = true;
    $('quote').textContent = '\u201C' + line[0] + '\u201D'; $('next').hidden = true;
    var o = line[1].slice(); for (var i = o.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = o[i]; o[i] = o[j]; o[j] = t; }
    btns.forEach(function (b, i) { label(b, b.answer = o[i]); b.classList.remove('right', 'wrong'); b.removeAttribute('aria-disabled'); });
    on('ask', false, line);
    if (focus) btns[0].focus({ preventScroll: true });
  }
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      if (!open) return; open = false;
      var right = b.answer === line[2]; streak = right ? streak + 1 : 0;
      btns.forEach(function (x) { x.setAttribute('aria-disabled', 'true'); if (x.answer === line[2]) x.classList.add('right'); });
      if (!right) b.classList.add('wrong');
      $('next').hidden = false;
      $('status').textContent = (right ? (streak > 2 ? streak + ' in a row. ' : 'Right. ') : 'Not this time. ') + 'It\u2019s ' + line[2] + '.';
      if ($('streak')) $('streak').textContent = streak;
      on('pick', right, line);
    });
  });
  $('next').addEventListener('click', function () { ask(true); });
  ask(false);
}

(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lines = [
    ["I'm gonna make him an offer he can't refuse.", ['The Godfather', 'Goodfellas', 'Scarface', 'Casino'], 'The Godfather', 0, 'Movie'],
    ['Is this the real life? Is this just fantasy?', ['Queen', 'The Eagles', 'Led Zeppelin', 'Pink Floyd'], 'Queen', 0, 'Song'],
    ["You're gonna need a bigger boat.", ['Jaws', 'The Perfect Storm', 'Deep Blue Sea', 'Titanic'], 'Jaws', 0, 'Movie'],
    ['Thank you so much-a for playing my game!', ['God of War Ragnar\u00F6k', 'Riven', 'Final Fantasy II', 'Super Mario 64'], 'Super Mario 64', 0, 'Game'],
    ["That's what she said.", ['The Office', 'Parks and Recreation', 'Community', '30 Rock'], 'The Office', 0, 'Show'],
    ['There was no possibility of taking a walk that day.', ['Jane Eyre', 'The Mysterious Island', 'The Count of Monte Cristo', 'Little Women'], 'Jane Eyre', 0, 'Book'],
    ['Houston, we have a problem.', ['Gravity', 'Apollo 13', 'The Martian', 'Interstellar'], 'Apollo 13', 0, 'Movie'],
    ['Hello darkness, my old friend.', ['Simon & Garfunkel', 'Bob Dylan', 'The Byrds', 'Crosby, Stills & Nash'], 'Simon & Garfunkel', 0, 'Song']
  ];
  var genre = document.querySelector('[data-genre]'), status = document.querySelector('#round [data-status]');
  codaRound(document.getElementById('round'), lines, function (what, right, line) {
    if (what === 'ask') { genre.textContent = line[4]; status.textContent = 'Pick one.'; }
  });

  // The wall: posters the game uses, each column doubled so the drift loops.
  var P = ['3bhkrj58Vtu7enYsRolD1fZdja1', '6FfCtAuVAW8XJjZ7eWeLibRLWTw', 'lxM6kqilAdpdhqUl2biYp5frUxE', 'lGCEKlJo2CnWydQj7aamY7s1S7Q', 'qvktm0BHcnmDpul4Hz01GIazWPr', '9xjZS2rlVxm8SFx8kPC3aIGCOYQ', 'uXDfjJbdP4ijW5hWSBrPrlKpxab', 'Cw4hIUIAmSYfK9QfaUW5igp9La', 'uCC3j4pV9eOZwzDUWp2ilbcTf1f', 'lABvGN7fDk5ifnwZoxij6G96t2w', 'tVeKscCm2fY1xDXZk8PgnZ87h9S', 'ekstpH614fwDX8DUln1a2Opz0N8', 'xUuHj3CgmZQ9P2cMaqQs4J0d4Zc', 'uAR0AWqhQL1hQa69UDEbb2rE5Wx', 'vN5B5WgYscRGcQpVhHl6p9DDTP0', 'eHuGQ10FUzK1mdOY69wF5pGgEf5', 'kKZnljlSpvkg42QAKeOIBhAQGgy', 'qJ2tW6WMUDux911r6m7haRef0WH', 'lNz2Ow0wGCAvzckW7EOjE03KcYv', 'hVIKyTK13AvOGv7ICmJjK44DTzp', 'lHlnxKL5GbgRibyRFI7n1Ey850i'];
  var wall = document.getElementById('wall'), cols = innerWidth < 760 ? 4 : 7, per = 6;
  for (var c = 0; c < cols; c++) {
    var html = '';
    for (var i = 0; i < per; i++) html += '<img src="' + CODA_ART + 'w342/' + P[(c * 3 + i * 4) % P.length] + '.jpg" alt="" loading="lazy" decoding="async">';
    var col = document.createElement('div'); col.innerHTML = html + html; wall.appendChild(col);
  }

  var items = [].slice.call(document.querySelectorAll('.reveal'));
  if (still || !('IntersectionObserver' in window)) return items.forEach(function (e) { e.classList.add('in'); });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach(function (e) { io.observe(e); });
})();
