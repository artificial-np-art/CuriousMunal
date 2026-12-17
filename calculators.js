/* Curious Munal calculators.
   Each calculator is one entry in CALCS: id, category, name, formula, inputs, run() and limits.
   The page (tools.html) builds its cards from this list, so adding a calculator means adding one entry. */
(function () {
  'use strict';
  var NF = function (d) { return function (v) { return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }; };
  var FMT = {
    x: function (v) { return NF(2)(v) + '×'; },
    pct: function (v) { return NF(2)(v) + '%'; },
    num: NF(2),
    days: function (v) { return NF(1)(v) + ' days'; },
    yrs: function (v) { return NF(1)(v) + ' years'; }
  };
  function I(id, label, hint, opt) { return { id: id, label: label, hint: hint || '', opt: !!opt }; }
  function pos(v, k, msg) { return v[k] > 0 ? null : { err: msg }; }
  var CAUTION = ' A ratio on its own does not determine creditworthiness or a credit rating.';

  var CALCS = [
    /* ---------- Financial ratios ---------- */
    { id: 'current-ratio', cat: 'ratio', name: 'Current ratio', formula: 'Current assets ÷ Current liabilities',
      inputs: [I('ca', 'Current assets', 'Cash, receivables, inventory and other assets due within 12 months'), I('cl', 'Current liabilities', 'Obligations due within 12 months')],
      run: function (v) { var e = pos(v, 'cl', 'Current liabilities must be greater than zero.'); if (e) return e; var r = v.ca / v.cl;
        return { out: [['Current ratio', r, 'x']], read: r >= 1 ? 'Current assets cover current liabilities ' + FMT.x(r) + '. Comfortable levels differ by industry, so compare with peers and with the company’s own trend.' : 'Current liabilities exceed current assets. Look at operating cash flow, undrawn credit lines and payment patterns before drawing conclusions.' }; },
      limits: 'A balance-sheet snapshot. Inventory and receivables take time to turn into cash, and year-end timing can change the ratio.' },
    { id: 'quick-ratio', cat: 'ratio', name: 'Quick ratio', formula: '(Current assets − Inventory) ÷ Current liabilities',
      inputs: [I('ca', 'Current assets'), I('inv', 'Inventory', 'Stock of goods and materials'), I('cl', 'Current liabilities')],
      run: function (v) { var e = pos(v, 'cl', 'Current liabilities must be greater than zero.'); if (e) return e; var r = (v.ca - v.inv) / v.cl;
        return { out: [['Quick ratio', r, 'x']], read: r >= 1 ? 'Liquid assets (excluding inventory) cover current liabilities ' + FMT.x(r) + '.' : 'Excluding inventory, current assets do not fully cover current liabilities. The company relies on selling stock or on other funding to meet short-term payments.' }; },
      limits: 'Definitions differ: some analysts also exclude prepaid items and count only cash, securities and receivables.' },
    { id: 'debt-equity', cat: 'ratio', name: 'Debt-to-equity ratio', formula: 'Total debt ÷ Total equity',
      inputs: [I('debt', 'Total debt', 'Short-term and long-term borrowings. Some analysts also include lease liabilities'), I('eq', 'Total equity', 'Owners’ funds')],
      run: function (v) { if (v.eq === 0) return { err: 'Equity cannot be zero.' }; var r = v.debt / v.eq;
        return { out: [['Debt-to-equity', r, 'x']], read: v.eq < 0 ? 'Equity is negative, so liabilities exceed assets and the ratio is not meaningful for comparison.' : 'Borrowings are ' + FMT.x(r) + ' equity. Acceptable levels depend on the industry and on how stable cash flows are.' }; },
      limits: 'Book values of equity can differ greatly from market values. Compare with companies in the same industry.' },
    { id: 'debt-assets', cat: 'ratio', name: 'Total debt to total assets', formula: 'Total debt ÷ Total assets × 100',
      inputs: [I('debt', 'Total debt'), I('assets', 'Total assets')],
      run: function (v) { var e = pos(v, 'assets', 'Total assets must be greater than zero.'); if (e) return e; var r = v.debt / v.assets * 100;
        return { out: [['Debt to assets', r, 'pct']], read: 'About ' + FMT.pct(r) + ' of the assets are financed by borrowings. A higher share means less cushion if asset values or earnings fall.' }; },
      limits: 'Uses book values. Off-balance-sheet obligations are not captured.' },
    { id: 'interest-coverage', cat: 'ratio', name: 'Interest coverage ratio', formula: 'EBIT ÷ Interest expense',
      inputs: [I('ebit', 'EBIT', 'Earnings before interest and tax'), I('int', 'Interest expense')],
      run: function (v) { if (v.int <= 0) return { err: 'Interest expense must be greater than zero for this ratio to apply.' }; var r = v.ebit / v.int;
        return { out: [['Interest coverage', r, 'x']], read: r >= 1 ? 'Operating earnings cover interest ' + FMT.x(r) + '. The higher the multiple, the larger the buffer if earnings fall.' : 'Operating earnings do not cover interest. Payments must come from reserves, asset sales or new funding.' }; },
      limits: 'Does not include principal repayments. See the debt service coverage ratio for a fuller picture.' },
    { id: 'dscr', cat: 'ratio', name: 'Debt service coverage ratio (DSCR)', formula: 'Cash flow available for debt service ÷ (Interest + Principal repayments)',
      inputs: [I('cfads', 'Cash flow available for debt service', 'Often EBITDA, or operating cash flow before debt service. Definitions vary by lender'), I('int', 'Interest due in the period'), I('prin', 'Scheduled principal repayments in the period')],
      run: function (v) { var ds = v.int + v.prin; if (ds <= 0) return { err: 'Total debt service must be greater than zero.' }; var r = v.cfads / ds;
        return { out: [['DSCR', r, 'x'], ['Total debt service', ds, 'num'], ['Surplus / (shortfall)', v.cfads - ds, 'num']],
          read: r >= 1 ? 'Cash flow available covers scheduled debt service ' + FMT.x(r) + '. Loan agreements usually set a minimum DSCR, commonly somewhere between about 1.2× and 1.5× depending on sector and risk.' : 'Cash flow available does not fully cover scheduled debt service. The gap has to be met from reserves, new borrowing or other sources.' }; },
      limits: 'The numerator is defined differently by different lenders and rating methodologies. Use the definition in the relevant agreement.' },
    { id: 'ebitda', cat: 'ratio', name: 'EBITDA', formula: 'Net profit + Interest + Tax + Depreciation and amortisation',
      inputs: [I('np', 'Net profit'), I('int', 'Interest expense'), I('tax', 'Income tax expense'), I('da', 'Depreciation and amortisation')],
      run: function (v) { var e = v.np + v.int + v.tax + v.da; return { out: [['EBITDA', e, 'num']], read: 'EBITDA is operating earnings before financing costs, tax and non-cash charges. It is not cash flow: working-capital changes, capital spending and tax payments still need cash.' }; },
      limits: 'Adjust for one-off or non-operating items if you want a measure of recurring operating earnings.' },
    { id: 'ebitda-margin', cat: 'ratio', name: 'EBITDA margin', formula: 'EBITDA ÷ Revenue × 100',
      inputs: [I('ebitda', 'EBITDA'), I('rev', 'Revenue')],
      run: function (v) { var e = pos(v, 'rev', 'Revenue must be greater than zero.'); if (e) return e; var r = v.ebitda / v.rev * 100;
        return { out: [['EBITDA margin', r, 'pct']], read: 'Operating earnings before depreciation are ' + FMT.pct(r) + ' of revenue. Compare with peers, because margins differ widely between industries.' }; },
      limits: 'Ignores capital intensity: two firms with the same EBITDA margin can need very different capital spending.' },
    { id: 'net-margin', cat: 'ratio', name: 'Net profit margin', formula: 'Net profit ÷ Revenue × 100',
      inputs: [I('np', 'Net profit', 'Enter a negative number for a loss'), I('rev', 'Revenue')],
      run: function (v) { var e = pos(v, 'rev', 'Revenue must be greater than zero.'); if (e) return e; var r = v.np / v.rev * 100;
        return { out: [['Net profit margin', r, 'pct']], read: r < 0 ? 'The company made a loss: each unit of revenue produced a net loss of ' + FMT.pct(-r) + '.' : 'Each unit of revenue produced ' + FMT.pct(r) + ' net profit after all costs, interest and tax.' }; },
      limits: 'Affected by one-off items, tax changes and financing structure.' },
    { id: 'roa', cat: 'ratio', name: 'Return on assets (ROA)', formula: 'Net profit ÷ Average total assets × 100',
      inputs: [I('np', 'Net profit'), I('assets', 'Average total assets', 'Opening plus closing total assets, divided by two')],
      run: function (v) { var e = pos(v, 'assets', 'Average total assets must be greater than zero.'); if (e) return e; var r = v.np / v.assets * 100;
        return { out: [['Return on assets', r, 'pct']], read: 'The assets generated a net profit of ' + FMT.pct(r) + ' of their value. Compare with peers and with the cost of funds.' }; },
      limits: 'Asset-heavy and asset-light businesses are not directly comparable.' },
    { id: 'roe', cat: 'ratio', name: 'Return on equity (ROE)', formula: 'Net profit ÷ Average equity × 100',
      inputs: [I('np', 'Net profit'), I('eq', 'Average equity', 'Opening plus closing equity, divided by two')],
      run: function (v) { var e = pos(v, 'eq', 'Average equity must be greater than zero for a meaningful ROE.'); if (e) return e; var r = v.np / v.eq * 100;
        return { out: [['Return on equity', r, 'pct']], read: 'Owners earned ' + FMT.pct(r) + ' on their funds. High leverage can raise ROE while also raising risk.' }; },
      limits: 'Can be inflated by high borrowing or by low book equity after losses or buybacks.' },
    { id: 'inventory-turnover', cat: 'ratio', name: 'Inventory turnover', formula: 'Cost of goods sold ÷ Average inventory',
      inputs: [I('cogs', 'Cost of goods sold'), I('inv', 'Average inventory')],
      run: function (v) { if (v.cogs <= 0 || v.inv <= 0) return { err: 'Both values must be greater than zero.' }; var t = v.cogs / v.inv;
        return { out: [['Inventory turnover', t, 'x'], ['Days inventory outstanding', 365 / t, 'days']], read: 'Inventory is sold and replaced about ' + FMT.x(t) + ' a year, or roughly every ' + FMT.days(365 / t) + '. Faster is not always better if it causes stock-outs.' }; },
      limits: 'Seasonal businesses should use an average over the year. Norms differ widely by industry.' },
    { id: 'receivable-turnover', cat: 'ratio', name: 'Receivable turnover', formula: 'Credit sales ÷ Average receivables',
      inputs: [I('sales', 'Credit sales', 'Use total sales if credit sales are not reported separately'), I('rec', 'Average receivables')],
      run: function (v) { if (v.sales <= 0 || v.rec <= 0) return { err: 'Both values must be greater than zero.' }; var t = v.sales / v.rec;
        return { out: [['Receivable turnover', t, 'x'], ['Average collection period', 365 / t, 'days']], read: 'Customers take about ' + FMT.days(365 / t) + ' to pay on average. A rising collection period can signal weaker collections or looser credit terms.' }; },
      limits: 'Compare with the company’s stated credit terms and with industry norms.' },
    { id: 'payable-turnover', cat: 'ratio', name: 'Payable turnover', formula: 'Cost of goods sold (or credit purchases) ÷ Average payables',
      inputs: [I('cogs', 'Cost of goods sold or credit purchases'), I('pay', 'Average payables')],
      run: function (v) { if (v.cogs <= 0 || v.pay <= 0) return { err: 'Both values must be greater than zero.' }; var t = v.cogs / v.pay;
        return { out: [['Payable turnover', t, 'x'], ['Average payment period', 365 / t, 'days']], read: 'The company takes about ' + FMT.days(365 / t) + ' to pay suppliers. A very long period may mean strong bargaining power or cash pressure.' }; },
      limits: 'Using purchases rather than cost of goods sold is more precise when it is available.' },
    { id: 'working-capital', cat: 'ratio', name: 'Working capital', formula: 'Current assets − Current liabilities',
      inputs: [I('ca', 'Current assets'), I('cl', 'Current liabilities')],
      run: function (v) { var w = v.ca - v.cl; return { out: [['Working capital', w, 'num']], read: w >= 0 ? 'Current assets exceed current liabilities by this amount, which gives a short-term cushion.' : 'Current liabilities exceed current assets. Check how the gap is funded and whether cash flow can meet near-term payments.' }; },
      limits: 'An absolute amount: it does not show size relative to the business. Compare it with revenue or use the current ratio.' },
    { id: 'ocf-ratio', cat: 'ratio', name: 'Operating cash flow ratio', formula: 'Operating cash flow ÷ Current liabilities',
      inputs: [I('ocf', 'Operating cash flow', 'Enter a negative number if operations used cash'), I('cl', 'Current liabilities')],
      run: function (v) { var e = pos(v, 'cl', 'Current liabilities must be greater than zero.'); if (e) return e; var r = v.ocf / v.cl;
        return { out: [['Operating cash flow ratio', r, 'x']], read: r < 0 ? 'Operations used cash during the period, so current liabilities depend on other sources of funding.' : 'Operating cash flow for the period equals ' + FMT.x(r) + ' of current liabilities.' }; },
      limits: 'One period of cash flow can be unusual. Look at several periods.' },

    /* ---------- Cash flow and debt assessment ---------- */
    { id: 'ocf-calc', cat: 'cash', name: 'Operating cash flow', formula: 'Net profit + Depreciation and amortisation + Other non-cash charges − Increase in net working capital',
      inputs: [I('np', 'Net profit', 'Negative for a loss'), I('da', 'Depreciation and amortisation'), I('oth', 'Other non-cash charges', 'Optional', true), I('wc', 'Increase in net working capital', 'Enter a negative number if net working capital fell')],
      run: function (v) { var o = v.np + v.da + v.oth - v.wc;
        return { out: [['Operating cash flow', o, 'num'], ['Difference from net profit', o - v.np, 'num']], read: o < v.np ? 'Operating cash flow is lower than profit, often because receivables or inventory grew faster than payables. Check whether this is temporary.' : 'Operating cash flow is at least as large as profit, which is a healthy sign if it is repeated over several periods.' }; },
      limits: 'A simplified indirect method. Published cash-flow statements may include more adjustments.' },
    { id: 'fcf', cat: 'cash', name: 'Free cash flow', formula: 'Operating cash flow − Capital expenditure',
      inputs: [I('ocf', 'Operating cash flow'), I('capex', 'Capital expenditure', 'Spending on fixed assets, as a positive number')],
      run: function (v) { var f = v.ocf - v.capex; return { out: [['Free cash flow', f, 'num']], read: f >= 0 ? 'After investing in its assets the business has cash left over for debt repayment, dividends or reserves.' : 'Spending exceeded operating cash flow, so the gap was funded by borrowing, equity or cash reserves.' }; },
      limits: 'Growth capital expenditure and maintenance capital expenditure are different things. Look at both.' },
    { id: 'debt-payback', cat: 'cash', name: 'Debt repayment assessment', formula: 'Total debt ÷ Annual cash available for debt repayment',
      inputs: [I('debt', 'Total debt'), I('cf', 'Annual cash available for debt repayment', 'Cash flow left after operating needs, tax and essential investment')],
      run: function (v) { if (v.debt < 0) return { err: 'Debt cannot be negative.' }; var e = pos(v, 'cf', 'Annual cash available must be greater than zero.'); if (e) return e; var y = v.debt / v.cf;
        return { out: [['Years to repay from cash flow', y, 'yrs']], read: 'At the current level of cash flow it would take about ' + FMT.yrs(y) + ' to repay the debt. Compare with the remaining loan tenor and with how stable the cash flow is.' }; },
      limits: 'Assumes cash flow stays constant and ignores interest accruing on the outstanding balance.' },
    { id: 'debt-capacity', cat: 'cash', name: 'Debt servicing capacity', formula: 'Maximum annual debt service = Cash flow available ÷ Minimum DSCR',
      inputs: [I('cf', 'Annual cash flow available for debt service'), I('dscr', 'Minimum DSCR required', 'For example 1.25'), I('rate', 'Interest rate per year (%)', 'For example 12'), I('yrs', 'Loan tenor (years)')],
      run: function (v) { if (v.cf <= 0 || v.dscr <= 0 || v.yrs <= 0 || v.rate < 0) return { err: 'Cash flow, minimum DSCR and tenor must be greater than zero, and the rate cannot be negative.' };
        var pmt = v.cf / v.dscr, r = v.rate / 100, loan = r === 0 ? pmt * v.yrs : pmt * (1 - Math.pow(1 + r, -v.yrs)) / r;
        return { out: [['Maximum annual debt service', pmt, 'num'], ['Loan this could support', loan, 'num']], read: 'At a minimum DSCR of ' + FMT.x(v.dscr) + ', annual debt service of up to ' + FMT.num(pmt) + ' can be supported. With level yearly payments at ' + FMT.pct(v.rate) + ' over ' + v.yrs + ' years, that corresponds to a loan of about ' + FMT.num(loan) + '.' }; },
      limits: 'Assumes level annual payments at a fixed rate. Real loans may have grace periods, balloon payments, floating rates and fees.' },
    { id: 'wc-requirement', cat: 'cash', name: 'Working capital requirement', formula: 'Inventory + Receivables − Payables, estimated from days',
      inputs: [I('rev', 'Annual revenue'), I('cogs', 'Annual cost of goods sold'), I('invd', 'Inventory days'), I('recd', 'Receivable days'), I('payd', 'Payable days')],
      run: function (v) { if (v.rev <= 0 || v.cogs <= 0 || v.invd < 0 || v.recd < 0 || v.payd < 0) return { err: 'Revenue and cost of goods sold must be greater than zero, and days cannot be negative.' };
        var inv = v.cogs * v.invd / 365, rec = v.rev * v.recd / 365, pay = v.cogs * v.payd / 365, w = inv + rec - pay, ccc = v.invd + v.recd - v.payd;
        return { out: [['Working capital requirement', w, 'num'], ['Inventory', inv, 'num'], ['Receivables', rec, 'num'], ['Payables', pay, 'num'], ['Cash conversion cycle', ccc, 'days']], read: 'The business needs about ' + FMT.num(w) + ' of funding tied up in its operating cycle. Each extra day of receivables or inventory increases this, and each extra day of supplier credit reduces it.' }; },
      limits: 'Based on year-end averages and does not include seasonal peaks, cash balances or other operating items.' },
    { id: 'break-even', cat: 'cash', name: 'Break-even analysis', formula: 'Break-even units = Fixed costs ÷ (Price per unit − Variable cost per unit)',
      inputs: [I('fc', 'Fixed costs for the period'), I('p', 'Selling price per unit'), I('vc', 'Variable cost per unit')],
      run: function (v) { if (v.fc < 0 || v.p <= 0 || v.vc < 0) return { err: 'Fixed costs and variable cost cannot be negative, and the price must be greater than zero.' }; if (v.p <= v.vc) return { err: 'The selling price must be higher than the variable cost per unit.' };
        var u = v.fc / (v.p - v.vc);
        return { out: [['Break-even units', u, 'num'], ['Break-even revenue', u * v.p, 'num'], ['Contribution margin ratio', (v.p - v.vc) / v.p * 100, 'pct']], read: 'Sales above about ' + FMT.num(u) + ' units start to cover all fixed costs, before interest and tax, under these assumptions.' }; },
      limits: 'Assumes constant price and variable cost per unit and a fixed-cost level that does not change with volume.' },

    /* ---------- Loans and investments ---------- */
    { id: 'emi', cat: 'loan', name: 'Loan instalment (EMI)', formula: 'EMI = P × r ÷ (1 − (1 + r)^−n), where r is the monthly rate and n the number of months',
      inputs: [I('p', 'Loan amount'), I('rate', 'Interest rate per year (%)'), I('n', 'Number of monthly instalments')],
      run: function (v) { if (v.p <= 0 || v.n <= 0 || v.rate < 0) return { err: 'Loan amount and instalments must be greater than zero, and the rate cannot be negative.' };
        var r = v.rate / 1200, e = r === 0 ? v.p / v.n : v.p * r / (1 - Math.pow(1 + r, -v.n)), t = e * v.n;
        return { out: [['Monthly instalment', e, 'num'], ['Total payment', t, 'num'], ['Total interest', t - v.p, 'num']], read: 'Over the full term you would repay about ' + FMT.num(t) + ', of which about ' + FMT.num(t - v.p) + ' is interest.' }; },
      limits: 'Assumes a fixed rate and equal monthly payments. Fees, insurance and rate changes are not included.' },
    { id: 'future-value', cat: 'loan', name: 'Future value of savings', formula: 'FV = PV × (1 + r)^n + PMT × ((1 + r)^n − 1) ÷ r, with payments at the end of each year',
      inputs: [I('pv', 'Amount invested today', 'Optional', true), I('pmt', 'Amount added each year', 'Optional', true), I('rate', 'Return per year (%)'), I('yrs', 'Number of years')],
      run: function (v) { if (v.yrs <= 0) return { err: 'The number of years must be greater than zero.' }; if (v.pv < 0 || v.pmt < 0) return { err: 'Amounts cannot be negative.' };
        var r = v.rate / 100, g = Math.pow(1 + r, v.yrs), fv = v.pv * g + (r === 0 ? v.pmt * v.yrs : v.pmt * (g - 1) / r), put = v.pv + v.pmt * v.yrs;
        return { out: [['Future value', fv, 'num'], ['Total contributed', put, 'num'], ['Growth', fv - put, 'num']], read: 'Of the final amount, about ' + FMT.num(fv - put) + ' comes from growth rather than from money you put in.' }; },
      limits: 'Assumes a constant return. Real investments fluctuate, and inflation, fees and taxes reduce what you keep.' }
  ];

  window.CM_CALCS = CALCS;
  window.CM_FMT = FMT;

  var root = document.getElementById('calc-root');
  if (!root) return;
  var CATS = [['all', 'All calculators'], ['ratio', 'Financial ratios'], ['cash', 'Cash flow and debt'], ['loan', 'Loans and investments']];
  var PROMPT = 'Enter the values to see the result.';

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }

  var bar = el('div', 'calc-filter');
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Calculator categories');
  var grid = el('div', 'calc-grid');
  root.appendChild(bar);
  root.appendChild(grid);

  CALCS.forEach(function (c) {
    var card = el('article', 'calc');
    card.id = 'calc-' + c.id;
    card.setAttribute('data-cat', c.cat);
    card.appendChild(el('h3', '', c.name));
    var f = el('p', 'formula'); f.innerHTML = '<strong>Formula</strong> '; f.appendChild(document.createTextNode(c.formula)); card.appendChild(f);
    var fields = el('div', 'fields');
    c.inputs.forEach(function (i) {
      var w = el('div', 'field'), lab = el('label'), inp = el('input');
      inp.type = 'number'; inp.step = 'any'; inp.inputMode = 'decimal'; inp.id = c.id + '-' + i.id; inp.setAttribute('data-f', i.id);
      lab.htmlFor = inp.id; lab.appendChild(document.createTextNode(i.label + (i.opt ? ' (optional)' : '')));
      if (i.hint) lab.appendChild(el('span', 'hint', i.hint));
      w.appendChild(lab); w.appendChild(inp); fields.appendChild(w);
    });
    card.appendChild(fields);
    var res = el('div', 'result'); res.setAttribute('aria-live', 'polite'); res.appendChild(el('p', 'muted', PROMPT)); card.appendChild(res);
    var read = el('p', 'read'); card.appendChild(read);
    var det = el('details'); det.appendChild(el('summary', '', 'Limitations')); det.appendChild(el('p', '', c.limits + CAUTION)); card.appendChild(det);
    var rs = el('button', 'btn reset', 'Reset'); rs.type = 'button'; card.appendChild(rs);

    function update() {
      var vals = {}, missing = false;
      c.inputs.forEach(function (i) {
        var raw = card.querySelector('[data-f="' + i.id + '"]').value.trim();
        if (raw === '') { if (i.opt) vals[i.id] = 0; else missing = true; } else { var n = Number(raw); if (isFinite(n)) vals[i.id] = n; else missing = true; }
      });
      res.textContent = ''; read.textContent = '';
      if (missing) { res.appendChild(el('p', 'muted', PROMPT)); return; }
      var o = c.run(vals);
      if (o.err) { res.appendChild(el('p', 'err', o.err)); return; }
      o.out.forEach(function (r, k) { var p = el('p', k === 0 ? 'main' : ''); p.appendChild(el('span', '', r[0] + ' ')); p.appendChild(el('b', '', FMT[r[2]](r[1]))); res.appendChild(p); });
      read.textContent = o.read;
    }
    card.addEventListener('input', update);
    rs.addEventListener('click', function () { [].forEach.call(card.querySelectorAll('input'), function (x) { x.value = ''; }); update(); });
    grid.appendChild(card);
  });

  function show(cat) {
    [].forEach.call(grid.children, function (c) { c.hidden = !(cat === 'all' || c.getAttribute('data-cat') === cat); });
    [].forEach.call(bar.children, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-cat') === cat)); });
  }
  CATS.forEach(function (c) {
    var b = el('button', '', c[1]); b.type = 'button'; b.setAttribute('data-cat', c[0]);
    b.addEventListener('click', function () { show(c[0]); }); bar.appendChild(b);
  });
  show('all');
  function jump() {
    if (location.hash.indexOf('#calc-') !== 0) return;
    var t = document.getElementById(location.hash.slice(1));
    if (t) { show('all'); [].forEach.call(grid.children, function (x) { x.classList.remove('hl'); }); t.classList.add('hl'); setTimeout(function () { t.scrollIntoView(); }, 50); }
  }
  jump(); window.addEventListener('hashchange', jump);
})();
