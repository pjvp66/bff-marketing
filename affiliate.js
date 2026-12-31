(() => {
'use strict';
/* BFF Office affiliate demo. All people, sales and payouts are made up; reloading resets it.
   One Sales Manager earns on every subscription, the seller earns on their own sales,
   and whoever brought on the seller earns one step up only. */
const RATES = [10, 15, 5];
const ROLES = ['Sales Manager', 'Seller', 'Brought on the seller'];
const MGR = '41827365';
const PLANS = [
  ['BuildersBFF', 'Up to 5 active jobs', 11900], ['BuildersBFF', 'Up to 25 active jobs', 23900],
  ['BFF Flooring', 'Solo', 5900], ['BFF Flooring', 'Team', 11900], ['BFF Flooring', 'Pro', 23900]]; // Enterprise has no price here; its button books a call.
const YEAR = 10; // An annual plan costs 10 months. Commission is paid on the full year up front.
const FLOORING = [2, 3, 4];
const priceOf = o => PLANS[o.plan][2] * (o.annual ? YEAR : 1);
const per = o => o.annual ? '/yr' : '/mo';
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
  ['15793640','Beth Cole','37512896','PayPal'],['62805917','Omar Haddad','81346075','Bank'],['30469582','Grace Lin','41827365','Bank']
].map(([id, name, up, pay]) => ({id, name, up, pay, email: name.toLowerCase().replace(' ', '.') + '@example.com'}));
const aff = id => affs.find(a => a.id === id);
const nm = id => id ? aff(id).name : 'Company';
const orders = [], pays = [], requests = [], changes = [];
let payNo = 0;

// Who earns on a payment. On their own sales the Sales Manager earns all three shares.
function split(seller, price) {
  return [MGR, seller, aff(seller).up || MGR].map((id, i) => ({role: i, id, amt: Math.round(price * RATES[i] / 100), paid: false}));
}
function charge(o, m, d) { pays.push({no: ++payNo, o, m, d, amt: priceOf(o), splits: split(o.seller, priceOf(o)), refunded: false}); }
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
// Charge Back: commission already paid on a refunded sale comes out of that person's next payment.
// If they owe more than they are due, nothing is paid and the rest carries over.
const backs = id => pays.filter(p => p.refunded).flatMap(p => p.splits.filter(s => s.id === id && s.paid).map(s => ({p, s})));
const owed = id => sum(backs(id).filter(x => !x.s.settled), x => x.s.amt);
const unpaid = id => earned(id, (p, s) => !s.paid);
const balance = id => unpaid(id) - owed(id);
const active = id => orders.filter(o => o.seller === id && o.status === 'Active').length;
const pill = s => `<span class="pill ${({Active:'good',Paid:'good',Trial:'wait',Pending:'wait',Canceled:'bad',Refunded:'bad','Next payment':'wait'})[s] || ''}">${s}</span>`;
const stat = (l, v, hi) => `<div class="stat ${hi ? 'hi' : ''}"><span>${l}</span><b>${v}</b></div>`;
const table = (heads, rows, empty) => rows.length ? `<div class="tw"><table><thead><tr>${heads.map(h => `<th class="${h[0] === '>' ? 'n' : ''}">${h.replace('>', '')}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>` : `<p class="muted">${empty}</p>`;
const plan = o => `${PLANS[o.plan][0]}, ${PLANS[o.plan][1]}${o.annual ? ', annual' : ''}`;
const options = (list, sel) => list.map(([v, t]) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(t)}</option>`).join('');
const repOpts = () => options(affs.filter(a => a.id !== MGR).map(a => [a.id, `${a.name}, ${a.id}`]));
const affOpts = sel => options(affs.map(a => [a.id, `${a.name}, ${a.id === MGR ? 'Sales Manager' : a.id}`]), sel);

function tree(id, me) {
  // The Sales Manager and back office (me = null) see every line; an Account Rep sees only the reps they brought on.
  return affs.filter(a => a.up === id).map(a => {
    const amt = me ? earned(me, p => p.splits[1].id === a.id) : earned(a.id);
    const line = `<b>${esc(a.name)}</b><span class="muted small">${a.id}</span><span class="muted small">${active(a.id)} paying</span><span class="amt">${usd(amt)}</span>`;
    const deeper = (!me || me === MGR) && affs.some(x => x.up === a.id);
    return deeper ? `<details><summary>${line}</summary>${tree(a.id, me)}</details>` : `<div class="leaf">${line}</div>`;
  }).join('');
}

