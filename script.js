'use strict';

// ─── STATE ────────────────────────────────────────────────
let activeWeek = 'current';
let activeSection = 'overview';
let searchQuery = '';
let typeFilter = 'all';
let sortCol = null;
let sortDir = 1;
let currentPage = 1;
const ROWS_PER_PAGE = 8;

const charts = {};

// ─── HELPERS ─────────────────────────────────────────────
const D = dashboardData;
const sym = D.meta.currencySymbol;

function fmt(n, prefix = '', suffix = '', decimals = 0) {
  if (n == null || isNaN(n)) return '—';
  return prefix + Number(n).toLocaleString('en-AU', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
}

function fmtCurrency(n, dec = 0) {
  if (n == null || isNaN(n)) return '—';
  return sym + Number(n).toLocaleString('en-AU', { minimumFractionDigits: dec, maximumFractionDigits: dec });
}

function pct(current, previous) {
  if (!previous || previous === 0) return null;
  return ((current - previous) / Math.abs(previous)) * 100;
}

function deltaHtml(p, invertGood = false) {
  if (p == null) return '<span class="kpi-pill pill-neutral">—</span>';
  const isGood = invertGood ? p < 0 : p > 0;
  const cls = isGood ? 'pill-up' : 'pill-down';
  const arrow = p > 0 ? '▲' : '▼';
  return `<span class="kpi-pill ${cls}">${arrow} ${Math.abs(p).toFixed(1)}%</span>`;
}

function inlineDelta(p, invertGood = false) {
  if (p == null) return '';
  const isGood = invertGood ? p < 0 : p > 0;
  const cls = isGood ? 'td-delta-up' : 'td-delta-down';
  const arrow = p > 0 ? '▲' : '▼';
  return `<span class="${cls}">${arrow} ${Math.abs(p).toFixed(1)}%</span>`;
}

function getWeekData() {
  return activeWeek === 'current' ? D.weekly.current : D.weekly.previous;
}

function getPrevData() {
  return activeWeek === 'current' ? D.weekly.previous : D.weekly.current;
}

function getCampWeek(c) {
  return activeWeek === 'current' ? c.weekly.current : c.weekly.previous;
}

function getCampPrev(c) {
  return activeWeek === 'current' ? c.weekly.previous : c.weekly.current;
}

// ─── COUNT-UP ANIMATION ───────────────────────────────────
function countUp(el, target, prefix = '', suffix = '', decimals = 0, dur = 800) {
  if (target == null || isNaN(target)) { el.textContent = '—'; return; }
  const start = performance.now();
  const num = Number(target);
  function step(now) {
    const t = Math.min((now - start) / dur, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    const val = num * ease;
    el.textContent = prefix + val.toLocaleString('en-AU', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ─── SPARKLINE SVG ────────────────────────────────────────
function sparkline(values, color = '#4F6EF7', w = 70, h = 36) {
  if (!values || values.length < 2) return '';
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * (w - 4) + 2;
    const y = h - 4 - ((v - min) / range) * (h - 8);
    return `${x},${y}`;
  }).join(' ');
  const last = pts.split(' ').pop().split(',');
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" class="kpi-sparkline">
    <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${last[0]}" cy="${last[1]}" r="3" fill="${color}"/>
  </svg>`;
}

// ─── KPI CARDS ────────────────────────────────────────────
function buildKPIs() {
  const cw = getWeekData();
  const pw = getPrevData();
  const grid = document.getElementById('kpiGrid');
  grid.innerHTML = '';

  const kpis = [
    {
      label: 'TOTAL SPEND',
      val: cw.spend,
      prev: pw.spend,
      prefix: sym,
      dec: 0,
      invertGood: false,
      context: 'AUD · 7-day total',
      color: '#4F6EF7',
      trend: [4820, 5200, pw.spend, cw.spend]
    },
    {
      label: 'UNIQUE REACH',
      val: cw.reach,
      prev: pw.reach,
      prefix: '',
      suffix: '',
      dec: 0,
      invertGood: false,
      context: 'Accounts Center accounts',
      color: '#10B981',
      trend: [920000, 945000, pw.reach, cw.reach]
    },
    {
      label: 'CPM',
      val: cw.cpm,
      prev: pw.cpm,
      prefix: sym,
      suffix: '',
      dec: 2,
      invertGood: true,
      context: 'Avg across active campaign',
      color: '#F59E0B',
      trend: [4.90, 5.10, pw.cpm, cw.cpm]
    },
    {
      label: 'LINK CLICKS',
      val: cw.linkClicks,
      prev: pw.linkClicks,
      prefix: '',
      dec: 0,
      invertGood: false,
      context: `CPC ${sym}${cw.cpc.toFixed(2)}`,
      color: '#8B5CF6',
      trend: [1250, 1310, pw.linkClicks, cw.linkClicks]
    },
    {
      label: 'IMPRESSIONS',
      val: cw.impressions,
      prev: pw.impressions,
      prefix: '',
      dec: 0,
      invertGood: false,
      context: `Frequency ${cw.frequency.toFixed(2)}×`,
      color: '#3B82F6',
      trend: [1010000, 1020000, pw.impressions, cw.impressions]
    }
  ];

  kpis.forEach((k, i) => {
    const p = pct(k.val, k.prev);
    const scene = document.createElement('div');
    scene.className = 'kpi-card-scene';
    scene.style.animationDelay = `${i * 50}ms`;

    const prevFmtd = k.prefix + (k.prev || 0).toLocaleString('en-AU', { minimumFractionDigits: k.dec, maximumFractionDigits: k.dec }) + (k.suffix || '');

    scene.innerHTML = `
      <div class="kpi-card-flipper">
        <div class="kpi-face kpi-front">
          <div class="kpi-label">${k.label}</div>
          <div class="kpi-main-row">
            <div class="kpi-value" data-prefix="${k.prefix}" data-val="${k.val}" data-dec="${k.dec}" data-suffix="${k.suffix || ''}">
              ${k.prefix}0${k.suffix || ''}
            </div>
            ${sparkline(k.trend, k.color)}
          </div>
          <div class="kpi-comparison">vs ${prevFmtd} last week&nbsp;&nbsp;<span class="delta-inline">${p != null ? (p > 0 ? '▲' : '▼') + ' ' + Math.abs(p).toFixed(1) + '%' : '—'}</span></div>
          <div class="kpi-pill-row">
            <div class="kpi-context">${k.context}</div>
            ${deltaHtml(p, k.invertGood)}
          </div>
        </div>
        <div class="kpi-face kpi-back">
          <div class="kpi-back-title">${k.label} — WoW Detail</div>
          <div class="kpi-back-row"><span class="kpi-back-label">Current</span><span class="kpi-back-val">${k.prefix}${(k.val||0).toLocaleString('en-AU',{minimumFractionDigits:k.dec,maximumFractionDigits:k.dec})}${k.suffix||''}</span></div>
          <div class="kpi-back-row"><span class="kpi-back-label">Previous</span><span class="kpi-back-val">${k.prefix}${(k.prev||0).toLocaleString('en-AU',{minimumFractionDigits:k.dec,maximumFractionDigits:k.dec})}${k.suffix||''}</span></div>
          <div class="kpi-back-row"><span class="kpi-back-label">Abs. Change</span><span class="kpi-back-val">${k.prefix}${((k.val||0)-(k.prev||0)).toLocaleString('en-AU',{minimumFractionDigits:k.dec,maximumFractionDigits:k.dec})}${k.suffix||''}</span></div>
          <div class="kpi-back-row"><span class="kpi-back-label">% Change</span><span class="kpi-back-val" style="color:${p == null ? 'inherit' : (k.invertGood ? (p < 0 ? 'var(--success)' : 'var(--danger)') : (p > 0 ? 'var(--success)' : 'var(--danger)'))}">
            ${p != null ? (p > 0 ? '▲' : '▼') + ' ' + Math.abs(p).toFixed(1) + '%' : '—'}</span></div>
        </div>
      </div>`;

    grid.appendChild(scene);
    requestAnimationFrame(() => scene.classList.add('visible'));

    // Count-up
    const valEl = scene.querySelector('.kpi-value');
    setTimeout(() => countUp(valEl, k.val, k.prefix, k.suffix || '', k.dec, 800), i * 60);
  });
}

// ─── SUMMARY CARD ─────────────────────────────────────────
function buildSummary() {
  const cw = D.weekly.current;
  const pw = D.weekly.previous;
  const reachP = pct(cw.reach, pw.reach);
  const spendP = pct(cw.spend, pw.spend);
  const cpmP   = pct(cw.cpm, pw.cpm);

  document.getElementById('summaryHeader').textContent = `📋 Weekly Summary — ${D.meta.currentWeek}`;
  document.getElementById('summaryText').textContent = D.weeklySummary;

  const pills = [
    { label: 'Reach', val: reachP, invert: false },
    { label: 'Spend', val: spendP, invert: false },
    { label: 'CPM',   val: cpmP,   invert: true }
  ];

  document.getElementById('summaryPills').innerHTML = pills.map(pill => {
    const good = pill.invert ? pill.val < 0 : pill.val > 0;
    const cls = good ? 's-up' : 's-down';
    const arrow = pill.val > 0 ? '▲' : '▼';
    return `<div class="summary-stat-pill">
      <span class="s-label">${pill.label}</span>
      <span class="${cls}">${arrow} ${Math.abs(pill.val).toFixed(1)}%</span>
    </div>`;
  }).join('');
}

// ─── CHARTS ───────────────────────────────────────────────
const chartDefaults = {
  grid: '#2A2A38',
  axisLabel: '#8A8A9A',
  tooltip: { bg: '#18181F', border: '#2A2A38', title: '#F0F0F5', body: '#8A8A9A' }
};

function destroyChart(key) {
  if (charts[key]) { charts[key].destroy(); delete charts[key]; }
}

function darkPlugin() {
  return {
    scales: {
      x: {
        grid: { color: chartDefaults.grid },
        ticks: { color: chartDefaults.axisLabel, font: { family: 'Inter', size: 11 } },
        border: { color: chartDefaults.grid }
      },
      y: {
        grid: { color: chartDefaults.grid },
        ticks: { color: chartDefaults.axisLabel, font: { family: 'Inter', size: 11 } },
        border: { color: chartDefaults.grid }
      }
    },
    plugins: {
      legend: {
        labels: { color: '#8A8A9A', font: { family: 'Inter', size: 12 }, boxWidth: 12, padding: 16 }
      },
      tooltip: {
        backgroundColor: chartDefaults.tooltip.bg,
        borderColor: chartDefaults.tooltip.border,
        borderWidth: 1,
        titleColor: chartDefaults.tooltip.title,
        bodyColor: chartDefaults.tooltip.body,
        padding: 10,
        cornerRadius: 8,
        titleFont: { family: 'Inter', weight: '600' },
        bodyFont: { family: 'Inter' }
      }
    },
    animation: { duration: 600, easing: 'easeInOutQuart' },
    responsive: true,
    maintainAspectRatio: true
  };
}

let cpmMode = 'cpm';

function buildChartCPM() {
  destroyChart('cpm');
  const labels = D.dailyTrend.map(d => d.date.replace('Apr ',''));
  const data   = cpmMode === 'cpm' ? D.dailyTrend.map(d => d.cpm) : D.dailyTrend.map(d => d.linkClicks);
  const color  = cpmMode === 'cpm' ? '#F59E0B' : '#8B5CF6';
  const label  = cpmMode === 'cpm' ? 'CPM (AUD)' : 'Link Clicks';
  const ctx = document.getElementById('chartCPM').getContext('2d');
  const cfg = darkPlugin();
  charts['cpm'] = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{ label, data, borderColor: color, backgroundColor: color + '20', borderWidth: 2, fill: true, tension: 0.4, pointBackgroundColor: color, pointRadius: 4, pointHoverRadius: 6 }]
    },
    options: { ...cfg, scales: { ...cfg.scales, y: { ...cfg.scales.y, beginAtZero: false } } }
  });
}

function buildChartSpend() {
  destroyChart('spend');
  const labels = D.dailyTrend.map(d => d.date.replace('Apr ', ''));
  const data   = D.dailyTrend.map(d => d.spend);
  const ctx = document.getElementById('chartSpend').getContext('2d');
  const cfg = darkPlugin();
  charts['spend'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{ label: 'Daily Spend (AUD)', data, backgroundColor: '#4F6EF7CC', borderColor: '#4F6EF7', borderWidth: 1, borderRadius: 6 }]
    },
    options: { ...cfg, scales: { ...cfg.scales, y: { ...cfg.scales.y, beginAtZero: true, ticks: { ...cfg.scales.y.ticks, callback: v => '$' + v } } } }
  });
}

function buildChartWoW() {
  destroyChart('wow');
  const labels  = ['Previous Week\nApr 6–12', 'Current Week\nApr 13–19'];
  const spend   = [D.weekly.previous.spend, D.weekly.current.spend];
  const reach   = [D.weekly.previous.reach / 1000, D.weekly.current.reach / 1000];
  const ctx = document.getElementById('chartWoW').getContext('2d');
  const cfg = darkPlugin();
  charts['wow'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        { label: 'Spend (AUD)', data: spend, backgroundColor: '#4F6EF7CC', borderColor: '#4F6EF7', borderWidth: 1, borderRadius: 6, yAxisID: 'y' },
        { label: 'Reach (K)', data: reach, backgroundColor: '#10B98180', borderColor: '#10B981', borderWidth: 1, borderRadius: 6, yAxisID: 'y2' }
      ]
    },
    options: {
      ...cfg,
      scales: {
        x: cfg.scales.x,
        y: { ...cfg.scales.y, beginAtZero: false, ticks: { ...cfg.scales.y.ticks, callback: v => '$' + v.toLocaleString() } },
        y2: { ...cfg.scales.y, position: 'right', beginAtZero: false, grid: { display: false }, ticks: { ...cfg.scales.y.ticks, callback: v => v.toFixed(0) + 'K' } }
      }
    }
  });
}

function buildChartReach() {
  destroyChart('reach');
  const ctx = document.getElementById('chartReach').getContext('2d');
  const cfg = darkPlugin();
  charts['reach'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Previous Week\nApr 6–12', 'Current Week\nApr 13–19'],
      datasets: [
        { label: 'Reach', data: [D.weekly.previous.reach, D.weekly.current.reach], backgroundColor: '#10B98190', borderColor: '#10B981', borderWidth: 1, borderRadius: 6 },
        { label: 'Impressions', data: [D.weekly.previous.impressions, D.weekly.current.impressions], backgroundColor: '#4F6EF780', borderColor: '#4F6EF7', borderWidth: 1, borderRadius: 6 }
      ]
    },
    options: { ...cfg, scales: { ...cfg.scales, y: { ...cfg.scales.y, beginAtZero: false, ticks: { ...cfg.scales.y.ticks, callback: v => (v/1000).toFixed(0)+'K' } } } }
  });
}

function buildChartCPMTrend() {
  destroyChart('cpmTrend');
  const ctx = document.getElementById('chartCPMTrend').getContext('2d');
  const cfg = darkPlugin();
  charts['cpmTrend'] = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Previous Week', 'Current Week'],
      datasets: [{
        label: 'CPM (AUD)',
        data: [D.weekly.previous.cpm, D.weekly.current.cpm],
        borderColor: '#F59E0B',
        backgroundColor: '#F59E0B20',
        borderWidth: 2.5,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#F59E0B',
        pointRadius: 6,
        pointHoverRadius: 8
      }]
    },
    options: { ...cfg, scales: { ...cfg.scales, y: { ...cfg.scales.y, beginAtZero: false, ticks: { ...cfg.scales.y.ticks, callback: v => '$' + v.toFixed(2) } } } }
  });
}

function buildChartDailyReach() {
  destroyChart('dailyReach');
  const ctx = document.getElementById('chartDailyReach').getContext('2d');
  const cfg = darkPlugin();
  charts['dailyReach'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: D.dailyTrend.map(d => d.date.replace('Apr ', '')),
      datasets: [{
        label: 'Daily Reach',
        data: D.dailyTrend.map(d => d.reach),
        backgroundColor: '#10B98190',
        borderColor: '#10B981',
        borderWidth: 1,
        borderRadius: 6
      }]
    },
    options: { ...cfg, scales: { ...cfg.scales, y: { ...cfg.scales.y, beginAtZero: false, ticks: { ...cfg.scales.y.ticks, callback: v => (v/1000).toFixed(0)+'K' } } } }
  });
}

function buildAllCharts() {
  if (activeSection === 'overview') {
    buildChartCPM();
    buildChartSpend();
    buildChartWoW();
  } else if (activeSection === 'awareness') {
    buildChartReach();
    buildChartCPMTrend();
    buildChartDailyReach();
  }
}

// ─── CAMPAIGN CARDS ───────────────────────────────────────
function filteredCampaigns() {
  return D.campaigns.filter(c => {
    const matchSearch = !searchQuery || c.name.toLowerCase().includes(searchQuery) || (c.adSetName || '').toLowerCase().includes(searchQuery);
    const matchType   = typeFilter === 'all' || c.type === typeFilter;
    return matchSearch && matchType;
  });
}

function buildCampaignCards() {
  const grid = document.getElementById('campaignGrid');
  const list = filteredCampaigns();

  if (!list.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-state-icon">🔍</div><div class="empty-state-text">No campaigns match your search</div></div>`;
    return;
  }

  grid.innerHTML = list.map(c => {
    const cw = getCampWeek(c);
    const pw = getCampPrev(c);
    const spendP = pct(cw.spend, pw.spend);
    const reachP = pct(cw.reach, pw.reach);
    const cpmP   = pct(cw.cpm, pw.cpm);
    const freqP  = pct(cw.frequency, pw.frequency);

    function vs(current, prev, prefix = '', dec = 0) {
      if (prev == null) return '<span style="color:var(--text-muted)">No prior data</span>';
      const p = pct(current, prev);
      const cls = p > 0 ? 'td-delta-up' : 'td-delta-down';
      const arrow = p > 0 ? '▲' : '▼';
      return `vs ${prefix}${(prev||0).toLocaleString('en-AU',{minimumFractionDigits:dec,maximumFractionDigits:dec})} <span class="${cls}">${arrow} ${Math.abs(p).toFixed(1)}%</span>`;
    }

    return `<div class="campaign-card searchable-item" data-name="${c.name.toLowerCase()}" data-type="${c.type}">
      <div class="campaign-card-top">
        <div class="campaign-name-wrap">
          <div class="campaign-name" title="${c.name}">${c.name}</div>
          <div class="campaign-adset">${c.adSetName || ''}</div>
        </div>
        <div class="campaign-badges">
          <span class="badge badge-type-${c.type}">${c.type.replace('_',' ')}</span>
          <span class="badge badge-${c.status.toLowerCase()}">${c.status}</span>
        </div>
      </div>
      <div class="campaign-metrics">
        <div class="camp-metric">
          <div class="camp-metric-label">Spend</div>
          <div class="camp-metric-value">${fmtCurrency(cw.spend)}</div>
          <div class="camp-metric-vs">${vs(cw.spend, pw.spend, sym)}</div>
        </div>
        <div class="camp-metric">
          <div class="camp-metric-label">Reach</div>
          <div class="camp-metric-value">${(cw.reach/1000).toFixed(0)}K</div>
          <div class="camp-metric-vs">${vs(cw.reach, pw.reach, '', 0)}</div>
        </div>
        <div class="camp-metric">
          <div class="camp-metric-label">CPM</div>
          <div class="camp-metric-value">${fmtCurrency(cw.cpm, 2)}</div>
          <div class="camp-metric-vs">${vs(cw.cpm, pw.cpm, sym, 2)}</div>
        </div>
        <div class="camp-metric">
          <div class="camp-metric-label">Frequency</div>
          <div class="camp-metric-value">${(cw.frequency||0).toFixed(2)}×</div>
          <div class="camp-metric-vs">${vs(cw.frequency, pw.frequency, '', 2)}</div>
        </div>
      </div>
      ${c.flag ? `<div class="camp-flag">${c.flag}</div>` : ''}
    </div>`;
  }).join('');
}

// ─── TABLE ────────────────────────────────────────────────
function buildTable() {
  let list = filteredCampaigns();

  if (sortCol) {
    list = [...list].sort((a, b) => {
      const aw = getCampWeek(a);
      const bw = getCampWeek(b);
      const av = aw[sortCol] ?? 0;
      const bv = bw[sortCol] ?? 0;
      return (av - bv) * sortDir;
    });
  }

  // Pagination
  const total = list.length;
  const pages = Math.max(1, Math.ceil(total / ROWS_PER_PAGE));
  if (currentPage > pages) currentPage = 1;
  const start = (currentPage - 1) * ROWS_PER_PAGE;
  const pageList = list.slice(start, start + ROWS_PER_PAGE);

  document.getElementById('tableCount').textContent = `${total} campaign${total !== 1 ? 's' : ''} · Page ${currentPage} of ${pages}`;

  const tbody = document.getElementById('campaignTableBody');
  tbody.innerHTML = pageList.map(c => {
    const cw = getCampWeek(c);
    const pw = getCampPrev(c);
    const spendP = pct(cw.spend, pw.spend);
    const freqVal = cw.frequency || 0;
    const freqCls = freqVal > 3.5 ? 'td-freq-danger' : freqVal > 2.0 ? 'td-freq-warn' : '';
    const resultFmt = cw.results != null ? (cw.results / 1000).toFixed(0) + 'K' : '—';
    const cprFmt = cw.costPerResult != null ? fmtCurrency(cw.costPerResult, 2) : '—';

    return `<tr>
      <td class="td-campaign" title="${c.fullName}">${c.name}</td>
      <td><span class="badge badge-type-${c.type}">${c.type.replace('_',' ')}</span></td>
      <td>${fmtCurrency(cw.spend)}</td>
      <td>${(cw.impressions/1000).toFixed(0)}K</td>
      <td>${(cw.reach/1000).toFixed(0)}K</td>
      <td class="${freqCls}">${freqVal.toFixed(2)}×</td>
      <td>${fmtCurrency(cw.cpm, 2)}</td>
      <td>${resultFmt}</td>
      <td>${cprFmt}</td>
      <td>${inlineDelta(spendP)}</td>
    </tr>`;
  }).join('');

  // Stagger row fade-in
  Array.from(tbody.querySelectorAll('tr')).forEach((tr, i) => {
    setTimeout(() => tr.classList.add('row-visible'), i * 20);
  });

  // Sort indicators
  document.querySelectorAll('thead th').forEach(th => {
    th.classList.remove('sort-asc', 'sort-desc');
    if (th.dataset.col === sortCol) th.classList.add(sortDir === 1 ? 'sort-asc' : 'sort-desc');
  });

  // Pagination
  buildPagination(pages);
}

function buildPagination(pages) {
  const pg = document.getElementById('tablePagination');
  if (pages <= 1) { pg.innerHTML = ''; return; }
  let html = `<button class="page-btn" onclick="goPage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>‹ Prev</button>`;
  for (let i = 1; i <= pages; i++) {
    html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="goPage(${i})">${i}</button>`;
  }
  html += `<button class="page-btn" onclick="goPage(${currentPage + 1})" ${currentPage === pages ? 'disabled' : ''}>Next ›</button>`;
  pg.innerHTML = html;
}

function goPage(p) {
  currentPage = p;
  buildTable();
}

// ─── AWARENESS SECTION ────────────────────────────────────
function buildAwareness() {
  const cw = D.weekly.current;
  const pw = D.weekly.previous;

  const stats = [
    { label: 'Total Reach', val: cw.reach.toLocaleString(), delta: pct(cw.reach, pw.reach), invert: false, prefix: '' },
    { label: 'CPM', val: fmtCurrency(cw.cpm, 2), delta: pct(cw.cpm, pw.cpm), invert: true, prefix: '' },
    { label: 'Frequency', val: cw.frequency.toFixed(2) + '×', delta: pct(cw.frequency, pw.frequency), invert: true, prefix: '' },
    { label: 'Impressions', val: (cw.impressions/1000).toFixed(0) + 'K', delta: pct(cw.impressions, pw.impressions), invert: false, prefix: '' }
  ];

  document.getElementById('awarenessStats').innerHTML = stats.map(s => {
    const good = s.invert ? s.delta < 0 : s.delta > 0;
    const cls = good ? 's-up' : 's-down';
    const arrow = s.delta > 0 ? '▲' : '▼';
    return `<div class="stat-card">
      <div class="stat-label">${s.label}</div>
      <div class="stat-value">${s.val}</div>
      <div class="stat-delta ${cls}">${arrow} ${Math.abs(s.delta).toFixed(1)}% vs last week</div>
    </div>`;
  }).join('');
}

// ─── ALERTS ───────────────────────────────────────────────
function buildAlerts() {
  document.getElementById('alertsGrid').innerHTML = D.alerts.map(a => `
    <div class="alert-card type-${a.type}">
      <div class="alert-icon">${a.icon}</div>
      <div class="alert-body">
        <div class="alert-title">${a.title}</div>
        <div class="alert-message">${a.message}</div>
        <div class="alert-action">→ ${a.action}</div>
      </div>
    </div>`).join('');

  const warnings = D.alerts.filter(a => a.type === 'warning' || a.type === 'error').length;
  const badge = document.getElementById('alertCount');
  if (warnings > 0) badge.textContent = warnings;
}

// ─── RECOMMENDATIONS ──────────────────────────────────────
function buildRecs() {
  document.getElementById('recsGrid').innerHTML = D.recommendations.map(r => `
    <div class="rec-card">
      <div class="rec-priority">${r.priority}</div>
      <div class="rec-body">
        <div class="rec-title">${r.title}</div>
        <div class="rec-desc">${r.description}</div>
        <div class="rec-tags">
          <span class="rec-tag tag-effort-${r.effort.toLowerCase()}">Effort: ${r.effort}</span>
          <span class="rec-tag tag-impact-${r.impact.toLowerCase()}">Impact: ${r.impact}</span>
        </div>
      </div>
    </div>`).join('');
}

// ─── HEADER INFO ──────────────────────────────────────────
function updateHeaderInfo() {
  const wk = activeWeek === 'current' ? D.meta.currentWeek : D.meta.previousWeek;
  document.getElementById('weekLabel').textContent = `Week: ${wk}`;
  document.getElementById('footerDate').textContent = D.meta.generatedAt;
  document.getElementById('overviewSubtitle').textContent = `${wk} — ${D.meta.dataSource}`;
}

// ─── NAVIGATION ───────────────────────────────────────────
function showSection(id) {
  activeSection = id;
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const sec = document.getElementById('section-' + id);
  if (sec) sec.classList.add('active');
  document.querySelector(`[data-section="${id}"]`)?.classList.add('active');

  const titles = { overview: 'Overview', awareness: 'Reach & Awareness', campaigns: 'All Campaigns', alerts: 'Alerts & Actions', recommendations: 'Recommendations' };
  document.getElementById('headerTitle').textContent = titles[id] || '';

  // Build section-specific content
  if (id === 'overview') buildAllCharts();
  if (id === 'awareness') { buildAwareness(); setTimeout(buildAllCharts, 50); }
  if (id === 'campaigns') buildTable();
  if (id === 'alerts') buildAlerts();
  if (id === 'recommendations') buildRecs();
}

// ─── WEEK TOGGLE ──────────────────────────────────────────
function onWeekChange(val) {
  activeWeek = val;
  updateHeaderInfo();
  buildKPIs();
  buildSummary();
  if (activeSection === 'campaigns') buildTable();
  if (activeSection === 'campaigns') buildCampaignCards();
  buildAllCharts();
}

// ─── SEARCH + FILTER ──────────────────────────────────────
let searchTimer;
function onSearch(val) {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    searchQuery = val.toLowerCase().trim();
    currentPage = 1;
    buildCampaignCards();
    buildTable();
  }, 120);
}

function onTypeFilter(val) {
  typeFilter = val;
  currentPage = 1;
  buildCampaignCards();
  buildTable();
}

// ─── TABLE SORT ───────────────────────────────────────────
document.querySelectorAll('thead th[data-col]').forEach(th => {
  th.addEventListener('click', () => {
    const col = th.dataset.col;
    if (sortCol === col) sortDir *= -1;
    else { sortCol = col; sortDir = -1; }
    currentPage = 1;
    buildTable();
  });
});

// ─── EVENT LISTENERS ──────────────────────────────────────
document.querySelectorAll('.nav-item[data-section]').forEach(item => {
  item.addEventListener('click', () => {
    showSection(item.dataset.section);
    // Close mobile sidebar
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarOverlay').classList.remove('active');
  });
});

document.getElementById('weekSelect').addEventListener('change', e => onWeekChange(e.target.value));
document.getElementById('searchInput').addEventListener('input', e => onSearch(e.target.value));
document.getElementById('typeFilter').addEventListener('change', e => onTypeFilter(e.target.value));

document.getElementById('tableSortSelect').addEventListener('change', e => {
  if (e.target.value) { sortCol = e.target.value; sortDir = -1; currentPage = 1; buildTable(); }
});

// Chart toggle buttons
document.querySelectorAll('.chart-toggle-btn[data-target="cpmToggle"]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.chart-toggle-btn[data-target="cpmToggle"]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    cpmMode = btn.dataset.chart;
    buildChartCPM();
  });
});

// Hamburger
document.getElementById('hamburger').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sidebarOverlay').classList.toggle('active');
});

document.getElementById('sidebarOverlay').addEventListener('click', () => {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').classList.remove('active');
});

// ─── INIT ─────────────────────────────────────────────────
function init() {
  updateHeaderInfo();
  buildKPIs();
  buildSummary();
  buildCampaignCards();
  buildAlerts();
  buildRecs();
  buildAllCharts();
  document.getElementById('alertCount').textContent = D.alerts.filter(a => a.type === 'warning' || a.type === 'error').length;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
