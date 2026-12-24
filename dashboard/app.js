(() => {
  const D = window.RECONQUISTA;
  if (!D) {
    document.getElementById('main').insertAdjacentHTML('beforeend', '<p style="padding:20px">data.js 没加载到。先运行 <code>node scripts/build.mjs</code>。</p>');
    return;
  }

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const stageLabel = (s) => D.legend?.[s] || s;
  const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const dateObj = (s) => new Date(`${s}T12:00:00+08:00`);
  const weekday = (s) => dayNames[dateObj(s).getDay()];
  const monthDay = (s) => `${Number(s.slice(5, 7))}月${Number(s.slice(8, 10))}日`;
  const timeOf = (iso) => (iso || '').slice(11, 16);
  const dateOf = (iso) => (iso || '').slice(0, 10);
  const shortWhen = (iso) => iso ? `${iso.slice(5, 10).replace('-', '/')} ${timeOf(iso)}` : '—';
  const dueLabel = (iso) => {
    if (!iso) return '';
    const d = dateOf(iso);
    const t = timeOf(iso);
    if (d === D.today) return `今天 ${t}`;
    if (d === '2026-12-25') return `明天 ${t}`;
    return `${d.slice(5).replace('-', '/')} ${t}`;
  };
  const priorityRank = { P0: 0, P1: 1, P2: 2, P3: 3 };
  const kindLabel = { inbound: '客户来信', outbound: '我们发出', supplier: '供应商', internal: '内部', system: '系统' };
  const todoStatus = (s) => s === 'waiting' ? '等 George' : s === 'done' ? '已完成' : s === 'open' ? '未完成' : s;

  // ---------- header ----------
  if (D.incident) $('incidentBanner').hidden = false;
  $('asOf').textContent = monthDay(D.today);
  $('asOfWeekday').textContent = weekday(D.today);
  $('heroSub').textContent = `${D.reports.total} 条线索，${D.reports.stages.quoting} 条在核价，${D.reports.stages.contacting} 条等回复，${D.reports.decisionCount} 条已经成熟到能让你拍板。今天 4 家车吸厂回信，但 180W / 400ml / DDP 还没对齐。`;
  $('builtAt').textContent = `v1 · 更新 ${shortWhen(D.as_of)}`;
  $('updatedAt').textContent = shortWhen(D.as_of);

  // ---------- stats ----------
  $('statTotal').textContent = D.reports.total;
  $('statTotalFoot').textContent = `活跃 ${D.reports.activeLeads} · 高优先 ${D.reports.highPriority} · 暂停/不可联系 ${D.reports.stages.paused + D.reports.stages.dormant}`;
  $('statToday').textContent = D.reports.todaysActivities;
  $('statTodayFoot').textContent = '4 家车吸厂回信 · 0 条客户回复';
  const openTodos = D.todos.filter((t) => t.status !== 'done').sort((a, b) => (priorityRank[a.priority] ?? 9) - (priorityRank[b.priority] ?? 9) || (a.due || '').localeCompare(b.due || ''));
  $('statTodos').textContent = openTodos.length;
  $('statTodosFoot').textContent = ['P0', 'P1', 'P2', 'P3'].filter((p) => openTodos.some((t) => t.priority === p)).map((p) => `${p} ${openTodos.filter((t) => t.priority === p).length}`).join(' · ');
  $('statDecision').textContent = D.reports.decisionCount;
  $('statDecisionFoot').textContent = D.reports.decisionCount ? '等你回话，客户已停联' : '还差 DDP / 样价 / 证书';
  $('navTodoCount').textContent = openTodos.length;
  $('navDecisionCount').textContent = D.reports.decisionCount || '';

  // ---------- todos ----------
  const sum = ['P0', 'P1', 'P2', 'P3'].filter((p) => openTodos.some((t) => t.priority === p)).map((p) => `<span class="sum-pill"><b>${p}</b> ${openTodos.filter((t) => t.priority === p).length}</span>`).join('');
  $('todoSummary').innerHTML = sum + `<span class="sum-pill">总共 <b>${openTodos.length}</b></span>`;
  $('todoList').innerHTML = openTodos.map((t) => {
    const cls = t.priority === 'P0' ? 'p0' : '';
    return `<article class="todo-item ${cls}">
      <span class="todo-box" aria-hidden="true"></span>
      <div class="todo-body">
        <div class="todo-top">
          <span class="prio prio-${esc(t.priority)}">${esc(t.priority)}</span>
          <span class="todo-title">${esc(t.title)}</span>
        </div>
        <div class="todo-detail">${esc(t.detail)}</div>
        <div class="todo-meta">
          <span class="owner">${esc(t.owner)}</span>
          ${t.lead_id ? `<span>· ${esc(D.customers.find((c) => c.id === t.lead_id)?.name || '')}</span>` : ''}
          ${t.due ? `<span class="due">· ${esc(dueLabel(t.due))}</span>` : ''}
          ${t.status === 'waiting' ? `<span class="status-waiting">· ${esc(todoStatus(t.status))}</span>` : ''}
          ${(t.tags || []).map((x) => `<span class="tag">#${esc(x)}</span>`).join('')}
        </div>
      </div>
    </article>`;
  }).join('');

  // ---------- decisions ----------
  const decisionLeads = D.customers.filter((c) => c.stage === 'decision');
  if (!decisionLeads.length) {
    $('decisionList').innerHTML = `<div class="decision-empty"><strong>现在没有。</strong> 还没人把供应商规格、样价、100/300/500 价、证书和 DDP 一起摆上桌。先把 <a href="#todos">待办</a> 里那几封回信催回来，再拿一份完整方案来找你。</div>`;
  } else {
    $('decisionList').innerHTML = `<div class="decision-list">${decisionLeads.map((c) => `<article class="decision-card"><div class="decision-label">AWAITING GEORGE</div><h3>${esc(c.name)}</h3><p>${esc(c.headline)}</p><p>${esc(c.next_action)}</p></article>`).join('')}</div>`;
  }

  // ---------- timeline ----------
  const dates = [...new Set(D.activities.map((a) => dateOf(a.at)))].sort().reverse();
  let currentDate = dates.includes(D.today) ? D.today : dates[0];
  function renderTabs() {
    $('dateTabs').innerHTML = dates.map((d) => `<button type="button" role="tab" aria-selected="${d === currentDate}" class="date-tab ${d === currentDate ? 'active' : ''}" data-date="${d}">${d === D.today ? '今天' : d.slice(5).replace('-', '/')} · ${weekday(d)}</button>`).join('');
    $('dateTabs').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { currentDate = b.dataset.date; renderTabs(); renderTimeline(); }));
  }
  function renderTimeline() {
    const items = D.activities.filter((a) => dateOf(a.at) === currentDate);
    $('timelineList').innerHTML = items.map((a) => `<article class="tl-item kind-${esc(a.kind)}">
      <div class="tl-time">${esc(timeOf(a.at))}</div>
      <div class="tl-rail"><span class="tl-dot"></span><span class="tl-line"></span></div>
      <div class="tl-main">
        <div class="tl-title">${esc(a.title)}${a.lead_name ? ` <span class="tl-name">· ${esc(a.lead_name)}</span>` : ''}</div>
        ${a.detail ? `<div class="tl-detail">${esc(a.detail)}</div>` : ''}
        <span class="tl-channel">${esc(kindLabel[a.kind] || a.kind)} · ${esc(a.channel || '')}</span>
      </div>
    </article>`).join('') || '<div class="decision-empty">这天没有记录。</div>';
  }
  renderTabs();
  renderTimeline();

  // ---------- customers ----------
  let filters = { search: '', brand: '全部', stage: '全部' };
  const brandNames = ['全部', ...Object.keys(D.reports.brands)];
  $('brandFilter').innerHTML = brandNames.map((b) => `<button type="button" data-brand="${esc(b)}" class="${b === '全部' ? 'active' : ''}">${esc(b)}</button>`).join('');
  $('stageFilter').innerHTML = `<option value="全部">全部阶段</option>` + D.reports.stageOrder.map((s) => `<option value="${esc(s)}">${esc(stageLabel(s))} (${D.reports.stages[s] || 0})</option>`).join('');
  $('brandFilter').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    filters.brand = b.dataset.brand;
    $('brandFilter').querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
    renderCustomers();
  }));
  $('stageFilter').addEventListener('change', (e) => { filters.stage = e.target.value; renderCustomers(); });
  $('searchInput').addEventListener('input', (e) => { filters.search = e.target.value.trim().toLowerCase(); renderCustomers(); });
  $('resetFilters').addEventListener('click', () => {
    filters = { search: '', brand: '全部', stage: '全部' };
    $('searchInput').value = '';
    $('stageFilter').value = '全部';
    $('brandFilter').querySelectorAll('button').forEach((x) => x.classList.toggle('active', x.dataset.brand === '全部'));
    renderCustomers();
  });

  function matches(c) {
    if (filters.brand !== '全部' && c.brand !== filters.brand) return false;
    if (filters.stage !== '全部' && c.stage !== filters.stage) return false;
    if (filters.search) {
      const hay = [c.name, c.headline, c.country, c.channel, c.next_action, c.notes, c.stage_label, c.brand, ...(c.tags || [])].join(' ').toLowerCase();
      if (!hay.includes(filters.search)) return false;
    }
    return true;
  }

  function renderCustomers() {
    const stageRank = { decision: 0, quoting: 1, contacting: 2, new: 3, dormant: 4, paused: 5, approved: 6, won: 7 };
    const prioRank = { high: 0, normal: 1, low: 2 };
    const list = D.customers.filter(matches).sort((a, b) => (stageRank[a.stage] ?? 9) - (stageRank[b.stage] ?? 9) || (prioRank[a.priority] ?? 9) - (prioRank[b.priority] ?? 9) || (b.last_contact || '').localeCompare(a.last_contact || ''));
    $('customerCount').textContent = `显示 ${list.length} / ${D.customers.length}`;
    if (!list.length) {
      $('customerRows').innerHTML = '<tr><td colspan="5" class="empty-row">没匹配到。换个关键词，或者清空筛选。</td></tr>';
      return;
    }
    $('customerRows').innerHTML = list.map((c) => `<tr data-id="${esc(c.id)}" tabindex="0" role="button" aria-label="查看 ${esc(c.name)} 详情">
      <td class="name-cell"><div class="name-main">${esc(c.name)}${c.priority === 'high' ? '<span class="priority-mark" title="高优先"></span>' : ''}</div><div class="name-sub">${esc(c.brand)}${c.country ? ' · ' + esc(c.country) : ''}</div></td>
      <td class="needs-cell">${esc(c.headline || '—')}</td>
      <td><span class="stage stage-${esc(c.stage)}">${esc(c.stage_label)}</span></td>
      <td class="mono">${esc(shortWhen(c.last_contact))}</td>
      <td class="next-cell">${esc(c.next_action || '—')}</td>
    </tr>`).join('');
    $('customerRows').querySelectorAll('tr[data-id]').forEach((tr) => {
      tr.addEventListener('click', () => openLead(tr.dataset.id));
      tr.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLead(tr.dataset.id); } });
    });
  }
  renderCustomers();

  // ---------- supplier cards ----------
  const hotSupplier = (status) => /已回|微信已加/.test(status || '');
  $('supplierSummary').innerHTML = `<span>已回 / 已加 <b>${D.suppliers.filter((s) => hotSupplier(s.status)).length}</b></span><span> · 已发没回 <b>${D.suppliers.filter((s) => !hotSupplier(s.status) && /已发/.test(s.status)).length}</b></span><span> · 还没发 <b>${D.suppliers.filter((s) => /未发|候选/.test(s.status)).length}</b></span>`;
  $('supplierGrid').innerHTML = D.suppliers.map((s) => `<article class="supplier-card">
    <div class="supplier-cat">${esc(s.category)}</div>
    <div class="supplier-name">${esc(s.name)}</div>
    <div class="supplier-contact">${esc(s.contact || '—')} · ${esc(s.channel || '')}</div>
    <div class="supplier-status ${hotSupplier(s.status) ? 'hot' : ''}">${esc(s.status)}</div>
    <div class="supplier-update">${esc(s.update)}</div>
    <div class="supplier-next"><b>下一步：</b>${esc(s.next)}</div>
  </article>`).join('');

  // ---------- reports ----------
  const funnelOrder = ['new', 'contacting', 'quoting', 'decision', 'approved', 'won', 'paused', 'dormant'];
  const maxStage = Math.max(1, ...funnelOrder.map((s) => D.reports.stages[s] || 0));
  $('funnelTotal').textContent = D.reports.total;
  $('funnel').innerHTML = funnelOrder.map((s) => {
    const n = D.reports.stages[s] || 0;
    return `<div class="funnel-row"><span>${esc(stageLabel(s))}</span><span class="funnel-track"><span class="funnel-fill" style="width:${(n / maxStage * 100).toFixed(1)}%"></span></span><span class="funnel-num">${n}</span></div>`;
  }).join('');

  const maxDay = Math.max(1, ...D.activityDays.map((d) => d.total));
  $('dayBars').innerHTML = D.activityDays.map((d) => `<div class="day-bar"><span class="day-val">${d.total}</span><span class="col" style="height:${Math.max(4, Math.round(d.total / maxDay * 95))}px"></span><span class="day-label">${d.date.slice(5).replace('-', '/')}</span></div>`).join('');

  const channelList = Object.entries(D.reports.channels).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxCh = Math.max(1, ...channelList.map((x) => x[1]));
  $('channelBars').innerHTML = channelList.map(([name, n]) => `<div class="channel-row"><span>${esc(name)}</span><span class="track"><i style="width:${(n / maxCh * 100).toFixed(1)}%"></i></span><b>${n}</b></div>`).join('');

  $('todayStamp').textContent = `${monthDay(D.today)} · ${D.reports.todaysActivities} 条`;
  $('todayNote').textContent = 'JMK、Mfine、DRC 三家车吸厂回了信：JMK 的 3 档款只有 120ml / 80W，Mfine 是 300ml，DRC 的 VC016 还没给价格。DDP 货代没回。今晚还没法给 Valentin 报数，也不能拿半成品去让你拍板。';

  // ---------- dialog ----------
  const dialog = $('leadDialog');
  function openLead(id) {
    const c = D.customers.find((x) => x.id === id);
    if (!c) return;
    const tagHtml = [`<span class="dialog-tag">${esc(c.stage_label)}</span>`, ...(c.tags || []).map((t) => `<span class="dialog-tag">#${esc(t)}</span>`)].join('');
    $('dialogContent').innerHTML = `
      <div class="dialog-eyebrow">${esc(c.id)} · ${esc(c.brand)}</div>
      <h2 id="dialogName">${esc(c.name)}</h2>
      <div class="dialog-sub">${esc([c.headline, c.country, c.channel].filter(Boolean).join(' · '))}</div>
      <div class="dialog-tags">${tagHtml}</div>
      <div class="dialog-block dialog-next">
        <h4>下一步</h4>
        <p>${esc(c.next_action || '—')}</p>
        <p class="dialog-meta" style="color:var(--muted);font-size:11px;margin-top:7px">最近联系 ${esc(shortWhen(c.last_contact))}${c.next_due ? ` · 下次 ${esc(dueLabel(c.next_due))}` : ''} · ${esc(c.quote_status || '未报价')}</p>
      </div>
      <div class="dialog-block">
        <h4>背景 / 对接记录</h4>
        <p class="dialog-notes">${esc(c.notes || '—')}</p>
      </div>`;
    dialog.showModal();
  }
  $('dialogClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

  // ---------- scroll-spy ----------
  const navLinks = [...document.querySelectorAll('.nav a')];
  const targets = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && targets.length) {
    const obs = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const link = navLinks.find((a) => a.getAttribute('href') === `#${e.target.id}`);
        if (link) navLinks.forEach((x) => x.classList.toggle('active', x === link));
      }
    }, { rootMargin: '-20% 0px -70% 0px', threshold: 0 });
    targets.forEach((t) => obs.observe(t));
  }
})();