function affPage() {
  const me = aff(ui.me), boss = me.id === MGR, mine = orders.filter(o => o.seller === me.id);
  const line = (m, d, p, s, how, st, amt) => ({m, d, html: `<tr><td class="nw">${date(m, d)}</td><td>${PLANS[p.o.plan][0]}</td><td class="nw">${how}</td><td>${pill(st)}</td><td class="n">${usd(amt)}</td></tr>`});
  const as = (p, s) => `${s.role === 2 && p.o.seller === MGR ? 'Extra on own sale' : ROLES[s.role]}, ${RATES[s.role]}%`;
  const rows = [...backs(me.id).map(({p, s}) => line(p.rm, p.rd, p, s, `Charge Back, ${p.o.no}`, s.settled ? 'Applied' : 'Next payment', -s.amt)),
    ...pays.flatMap(p => p.splits.filter(s => s.id === me.id && (!p.refunded || s.paid)).map(s => line(p.m, p.d, p, s, as(p, s), s.paid ? 'Paid' : 'Pending', s.amt)))]
    .sort((x, y) => y.m - x.m || y.d - x.d).map(x => x.html);
  const team = tree(me.id, me.id);
  return `<div class="row"><h1>${esc(me.name)}</h1><label class="inline">View as <select id="viewas">${affOpts(me.id)}</select></label></div>
  <p class="muted">${boss ? 'Sales Manager' : 'Account Rep'}, ID ${me.id}${me.up ? `. Brought on by ${esc(nm(me.up))}` : ''}. Paid by ${me.pay === 'Bank' ? 'bank transfer' : 'PayPal'}.</p>
  <div class="stats">${stat('Waiting to be paid', usd(Math.max(0, balance(me.id))), 1)}${stat('Paid so far', usd(earned(me.id, (p, s) => s.paid) + owed(me.id)))}${stat('Earned in ' + monthName(month), usd(earned(me.id, p => p.m === month)))}${stat('My paying customers', active(me.id))}</div>
  <section class="card"><h2>My referral link</h2><p class="muted">Sample only. This link doesn't work yet.</p><div class="linkbox"><code>bffoffice.example/?ref=${me.id}</code></div>
  <div class="acts" style="margin-top:16px"><button class="btn" data-act="add-order">Test a new customer</button><button class="btn alt" data-act="add-aff">Test a new Account Rep</button></div></section>
  <section class="card"><h2>How I earn</h2><p class="muted">Every month a customer pays, for as long as they stay. Annual plans pay commission on the full year up front. Free trials and sign-ups don't pay.</p>
  ${table(['Who makes the sale','>I earn','>On the $' + PLANS[0][2] / 100 + ' plan'], (boss ? [['I sell it myself', RATES[0] + RATES[1] + RATES[2]], ['An Account Rep I brought on', RATES[0] + RATES[2]], ['Any other Account Rep', RATES[0]]] : [['I sell it myself', RATES[1]], ['An Account Rep I brought on', RATES[2]]]).map(r => `<tr><td>${r[0]}</td><td class="n">${r[1]}%</td><td class="n">${usd(PLANS[0][2] * r[1] / 100)}</td></tr>`))}</section>
  <section class="card"><h2>My customers</h2>${table(['Customer','Plan','Status','>Price'], mine.map(o => `<tr><td>${esc(o.co)}</td><td>${plan(o)}</td><td>${pill(o.status)}</td><td class="n">${usd(priceOf(o))}${per(o)}</td></tr>`), 'No customers yet.')}</section>
  <section class="card"><h2>My team</h2><p class="muted">${boss ? 'Every Account Rep. Open a name to see who they brought on.' : 'Account Reps I brought on.'} Amounts are what I earned from their own sales.</p><div class="tree">${team || '<p class="muted">No Account Reps yet.</p>'}</div></section>
  <section class="card"><h2>My commissions</h2>${table(['Date','App','Earned as','Status','>Amount'], rows, 'No commissions yet.')}</section>`;
}

