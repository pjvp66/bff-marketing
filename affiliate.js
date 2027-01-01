(() => {
'use strict';
/* TeamBFF affiliate demo. All people, sales and payouts are made up; reloading resets it.
   One Sales Manager earns on every subscription, the seller earns on their own sales,
   and whoever brought on the seller earns one step up only. */
const RATES = [10, 15, 5];
const ROLES = ['Sales Manager', 'Seller', 'Brought on the seller'];
const MGR = '41827365';
const PLANS = [
  ['BuildersBFF', 'Up to 3 active jobs', 11900], ['BuildersBFF', 'Up to 10 active jobs', 23900],
  ['BFF Flooring', 'Solo', 5900], ['BFF Flooring', 'Team', 11900], ['BFF Flooring', 'Pro', 23900],
  ['BuildersBFF', 'Up to 25 active jobs', 35900], ['BFF Flooring', 'Distributor', 35900]]; // Enterprise has no price here; its button books a call.
const YEAR = 10; // An annual plan costs 10 months. Commission is paid on the full year up front.
const FLOORING = [2, 3, 4, 6];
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
// Two levels under the Sales Manager: Account Managers are brought on by the Sales Manager, Account Reps by an Account Manager. Account Reps can't recruit.
// Each row: ID, name, brought on by, paid by, last 4 or none, company, street, city, W-9 on file, started (month, day in 2026).
const affs = [
  ['41827365','Paul',null,'Bank','4821','','12 Sample St','Miami, FL 33101',1,7,3],
  ['73019482','Maria Lopez','41827365','Bank','7306','Lopez Sales LLC','48 Example Ave','Orlando, FL 32801',1,7,10],
  ['58264017','Derek Shaw','41827365','PayPal','','','305 Test Rd','Tampa, FL 33602',1,7,21],
  ['90637154','Tina Brooks','41827365','PayPal','','Brooks Marketing','77 Demo Ln','Atlanta, GA 30303',1,8,2],
  ['30469582','Grace Lin','41827365','Bank','1158','','9 Sample Ct','Austin, TX 78701',0,10,5],
  ['26481793','Sam Carter','73019482','Bank','9042','','210 Example St','Orlando, FL 32803',1,8,14],
  ['64950328','Nina Patel','73019482','PayPal','','Patel Group','16 Test Blvd','Naples, FL 34102',1,9,1],
  ['81346075','Kim Reed','73019482','PayPal','','','530 Demo Dr','Ocala, FL 34470',0,9,19],
  ['37512896','Joe Walsh','58264017','Bank','6617','Walsh Supply','84 Sample Way','Tampa, FL 33609',1,8,28],
  ['15793640','Beth Cole','58264017','PayPal','','','21 Example Pl','Sarasota, FL 34236',1,10,2],
  ['49078231','Luis Ortega','90637154','Bank','3380','','640 Test St','Macon, GA 31201',1,10,12],
  ['62805917','Omar Haddad','90637154','Bank','2294','Haddad Floors','3 Demo Cir','Athens, GA 30601',0,10,20]
].map(([id, name, up, type, last4, company, street, city, w9, m, d], i) => {
  const email = name.toLowerCase().replace(' ', '.') + '@example.com';
  return {id, name, up, email, phone: `(555) 555-01${String(i + 10)}`, company, street, city, w9: !!w9, m: 2026 * 12 + m, d,
    pay: type === 'Bank' ? {type, holder: name, bank: 'Sample Bank', kind: 'Checking', last4} : {type, email}};
});
const level = id => id === MGR ? 0 : aff(id).up === MGR ? 1 : 2;
const ROLE_NAMES = ['Sales Manager', 'Account Manager', 'Account Rep'];
const levelName = id => ROLE_NAMES[level(id)];
const repsOf = id => affs.filter(a => a.up === id);
const aff = id => affs.find(a => a.id === id);
const nm = id => id ? aff(id).name : 'Company';
// Referral links: opening SITE?ref=<rep ID> credits that rep on every order form. Unknown IDs are ignored.
const SITE = 'https://pjvp66.github.io/bff-marketing/';
const refLink = id => `${SITE}?ref=${id}`;
const REF = (id => aff(id) ? id : null)(new URLSearchParams(location.search).get('ref'));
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

const ui = {view: 'aff', page: 'overview', me: '41827365', open: null, act: 'Paul', rep: null, shown: new Set()};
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
const upOpts = () => options(affs.filter(a => level(a.id) < 2).map(a => [a.id, `${a.name}, ${levelName(a.id)}`]));
const repOpts = () => options(affs.filter(a => a.id !== MGR).map(a => [a.id, `${a.name}, ${a.id}`]));
const affOpts = sel => options(affs.map(a => [a.id, `${a.name}, ${a.id === MGR ? 'Sales Manager' : a.id}`]), sel);

const lnk = (a) => `<button class="lnk" data-act="rep" data-v="${a.id}">${esc(a.name)}</button>`;
const salesOf = id => sum(good().filter(p => p.o.seller === id), p => p.amt);
// me = who is looking; null = Admin, which sees each rep's total earnings.
function repTable(list, me, empty) {
  const top = list.some(a => level(a.id) === 1);
  return table(['Name', 'ID', ...(top ? ['>Account Reps'] : []), '>Paying customers', '>Total sales', me ? '>I earned' : '>They earned'],
    list.map(a => `<tr><td>${lnk(a)}</td><td>${a.id}</td>${top ? `<td class="n">${repsOf(a.id).length}</td>` : ''}<td class="n">${active(a.id)}</td><td class="n">${usd(salesOf(a.id))}</td><td class="n">${usd(me ? earned(me, p => p.splits[1].id === a.id) : earned(a.id))}</td></tr>`), empty);
}
const dl = rows => `<dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v ? esc(v) : '<span class="muted">Not added yet</span>'}</dd>`).join('')}</dl>`;
const details = a => dl([['Email', a.email], ['Phone', a.phone], ['Company', a.company], ['Address', [a.street, a.city].filter(Boolean).join(', ')], ['Started', date(a.m, a.d)], ['Tax form', a.w9 ? 'W-9 on file' : 'W-9 needed']]);
const payInfo = a => !a.pay ? '<p class="muted" style="margin:0">Not added yet</p>' : a.pay.type === 'Bank'
  ? dl([['Paid by', 'Bank account'], ['Name on account', a.pay.holder], ['Bank', a.pay.bank], ['Account', `${a.pay.kind}, ending in ${a.pay.last4}`]])
  : dl([['Paid by', 'PayPal'], ['PayPal email', a.pay.email]]);
const customers = id => table(['Customer','Plan','Status','>Price'], orders.filter(o => o.seller === id).map(o => `<tr><td>${esc(o.co)}</td><td>${plan(o)}</td><td>${pill(o.status)}</td><td class="n">${usd(priceOf(o))}${per(o)}</td></tr>`), 'No customers yet.');
function commissions(id) {
  const line = (m, d, p, how, st, amt) => ({m, d, html: `<tr><td class="nw">${date(m, d)}</td><td>${PLANS[p.o.plan][0]}</td><td class="nw">${how}</td><td>${pill(st)}</td><td class="n">${usd(amt)}</td></tr>`});
  const as = (p, s) => `${s.role === 2 && p.o.seller === MGR ? 'Extra on own sale' : ROLES[s.role]}, ${RATES[s.role]}%`;
  const rows = [...backs(id).map(({p, s}) => line(p.rm, p.rd, p, `Charge Back, ${p.o.no}`, s.settled ? 'Applied' : 'Next payment', -s.amt)),
    ...pays.flatMap(p => p.splits.filter(s => s.id === id && (!p.refunded || s.paid)).map(s => line(p.m, p.d, p, as(p, s), s.paid ? 'Paid' : 'Pending', s.amt)))]
    .sort((x, y) => y.m - x.m || y.d - x.d).map(x => x.html);
  return table(['Date','App','Earned as','Status','>Amount'], rows, 'No commissions yet.');
}
const card = (h, body, note) => `<section class="card"><h2>${h}</h2>${note ? `<p class="muted">${note}</p>` : ''}${body}</section>`;

// A rep's profile. The Sales Manager and Admin (me = null) see payment details; an Account Manager sees everything else for their Account Reps.
const canSee = (me, id) => me === null || me === MGR || aff(id).up === me;
function profile(id, me) {
  const a = aff(id), up = aff(a.up), office = me === null, first = esc(a.name.split(' ')[0]);
  const back = up && up.id !== MGR && up.id !== me ? ['rep', up.id, `Back to ${esc(up.name)}`] : ['rep', '', office ? 'Back to the team' : 'Back to my page'];
  return `<button class="lnk back" data-act="${back[0]}" data-v="${back[1]}">${back[2]}</button>
  <h1>${esc(a.name)}</h1><p class="muted">${levelName(id)}, ID ${id}${up ? `. Brought on by ${esc(up.name)}` : ''}.</p>
  <div class="stats${me === MGR && id !== MGR ? ' five' : ''}">${stat('Paying customers', active(id))}${stat('Total sales', usd(salesOf(id)))}${stat(`${first} earned`, usd(earned(id)))}${office || me === MGR ? stat('Waiting to be paid', usd(Math.max(0, balance(id))), 1) : ''}${office ? '' : stat('I earned from their sales', usd(earned(me, p => p.splits[1].id === id)), me !== MGR)}</div>
  <div class="two">${card('Details', details(a) + (office ? `<div class="acts" style="margin-top:16px"><button class="btn alt" data-act="w9" data-v="${id}">${a.w9 ? 'Mark W-9 as needed' : 'Mark W-9 on file'}</button></div>` : ''))}${office || me === MGR ? card('Getting paid', payInfo(a), `Only ${id === MGR ? '' : `${first}, `}the Sales Manager and Admin can see this.`) : ''}</div>
  ${level(id) === 1 ? card('Account Reps', repTable(repsOf(id), me, 'No Account Reps yet.'), `Account Reps ${first} brought on. Click a name to see their page.`) : ''}
  ${card('Customers', customers(id))}${card('Commissions', commissions(id))}`;
}

// Sales Manager and Admin only: click a name to open all of that person's information under it, with an Account Manager's Account Reps inside.
function repList(list, me) {
  if (!list.length) return '<p class="muted">No Account Managers yet.</p>';
  return `<ul class="reps">${list.map(a => {
    const open = ui.shown.has(a.id), top = level(a.id) === 1, first = esc(a.name.split(' ')[0]), H = top ? 'h3' : 'h4';
    const fact = (l, v) => `<span class="fact"><span>${l}</span>${v}</span>`;
    return `<li><div class="rep-row"><button class="rep-name" data-act="show-rep" data-v="${a.id}" aria-expanded="${open}">${esc(a.name)}</button>
      ${fact('ID', a.id)}${top ? fact('Account Reps', repsOf(a.id).length) : ''}${fact('Paying customers', active(a.id))}${fact('Total sales', usd(salesOf(a.id)))}</div>
      ${open ? `<div class="rep-info"><div class="two"><div><${H}>${levelName(a.id)} information</${H}>${details(a)}</div>
        <div><${H}>Getting paid</${H}>${payInfo(a)}<${H} class="gap">Earnings</${H}>${dl([[`${first} earned`, usd(earned(a.id))], ['Waiting to be paid', usd(Math.max(0, balance(a.id)))], ...(me ? [["I earned from their sales", usd(earned(me, p => p.o.seller === a.id))]] : [])])}</div></div>
        <button class="btn alt" data-act="rep" data-v="${a.id}" aria-label="See ${esc(a.name)}'s customers and commissions">See customers and commissions</button>
        ${top ? `<div class="l2"><h3>${first}'s Account Reps</h3>${repsOf(a.id).length ? repList(repsOf(a.id), me) : '<p class="muted">No Account Reps yet.</p>'}</div>` : ''}</div>` : ''}</li>`;
  }).join('')}</ul>`;
}

function affPage() {
  if (ui.rep && canSee(ui.me, ui.rep)) return profile(ui.rep, ui.me);
  const me = aff(ui.me), lv = level(me.id);
  const how = [[['I sell it myself', 30], ['An Account Manager sells it', 15], ['An Account Rep sells it', 10]], [['I sell it myself', 15], ['An Account Rep I brought on sells it', 5]], [['I sell it myself', 15]]][lv];
  return `<div class="row"><h1>${esc(me.name)}</h1>${limited() ? '' : `<label class="inline">View as <select id="viewas">${affOpts(me.id)}</select></label>`}</div>
  <p class="muted">${levelName(me.id)}, ID ${me.id}${me.up ? `. Brought on by ${esc(nm(me.up))}` : ''}.</p>
  <div class="stats">${stat('Waiting to be paid', usd(Math.max(0, balance(me.id))), 1)}${stat('Paid so far', usd(earned(me.id, (p, s) => s.paid) + owed(me.id)))}${stat('Earned in ' + monthName(month), usd(earned(me.id, p => p.m === month)))}${stat('My paying customers', active(me.id))}</div>
  ${lv < 2 ? card(lv ? 'My Account Reps' : 'Account Managers', (lv ? repTable(repsOf(me.id), me.id, 'No Account Reps yet.') : repList(repsOf(MGR), MGR)) + `<div class="acts" style="margin-top:16px"><button class="btn" data-act="add-aff">Test a new ${ROLE_NAMES[lv + 1]}</button></div>`, lv ? 'Account Reps I brought on. Click a name to see their page.' : "Click a name to see all of that Account Manager's information and their Account Reps. Click it again to close.") : ''}
  <div class="two">${card('My details', details(me) + '<div class="acts" style="margin-top:16px"><button class="btn alt" data-act="edit-me">Edit my details</button></div>')}${card('How I get paid', payInfo(me) + `<div class="acts" style="margin-top:16px"><button class="btn alt" data-act="edit-pay">${me.pay ? 'Change' : 'Add'} bank or PayPal</button></div>`, lv ? 'Only I, the Sales Manager and Admin can see this.' : 'Only I and Admin can see this.')}</div>
  ${card('My referral link', `<div class="linkbox"><a href="${refLink(me.id)}" target="_blank" rel="noopener">${refLink(me.id)}</a></div><div class="acts" style="margin-top:16px"><button class="btn" data-act="copy-link" data-v="${me.id}">Copy link</button><button class="btn alt" data-act="add-order">Test a new customer</button></div>`, me.temp ? "People added in this demo disappear when the page reloads, so this link won't credit them yet." : `Orders placed from this link are credited to Rep ID ${me.id}. Test orders only.`)}
  ${card('How I earn', table(['Who makes the sale','>I earn','>On the $' + PLANS[0][2] / 100 + ' plan'], how.map(r => `<tr><td>${r[0]}</td><td class="n">${r[1]}%</td><td class="n">${usd(PLANS[0][2] * r[1] / 100)}</td></tr>`)), "Every month a customer pays, for as long as they stay. Annual plans pay commission on the full year up front. Free trials and sign-ups don't pay.")}
  ${card('My customers', customers(me.id))}${card('My commissions', commissions(me.id))}`;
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
  <section class="card"><h2>Commissions to pay</h2><p class="muted">Send the money by bank or PayPal, then mark it paid here. This demo doesn't move money.</p>${table(['Name','ID','Paid by',...(cb ? ['>Earned','>Charge Back'] : []),'>To pay',''], due.map(a => { const v = balance(a.id); return `<tr><td>${esc(a.name)}</td><td>${a.id}</td><td class="nw">${!a.pay ? '<span class="muted">Not added yet</span>' : a.pay.type === 'Bank' ? `Bank, ${a.pay.last4}` : 'PayPal'}</td>${cb ? `<td class="n">${usd(unpaid(a.id))}</td><td class="n">${owed(a.id) ? usd(-owed(a.id)) : '$0.00'}</td>` : ''}<td class="n"><b>${usd(Math.max(0, v))}</b>${v < 0 ? `<br><span class="small muted">${usd(-v)} carries over</span>` : ''}</td><td class="n">${v > 0 && a.pay ? `<button class="lnk" data-act="payout" data-v="${a.id}">Mark paid</button>` : ''}</td></tr>`; }), 'Everyone is paid up.')}</section>
  <section class="card"><h2>Payment by payment</h2><p class="muted">Commissions are shown by ID.</p>${table(['Date','Order #','>Paid','Sales Manager','Seller','Brought on the seller','>Company keeps',''], [...pays].sort((a, b) => b.m - a.m || b.d - a.d || b.no - a.no).map(p => `<tr><td class="nw">${date(p.m, p.d)}</td><td class="nw">${p.o.no}</td><td class="n">${usd(p.amt)}</td>${p.splits.map(s => `<td class="nw">${p.refunded ? '-' : s.id ? `${usd(s.amt)}<br><span class="small muted">${s.id}</span>` : '<span class="muted">Company</span>'}</td>`).join('')}<td class="n">${p.refunded ? '$0.00' : usd(p.amt - sum(p.splits.filter(s => s.id), s => s.amt))}</td><td class="n">${p.refunded ? pill('Refunded') : pending(p) ? pill('Pending') : `<button class="lnk" data-act="refund" data-v="${p.no}">Refund</button>`}</td></tr>`))}<p class="muted small" style="margin:12px 0 0">If commission on a refunded payment was already paid out, a Charge Back applies to the next payment.</p></section>
  <section class="card"><h2>Account changes</h2><p class="muted">Correct who brought on a team member. It applies to future payments only.</p><button class="btn alt" data-act="move">Move a team member</button>${changes.length ? `<ul>${changes.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}</section>`;
}
function repsPage() {
  if (ui.rep) return profile(ui.rep, null);
  return `<div class="row"><h1>Team</h1><button class="btn" data-act="add-top">Add Account Manager</button></div>
  ${card('Sales Manager', repTable([aff(MGR)], null))}${card('Account Managers', repList(repsOf(MGR), null), "Click a name to see all of that Account Manager's information and their Account Reps. Click it again to close.")}`;
}
const PAGES = {overview: ['Overview', overview], orders: ['Orders', ordersPage], ledger: ['Ledger', ledger], reps: ['Team', repsPage]};
// Sample login, not security. A Rep ID opens only that rep's back office. The Sales Manager's ID opens everything.
// On the regular link, blank opens everything too. On a rep's referral link, only that rep's ID works.
let user = null;
const limited = () => user !== MGR;
function loginPage() {
  const note = REF ? `Enter Rep ID ${REF} to open that back office. The password can stay blank.` : 'Enter a Rep ID to open that rep\'s back office, or leave both boxes blank to see everything.';
  $('#affiliate').innerHTML = `<form class="card login" id="login" novalidate><h1>Log in</h1><p class="muted">Sample only. ${note}</p>
  <label>Rep ID<input id="l-id" type="text" inputmode="numeric" autocomplete="off" aria-describedby="l-err"></label>
  <label>Password<input id="l-pass" type="password" autocomplete="off"></label>
  <p class="err" id="l-err" role="alert"></p><button type="submit" class="btn">Log in</button></form>`;
}
function logIn() {
  const typed = val('l-id').replace(/\s/g, ''), id = typed || (REF ? '' : MGR);
  const bad = !id ? 'Enter your Rep ID.' : REF && id !== REF ? `This link only opens Rep ID ${REF}.` : !aff(id) ? "That Rep ID isn't on the team. Check the number." : '';
  if (bad) { $('#l-err').textContent = bad; $('#l-id').setAttribute('aria-invalid', 'true'); $('#l-id').focus(); return; }
  user = id; ui.me = id; ui.rep = null; render(); scrollTo(0, 0);
  const h = $('#affiliate h1'); if (h) { h.tabIndex = -1; h.focus({preventScroll: true}); }
}
document.addEventListener('submit', e => { if (e.target.id === 'login') { e.preventDefault(); logIn(); } });
function render() {
  if (!user) return loginPage();
  if (limited()) { ui.view = 'aff'; ui.me = user; }
  $('#affiliate').innerHTML = `<p class="demo"><b>Private demo.</b> People, sales and payouts are made up. Reloading the page resets everything.</p>
  <div class="row">${limited() ? '<b>My back office</b>' : `<div class="seg" role="group" aria-label="View"><button data-act="view" data-v="aff" aria-pressed="${ui.view === 'aff'}">Sales team</button><button data-act="view" data-v="office" aria-pressed="${ui.view === 'office'}">Admin</button></div>`}<button class="btn alt" data-act="logout">Log out</button></div>
  ${ui.view === 'aff' ? '<div style="height:22px"></div>' + affPage() : `<nav class="sub" aria-label="Admin">${Object.entries(PAGES).map(([k, v]) => `<button data-act="page" data-v="${k}" ${ui.page === k ? 'aria-current="page"' : ''}>${v[0]}</button>`).join('')}</nav>` + PAGES[ui.page][1]()}`;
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
  if (level(up) > 1) return;
  dialog(`New ${ROLE_NAMES[level(up) + 1]}`, `Brought on by ${esc(nm(up))}. Joining is free. They add the rest of their details on their own page.`, field('f-name', 'Full name') + field('f-email', 'Email', 'email') + field('f-phone', 'Phone (optional)', 'tel'), `Add ${ROLE_NAMES[level(up) + 1]}`, () => {
    const name = val('f-name'), email = val('f-email').toLowerCase(), phone = val('f-phone');
    if (!name) return 'Enter a name.'; if (badEmail(email)) return 'Enter a valid email.'; if (phone && badPhone(phone)) return 'Enter a phone number with area code.';
    if (affs.some(a => a.email === email)) return 'That email already has an account.';
    const id = newNo(8, n => aff(n)); affs.push({id, name, email, phone, up, company: '', street: '', city: '', w9: false, m: month, d: day, pay: null, temp: true}); toast(`${name} added with ID ${id}.`);
  });
}
const badPhone = t => t.replace(/\D/g, '').length < 10;
const fill = (id, v) => { $('#' + id).value = v || ''; };
function editMe() {
  const a = aff(ui.me);
  dialog('My details', 'Demo only. Please use made-up details.', field('f-name', 'Full name') + field('f-email', 'Email', 'email') + field('f-phone', 'Phone', 'tel') + field('f-co', 'Company name (optional)') + field('f-street', 'Street address') + field('f-city', 'City, state and ZIP'), 'Save', () => {
    const name = val('f-name'), email = val('f-email').toLowerCase();
    if (!name) return 'Enter a name.'; if (badEmail(email)) return 'Enter a valid email.'; if (badPhone(val('f-phone'))) return 'Enter a phone number with area code.';
    if (!val('f-street') || !val('f-city')) return 'Enter your full mailing address.';
    if (affs.some(x => x !== a && x.email === email)) return 'That email already has an account.';
    Object.assign(a, {name, email, phone: val('f-phone'), company: val('f-co'), street: val('f-street'), city: val('f-city')}); toast('Details saved.');
  });
  [['f-name', a.name], ['f-email', a.email], ['f-phone', a.phone], ['f-co', a.company], ['f-street', a.street], ['f-city', a.city]].forEach(x => fill(...x));
}
// Only the last 4 digits of the account are kept, and only until the page reloads. The routing number is checked, not kept.
function payFields() { const bank = val('f-type') === 'Bank'; $('#f-bank').hidden = !bank; $('#f-paypal').hidden = bank; }
function editPay() {
  const a = aff(ui.me), p = a.pay || {};
  dialog('How I get paid', 'Demo only. Please use made-up details, not a real account.', `<label>Pay me by<select id="f-type">${options([['Bank', 'Bank account'], ['PayPal', 'PayPal']], p.type)}</select></label>
    <div id="f-bank">${field('f-holder', 'Name on account')}${field('f-bankname', 'Bank name')}<label>Account type<select id="f-kind">${options([['Checking', 'Checking'], ['Savings', 'Savings']], p.kind)}</select></label>${field('f-routing', 'Routing number, 9 digits')}${field('f-acct', 'Account number')}</div>
    <div id="f-paypal">${field('f-ppemail', 'PayPal email', 'email')}</div>`, 'Save', () => {
    if (val('f-type') === 'PayPal') { if (badEmail(val('f-ppemail'))) return 'Enter a valid PayPal email.'; a.pay = {type: 'PayPal', email: val('f-ppemail').toLowerCase()}; }
    else {
      if (!val('f-holder') || !val('f-bankname')) return 'Enter the name on the account and the bank.';
      if (!/^\d{9}$/.test(val('f-routing'))) return 'The routing number needs 9 digits.'; if (!/^\d{4,17}$/.test(val('f-acct'))) return 'The account number needs 4 to 17 digits.';
      a.pay = {type: 'Bank', holder: val('f-holder'), bank: val('f-bankname'), kind: val('f-kind'), last4: val('f-acct').slice(-4)};
    }
    toast('Payment details saved.');
  });
  fill('f-holder', p.holder || a.name); fill('f-bankname', p.bank); fill('f-ppemail', p.type === 'PayPal' ? p.email : ''); payFields();
}
// One order form for both pages. From a sales page the plan is set and the tester picks who made the sale.
const DONE = {};
const TITLES = {0: 'Solo Builder', 1: 'Builder', 2: 'Solo', 3: 'Team', 4: 'Pro', 5: 'Developer', 6: 'Distributor'};
function newOrder(seller, fixed, annual) {
  const page = fixed !== undefined;
  const choices = [0, 1, 5, ...FLOORING].map(i => [PLANS[i], i]).flatMap(([p, i]) => [[String(i), `${p[0]}, ${p[1]}: ${usd(p[2])}/mo`],
    ...(FLOORING.includes(i) ? [[i + 'a', `${p[0]}, ${p[1]}, annual: ${usd(p[2] * YEAR)}/yr`]] : [])]);
  dialog(page ? `Test order: ${TITLES[fixed]}${annual ? ', annual' : ''}` : 'Test a new customer',
    page ? `${usd(priceOf({plan: fixed, annual}))} a ${annual ? 'year' : 'month'}. No one is charged.` : `${esc(nm(seller))} gets credit for this sale.`,
    field('f-co', 'Company name') + field('f-name', 'Contact name') + field('f-email', 'Email', 'email')
    + (page ? `<label>Sold by<select id="f-seller">${options((REF ? [aff(REF)] : affs).map(a => [a.id, a.id]), REF || MGR)}</select></label>` : `<label>Plan<select id="f-plan">${options(choices)}</select></label>`)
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
  dialog('Book a call', `Tell us about your company and pick a time. This is a test, so nothing is sent.${REF ? ` Your rep's ID is ${REF}.` : ''}`,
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
  <div class="acts" style="margin-top:18px"><button class="btn" data-act="see-order" data-v="${o.no}">${REF && REF !== MGR || user && limited() ? 'See the back office' : 'See it in Orders'}</button><button class="btn alt" data-act="close">Done</button></div>`;
  $('#dlg .btn').focus();
}
const ACT = {
  'copy-link': v => { const no = () => toast('Copying is blocked here. Select the link and copy it.');
    if (navigator.clipboard) navigator.clipboard.writeText(refLink(v)).then(() => toast('Referral link copied.'), no); else no(); return true; },
  'show-rep': v => { ui.shown.has(v) ? ui.shown.delete(v) : ui.shown.add(v); },
  logout: () => { user = null; ui.view = 'aff'; ui.page = 'overview'; ui.open = null; ui.rep = null; ui.shown.clear(); render(); scrollTo(0, 0); $('#l-id').focus({preventScroll: true}); return true; },
  view: v => { ui.view = v; ui.rep = null; }, rep: v => { ui.rep = v || null; scrollTo(0, 0); }, page: v => { ui.page = v; ui.open = null; ui.rep = null; scrollTo(0, 0); }, open: v => { ui.open = ui.open === v ? null : v; },
  'edit-me': editMe, 'edit-pay': editPay, w9: v => { const a = aff(v); a.w9 = !a.w9; toast(`${a.name}: W-9 ${a.w9 ? 'on file' : 'needed'}.`); },
  'add-aff': () => addAff(ui.me), 'add-top': () => addAff(MGR),
  'add-order': () => newOrder(ui.me), buy: v => newOrder(null, parseInt(v, 10), v.endsWith('a')),
  call: () => bookCall(),
  'see-order': v => { $('#dlg').close(); ui.view = 'office'; ui.page = 'orders'; ui.open = v; ui.rep = null; show('affiliate'); },
  start: v => { const o = orders.find(x => x.no === v); if (o.status !== 'Trial') return; o.status = 'Active'; charge(o, month, day); toast('First payment recorded. Commissions added.'); },
  cancel: v => { orders.find(x => x.no === v).status = 'Canceled'; toast(`${v} canceled. No future commissions.`); },
  next: () => { month++; day = 28; const l = orders.filter(o => o.status === 'Active' && (!o.annual || month - Math.max(...pays.filter(p => p.o === o).map(p => p.m)) >= 12)); l.forEach(o => charge(o, month, Math.min(o.d, 28))); toast(`${l.length} customers billed for ${monthName(month)}.`); },
  payout: v => { const t = balance(v), back = owed(v); if (t <= 0 || !aff(v).pay) return;
    good().forEach(p => p.splits.forEach(s => { if (s.id === v) s.paid = true; })); backs(v).forEach(x => { x.s.settled = true; });
    toast(`${usd(t)} marked paid to ${nm(v)}${back ? `, after a ${usd(back)} Charge Back` : ''}.`); },
  refund: v => { const p = pays.find(x => x.no === +v); requests.push({type: 'refund', p, by: ui.act, text: `Refund ${usd(p.amt)} on ${p.o.no}, paid ${date(p.m, p.d)}`}); toast('Refund requested. A second manager has to approve it.'); },
  move: () => dialog('Move a team member', 'A second manager has to approve this.', `<label>Team member<select id="f-a">${repOpts()}</select></label><label>Brought on by<select id="f-up">${upOpts()}</select></label>`, 'Request change', () => {
    const a = val('f-a'), up = val('f-up');
    if (aff(a).up === up) return 'That is already who brought them on.';
    if (badMove(a, up)) return badMove(a, up);
    if (requests.some(r => r.a === a)) return 'A change for this team member is already waiting.';
    requests.push({type: 'move', a, up, by: ui.act, text: `Move ${nm(a)} from ${nm(aff(a).up)} to ${nm(up)}`}); toast('Change requested. A second manager has to approve it.');
  }),
  approve: v => { const r = requests[+v]; if (!r || r.by === ui.act) return;
    if (r.type === 'move' && badMove(r.a, r.up)) { toast(badMove(r.a, r.up)); return; }
    requests.splice(+v, 1);
    if (r.type === 'refund') Object.assign(r.p, {refunded: true, rm: month, rd: day}); else aff(r.a).up = r.up;
    changes.unshift(`${r.text}. Requested by ${r.by}, approved by ${ui.act}.`); const back = r.type === 'refund' ? sum(r.p.splits.filter(s => s.paid), s => s.amt) : 0; toast(back ? `Approved. ${usd(back)} Charge Back applies to the next payments.` : 'Approved.'); },
  reject: v => { requests.splice(+v, 1); toast('Request withdrawn.'); },
  close: () => { $('#dlg').close(); },
  save: () => { const e = onSave(); if (e === DONE) return true; if (e) { $('#dlg .err').textContent = e; return true; } $('#dlg').close(); }
};
// Keeps the team to two levels.
function badMove(a, up) {
  if (a === up) return "A team member can't be placed under themselves.";
  if (level(up) > 1) return "Account Reps can't have anyone under them.";
  if (up !== MGR && repsOf(a).length) return `${nm(a)} has Account Reps, so they need to stay an Account Manager.`;
  return '';
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const {act, v} = b.dataset; if (ACT[act](v) === true) return;
  if (['add-aff', 'add-top', 'edit-me', 'edit-pay', 'add-order', 'buy', 'call', 'move'].includes(act)) return;
  render();
  const again = [...document.querySelectorAll(`#affiliate [data-act="${act}"]`)].find(x => x.dataset.v === v); if (again) again.focus({preventScroll: true});
});
document.addEventListener('change', e => { if (e.target.id === 'f-type') payFields(); if (e.target.id === 'viewas') { ui.me = e.target.value; ui.rep = null; render(); $('#viewas').focus(); } if (e.target.id === 'actas') { ui.act = e.target.value; toast(`Acting as ${ui.act}.`); } });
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
if (REF) { $('#ref-bar').textContent = `Referred by Rep ID ${REF}`; $('#ref-bar').hidden = false; }
document.querySelectorAll('[data-bill]').forEach(b => b.addEventListener('click', () => prices(b.dataset.bill)));
$('#tab-flooring').addEventListener('click', () => show('flooring'));
$('#tab-builders').addEventListener('click', () => show('builders'));
$('#tab-affiliate').addEventListener('click', () => { ui.rep = null; show('affiliate'); });
document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { show(b.dataset.go); $(TABS[b.dataset.go]).focus({preventScroll: true}); }));
$('#home-link').addEventListener('click', () => show('home'));
document.querySelectorAll('[data-plans]').forEach(b => b.addEventListener('click', () => { const s = $(b.dataset.plans); s.scrollIntoView(); s.focus({preventScroll: true}); }));
})();
