{
const G = window.GYM, $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const cls = Object.fromEntries(G.classes.map(c => [c.id, c]));
const mins = t => +t.slice(0, 2) * 60 + +t.slice(3), clock = t => { const h = +t.slice(0, 2); return (h % 12 || 12) + ':' + t.slice(3) + (h < 12 ? ' am' : ' pm'); };
const now = () => { const d = new Date(); return { d: d.getDay(), m: d.getHours() * 60 + d.getMinutes() }; };
const wa = text => 'https://wa.me/' + G.whatsapp + (text ? '?text=' + encodeURIComponent(text) : '');

/* saved in this browser; falls back to memory */
const mem = {}, load = (k, d) => { try { return JSON.parse(localStorage.getItem('gym-' + k)) ?? d; } catch { return mem[k] ?? d; } };
const save = (k, v) => { mem[k] = v; try { localStorage.setItem('gym-' + k, JSON.stringify(v)); } catch {} };
let bookings = load('bookings', []), prices = load('prices', {});
const price = p => prices[p.id] ?? p.price;

/* ---- texts from config.js ---- */
document.querySelectorAll('[data-g]').forEach(e => e.textContent = G[e.dataset.g]);
$('headline').innerHTML = G.hero.map(l => l.map(x => `<span>${esc(x)}</span>`).join(' ')).map(l => `<span class="l">${l}</span>`).join(' ');
for (const k of ['bigBoxer', 'bigCoach']) $(k).innerHTML = G[k].map(x => `<span>${esc(x)}</span>`).join('');
$('tel').href = 'tel:' + G.phone.replace(/[^\d+]/g, ''); if (G.email) { $('mail').href = 'mailto:' + G.email; $('mail').textContent = G.email; } else $('mail').remove();
$('map').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(G.name + ', ' + G.address);
$('dockWa').href = wa('Hi ' + G.name + ', I have a question.'); $('yr').textContent = new Date().getFullYear();
$('credit').textContent = G.credit.text; $('credit').href = G.credit.url;
$('faq').innerHTML = G.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');

/* ---- next class + open now ---- */
function coming(n = 1) { const t = now(), out = []; for (let i = 0; i < 8 && out.length < n; i++) { const d = (t.d + i) % 7; for (const [time, id] of G.timetable[d]) if ((i || mins(time) > t.m) && out.length < n) out.push({ d, time, id, i }); } return out; }
function status() {
  const x = coming()[0], t = now(), h = G.hours[t.d], on = h && t.m >= mins(h[0]) && t.m < mins(h[1]);
  if (x) { const c = cls[x.id]; $('next').innerHTML = `<span>Next class</span><b>${esc(c.name)}</b><span>${x.i === 0 ? 'today' : x.i === 1 ? 'tomorrow' : DAY[x.d]} at ${clock(x.time)}</span><a href="#book" data-book="${x.d}|${x.time}|${x.id}">Book this class</a>`; }
  $('open').textContent = on ? 'Open now until ' + clock(h[1]) : h && t.m < mins(h[0]) ? 'Opens today at ' + clock(h[0]) : 'Closed now';
  $('hours').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => `<tr class="${d === t.d ? 'now' : ''}"><th scope="row">${DAY[d]}</th><td>${G.hours[d] ? clock(G.hours[d][0]) + ' to ' + clock(G.hours[d][1]) : 'Closed'}</td></tr>`).join('');
}
status(); setInterval(status, 60000);

