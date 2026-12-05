(() => {
  const $ = s => document.querySelector(s);
  const PER_PAGE = 8;

  /* ---------- Sidebar ---------- */
  const ic = p => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">${p}</svg>`;
  const navData = [
    {n:'Dashboard', i:'<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="12" cy="12" r="2.5"/>'},
    {n:'Product', i:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>', sub:['Barcha mahsulotlar','Yangi qo\'shish','Kategoriyalar']},
    {n:'Customers', i:'<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="12" cy="10" r="2.5"/><path d="M7.5 18c.8-2.2 2.5-3 4.5-3s3.7.8 4.5 3"/>', sub:['Barcha mijozlar','Faol mijozlar']},
    {n:'Income', i:'<rect x="4" y="6" width="16" height="12" rx="4"/><circle cx="12" cy="12" r="2.5"/>', sub:['Kunlik','Oylik']},
    {n:'Promote', i:'<circle cx="12" cy="12" r="8"/><path d="M9 15l6-6M9.5 9.5h.01M14.5 14.5h.01"/>', sub:['Chegirmalar','Kuponlar']},
    {n:'Help', i:'<rect x="4" y="4" width="16" height="16" rx="5"/><path d="M10 10a2 2 0 114 0c0 1.5-2 1.5-2 3M12 16h.01"/>', sub:['FAQ','Aloqa']},
  ];
  let activePage = 'Customers';
  function renderNav(){
    $('#nav').innerHTML = navData.map(x => `
      <button class="nav-item ${x.n===activePage?'active':''}" data-n="${x.n}">${ic(x.i)}<span>${x.n}</span>
        ${x.sub?'<svg class="arr" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6"/></svg>':''}</button>
      ${x.sub?`<div class="sub" data-s="${x.n}">${x.sub.map(s=>`<a data-t="${s}">${s}</a>`).join('')}</div>`:''}`).join('');
  }
  $('#nav').addEventListener('click', e => {
    const sub = e.target.closest('.sub a');
    if (sub) { toast(sub.dataset.t + ' bo\'limi'); closeSide(); return; }
    const b = e.target.closest('.nav-item'); if (!b) return;
    const n = b.dataset.n, item = navData.find(x => x.n === n);
    const wasOpen = document.querySelector(`.sub[data-s="${n}"]`)?.classList.contains('open');
    activePage = n; renderNav();
    if (item.sub && !wasOpen) {
      document.querySelector(`.sub[data-s="${n}"]`).classList.add('open');
      document.querySelector(`.nav-item[data-n="${n}"]`).classList.add('open');
    }
    if (n !== 'Customers') toast(n + ' sahifasi tez orada');
    if (!item.sub) closeSide();
  });

  /* ---------- Data ---------- */
  const base = [
    ['Jane Cooper','Microsoft','(225) 555-0118','United States','Active'],
    ['Floyd Miles','Yahoo','(205) 555-0100','Kiribati','Inactive'],
    ['Ronald Richards','Adobe','(302) 555-0107','Israel','Inactive'],
    ['Marvin McKinney','Tesla','(252) 555-0126','Iran','Active'],
    ['Jerome Bell','Google','(629) 555-0129','Réunion','Active'],
    ['Kathryn Murphy','Microsoft','(406) 555-0120','Curaçao','Active'],
    ['Jacob Jones','Yahoo','(208) 555-0112','Brazil','Active'],
    ['Kristin Watson','Facebook','(704) 555-0127','Åland Islands','Inactive'],
  ];
  const first = ['Esther','Leslie','Cody','Darrell','Wade','Devon','Theresa','Guy','Courtney','Bessie','Albert','Dianne','Eleanor','Arlene','Savannah','Kyle'];
  const last = ['Howard','Alexander','Fisher','Steward','Warren','Lane','Webb','Hawkins','Henry','Cooper','Flores','Russell','Pena','McCoy','Nguyen','Black'];
  const comps = ['Microsoft','Yahoo','Adobe','Tesla','Google','Facebook','Apple','Amazon'];
  const ctry = ['Uzbekistan','Germany','Japan','Canada','France','Spain','India','Norway','Chile','Egypt'];
  let customers = base.map(b => mk(...b));
  for (let i = 0; i < 40; i++) {
    const nm = first[i % 16] + ' ' + last[(i * 7 + 3) % 16];
    customers.push(mk(nm, comps[i % 8], `(${200 + (i * 37) % 700}) 555-0${100 + (i * 13) % 100}`, ctry[i % 10], i % 3 ? 'Active' : 'Inactive'));
  }
  function mk(name, company, phone, country, status){
    return {name, company, phone, country, status, email: name.toLowerCase().replace(/ /g,'.').split('.')[0] + '@' + company.toLowerCase() + '.com'};
  }
  customers.forEach((c, i) => c.id = customers.length - i); // first = newest

  /* ---------- State ---------- */
  const st = {q:'', sort:'newest', onlyActive:false, page:1};

  function filtered(){
    const q = st.q.toLowerCase();
    let r = customers.filter(c =>
      (!st.onlyActive || c.status === 'Active') &&
      (!q || [c.name,c.company,c.phone,c.email,c.country].join(' ').toLowerCase().includes(q)));
    const s = {
      newest:(a,b)=>b.id-a.id, oldest:(a,b)=>a.id-b.id,
      name:(a,b)=>a.name.localeCompare(b.name), company:(a,b)=>a.company.localeCompare(b.company)
    }[st.sort];
    return r.sort(s);
  }

  function render(){
    const list = filtered();
    const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    st.page = Math.min(st.page, pages);
    const from = (st.page - 1) * PER_PAGE;
    const rows = list.slice(from, from + PER_PAGE);

    $('#tbody').innerHTML = rows.length ? rows.map(c => `
      <tr><td>${c.name}</td><td>${c.company}</td><td>${c.phone}</td><td>${c.email}</td><td>${c.country}</td>
      <td class="c"><span class="badge ${c.status.toLowerCase()}" data-id="${c.id}" title="Statusni o'zgartirish">${c.status}</span></td></tr>`).join('')
      : '<tr><td class="empty" colspan="6">Hech narsa topilmadi. Qidiruv so\'zini o\'zgartiring.</td></tr>';

    $('#info').textContent = list.length
      ? `Showing data ${from + 1} to ${from + rows.length} of ${list.length} entries`
      : 'Showing data 0 of 0 entries';
    renderPager(pages);
    updateStats();
  }

  function renderPager(pages){
    const p = st.page, set = new Set([1, pages, p - 1, p, p + 1]);
    const nums = [...set].filter(n => n >= 1 && n <= pages).sort((a,b)=>a-b);
    let h = `<button data-p="${p-1}" ${p===1?'disabled':''}>‹</button>`, prev = 0;
    nums.forEach(n => {
      if (n - prev > 1) h += '<span>…</span>';
      h += `<button data-p="${n}" class="${n===p?'on':''}">${n}</button>`; prev = n;
    });
    h += `<button data-p="${p+1}" ${p===pages?'disabled':''}>›</button>`;
    $('#pager').innerHTML = h;
  }

  function updateStats(){
    const act = customers.filter(c => c.status === 'Active').length;
    $('#sActive').textContent = act;
  }

  /* ---------- Events ---------- */
  $('#pager').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    st.page = +b.dataset.p; render();
  });
  $('#tbody').addEventListener('click', e => {
    const b = e.target.closest('.badge'); if (!b) return;
    const c = customers.find(x => x.id === +b.dataset.id);
    c.status = c.status === 'Active' ? 'Inactive' : 'Active';
    toast(`${c.name}: ${c.status}`); render();
  });
  const search = v => { st.q = v; st.page = 1; $('#tableSearch').value = v; $('#globalSearch').value = v; render(); };
  $('#tableSearch').addEventListener('input', e => search(e.target.value));
  $('#globalSearch').addEventListener('input', e => search(e.target.value));
  $('#sort').addEventListener('change', e => { st.sort = e.target.value; st.page = 1; render(); });
  $('#activeFilter').addEventListener('click', e => {
    st.onlyActive = !st.onlyActive; e.currentTarget.classList.toggle('on', st.onlyActive);
    st.page = 1; render();
  });

  /* user menu, modal, mobile menu */
  $('#userBox').addEventListener('click', e => { e.stopPropagation(); $('#userBox').classList.toggle('open'); });
  document.addEventListener('click', () => $('#userBox').classList.remove('open'));
  $('#userMenu').addEventListener('click', e => toast(e.target.textContent));
  $('#proBtn').addEventListener('click', () => $('#modal').classList.add('show'));
  $('#modalClose').addEventListener('click', () => $('#modal').classList.remove('show'));
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') e.target.classList.remove('show'); });
  const closeSide = () => { $('#sidebar').classList.remove('open'); $('#overlay').classList.remove('show'); };
  $('#burger').addEventListener('click', () => { $('#sidebar').classList.add('open'); $('#overlay').classList.add('show'); });
  $('#overlay').addEventListener('click', closeSide);

  let tt;
  function toast(m){ const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 1800); }

  /* active-now faces */
  $('#faces').innerHTML = ['#e4a98a','#8a7be4','#6fc3a1','#e48aa9','#d9b44a','#5c8fd6'].map(c => `<b style="background:${c}"></b>`).join('');

  renderNav();
  document.querySelector('.nav-item[data-n="Customers"]').click(); // opens submenu by default
  render();
})();