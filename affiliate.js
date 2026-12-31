(() => {
'use strict';
/* BFF Office affiliate demo. All people, sales and payouts are made up; reloading resets it.
   Level 1 = whoever made the sale, Level 2 = who referred them, Level 3 = one above that. */
const RATES = [10, 15, 5];
const PLANS = [
  ['BuildersBFF', 'Up to 5 active jobs', 9900], ['BuildersBFF', 'Up to 25 active jobs', 19900],
  ['BFF Flooring', '$49 plan', 4900], ['BFF Flooring', '$99 plan', 9900], ['BFF Flooring', '$199 plan', 19900]];
const MANAGERS = ['Paul', 'Allan', 'Randy'];
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const usd = c => (c < 0 ? '-' : '') + '$' + (Math.abs(c) / 100).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const monthName = m => M[m % 12] + ' ' + Math.floor(m / 12);
const date = (m, d) => M[m % 12] + ' ' + d + ', ' + Math.floor(m / 12);
const sum = (a, f) => a.reduce((t, x) => t + f(x), 0);

let month = 2026 * 12 + 11, day = 31;
const affs = [
  ['41827365','Paul',null,'Bank'],['73019482','Maria Lopez','41827365','Bank'],['58264017','Derek Shaw','41827365','PayPal'],
  ['90637154','Tina Brooks','41827365','PayPal'],['26481793','Sam Carter','73019482','Bank'],['64950328','Nina Patel','73019482','PayPal'],
  ['37512896','Joe Walsh','58264017','Bank'],['81346075','Kim Reed','26481793','PayPal'],['49078231','Luis Ortega','26481793','Bank'],
  ['15793640','Beth Cole','37512896','PayPal'],['62805917','Omar Haddad','81346075','Bank'],['30469582','Grace Lin',null,'Bank']
].map(([id, name, up, pay]) => ({id, name, up, pay, email: name.toLowerCase().replace(' ', '.') + '@example.com'}));
const aff = id => affs.find(a => a.id === id);
const nm = id => id ? aff(id).name : 'Company';
const orders = [], pays = [], requests = [], changes = [];
let payNo = 0;

// Who earns on a sale. Rates apply to the price paid; an empty level goes back to the company.
function split(seller, price) {
  let id = seller;
  return RATES.map((r, i) => {
    const s = {level: i + 1, id: id || null, amt: Math.round(price * r / 100), paid: false};
    id = id ? aff(id).up : null;
    return s;
  });
}
function charge(o, m, d) { pays.push({no: ++payNo, o, m, d, amt: PLANS[o.plan][2], splits: split(o.seller, PLANS[o.plan][2]), refunded: false}); }
const seed = [
  ['BFF-482915','Oakline Homes','Rick Dale',1,'41827365',8,4],['BFF-317064','Summit Flooring','Carla Nunez',3,'73019482',8,17],
  ['BFF-905372','Harbor Custom Homes','Ed Moran',0,'73019482',9,6],['BFF-268541','Tile & Plank Co.','Jen Fox',2,'58264017',9,12],
  ['BFF-731906','Ridgeway Builders','Tom Pike',0,'26481793',9,20],['BFF-594287','Bright Floors','Ana Ruiz',4,'26481793',10,3],
  ['BFF-146830','Cedar Park Homes','Will Hart',1,'64950328',10,9],['BFF-870453','Lakeside Flooring','Meg Dunn',3,'37512896',10,15],
  ['BFF-629718','Pinecrest Builders','Gus Bell',0,'81346075',10,22],['BFF-053694','Floor Studio 9','Lee Tran',2,'49078231',11,2],
  ['BFF-418270','Stonebridge Homes','Pat Voss',0,'15793640',11,8],['BFF-792135','Metro Carpet & Tile','Ira Katz',3,'62805917',11,14],
  ['BFF-365809','Canyon Homes','Sue Webb',0,'30469582',11,18]];
for (const [no, co, who, plan, seller, m, d] of seed) orders.push({no, co, who, plan, seller, m: 2026 * 12 + m, d, status: 'Active', email: who.toLowerCase().replace(' ', '.') + '@example.com'});
orders.push({no: 'BFF-207946', co: 'Willow Creek Homes', who: 'Dan Ross', email: 'dan.ross@example.com', plan: 0, seller: '90637154', m: month, d: 27, status: 'Trial'});
for (let m = 2026 * 12 + 8; m <= month; m++) for (const o of orders) if (o.status === 'Active' && o.m <= m) charge(o, m, o.d);
orders.find(o => o.no === 'BFF-268541').status = 'Canceled';
for (let i = pays.length - 1; i >= 0; i--) if (pays[i].o.no === 'BFF-268541' && pays[i].m === month) pays.splice(i, 1);
for (const p of pays) if (p.m < month) p.splits.forEach(s => s.paid = !!s.id);

const ui = {view: 'aff', page: 'overview', me: '41827365', open: null, act: 'Paul'};
const good = () => pays.filter(p => !p.refunded);
const earned = (id, f = () => true) => sum(good(), p => sum(p.splits.filter(s => s.id === id && f(p, s)), s => s.amt));
const active = id => orders.filter(o => o.seller === id && o.status === 'Active').length;
const pill = s => `<span class="pill ${({Active:'good',Paid:'good',Trial:'wait',Pending:'wait',Canceled:'bad',Refunded:'bad'})[s] || ''}">${s}</span>`;
const stat = (l, v, hi) => `<div class="stat ${hi ? 'hi' : ''}"><span>${l}</span><b>${v}</b></div>`;
const table = (heads, rows, empty) => rows.length ? `<div class="tw"><table><thead><tr>${heads.map(h => `<th class="${h[0] === '>' ? 'n' : ''}">${h.replace('>', '')}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>` : `<p class="muted">${empty}</p>`;
const plan = o => `${PLANS[o.plan][0]}, ${PLANS[o.plan][1]}`;
const options = (list, sel) => list.map(([v, t]) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(t)}</option>`).join('');
const affOpts = sel => options(affs.map(a => [a.id, `${a.name} (${a.id})`]), sel);

function tree(id, me, level) {
  // Three-level view for an affiliate; managers (me = null) can open every line to the bottom.
  const kids = affs.filter(a => a.up === id);
  return kids.map(a => {
    const amt = me ? earned(me, (p, s) => s.level === level && p.splits[level - 2].id === a.id) : earned(a.id);
    const line = `<b>${esc(a.name)}</b>${me ? `<span class="muted small">Level ${level}, ${RATES[level - 1]}%</span>` : `<span class="muted small">${a.id}</span>`}<span class="muted small">${active(a.id)} paying</span><span class="amt">${usd(amt)}</span>`;
    const deeper = (!me || level < 3) && affs.some(x => x.up === a.id);
    return deeper ? `<details><summary>${line}</summary>${tree(a.id, me, level + 1)}</details>` : `<div class="leaf">${line}</div>`;
  }).join('');
}

function affPage() {
  const me = aff(ui.me), mine = orders.filter(o => o.seller === me.id);
  const rows = [...good()].sort((a, b) => b.m - a.m || b.d - a.d).flatMap(p => p.splits.filter(s => s.id === me.id).map(s => `<tr><td class="nw">${date(p.m, p.d)}</td><td>${PLANS[p.o.plan][0]}</td><td class="nw">Level ${s.level}, ${RATES[s.level - 1]}%</td><td>${pill(s.paid ? 'Paid' : 'Pending')}</td><td class="n">${usd(s.amt)}</td></tr>`));
  const team = tree(me.id, me.id, 2);
  return `<div class="row"><h1>${esc(me.name)}</h1><label class="inline">View as <select id="viewas">${affOpts(me.id)}</select></label></div>
  <p class="muted">Affiliate ID ${me.id}${me.up ? `, referred by ${esc(nm(me.up))}` : ''}. Paid by ${me.pay === 'Bank' ? 'bank transfer' : 'PayPal'}.</p>
  <div class="stats">${stat('Waiting to be paid', usd(earned(me.id, (p, s) => !s.paid)), 1)}${stat('Paid so far', usd(earned(me.id, (p, s) => s.paid)))}${stat('Earned in ' + monthName(month), usd(earned(me.id, p => p.m === month)))}${stat('My paying customers', active(me.id))}</div>
  <section class="card"><h2>My referral link</h2><p class="muted">Sample only. This link doesn't work yet.</p><div class="linkbox"><code>bffoffice.example/?ref=${me.id}</code></div>
  <div class="acts" style="margin-top:16px"><button class="btn" data-act="add-order">Test a new customer</button><button class="btn alt" data-act="add-aff">Test a new affiliate</button></div></section>
  <section class="card"><h2>How I earn</h2><p class="muted">Every month a customer pays, for as long as they stay. Free trials and sign-ups don't pay.</p>
  ${table(['Level','Who made the sale','>Rate','>On a $99 plan'], [['Level 1','Me'],['Level 2','An affiliate I referred'],['Level 3','An affiliate they referred']].map((r, i) => `<tr><td class="nw">${r[0]}</td><td>${r[1]}</td><td class="n">${RATES[i]}%</td><td class="n">${usd(99 * RATES[i])}</td></tr>`))}</section>
  <section class="card"><h2>My customers</h2>${table(['Customer','Plan','Status','>Monthly price'], mine.map(o => `<tr><td>${esc(o.co)}</td><td>${plan(o)}</td><td>${pill(o.status)}</td><td class="n">${usd(PLANS[o.plan][2])}</td></tr>`), 'No customers yet.')}</section>
  <section class="card"><h2>My team</h2><p class="muted">Open a name to see who they referred. Amounts are what I earned from their sales.</p><div class="tree">${team || '<p class="muted">No one has joined through this link yet.</p>'}</div></section>
  <section class="card"><h2>My commissions</h2>${table(['Date','App','Level','Status','>Amount'], rows, 'No commissions yet.')}</section>`;
}

function overview() {
  const g = good(), now = g.filter(p => p.m === month), com = l => sum(l, p => sum(p.splits.filter(s => s.id), s => s.amt));
  return `<h1>Overview</h1><div class="stats">${stat('Sales in ' + monthName(month), usd(sum(now, p => p.amt)))}${stat('Commissions in ' + monthName(month), usd(com(now)))}${stat('Waiting to be paid', usd(sum(g, p => sum(p.splits.filter(s => s.id && !s.paid), s => s.amt))), 1)}${stat('Paying customers', orders.filter(o => o.status === 'Active').length)}</div>
  <div class="two"><section class="card"><h2>Commission plan</h2><p class="muted">Paid on every monthly payment. A level with no affiliate goes back to the company.</p>${table(['Level','Who earns','>Rate'], ['Affiliate who made the sale','Who referred that affiliate','One more level up'].map((t, i) => `<tr><td class="nw">Level ${i + 1}</td><td>${t}</td><td class="n">${RATES[i]}%</td></tr>`).concat(`<tr><td><b>Total</b></td><td></td><td class="n"><b>${sum(RATES, r => r)}%</b></td></tr>`))}</section>
  <div><section class="card"><h2>Try the next month</h2><p class="muted">Bills every paying customer again for ${monthName(month + 1)}, so you can see monthly commissions build up.</p><button class="btn" data-act="next">Bill ${monthName(month + 1)}</button></section>
  <section class="card"><h2>Act as</h2><p class="muted">Refunds and referrer changes need two managers. Switch here to give the second approval.</p><select id="actas" aria-label="Act as manager">${options(MANAGERS.map(m => [m, m]), ui.act)}</select></section></div></div>`;
}

function ordersPage() {
  const rows = [...orders].sort((a, b) => b.m - a.m || b.d - a.d).map(o => {
    const list = pays.filter(p => p.o === o), open = ui.open === o.no;
    return `<tr><td><button class="lnk" data-act="open" data-v="${o.no}" aria-expanded="${open}">${o.no}</button></td><td class="nw">${date(o.m, o.d)}</td><td>${plan(o)}</td><td>${pill(o.status)}</td><td class="n">${usd(PLANS[o.plan][2])}/mo</td></tr>` + (open ? `<tr><td colspan="5"><div class="detail">
    <div><h3>Buyer</h3><dl><dt>Company</dt><dd>${esc(o.co)}</dd><dt>Contact</dt><dd>${esc(o.who)}</dd><dt>Email</dt><dd>${esc(o.email)}</dd></dl></div>
    <div><h3>Seller</h3><dl><dt>Affiliate ID</dt><dd>${o.seller}</dd></dl></div>
    <div><h3>Subscription</h3><p>${o.status === 'Trial' ? 'On a 14-day free trial. No commission until the first payment.' : o.status === 'Active' ? 'Billed monthly until the customer cancels.' : 'Canceled. No more payments or commissions.'}</p><div class="acts">${o.status === 'Trial' ? `<button class="btn" data-act="start" data-v="${o.no}">Record first payment</button>` : ''}${o.status !== 'Canceled' ? `<button class="btn warn" data-act="cancel" data-v="${o.no}">Cancel subscription</button>` : ''}</div></div>
    <div><h3>Payments</h3>${table(['Date','Status','>Amount'], list.map(p => `<tr><td class="nw">${date(p.m, p.d)}</td><td>${pill(p.refunded ? 'Refunded' : 'Paid')}</td><td class="n">${usd(p.amt)}</td></tr>`), 'No payments yet.')}</div></div></td></tr>` : '');
  });
  return `<h1>Orders</h1><p class="muted">Click an order number for the buyer, seller and payments.</p><section class="card">${table(['Order #','Order date','Plan','Status','>Price'], rows)}</section>`;
}

function ledger() {
  const g = good(), sales = sum(g, p => p.amt), lv = i => sum(g, p => p.splits[i].id ? p.splits[i].amt : 0), com = lv(0) + lv(1) + lv(2);
  const due = affs.map(a => [a, earned(a.id, (p, s) => !s.paid)]).filter(x => x[1]);
  const pending = p => requests.find(r => r.type === 'refund' && r.p === p);
  const line = (t, v, b) => `<tr><td>${b ? `<b>${t}</b>` : t}</td><td class="n">${b ? `<b>${usd(v)}</b>` : usd(v)}</td></tr>`;
  return `<h1>Ledger</h1><p class="muted">Acting as ${ui.act}. Switch managers on Overview.</p>
  <div class="two"><section class="card"><h2>Totals</h2><p class="muted">All payments since Sep 2026, without refunds.</p><table><tbody>${line('Customer payments', sales)}${RATES.map((r, i) => line(`Level ${i + 1} commissions, ${r}%`, -lv(i))).join('')}${line('Company keeps', sales - com, 1)}</tbody></table><p class="muted small" style="margin:12px 0 0">Before card fees and the cost of running the apps. ${usd(sum(g, p => sum(p.splits.filter(s => !s.id), s => s.amt)))} of this came from levels with no affiliate.</p></section>
  <section class="card"><h2>Waiting for approval</h2>${requests.length ? requests.map((r, i) => `<div style="border-top:1px solid var(--line);padding:12px 0"><p style="margin:0 0 8px">${esc(r.text)}. Requested by ${r.by}.</p><div class="acts"><button class="btn" data-act="approve" data-v="${i}" ${r.by === ui.act ? 'disabled' : ''}>Approve as ${ui.act}</button><button class="btn alt" data-act="reject" data-v="${i}">Withdraw</button></div>${r.by === ui.act ? '<p class="small muted" style="margin:8px 0 0">A different manager has to approve this.</p>' : ''}</div>`).join('') : '<p class="muted">Nothing is waiting.</p>'}</section></div>
  <section class="card"><h2>Affiliates to pay</h2><p class="muted">Send the money by bank or PayPal, then mark it paid here. This demo doesn't move money.</p>${table(['Affiliate','ID','Paid by','>Amount',''], due.map(([a, v]) => `<tr><td>${esc(a.name)}</td><td>${a.id}</td><td>${a.pay}</td><td class="n">${usd(v)}</td><td class="n"><button class="lnk" data-act="payout" data-v="${a.id}">Mark paid</button></td></tr>`), 'Everyone is paid up.')}</section>
  <section class="card"><h2>Payment by payment</h2><p class="muted">Commissions are shown by affiliate ID.</p>${table(['Date','Order #','>Paid','Level 1','Level 2','Level 3','>Company keeps',''], [...pays].sort((a, b) => b.m - a.m || b.d - a.d || b.no - a.no).map(p => `<tr><td class="nw">${date(p.m, p.d)}</td><td class="nw">${p.o.no}</td><td class="n">${usd(p.amt)}</td>${p.splits.map(s => `<td class="nw">${p.refunded ? '-' : s.id ? `${usd(s.amt)}<br><span class="small muted">${s.id}</span>` : '<span class="muted">Company</span>'}</td>`).join('')}<td class="n">${p.refunded ? '$0.00' : usd(p.amt - sum(p.splits.filter(s => s.id), s => s.amt))}</td><td class="n">${p.refunded ? pill('Refunded') : pending(p) ? pill('Pending') : p.splits.some(s => s.paid) ? '' : `<button class="lnk" data-act="refund" data-v="${p.no}">Refund</button>`}</td></tr>`))}<p class="muted small" style="margin:12px 0 0">A payment can be refunded here until any of its commissions are paid out.</p></section>
  <section class="card"><h2>Account changes</h2><p class="muted">Correct who referred an affiliate. It applies to future payments only.</p><button class="btn alt" data-act="move">Change a referrer</button>${changes.length ? `<ul>${changes.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}</section>`;
}
function affiliatesPage() {
  const top = affs.filter(a => !a.up);
  return `<div class="row"><h1>Affiliates</h1><button class="btn" data-act="add-top">Add affiliate</button></div><p class="muted">Open a name to follow the line all the way down. Amounts are total commissions earned.</p><section class="card tree">${top.map(a => { const k = tree(a.id, null, 2), l = `<b>${esc(a.name)}</b><span class="muted small">${a.id}</span><span class="muted small">${active(a.id)} paying</span><span class="amt">${usd(earned(a.id))}</span>`; return k ? `<details><summary>${l}</summary>${k}</details>` : `<div class="leaf">${l}</div>`; }).join('')}</section>`;
}
const PAGES = {overview: ['Overview', overview], orders: ['Orders', ordersPage], ledger: ['Ledger', ledger], affiliates: ['Affiliates', affiliatesPage]};
function render() {
  $('#affiliate').innerHTML = `<p class="demo"><b>Private demo.</b> People, sales and payouts are made up. Reloading the page resets everything.</p>
  <div class="seg" role="group" aria-label="View"><button data-act="view" data-v="aff" aria-pressed="${ui.view === 'aff'}">Affiliate page</button><button data-act="view" data-v="office" aria-pressed="${ui.view === 'office'}">Back office</button></div>
  ${ui.view === 'aff' ? '<div style="height:22px"></div>' + affPage() : `<nav class="sub" aria-label="Back office">${Object.entries(PAGES).map(([k, v]) => `<button data-act="page" data-v="${k}" ${ui.page === k ? 'aria-current="page"' : ''}>${v[0]}</button>`).join('')}</nav>` + PAGES[ui.page][1]()}`;
}
let tt; function toast(t) { $('#toast').textContent = t; $('#toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('#toast').classList.remove('on'), 4500); }
let onSave;
function dialog(title, note, fields, save, fn) {
  $('#dlg').innerHTML = `<h2 id="dlg-title">${title}</h2><p class="muted">${note}</p>${fields}<p class="err" role="alert"></p><div class="acts"><button class="btn" data-act="save">${save}</button><button class="btn alt" data-act="close">Close</button></div>`;
  onSave = fn; $('#dlg').showModal();
}
const val = id => $('#' + id).value.trim();
const field = (id, l, type = 'text') => `<label>${l}<input id="${id}" type="${type}" autocomplete="off"></label>`;
const newNo = (len, taken) => { let n; do n = String(Math.floor(10 ** (len - 1) + Math.random() * 9 * 10 ** (len - 1))); while (taken(n)); return n; };
const badEmail = e => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
function addAff(up) {
  dialog('Test a new affiliate', up ? `They'll be placed under ${esc(nm(up))}. Joining is free.` : "They'll be placed directly under the company.", field('f-name', 'Full name') + field('f-email', 'Email', 'email') + `<label>Paid by<select id="f-pay"><option>Bank</option><option>PayPal</option></select></label>`, 'Add affiliate', () => {
    const name = val('f-name'), email = val('f-email').toLowerCase();
    if (!name) return 'Enter a name.'; if (badEmail(email)) return 'Enter a valid email.';
    if (affs.some(a => a.email === email)) return 'That email already has an affiliate account.';
    const id = newNo(8, n => aff(n)); affs.push({id, name, email, up, pay: val('f-pay')}); toast(`${name} added with ID ${id}.`);
  });
}
const ACT = {
  view: v => { ui.view = v; }, page: v => { ui.page = v; ui.open = null; scrollTo(0, 0); }, open: v => { ui.open = ui.open === v ? null : v; },
  'add-aff': () => addAff(ui.me), 'add-top': () => addAff(null),
  'add-order': () => dialog('Test a new customer', `${esc(nm(ui.me))} gets credit for this sale.`, field('f-co', 'Company name') + field('f-name', 'Contact name') + field('f-email', 'Email', 'email') + `<label>Plan<select id="f-plan">${options(PLANS.map((p, i) => [String(i), `${p[0]}, ${p[1]}: ${usd(p[2])}/mo`]))}</select></label><label>Start with<select id="f-start"><option value="Active">First payment today</option><option value="Trial">14-day free trial</option></select></label>`, 'Add customer', () => {
    const co = val('f-co'), who = val('f-name'), email = val('f-email').toLowerCase();
    if (!co || !who) return 'Enter the company and contact name.'; if (badEmail(email)) return 'Enter a valid email.';
    if (orders.some(o => o.email === email)) return 'That email already belongs to a customer.';
    const o = {no: 'BFF-' + newNo(6, n => orders.some(x => x.no === 'BFF-' + n)), co, who, email, plan: +val('f-plan'), seller: ui.me, m: month, d: day, status: val('f-start')};
    orders.push(o); if (o.status === 'Active') charge(o, month, day);
    toast(o.status === 'Active' ? `Payment recorded. ${nm(ui.me)} earned ${usd(PLANS[o.plan][2] * RATES[0] / 100)}.` : 'Trial started. No commission until they pay.');
  }),
  start: v => { const o = orders.find(x => x.no === v); if (o.status !== 'Trial') return; o.status = 'Active'; charge(o, month, day); toast('First payment recorded. Commissions added.'); },
  cancel: v => { orders.find(x => x.no === v).status = 'Canceled'; toast(`${v} canceled. No future commissions.`); },
  next: () => { month++; day = 28; const l = orders.filter(o => o.status === 'Active'); l.forEach(o => charge(o, month, Math.min(o.d, 28))); toast(`${l.length} customers billed for ${monthName(month)}.`); },
  payout: v => { const t = earned(v, (p, s) => !s.paid); good().forEach(p => p.splits.forEach(s => { if (s.id === v) s.paid = true; }));
    for (let i = requests.length - 1; i >= 0; i--) if (requests[i].type === 'refund' && requests[i].p.splits.some(s => s.paid)) requests.splice(i, 1);
    toast(`${usd(t)} marked paid to ${nm(v)}.`); },
  refund: v => { const p = pays.find(x => x.no === +v); requests.push({type: 'refund', p, by: ui.act, text: `Refund ${usd(p.amt)} on ${p.o.no}, paid ${date(p.m, p.d)}`}); toast('Refund requested. A second manager has to approve it.'); },
  move: () => dialog('Change a referrer', 'A second manager has to approve this.', `<label>Affiliate<select id="f-a">${affOpts()}</select></label><label>New referrer<select id="f-up"><option value="">Company</option>${affOpts()}</select></label>`, 'Request change', () => {
    const a = val('f-a'), up = val('f-up') || null;
    if (aff(a).up === up) return 'That is already their referrer.';
    if (loops(a, up)) return "An affiliate can't be placed under themselves or their own team.";
    if (requests.some(r => r.a === a)) return 'A change for this affiliate is already waiting.';
    requests.push({type: 'move', a, up, by: ui.act, text: `Move ${nm(a)} from ${nm(aff(a).up)} to ${nm(up)}`}); toast('Change requested. A second manager has to approve it.');
  }),
  approve: v => { const r = requests[+v]; if (!r || r.by === ui.act) return;
    if (r.type === 'move' && loops(r.a, r.up)) { toast("This would place an affiliate under their own team, so it can't be approved."); return; }
    requests.splice(+v, 1);
    if (r.type === 'refund') r.p.refunded = true; else aff(r.a).up = r.up;
    changes.unshift(`${r.text}. Requested by ${r.by}, approved by ${ui.act}.`); toast('Approved.'); },
  reject: v => { requests.splice(+v, 1); toast('Request withdrawn.'); },
  close: () => { $('#dlg').close(); },
  save: () => { const e = onSave(); if (e) { $('#dlg .err').textContent = e; return true; } $('#dlg').close(); }
};
function loops(a, up) { for (let x = up; x; x = aff(x).up) if (x === a) return true; return false; }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const {act, v} = b.dataset; if (ACT[act](v) === true) return;
  if (['add-aff', 'add-top', 'add-order', 'move'].includes(act)) return;
  render();
  const again = [...document.querySelectorAll(`#affiliate [data-act="${act}"]`)].find(x => x.dataset.v === v); if (again) again.focus({preventScroll: true});
});
document.addEventListener('change', e => { if (e.target.id === 'viewas') { ui.me = e.target.value; render(); $('#viewas').focus(); } if (e.target.id === 'actas') { ui.act = e.target.value; toast(`Acting as ${ui.act}.`); } });
function show(on) { $('#home').hidden = on; $('#affiliate').hidden = !on; on ? $('#tab-affiliate').setAttribute('aria-current', 'page') : $('#tab-affiliate').removeAttribute('aria-current'); if (on) render(); scrollTo(0, 0); }
$('#tab-affiliate').addEventListener('click', () => show(true));
$('#home-link').addEventListener('click', () => show(false));
})();