/* ---- plan your week ---- */
const pick = Object.assign({ goal: G.classes[0].id, days: 3, when: 'evening' }, load('pick', {})); if (!cls[pick.goal]) pick.goal = G.classes[0].id;
function mix(n) { const other = G.classes.filter(c => c.id !== pick.goal).map(c => c.id), rest = cls.mobility && pick.goal !== 'mobility' ? 'mobility' : other[0], alt = other.find(x => x !== rest) || rest; return [pick.goal, n > 3 ? alt : pick.goal, n < 4 ? alt : pick.goal, pick.goal, rest, alt].slice(0, n); }
const am = t => mins(t) < 720;
// tries every set of days: right time of day first, then the wanted classes, then rest days in between
function myWeek() {
  const want = mix(pick.days), open = [1, 2, 3, 4, 5, 6, 0].filter(d => G.timetable[d].length), n = Math.min(want.length, open.length), inTime = x => am(x[0]) === (pick.when === 'morning'); let top = null;
  const tryDays = (from, days) => {
    if (days.length < n) { for (let i = from; i < open.length; i++) tryDays(i + 1, [...days, open[i]]); return; }
    let score = 0; const left = want.slice(0, n);
    const list = days.map(d => { const s = G.timetable[d], good = s.filter(inTime), pool = good.length ? good : s; let x = null; for (const w of left) if ((x = pool.find(y => y[1] === w))) break; if (x) { left.splice(left.indexOf(x[1]), 1); score += 10; } else x = pool[0]; if (!good.length) score -= 12; return { d, time: x[0], id: x[1] }; });
    for (let i = 1; i < days.length; i++) if ((days[i] || 7) - (days[i - 1] || 7) > 1) score += 2;
    if (!top || score > top.score) top = { score, list };
  };
  tryDays(0, []); return top.list;
}
const best = () => G.plans.find(p => p.days >= pick.days) || G.plans[G.plans.length - 1];
function week() {
  save('pick', pick); const list = myWeek(), p = best();
  $('goals').innerHTML = G.classes.map(c => `<button type="button" id="goal-${c.id}" aria-pressed="${c.id === pick.goal}" data-goal="${c.id}">${esc(c.goal)}</button>`).join('');
  $('when').innerHTML = ['morning', 'evening'].map(w => `<button type="button" id="when-${w}" aria-pressed="${w === pick.when}" data-when="${w}">${w === 'morning' ? 'Mornings' : 'Evenings'}</button>`).join('');
  $('days').textContent = pick.days; $('less').disabled = pick.days < 2; $('more').disabled = pick.days > 5;
  $('plan').innerHTML = '<ul>' + list.map(x => `<li><img src="${esc(cls[x.id].photo)}" alt="" width="120" height="80"><span>${DAY[x.d]}</span><b>${esc(cls[x.id].name)}</b><span class="mut">${clock(x.time)}</span></li>`).join('') + `</ul><div class="sum"><span>Best fit: <b>${esc(p.name)}</b>, ${G.currency}${price(p)} a month</span><button type="button" class="btn" data-book="${list[0].d}|${list[0].time}|${list[0].id}" data-plan="${p.id}">Start with a free ${esc(cls[list[0].id].name.toLowerCase())} class</button></div>`;
}

/* ---- timetable ---- */
let day = coming()[0]?.d ?? 1, type = '';
function table() {
  const t = now();
  $('dayTabs').innerHTML = [1, 2, 3, 4, 5, 6, 0].filter(d => G.timetable[d].length).map(d => `<button type="button" id="day-${d}" aria-pressed="${d === day}" data-day="${d}">${d === t.d ? 'Today' : DAY[d].slice(0, 3)}</button>`).join('');
  $('types').innerHTML = [{ id: '', name: 'All classes' }, ...G.classes].map(c => `<button type="button" id="type-${c.id || 'all'}" aria-pressed="${c.id === type}" data-type="${c.id}">${esc(c.name)}</button>`).join('');
  const list = G.timetable[day].filter(x => !type || x[1] === type);
  $('slots').innerHTML = list.map(([time, id]) => { const c = cls[id], past = day === t.d && mins(time) <= t.m; return `<li class="${past ? 'past' : ''}"><span class="t">${clock(time)}</span><span class="d"><b>${esc(c.name)}</b> <span class="mut">${esc(c.coach)}, ${c.minutes} min, up to ${c.max} people</span></span>${past ? '<span class="mut">Finished</span>' : `<button type="button" class="btn line" data-book="${day}|${time}|${id}" aria-label="Book ${esc(c.name)} at ${clock(time)}">Book</button>`}</li>`; }).join('') || `<li class="none">No ${esc(cls[type]?.name || '')} class on ${DAY[day]}. Try another day.</li>`;
}