function overview() {
  const g = good(), now = g.filter(p => p.m === month), com = l => sum(l, p => sum(p.splits.filter(s => s.id), s => s.amt));
  return `<h1>Overview</h1><div class="stats">${stat('Sales in ' + monthName(month), usd(sum(now, p => p.amt)))}${stat('Commissions in ' + monthName(month), usd(com(now)))}${stat('Waiting to be paid', usd(sum(affs, a => Math.max(0, balance(a.id)))), 1)}${stat('Paying customers', orders.filter(o => o.status === 'Active').length)}</div>
  <div class="two"><section class="card"><h2>Commission plan</h2><p class="muted">Paid on every payment. Annual plans pay on the full year up front.</p>${table(['Who earns','>Rate'], ['Sales Manager, on every subscription','Whoever sells the subscription','Whoever brought on the seller'].map((t, i) => `<tr><td>${t}</td><td class="n">${RATES[i]}%</td></tr>`).concat(`<tr><td><b>Total</b></td><td class="n"><b>${sum(RATES, r => r)}%</b></td></tr>`))}<p class="muted small" style="margin:12px 0 0">The Sales Manager earns all 30% on a personal sale.</p></section>
  <div><section class="card"><h2>Try the next month</h2><p class="muted">Bills every monthly customer again for ${monthName(month + 1)}. Annual customers are billed again after 12 months.</p><button class="btn" data-act="next">Bill ${monthName(month + 1)}</button></section>
  <section class="card"><h2>Act as</h2><p class="muted">Refunds and team changes need two managers. Switch here to give the second approval.</p><select id="actas" aria-label="Act as manager">${options(MANAGERS.map(m => [m, m]), ui.act)}</select></section></div></div>`;
}

function ordersPage() {
  const rows = [...orders].sort((a, b) => b.m - a.m || b.d - a.d).map(o => {
    const list = pays.filter(p => p.o === o), open = ui.open === o.no;
    return `<tr><td><button class="lnk" data-act="open" data-v="${o.no}" aria-expanded="${open}">${o.no}</button></td><td class="nw">${date(o.m, o.d)}</td><td>${plan(o)}</td><td>${pill(o.status)}</td><td class="n">${usd(priceOf(o))}${per(o)}</td></tr>` + (open ? `<tr><td colspan="5"><div class="detail">
    <div><h3>Buyer</h3><dl><dt>Company</dt><dd>${esc(o.co)}</dd><dt>Contact</dt><dd>${esc(o.who)}</dd><dt>Email</dt><dd>${esc(o.email)}</dd></dl></div>
    <div><h3>Seller</h3><dl><dt>ID</dt><dd>${o.seller}</dd></dl></div>
    <div><h3>Subscription</h3><p>${o.status === 'Trial' ? 'On a 14-day free trial. No commission until the first payment.' : o.status === 'Active' ? `Billed ${o.annual ? 'once a year' : 'monthly'} until the customer cancels.` : 'Canceled. No more payments or commissions.'}</p><div class="acts">${o.status === 'Trial' ? `<button class="btn" data-act="start" data-v="${o.no}">Record first payment</button>` : ''}${o.status !== 'Canceled' ? `<button class="btn warn" data-act="cancel" data-v="${o.no}">Cancel subscription</button>` : ''}</div></div>
    <div><h3>Payments</h3>${table(['Date','Status','>Amount'], list.map(p => `<tr><td class="nw">${date(p.m, p.d)}</td><td>${pill(p.refunded ? 'Refunded' : 'Paid')}</td><td class="n">${usd(p.amt)}</td></tr>`), 'No payments yet.')}</div></div></td></tr>` : '');
  });
  return `<h1>Orders</h1><p class="muted">Click an order number for the buyer, seller and payments.</p><section class="card">${table(['Order #','Order date','Plan','Status','>Price'], rows)}</section>`;
}