/* ---- classes, plans ---- */
$('classList').innerHTML = G.classes.map(c => `<article><button type="button" class="round" data-see="${c.id}" aria-label="See ${esc(c.name)} times"><img src="${esc(c.photo)}" alt="${esc(c.name)} class" width="600" height="400"></button><h3>${esc(c.name)}</h3><p>${esc(c.text)}</p><p class="gold">${c.minutes} minutes with ${esc(c.coach)}</p></article>`).join('');
{ const all = G.timetable.flat().length, coaches = new Set(G.classes.map(c => c.coach)).size, open = G.hours.filter(Boolean).length;
  $('facts').innerHTML = [[all, 'Classes a week'], [coaches, 'Coaches on the floor'], [Math.max(...G.classes.map(c => c.max)), 'People at most in a class'], [open, 'Days open a week']].map(([n, t]) => `<div><b>${n}</b>${t}</div>`).join(''); }
$('gallery').innerHTML = G.gallery.map(([src, t], i) => `<button type="button" data-pic="${i}" aria-label="Open photo: ${esc(t)}"><img src="${esc(src)}" alt="${esc(t)}" loading="lazy" width="600" height="400"></button>`).join('');
let pic = 0; const box = $('box'), showPic = i => { pic = (i + G.gallery.length) % G.gallery.length; $('boxImg').src = G.gallery[pic][0]; $('boxImg').alt = $('boxText').textContent = G.gallery[pic][1]; if (!box.open) box.showModal(); };
$('prev').onclick = () => showPic(pic - 1); $('nextPic').onclick = () => showPic(pic + 1); $('shut').onclick = () => box.close();
box.addEventListener('click', e => { if (e.target === box) box.close(); }); box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') showPic(pic - 1); if (e.key === 'ArrowRight') showPic(pic + 1); });
let term = 1;
function plans() {
  $('term').innerHTML = [[1, 'Pay monthly'], [3, `Pay for 3 months, save ${G.quarterDiscount}%`]].map(([n, t]) => `<button type="button" id="term-${n}" aria-pressed="${n === term}" data-term="${n}">${t}</button>`).join('');
  const f = n => Number.isInteger(n) ? n : n.toFixed(2);
  $('planList').innerHTML = G.plans.map((p, i) => { const full = price(p), total = Math.round(full * 3 * (100 - G.quarterDiscount)) / 100; return `<article class="${i === 1 ? 'hot' : ''}"><h3>${esc(p.name)}</h3><div class="price">${G.currency}${f(term === 1 ? full : total)} <small>${term === 1 ? 'a month' : 'for 3 months'}</small></div><p class="save">${term === 3 ? `You save ${G.currency}${f(Math.round((full * 3 - total) * 100) / 100)}` : ''}</p><ul>${p.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul><button type="button" class="btn" data-plan="${p.id}">Try it free first</button></article>`; }).join('');
}

/* ---- booking ---- */
const F = { day: $('fDay'), slot: $('fSlot'), plan: $('fPlan'), name: $('fName'), phone: $('fPhone'), note: $('fNote') };
function dateFor(d, time) { const t = new Date(), x = now(); let add = (d - x.d + 7) % 7; if (!add && time && mins(time) <= x.m) add = 7; t.setDate(t.getDate() + add); return t.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); }
F.day.innerHTML = [1, 2, 3, 4, 5, 6, 0].filter(d => G.timetable[d].length).map(d => `<option value="${d}">${DAY[d]}</option>`).join('');
F.plan.innerHTML = '<option value="">Not sure yet</option>' + G.plans.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
function slotList(v) { F.slot.innerHTML = G.timetable[+F.day.value].map(([t, id]) => `<option value="${t}|${id}">${clock(t)}, ${esc(cls[id].name)}</option>`).join(''); if (v) F.slot.value = v; show(); }
function show() { const [t, id] = F.slot.value.split('|'); $('picked').innerHTML = `${esc(cls[id].name)}<br>${dateFor(+F.day.value, t)}<br>${clock(t)}`; draft(); }
const draft = () => { try { sessionStorage.setItem('gym-draft', JSON.stringify(Object.fromEntries(Object.entries(F).map(([k, e]) => [k, e.value])))); } catch {} };
{ let d = {}; try { d = JSON.parse(sessionStorage.getItem('gym-draft')) || {}; } catch {} const x = coming()[0]; F.day.value = d.day || x?.d; if (!F.day.value) F.day.selectedIndex = 0; slotList(d.slot || (x && x.time + '|' + x.id)); if (!F.slot.value) { F.slot.selectedIndex = 0; show(); } for (const k of ['plan', 'name', 'phone', 'note']) if (d[k]) F[k].value = d[k]; }
F.day.addEventListener('change', () => slotList()); F.slot.addEventListener('change', show); $('form').addEventListener('input', draft);
function openForm() { $('form').hidden = false; $('done').hidden = true; }
$('form').addEventListener('submit', ev => {
  ev.preventDefault(); if ($('website').value) return;
  const digits = F.phone.value.replace(/\D/g, ''), bad = !F.name.value.trim() ? F.name : digits.length < 7 || digits.length > 15 ? F.phone : null;
  for (const e of [F.name, F.phone]) e.setAttribute('aria-invalid', e === bad);
  $('err').textContent = bad === F.name ? 'Please write your name.' : bad ? 'Please write a full phone number, so we can confirm your place.' : '';
  if (bad) return bad.focus();
  const [time, id] = F.slot.value.split('|'), b = { id: Date.now().toString(36), name: F.name.value.trim(), phone: F.phone.value.trim(), cls: id, date: dateFor(+F.day.value, time), time, plan: F.plan.value, note: F.note.value.trim(), status: 'New', at: new Date().toISOString() };
  // On Netlify the booking also goes to Forms in the site's dashboard
  if (/netlify\.app$/.test(location.hostname) || G.sendForms) fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ 'form-name': 'trial', name: b.name, phone: b.phone, day: b.date, class: cls[id].name + ' ' + clock(time), plan: b.plan, note: b.note }) }).catch(() => {});
  bookings.unshift(b); save('bookings', bookings); owner();
  const plan = G.plans.find(p => p.id === b.plan), text = `Hi ${G.name}, I'd like to book a free class.\nName: ${b.name}\nPhone: ${b.phone}\nClass: ${cls[id].name}\nWhen: ${b.date}, ${clock(time)}` + (plan ? `\nPlan: ${plan.name}` : '') + (b.note ? `\nNote: ${b.note}` : '');
  $('form').hidden = true; $('done').hidden = false;
  $('done').innerHTML = `<h3>One last step, ${esc(b.name.split(' ')[0])}</h3><p>Send your booking to us on WhatsApp. The message is already written. We reply to confirm your place.</p><a class="btn big" href="${esc(wa(text))}" target="_blank" rel="noopener">Send on WhatsApp</a><button type="button" class="btn line" id="again">Book another class</button>`;
  $('done').focus(); F.note.value = ''; draft();
});

/* ---- owner screen ---- */
const STATES = ['New', 'Contacted', 'Visited', 'Joined'];
function owner() {
  $('counts').innerHTML = STATES.map(s => `<div><b>${bookings.filter(b => b.status === s).length}</b>${s}</div>`).join('');
  $('list').innerHTML = bookings.map(b => { const n = b.phone.replace(/\D/g, ''), p = G.plans.find(x => x.id === b.plan); return `<div class="bk"><div><b>${esc(b.name)}</b><br><span class="mut">${esc(b.phone)}</span></div><div>${esc(cls[b.cls]?.name || b.cls)}, ${esc(b.date)}, ${clock(b.time)}<br><span class="mut">${esc([p && p.name, b.note].filter(Boolean).join('. '))}</span></div><select id="st-${b.id}" data-st="${b.id}" aria-label="Status of ${esc(b.name)}">${STATES.map(s => `<option${s === b.status ? ' selected' : ''}>${s}</option>`).join('')}</select><div class="row">${/^\s*(\+|00)/.test(b.phone) ? `<a class="btn line" target="_blank" rel="noopener" href="https://wa.me/${n.replace(/^00/, '')}">WhatsApp</a>` : `<a class="btn line" href="tel:${n}">Call</a>`}<button type="button" class="btn line" data-del="${b.id}" aria-label="Delete ${esc(b.name)}">Delete</button></div></div>`; }).join('') || '<p class="sub">No bookings yet. Go back to the website, book a free class, and it appears here.</p>';
  $('copy').hidden = !bookings.length;
  if (!$('prices').contains(document.activeElement)) $('prices').innerHTML = G.plans.map(p => `<label for="pr-${p.id}">${esc(p.name)} (${G.currency})<input type="number" min="0" step="1" id="pr-${p.id}" data-price="${p.id}" value="${price(p)}"></label>`).join('');
}
$('prices').addEventListener('input', e => { const v = parseFloat(e.target.value); if (v >= 0) { prices[e.target.dataset.price] = v; save('prices', prices); plans(); week(); } });
$('reset').addEventListener('click', () => { prices = {}; save('prices', prices); owner(); plans(); week(); });
$('list').addEventListener('change', e => { const b = bookings.find(x => x.id === e.target.dataset.st); if (b) { b.status = e.target.value; save('bookings', bookings); owner(); $('st-' + b.id)?.focus(); } });
$('copy').addEventListener('click', async () => { const safe = s => String(s).replace(/[\t\r\n]+/g, ' ').replace(/^[=+\-@]/, "'$&"), rows = [['Name', 'Phone', 'Class', 'Date', 'Time', 'Plan', 'Status', 'Note'], ...bookings.map(b => [b.name, b.phone, cls[b.cls]?.name, b.date, clock(b.time), b.plan, b.status, b.note])]; let ok = true; try { await navigator.clipboard.writeText(rows.map(r => r.map(x => safe(x ?? '')).join('\t')).join('\n')); } catch { ok = false; } $('copy').textContent = ok ? 'Copied. Paste into Excel or Sheets' : 'Copy was blocked by the browser'; setTimeout(() => $('copy').textContent = 'Copy as spreadsheet', 2500); });