function ledger() {
  const g = good(), sales = sum(g, p => p.amt), lv = i => sum(g, p => p.splits[i].id ? p.splits[i].amt : 0), com = lv(0) + lv(1) + lv(2);
  const due = affs.filter(a => unpaid(a.id) || owed(a.id)), cb = due.some(a => owed(a.id)); // Charge Back columns show only when there is one
  const pending = p => requests.find(r => r.type === 'refund' && r.p === p);
  const line = (t, v, b) => `<tr><td>${b ? `<b>${t}</b>` : t}</td><td class="n">${b ? `<b>${usd(v)}</b>` : usd(v)}</td></tr>`;
  return `<h1>Ledger</h1><p class="muted">Acting as ${ui.act}. Switch managers on Overview.</p>
  <div class="two"><section class="card"><h2>Totals</h2><p class="muted">All payments since Sep 2026, without refunds.</p><table><tbody>${line('Customer payments', sales)}${RATES.map((r, i) => line(`${ROLES[i]}, ${r}%`, -lv(i))).join('')}${line('Company keeps', sales - com, 1)}</tbody></table><p class="muted small" style="margin:12px 0 0">Before card fees and the cost of running the apps.</p></section>
  <section class="card"><h2>Waiting for approval</h2>${requests.length ? requests.map((r, i) => `<div style="border-top:1px solid var(--line);padding:12px 0"><p style="margin:0 0 8px">${esc(r.text)}. Requested by ${r.by}.</p><div class="acts"><button class="btn" data-act="approve" data-v="${i}" ${r.by === ui.act ? 'disabled' : ''}>Approve as ${ui.act}</button><button class="btn alt" data-act="reject" data-v="${i}">Withdraw</button></div>${r.by === ui.act ? '<p class="small muted" style="margin:8px 0 0">A different manager has to approve this.</p>' : ''}</div>`).join('') : '<p class="muted">Nothing is waiting.</p>'}</section></div>
  <section class="card"><h2>Commissions to pay</h2><p class="muted">Send the money by bank or PayPal, then mark it paid here. This demo doesn't move money.</p>${table(['Name','ID','Paid by',...(cb ? ['>Earned','>Charge Back'] : []),'>To pay',''], due.map(a => { const v = balance(a.id); return `<tr><td>${esc(a.name)}</td><td>${a.id}</td><td>${a.pay}</td>${cb ? `<td class="n">${usd(unpaid(a.id))}</td><td class="n">${owed(a.id) ? usd(-owed(a.id)) : '$0.00'}</td>` : ''}<td class="n"><b>${usd(Math.max(0, v))}</b>${v < 0 ? `<br><span class="small muted">${usd(-v)} carries over</span>` : ''}</td><td class="n">${v > 0 ? `<button class="lnk" data-act="payout" data-v="${a.id}">Mark paid</button>` : ''}</td></tr>`; }), 'Everyone is paid up.')}</section>
  <section class="card"><h2>Payment by payment</h2><p class="muted">Commissions are shown by ID.</p>${table(['Date','Order #','>Paid','Sales Manager','Seller','Brought on the seller','>Company keeps',''], [...pays].sort((a, b) => b.m - a.m || b.d - a.d || b.no - a.no).map(p => `<tr><td class="nw">${date(p.m, p.d)}</td><td class="nw">${p.o.no}</td><td class="n">${usd(p.amt)}</td>${p.splits.map(s => `<td class="nw">${p.refunded ? '-' : s.id ? `${usd(s.amt)}<br><span class="small muted">${s.id}</span>` : '<span class="muted">Company</span>'}</td>`).join('')}<td class="n">${p.refunded ? '$0.00' : usd(p.amt - sum(p.splits.filter(s => s.id), s => s.amt))}</td><td class="n">${p.refunded ? pill('Refunded') : pending(p) ? pill('Pending') : `<button class="lnk" data-act="refund" data-v="${p.no}">Refund</button>`}</td></tr>`))}<p class="muted small" style="margin:12px 0 0">If commission on a refunded payment was already paid out, a Charge Back applies to the next payment.</p></section>
  <section class="card"><h2>Account changes</h2><p class="muted">Correct who brought on an Account Rep. It applies to future payments only.</p><button class="btn alt" data-act="move">Move an Account Rep</button>${changes.length ? `<ul>${changes.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}</section>`;
}
function repsPage() {
  const b = aff(MGR);
  return `<div class="row"><h1>Account Reps</h1><button class="btn" data-act="add-top">Add Account Rep</button></div><p class="muted">Open a name to see who they brought on. Amounts are total commissions earned.</p><section class="card tree"><details open><summary><b>${esc(b.name)}</b><span class="pill good">Sales Manager</span><span class="muted small">${b.id}</span><span class="muted small">${active(b.id)} paying</span><span class="amt">${usd(earned(b.id))}</span></summary>${tree(b.id, null)}</details></section>`;
}
const PAGES = {overview: ['Overview', overview], orders: ['Orders', ordersPage], ledger: ['Ledger', ledger], reps: ['Account Reps', repsPage]};
function render() {
  $('#affiliate').innerHTML = `<p class="demo"><b>Private demo.</b> People, sales and payouts are made up. Reloading the page resets everything.</p>
  <div class="seg" role="group" aria-label="View"><button data-act="view" data-v="aff" aria-pressed="${ui.view === 'aff'}">Sales team</button><button data-act="view" data-v="office" aria-pressed="${ui.view === 'office'}">Back office</button></div>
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
  dialog('New Account Rep', `Brought on by ${esc(nm(up))}. Joining is free.`, field('f-name', 'Full name') + field('f-email', 'Email', 'email') + `<label>Paid by<select id="f-pay"><option>Bank</option><option>PayPal</option></select></label>`, 'Add Account Rep', () => {
    const name = val('f-name'), email = val('f-email').toLowerCase();
    if (!name) return 'Enter a name.'; if (badEmail(email)) return 'Enter a valid email.';
    if (affs.some(a => a.email === email)) return 'That email already has an account.';
    const id = newNo(8, n => aff(n)); affs.push({id, name, email, up, pay: val('f-pay')}); toast(`${name} added with ID ${id}.`);
  });
}
// One order form for both pages. From a sales page the plan is set and the tester picks who made the sale.
const DONE = {};
const TITLES = {0: 'Solo Builder', 1: 'Builder', 2: 'Solo', 3: 'Team', 4: 'Pro'};
function newOrder(seller, fixed, annual) {
  const page = fixed !== undefined;
  const choices = PLANS.flatMap((p, i) => [[String(i), `${p[0]}, ${p[1]}: ${usd(p[2])}/mo`],
    ...(FLOORING.includes(i) ? [[i + 'a', `${p[0]}, ${p[1]}, annual: ${usd(p[2] * YEAR)}/yr`]] : [])]);
  dialog(page ? `Test order: ${TITLES[fixed]}${annual ? ', annual' : ''}` : 'Test a new customer',
    page ? `${usd(priceOf({plan: fixed, annual}))} a ${annual ? 'year' : 'month'}. No one is charged.` : `${esc(nm(seller))} gets credit for this sale.`,
    field('f-co', 'Company name') + field('f-name', 'Contact name') + field('f-email', 'Email', 'email')
    + (page ? `<label>Sold by<select id="f-seller">${affOpts(MGR)}</select></label>` : `<label>Plan<select id="f-plan">${options(choices)}</select></label>`)
    + '<label>Start with<select id="f-start"><option value="Active">First payment today</option><option value="Trial">14-day free trial</option></select></label>',
    page ? 'Place test order' : 'Add customer', () => {
    const co = val('f-co'), who = val('f-name'), email = val('f-email').toLowerCase();
    if (!co || !who) return 'Enter the company and contact name.'; if (badEmail(email)) return 'Enter a valid email.';
    if (orders.some(o => o.email === email)) return 'That email already belongs to a customer.';
    const o = {no: 'BFF-' + newNo(6, n => orders.some(x => x.no === 'BFF-' + n)), co, who, email, plan: page ? fixed : parseInt(val('f-plan'), 10), annual: page ? !!annual : val('f-plan').endsWith('a'), seller: page ? val('f-seller') : seller, m: month, d: day, status: val('f-start')};
    orders.push(o); if (o.status === 'Active') charge(o, month, day);
    if (page) { receipt(o); return DONE; }
    toast(o.status === 'Active' ? `Payment recorded. ${nm(o.seller)} earned ${usd(sum(split(o.seller, priceOf(o)).filter(s => s.id === o.seller), s => s.amt))}.` : 'Trial started. No commission until they pay.');
  });
}
// Test booking for Enterprise. Nothing is sent or saved.
function bookCall() {
  const now = new Date(), today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  dialog('Book a call', 'Tell us about your company and pick a time. This is a test, so nothing is sent.',
    field('f-co', 'Company name') + field('f-name', 'Your name') + field('f-email', 'Email', 'email') + field('f-phone', 'Phone', 'tel') + field('f-day', 'Preferred day', 'date')
    + '<label>Best time<select id="f-time"><option>Morning</option><option>Afternoon</option></select></label>', 'Book a call', () => {
    const co = val('f-co'), who = val('f-name'), d = val('f-day');
    if (!co || !who) return 'Enter your company and name.'; if (badEmail(val('f-email'))) return 'Enter a valid email.';
    if (val('f-phone').replace(/\D/g, '').length < 10) return 'Enter a phone number with area code.';
    if (!d) return 'Pick a day.'; if (d < today) return 'Pick today or a later day.';
    const day = new Date(d + 'T12:00').toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'});
    $('#dlg').innerHTML = `<h2 id="dlg-title">Test call booked</h2><p>${esc(who)} from ${esc(co)}<br><b>${day}, ${val('f-time').toLowerCase()}</b></p><p class="muted">On a live page, this is where the customer would see their confirmation.</p><div class="acts"><button class="btn" data-act="close">Done</button></div>`;
    $('#dlg .btn').focus(); return DONE;
  });
  $('#f-day').min = today;
}
function receipt(o) {
  const parts = split(o.seller, priceOf(o)), total = sum(parts, s => s.amt), paid = o.status === 'Active';
  const row = (a, v, b) => `<tr><td>${b ? `<b>${a}</b>` : a}</td><td class="n">${b ? `<b>${v}</b>` : v}</td></tr>`;
  $('#dlg').innerHTML = `<h2 id="dlg-title">${paid ? 'Test order placed' : 'Free trial started'}</h2><p class="muted">${o.no}, ${esc(o.co)}. ${o.annual ? (paid ? 'Commission on the full year is paid now, then again when they renew.' : 'No commission until the first payment. Then the full year pays:') : paid ? 'Commissions repeat every month they stay.' : 'No commission until the first payment. After that, each month pays:'}</p>
  <table><tbody>${row(o.annual ? 'Customer pays for the year' : 'Customer pays', usd(priceOf(o)))}${parts.map(s => row(`${esc(nm(s.id))}<br><span class="small muted">${ROLES[s.role]}, ${RATES[s.role]}%</span>`, usd(s.amt))).join('')}${row('Company keeps', usd(priceOf(o) - total), 1)}</tbody></table>
  <div class="acts" style="margin-top:18px"><button class="btn" data-act="see-order" data-v="${o.no}">See it in Orders</button><button class="btn alt" data-act="close">Done</button></div>`;
  $('#dlg .btn').focus();
}
const ACT = {
  view: v => { ui.view = v; }, page: v => { ui.page = v; ui.open = null; scrollTo(0, 0); }, open: v => { ui.open = ui.open === v ? null : v; },
  'add-aff': () => addAff(ui.me), 'add-top': () => addAff(MGR),
  'add-order': () => newOrder(ui.me), buy: v => newOrder(null, parseInt(v, 10), v.endsWith('a')),
  call: () => bookCall(),
  'see-order': v => { $('#dlg').close(); ui.view = 'office'; ui.page = 'orders'; ui.open = v; show('affiliate'); },
  start: v => { const o = orders.find(x => x.no === v); if (o.status !== 'Trial') return; o.status = 'Active'; charge(o, month, day); toast('First payment recorded. Commissions added.'); },
  cancel: v => { orders.find(x => x.no === v).status = 'Canceled'; toast(`${v} canceled. No future commissions.`); },
  next: () => { month++; day = 28; const l = orders.filter(o => o.status === 'Active' && (!o.annual || month - Math.max(...pays.filter(p => p.o === o).map(p => p.m)) >= 12)); l.forEach(o => charge(o, month, Math.min(o.d, 28))); toast(`${l.length} customers billed for ${monthName(month)}.`); },
  payout: v => { const t = balance(v), back = owed(v); if (t <= 0) return;
    good().forEach(p => p.splits.forEach(s => { if (s.id === v) s.paid = true; })); backs(v).forEach(x => { x.s.settled = true; });
    toast(`${usd(t)} marked paid to ${nm(v)}${back ? `, after a ${usd(back)} Charge Back` : ''}.`); },
  refund: v => { const p = pays.find(x => x.no === +v); requests.push({type: 'refund', p, by: ui.act, text: `Refund ${usd(p.amt)} on ${p.o.no}, paid ${date(p.m, p.d)}`}); toast('Refund requested. A second manager has to approve it.'); },
  move: () => dialog('Move an Account Rep', 'A second manager has to approve this.', `<label>Account Rep<select id="f-a">${repOpts()}</select></label><label>Brought on by<select id="f-up">${affOpts()}</select></label>`, 'Request change', () => {
    const a = val('f-a'), up = val('f-up');
    if (aff(a).up === up) return 'That is already who brought them on.';
    if (loops(a, up)) return "An Account Rep can't be placed under themselves or their own team.";
    if (requests.some(r => r.a === a)) return 'A change for this Account Rep is already waiting.';
    requests.push({type: 'move', a, up, by: ui.act, text: `Move ${nm(a)} from ${nm(aff(a).up)} to ${nm(up)}`}); toast('Change requested. A second manager has to approve it.');
  }),
  approve: v => { const r = requests[+v]; if (!r || r.by === ui.act) return;
    if (r.type === 'move' && loops(r.a, r.up)) { toast("This would place an Account Rep under their own team, so it can't be approved."); return; }
    requests.splice(+v, 1);
    if (r.type === 'refund') Object.assign(r.p, {refunded: true, rm: month, rd: day}); else aff(r.a).up = r.up;
    changes.unshift(`${r.text}. Requested by ${r.by}, approved by ${ui.act}.`); const back = r.type === 'refund' ? sum(r.p.splits.filter(s => s.paid), s => s.amt) : 0; toast(back ? `Approved. ${usd(back)} Charge Back applies to the next payments.` : 'Approved.'); },
  reject: v => { requests.splice(+v, 1); toast('Request withdrawn.'); },
  close: () => { $('#dlg').close(); },
  save: () => { const e = onSave(); if (e === DONE) return true; if (e) { $('#dlg .err').textContent = e; return true; } $('#dlg').close(); }
};
function loops(a, up) { for (let x = up; x; x = aff(x).up) if (x === a) return true; return false; }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const {act, v} = b.dataset; if (ACT[act](v) === true) return;
  if (['add-aff', 'add-top', 'add-order', 'buy', 'call', 'move'].includes(act)) return;
  render();
  const again = [...document.querySelectorAll(`#affiliate [data-act="${act}"]`)].find(x => x.dataset.v === v); if (again) again.focus({preventScroll: true});
});
document.addEventListener('change', e => { if (e.target.id === 'viewas') { ui.me = e.target.value; render(); $('#viewas').focus(); } if (e.target.id === 'actas') { ui.act = e.target.value; toast(`Acting as ${ui.act}.`); } });
const TABS = {home: null, builders: '#tab-builders', flooring: '#tab-flooring', affiliate: '#tab-affiliate'};
function show(name) {
  for (const [k, tab] of Object.entries(TABS)) {
    $('#' + k).hidden = k !== name;
    if (tab) k === name ? $(tab).setAttribute('aria-current', 'page') : $(tab).removeAttribute('aria-current');
  }
  document.body.classList.toggle('dark', name === 'builders');
  if (name === 'affiliate') render(); scrollTo(0, 0);
}
// Page prices come from PLANS, so the sales page and the demo can't disagree.
function prices(bill) {
  document.querySelectorAll('[data-price]').forEach(el => { const i = +el.dataset.price; el.textContent = '$' + (priceOf({plan: i, annual: bill && FLOORING.includes(i)}) / 100).toLocaleString('en-US'); });
  document.querySelectorAll('[data-per]').forEach(el => { el.textContent = bill ? '/year' : '/month'; });
  document.querySelectorAll('#flooring [data-act="buy"]').forEach(b => { b.dataset.v = parseInt(b.dataset.v, 10) + bill; });
  document.querySelectorAll('[data-bill]').forEach(b => b.setAttribute('aria-pressed', b.dataset.bill === bill));
}
prices('');
document.querySelectorAll('[data-bill]').forEach(b => b.addEventListener('click', () => prices(b.dataset.bill)));
$('#tab-flooring').addEventListener('click', () => show('flooring'));
$('#tab-builders').addEventListener('click', () => show('builders'));
$('#tab-affiliate').addEventListener('click', () => show('affiliate'));
$('#home-link').addEventListener('click', () => show('home'));
document.querySelectorAll('[data-plans]').forEach(b => b.addEventListener('click', () => { const s = $(b.dataset.plans); s.scrollIntoView(); s.focus({preventScroll: true}); }));
})();