/* ---- clicks ---- */
const refocus = (id, fn) => { fn(); $(id)?.focus({ preventScroll: true }); };
document.addEventListener('click', e => {
  const b = e.target.closest('button,a'); if (!b) return; const s = b.dataset;
  if (s.book || s.plan) { openForm(); if (s.book) { const [d, t, id] = s.book.split('|'); F.day.value = d; slotList(t + '|' + id); } if (s.plan) { F.plan.value = s.plan; draft(); } if (b.tagName === 'BUTTON') location.hash === '#book' ? $('book').scrollIntoView() : location.hash = 'book'; setTimeout(() => F.name.focus({ preventScroll: true }), 500); }
  else if (s.goal) refocus(b.id, () => { pick.goal = s.goal; week(); }); else if (s.when) refocus(b.id, () => { pick.when = s.when; week(); });
  else if (s.day) refocus(b.id, () => { day = +s.day; table(); }); else if ('type' in s) refocus(b.id, () => { type = s.type; table(); });
  else if (s.term) refocus(b.id, () => { term = +s.term; plans(); });
  else if (s.pic) showPic(+s.pic);
  else if (s.see) { type = s.see; if (!G.timetable[day].some(x => x[1] === type)) day = G.timetable.findIndex(l => l.some(x => x[1] === type)); table(); $('timetable').scrollIntoView(); }
  else if (s.del) { if (s.sure) { bookings = bookings.filter(x => x.id !== s.del); save('bookings', bookings); owner(); } else { s.sure = 1; b.textContent = 'Sure?'; } }
  else if (b.id === 'again') { openForm(); F.day.focus(); } else if (b.id === 'less') { pick.days--; week(); } else if (b.id === 'more') { pick.days++; week(); }
  if (b.closest('#nav')) menu(false);
});
const menu = on => { $('nav').classList.toggle('on', on); $('menuBtn').setAttribute('aria-expanded', on); };
$('menuBtn').addEventListener('click', () => menu(!$('nav').classList.contains('on')));
document.addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
let was = false;
function route() { const o = location.hash === '#owner'; $('owner').hidden = !o; $('main').hidden = o; document.querySelector('.dock').classList.toggle('off', o); if (o) { owner(); scrollTo(0, 0); } else if (was) document.querySelector(/^#[\w-]+$/.test(location.hash) ? location.hash : '#home')?.scrollIntoView(); was = o; }
addEventListener('hashchange', route);
const vis = new Set(), seen = new IntersectionObserver(l => { l.forEach(x => x.isIntersecting ? vis.add(x.target) : vis.delete(x.target)); if (!was) document.querySelector('.dock').classList.toggle('off', vis.size > 0); }); seen.observe($('book')); seen.observe(document.querySelector('.hero'));
week(); table(); plans(); owner(); route();
}
