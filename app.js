(() => {
  'use strict';

  const DATA = window.CPNS_ACEH_SMA_DATA;
  const errorBox = document.getElementById('data-error-state');
  const reloadBtn = document.getElementById('btn-reload-page');
  if (reloadBtn) reloadBtn.addEventListener('click', () => window.location.reload());

  if (!DATA || !Array.isArray(DATA.skd) || !Array.isArray(DATA.integrasi)) {
    if (errorBox) errorBox.hidden = false;
    return;
  }

  const PG = { twk: 65, tiu: 80, tkp: 166, total: 311 };
  const fmt2 = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmt3 = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  const fmtInt = new Intl.NumberFormat('id-ID');

  // Verified CPNS 2026 SLTA formations relevant to Nisa (Paket C IPS, female 23yo, no TOEFL)
  const FORMASI_2026_NISA = [
    {
      instansi: 'Kementerian Hak Asasi Manusia (Kemenham)',
      jabatan: 'Pengadministrasi Perkantoran',
      lokasi: 'Unit Pusat (Jakarta) & Kanwil Provinsi',
      kuota: '267 (245 Umum, 22 Papua)',
      paketC: true,
      minHeight: 0,
      minNilai: 0,
      office: true,
      pelamar: '135.432 pelamar / 83.930 submit (1.000 kursi instansi)',
      rasioLabel: 'Padat (~1:135 instansi)',
      gaji: 'Rp5,32 - Rp6,78 jt',
      targetSkd: '400 - 430+',
      targetAkhir: '75,5+',
      syaratText: 'Paket C eksplisit diterima. Tanpa tinggi badan, tanpa nilai rapor minimum, tanpa TOEFL. Usia maks 35 thn.'
    },
    {
      instansi: 'Kementerian Hukum (Kemenkum)',
      jabatan: 'Pengadministrasi Perkantoran',
      lokasi: 'Unit Pusat (Jakarta) & Kanwil Provinsi',
      kuota: '180 (Umum & khusus)',
      paketC: true,
      minHeight: 0,
      minNilai: 0,
      office: true,
      pelamar: '182.335 pelamar / 114.332 submit (1.297 kursi instansi)',
      rasioLabel: 'Sangat padat (~1:140 instansi)',
      gaji: 'Rp5,32 - Rp6,85 jt',
      targetSkd: '405 - 435+',
      targetAkhir: '76,0+',
      syaratText: 'SLTA/Paket C diterima. Tanpa syarat tinggi badan minimum, tanpa TOEFL. Usia maks 28 thn (Nisa 23 thn masuk).'
    },
    {
      instansi: 'Mahkamah Agung RI (MA)',
      jabatan: 'Pengadministrasi Perkantoran & Petugas Pengamanan Persidangan',
      lokasi: 'Pusat & Pengadilan (termasuk Jakarta)',
      kuota: '906 Umum SLTA',
      paketC: true,
      minHeight: 158,
      minNilai: 7.0,
      office: true,
      pelamar: '78.826 pelamar / 32.145 submit (total MA)',
      rasioLabel: 'Moderat-Padat (kuota SLTA besar 906)',
      gaji: 'Rp5,60 - Rp5,70 jt',
      targetSkd: '385 - 415',
      targetAkhir: '74,0 - 76,0',
      syaratText: 'SLTA/Paket C diterima. Wajib: tinggi wanita >= 158 cm, rata-rata ijazah >= 7,0, usia 18-25 thn, belum menikah, tanpa TOEFL.'
    },
    {
      instansi: 'Kementerian Pertanian (Kementan)',
      jabatan: 'Pengadministrasi Perkantoran (Cek Unit SLTA)',
      lokasi: 'Unit Pusat & UPT Daerah',
      kuota: 'Ratusan SLTA (gabungan teknis)',
      paketC: true,
      minHeight: 0,
      minNilai: 7.5,
      office: true,
      pelamar: '115.583 pelamar / 68.979 submit (total Kementan)',
      rasioLabel: 'Padat (cek kuota per unit di SSCASN)',
      gaji: 'Gaji pokok + Tukin Kementan',
      targetSkd: '390 - 420',
      targetAkhir: '74,5+',
      syaratText: 'Rata-rata nilai ijazah umumnya >= 7,50 (skala 10). Wajib cek di SSCASN apakah unit tujuan menerima Paket C IPS.'
    },
    {
      instansi: 'Kementerian Imigrasi & Pemasyarakatan (Kemenimipas)',
      jabatan: 'Pengaman Pemasyarakatan Pemula (Penjaga Tahanan)',
      lokasi: 'Kanwil & Lapas/Rutan Seluruh Indonesia',
      kuota: '2.680 (dari 10.629 total instansi)',
      paketC: true,
      minHeight: 160,
      minNilai: 0,
      office: false,
      pelamar: '259.588 pelamar / 151.922 submit (#2 terpadat)',
      rasioLabel: 'Sangat ramai, tapi kuota SLTA besar (2.680)',
      gaji: 'Rp5,20 - Rp6,60 jt',
      targetSkd: '380 - 410',
      targetAkhir: '75,5 - 76,2',
      syaratText: 'SLTA/Paket C diterima. Wajib: tinggi wanita >= 160 cm, bebas tato/tindik, lolos tes kesamaptaan fisik + SKB.'
    }
  ];

  const state = {
    mainTab: 'nisa',
    subTab: 'skd',
    jobFilter: 'ALL',
    statusFilter: 'ALL',
    pendFilter: 'ALL',
    sortDir: 'desc',
    search: '',
    page: 1,
    pageSize: 50,
    twk: 85,
    tiu: 110,
    tkp: 188,
    skbMode: 'direct',
    skbDirect: 75,
    skbCat: 375,
    skbNonCat: 75,
    nisaTinggi: 'unknown',
    nisaNilai: 'unknown',
    nisaPref: 'office'
  };

  const skdList = DATA.skd.map((r) => ({
    id: r[0],
    nama: r[1],
    jabatan: DATA.jabatans[r[2]],
    lokasi: DATA.lokasis[r[3]],
    pendidikan: DATA.pendidikans[r[4]],
    twk: r[5],
    tiu: r[6],
    tkp: r[7],
    skd: r[8],
    status: r[9]
  }));

  const intList = DATA.integrasi.map((r) => ({
    id: r[0],
    nama: r[1],
    jabatan: DATA.jabatans[r[2]],
    lokasi: DATA.lokasis[r[3]],
    pendidikan: DATA.pendidikans[r[4]],
    twk: r[5],
    tiu: r[6],
    tkp: r[7],
    skd: r[8],
    skb: r[9],
    akhir: r[10],
    status: r[11]
  }));

  const clamp = (n, min, max) => Math.max(min, Math.min(max, Number.isFinite(n) ? n : min));

  function getScores() {
    const twk = clamp(Number(state.twk), 0, 150);
    const tiu = clamp(Number(state.tiu), 0, 175);
    const tkp = clamp(Number(state.tkp), 0, 225);
    const skd = twk + tiu + tkp;
    const skb = state.skbMode === 'direct'
      ? clamp(Number(state.skbDirect), 0, 100)
      : (clamp(Number(state.skbCat), 0, 500) / 5) * 0.5 + clamp(Number(state.skbNonCat), 0, 100) * 0.5;
    const skd40 = (skd / 5.5) * 0.4;
    const skb60 = skb * 0.6;
    const akhir = skd40 + skb60;
    const passPg = twk >= PG.twk && tiu >= PG.tiu && tkp >= PG.tkp;
    return { twk, tiu, tkp, skd, skb, skd40, skb60, akhir, passPg };
  }

  function medianOf(sortedNums) {
    if (!sortedNums.length) return 0;
    const mid = Math.floor(sortedNums.length / 2);
    return sortedNums.length % 2 ? sortedNums[mid] : (sortedNums[mid - 1] + sortedNums[mid]) / 2;
  }

  function computeRank(sortedDescValues, myValue) {
    let better = 0;
    for (let i = 0; i < sortedDescValues.length; i++) {
      if (sortedDescValues[i] > myValue) better++;
    }
    const rank = better + 1;
    const total = sortedDescValues.length + 1;
    const beat = sortedDescValues.length - better;
    const pct = sortedDescValues.length ? Math.round((beat / sortedDescValues.length) * 100) : 100;
    return { rank, total, pct };
  }

  function esc(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function statusBadge(st) {
    if (st === 'P/L' || st.startsWith('P/L')) return `<span class="badge badge-ok">${esc(st)}</span>`;
    if (st === 'P') return `<span class="badge badge-warn">P</span>`;
    if (st === 'TH') return `<span class="badge badge-neutral">TH</span>`;
    return `<span class="badge badge-bad">${esc(st)}</span>`;
  }

  function shortJobLabel(j) {
    if (j.includes('PENGAMAN HUTAN')) return 'Pengaman Hutan';
    if (j.includes('OPERATOR LAYANAN')) return 'Operator Kesehatan';
    if (j.includes('PENATA PAMERAN')) return 'Penata Pameran';
    if (j.includes('POLISI KHUSUS')) return 'Polsus Cagar Budaya';
    return j;
  }

  function evaluateNisaEligibility(f) {
    const issues = [];
    const checks = [];

    if (f.minHeight > 0) {
      if (state.nisaTinggi === 'unknown') checks.push(`Ukur tinggi >= ${f.minHeight} cm`);
      else if (state.nisaTinggi === 'under158') issues.push(`Tinggi kurang (butuh >= ${f.minHeight} cm)`);
      else if (state.nisaTinggi === '158_159' && f.minHeight >= 160) issues.push(`Tinggi kurang (butuh >= 160 cm)`);
    }

    if (f.minNilai > 0) {
      if (state.nisaNilai === 'unknown') checks.push(`Cek nilai ijazah >= ${fmt2.format(f.minNilai)}`);
      else if (state.nisaNilai === 'under70') issues.push(`Nilai < ${fmt2.format(f.minNilai)}`);
      else if (state.nisaNilai === '70_74' && f.minNilai >= 7.5) issues.push(`Nilai < 7,50`);
    }

    if (state.nisaPref === 'office' && !f.office) {
      checks.push('Tugas jaga tahanan + fisik');
    }

    if (issues.length) {
      return `<span class="badge badge-bad">Tidak Memenuhi</span><div class="hint">${esc(issues.join('; '))}</div>`;
    }
    if (checks.length) {
      return `<span class="badge badge-warn">Perlu Cek Syarat</span><div class="hint">${esc(checks.join('; '))}</div>`;
    }
    return `<span class="badge badge-ok">Cocok &amp; Memenuhi</span><div class="hint">Lolos filter syarat</div>`;
  }

  function renderNisa2026() {
    document.getElementById('nisa-2026-body').innerHTML = FORMASI_2026_NISA.map((f) => `
      <tr>
        <td><strong>${esc(f.instansi)}</strong><div>${esc(f.jabatan)}</div><div class="hint">${esc(f.lokasi)}</div></td>
        <td class="tabular"><strong>${esc(f.kuota)}</strong></td>
        <td>${esc(f.syaratText)}</td>
        <td><div>${esc(f.pelamar)}</div><div class="hint">${esc(f.rasioLabel)}</div></td>
        <td class="tabular"><strong>${esc(f.gaji)}</strong></td>
        <td class="tabular">SKD ${esc(f.targetSkd)}<div class="hint">Akhir ${esc(f.targetAkhir)}</div></td>
        <td>${evaluateNisaEligibility(f)}</td>
      </tr>
    `).join('');
  }

  function updateScoreUI() {
    const s = getScores();
    document.getElementById('hero-skd').textContent = fmtInt.format(s.skd);
    document.getElementById('hero-pg-text').textContent = s.passPg ? 'Lulus PG' : 'Belum Lulus PG';
    document.getElementById('hero-skb').textContent = fmt2.format(s.skb);
    document.getElementById('hero-skb60').textContent = fmt2.format(s.skb60);
    document.getElementById('hero-akhir').textContent = fmt3.format(s.akhir);

    document.getElementById('calc-skb60').textContent = fmt2.format(s.skb60);
    document.getElementById('calc-skd-raw').textContent = fmtInt.format(s.skd);
    document.getElementById('calc-skd40').textContent = fmt3.format(s.skd40);
    document.getElementById('calc-skb-raw').textContent = fmt2.format(s.skb);
    document.getElementById('calc-skb60-note').textContent = fmt3.format(s.skb60);
    document.getElementById('calc-total-note').textContent = fmt3.format(s.akhir);

    const pgItems = [
      { label: 'TWK', val: s.twk, min: PG.twk },
      { label: 'TIU', val: s.tiu, min: PG.tiu },
      { label: 'TKP', val: s.tkp, min: PG.tkp },
      { label: 'Total SKD', val: s.skd, min: PG.total, passAll: s.passPg }
    ];
    document.getElementById('pg-breakdown').innerHTML = pgItems.map((item) => {
      const ok = item.passAll !== undefined ? item.passAll : item.val >= item.min;
      const diff = item.val - item.min;
      const diffStr = diff >= 0 ? `+${diff}` : `${diff}`;
      return `
        <div class="pg-item">
          <span><strong>${item.label}</strong>: <span class="tabular">${item.val}</span> (Min ${item.min}, ${diffStr})</span>
          <span class="badge ${ok ? 'badge-ok' : 'badge-bad'}">${ok ? 'Memenuhi PG' : 'Di Bawah PG'}</span>
        </div>
      `;
    }).join('');
  }

  function renderTargets() {
    const s = getScores();
    document.getElementById('tgt-skd-val').textContent = fmtInt.format(s.skd);
    document.getElementById('tgt-skd-2').textContent = fmtInt.format(s.skd);
    document.getElementById('tgt-akhir-2').textContent = fmt3.format(s.akhir);

    const plAkhirs = intList.filter((r) => r.status.startsWith('P/L')).map((r) => r.akhir).sort((a, b) => a - b);
    const minPL = plAkhirs[0];
    const p25PL = plAkhirs[Math.floor(plAkhirs.length * 0.25)];
    const medPL = medianOf(plAkhirs);
    const p75PL = plAkhirs[Math.floor(plAkhirs.length * 0.75)];
    const maxPL = plAkhirs[plAkhirs.length - 1];

    const benchmarks = [
      { label: 'Minimum Lulus Akhir SLTA Aceh 2024 (P/L terendah)', target: minPL },
      { label: 'Kuartil Bawah P/L SLTA Aceh (P25)', target: p25PL },
      { label: 'Median Lulus Akhir SLTA Aceh 2024 (134 P/L)', target: medPL },
      { label: 'Kuartil Atas P/L SLTA Aceh (P75)', target: p75PL },
      { label: 'Estimasi Zona Aman Formasi Padat 2026 (Kemenham / Kemenkum / MA)', target: 76.0 },
      { label: 'Maksimum Lulus Akhir SLTA Aceh 2024 (#1)', target: maxPL }
    ];

    document.getElementById('target-matrix-body').innerHTML = benchmarks.map((b) => {
      const needSkb = (b.target - s.skd40) / 0.6;
      let statusHtml = '';
      if (needSkb <= 0) statusHtml = '<span class="badge badge-ok">Sudah Terlampaui</span>';
      else if (needSkb > 100) statusHtml = '<span class="badge badge-bad">Mustahil (&gt;100)</span>';
      else if (s.skb >= needSkb) statusHtml = '<span class="badge badge-ok">Tercapai di Simulasi</span>';
      else statusHtml = '<span class="badge badge-warn">Perlu Dikejar</span>';

      return `
        <tr>
          <td>${esc(b.label)}</td>
          <td class="tabular">${fmt3.format(b.target)}</td>
          <td class="tabular"><strong>${needSkb <= 0 ? '0,00' : fmt2.format(needSkb)}</strong></td>
          <td>${statusHtml}</td>
        </tr>
      `;
    }).join('');

    const jobNames = Object.keys(DATA.meta.jabatanQuota);
    document.getElementById('position-by-job-body').innerHTML = jobNames.map((j) => {
      const quota = DATA.meta.jabatanQuota[j];
      const skdVals = skdList.filter((r) => r.jabatan === j && r.skd !== null).map((r) => r.skd).sort((a, b) => b - a);
      const intVals = intList.filter((r) => r.jabatan === j).map((r) => r.akhir).sort((a, b) => b - a);
      const rSkd = computeRank(skdVals, s.skd);
      const rInt = computeRank(intVals, s.akhir);
      const masukSkb = s.passPg && rSkd.rank <= quota * 3;
      const masukAkhir = s.passPg && rInt.rank <= quota;
      return `
        <tr>
          <td><strong>${esc(shortJobLabel(j))}</strong><div class="hint">${quota} kursi (3x = ${quota * 3} SKB)</div></td>
          <td class="tabular">#${fmtInt.format(rSkd.rank)} / ${fmtInt.format(rSkd.total)} (${rSkd.pct}%) <div>${masukSkb ? '<span class="badge badge-ok">Masuk 3x SKB</span>' : '<span class="badge badge-bad">Belum Masuk 3x</span>'}</div></td>
          <td class="tabular">#${fmtInt.format(rInt.rank)} / ${fmtInt.format(rInt.total)} (${rInt.pct}%) <div>${masukAkhir ? '<span class="badge badge-ok">Zona P/L</span>' : '<span class="badge badge-warn">Di Luar Kuota</span>'}</div></td>
        </tr>
      `;
    }).join('');
  }

  function renderJobPills() {
    const pills = [
      { key: 'ALL', label: `Semua SLTA (${DATA.meta.totalFormasi})` },
      ...Object.entries(DATA.meta.jabatanQuota).map(([j, q]) => ({
        key: j,
        label: `${shortJobLabel(j)} (${q})`
      }))
    ];
    const wrap = document.getElementById('job-pills');
    wrap.innerHTML = pills.map((p) => `
      <button type="button" class="pill-btn" data-job="${esc(p.key)}" aria-pressed="${state.jobFilter === p.key}">${esc(p.label)}</button>
    `).join('');
    wrap.querySelectorAll('.pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.jobFilter = btn.dataset.job;
        state.pendFilter = 'ALL';
        state.page = 1;
        renderJobPills();
        renderSaingan();
      });
    });
  }

  function populateFilterSelects(baseRows) {
    const statusSel = document.getElementById('f-status');
    const prevStatus = state.statusFilter;
    if (state.subTab === 'skd') {
      const counts = baseRows.reduce((a, r) => { a[r.status] = (a[r.status] || 0) + 1; return a; }, {});
      const failCount = (counts.P || 0) + (counts.TL || 0) + (counts.TH || 0);
      statusSel.innerHTML = `
        <option value="ALL">Semua Status (${fmtInt.format(baseRows.length)})</option>
        <option value="PL">Lolos ke SKB: P/L (${fmtInt.format(counts['P/L'] || 0)})</option>
        <option value="P">Lulus PG Kalah Ranking: P (${fmtInt.format(counts.P || 0)})</option>
        <option value="TL">Tidak Lulus PG: TL (${fmtInt.format(counts.TL || 0)})</option>
        <option value="TH">Tidak Hadir: TH (${fmtInt.format(counts.TH || 0)})</option>
        <option value="FAIL">Semua Belum Lolos SKB (${fmtInt.format(failCount)})</option>
      `;
    } else {
      const counts = baseRows.reduce((a, r) => { a[r.status] = (a[r.status] || 0) + 1; return a; }, {});
      const failCount = (counts.TL || 0) + (counts.TH || 0);
      statusSel.innerHTML = `
        <option value="ALL">Semua Status (${fmtInt.format(baseRows.length)})</option>
        <option value="PL">Lulus Akhir: P/L (${fmtInt.format(counts['P/L'] || 0)})</option>
        <option value="FAIL">Tidak Lulus: TL &amp; TH (${fmtInt.format(failCount)})</option>
      `;
    }
    const validOpts = [...statusSel.options].map((o) => o.value);
    state.statusFilter = validOpts.includes(prevStatus) ? prevStatus : 'ALL';
    statusSel.value = state.statusFilter;

    const pendSel = document.getElementById('f-pend');
    const pendCounts = baseRows.reduce((a, r) => {
      a[r.pendidikan] = (a[r.pendidikan] || 0) + 1;
      return a;
    }, {});
    const sortedPends = Object.entries(pendCounts).sort((a, b) => b[1] - a[1]);
    pendSel.innerHTML = `<option value="ALL">Semua Pendidikan (${sortedPends.length})</option>` +
      sortedPends.map(([k, v]) => `<option value="${esc(k)}">${esc(k)} (${fmtInt.format(v)})</option>`).join('');
    if (![...pendSel.options].some((o) => o.value === state.pendFilter)) state.pendFilter = 'ALL';
    pendSel.value = state.pendFilter;
  }

  function renderRekap() {
    const jobs = Object.keys(DATA.meta.jabatanQuota);
    document.getElementById('rekap-table-body').innerHTML = jobs.map((j) => {
      const q = DATA.meta.jabatanQuota[j];
      const sRows = skdList.filter((r) => r.jabatan === j);
      const sHadir = sRows.filter((r) => r.skd !== null);
      const sPL = sRows.filter((r) => r.status === 'P/L' && r.skd !== null).map((r) => r.skd).sort((a, b) => a - b);
      const iPL = intList.filter((r) => r.jabatan === j && r.status.startsWith('P/L')).map((r) => r.akhir).sort((a, b) => a - b);
      const sAll = sHadir.map((r) => r.skd).sort((a, b) => a - b);
      return `
        <tr>
          <td><strong>${esc(j)}</strong></td>
          <td class="tabular">${q}</td>
          <td class="tabular">${fmtInt.format(sRows.length)}</td>
          <td class="tabular">${fmtInt.format(sHadir.length)}</td>
          <td class="tabular">${sPL.length}</td>
          <td class="tabular">${sPL[0] ?? '-'}</td>
          <td class="tabular">${sPL.length ? fmt2.format(medianOf(sPL)) : '-'}</td>
          <td class="tabular">${sAll[sAll.length - 1] ?? '-'}</td>
          <td class="tabular">${iPL.length}</td>
          <td class="tabular">${iPL.length ? fmt3.format(iPL[0]) : '-'}</td>
          <td class="tabular">${iPL.length ? fmt3.format(medianOf(iPL)) : '-'}</td>
          <td class="tabular">${iPL.length ? fmt3.format(iPL[iPL.length - 1]) : '-'}</td>
        </tr>
      `;
    }).join('');
  }

  function renderSaingan() {
    const isRekap = state.subTab === 'rekap';
    document.getElementById('subpanel-list').hidden = isRekap;
    document.getElementById('subpanel-rekap').hidden = !isRekap;
    if (isRekap) {
      renderRekap();
      return;
    }

    const s = getScores();
    const source = state.subTab === 'skd' ? skdList : intList;
    const jobFiltered = state.jobFilter === 'ALL'
      ? source
      : source.filter((r) => r.jabatan === state.jobFilter);

    populateFilterSelects(jobFiltered);

    const q = state.search.trim().toLowerCase();
    const filtered = jobFiltered.filter((r) => {
      if (state.statusFilter === 'PL' && !r.status.startsWith('P/L')) return false;
      if (state.statusFilter === 'P' && r.status !== 'P') return false;
      if (state.statusFilter === 'TL' && r.status !== 'TL') return false;
      if (state.statusFilter === 'TH' && r.status !== 'TH') return false;
      if (state.statusFilter === 'FAIL' && r.status.startsWith('P/L')) return false;
      if (state.pendFilter !== 'ALL' && r.pendidikan !== state.pendFilter) return false;
      if (q) {
        const hay = `${r.nama} ${r.id} ${r.lokasi} ${r.jabatan} ${r.pendidikan}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const numericPool = state.subTab === 'skd'
      ? jobFiltered.filter((r) => r.skd !== null).map((r) => r.skd).sort((a, b) => b - a)
      : jobFiltered.filter((r) => r.status !== 'TH').map((r) => r.akhir).sort((a, b) => b - a);
    const myMetric = state.subTab === 'skd' ? s.skd : s.akhir;
    const rk = computeRank(numericPool, myMetric);
    const medVal = medianOf([...numericPool].sort((a, b) => a - b));
    const deltaMed = myMetric - medVal;
    const deltaText = (deltaMed >= 0 ? '+' : '') + (state.subTab === 'skd' ? Math.round(deltaMed) : fmt2.format(deltaMed));

    document.getElementById('summary-cards').innerHTML = `
      <div class="stat-card">
        <div class="stat-label">Posisi Simulasi Kamu</div>
        <div class="stat-value tabular">#${fmtInt.format(rk.rank)} / ${fmtInt.format(rk.total)}</div>
        <div class="stat-note">${state.subTab === 'skd' ? `SKD ${s.skd}` : `Akhir ${fmt3.format(s.akhir)}`}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Ungguli Peserta Hadir</div>
        <div class="stat-value tabular">${rk.pct}%</div>
        <div class="stat-note">Dari ${fmtInt.format(numericPool.length)} peserta punya nilai</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">${state.subTab === 'skd' ? 'Median SKD Kelompok' : 'Median Nilai Akhir'}</div>
        <div class="stat-value tabular">${state.subTab === 'skd' ? fmtInt.format(Math.round(medVal)) : fmt2.format(medVal)}</div>
        <div class="stat-note">Selisih Anda: ${deltaText}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Data Terfilter</div>
        <div class="stat-value tabular">${fmtInt.format(filtered.length)} peserta</div>
        <div class="stat-note">Total kelompok: ${fmtInt.format(jobFiltered.length)}</div>
      </div>
    `;

    const sorted = [...filtered].sort((a, b) => {
      const va = state.subTab === 'skd' ? (a.skd === null ? -1 : a.skd) : a.akhir;
      const vb = state.subTab === 'skd' ? (b.skd === null ? -1 : b.skd) : b.akhir;
      return state.sortDir === 'desc' ? vb - va : va - vb;
    });

    const emptyBox = document.getElementById('table-empty');
    const tableWrap = document.getElementById('data-table-wrap');
    const pagBar = document.getElementById('pagination-bar');

    if (!sorted.length) {
      emptyBox.hidden = false;
      tableWrap.hidden = true;
      pagBar.hidden = true;
      document.getElementById('empty-reason').textContent =
        `Tidak ada data cocok pada status "${state.statusFilter}" atau pencarian "${state.search || '-'}".`;
      return;
    }

    emptyBox.hidden = true;
    tableWrap.hidden = false;
    pagBar.hidden = false;

    const totalPages = Math.max(1, Math.ceil(sorted.length / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;
    const startIdx = (state.page - 1) * state.pageSize;
    const pageRows = sorted.slice(startIdx, startIdx + state.pageSize);

    const thead = document.getElementById('data-table-head');
    const tbody = document.getElementById('data-table-body');

    if (state.subTab === 'skd') {
      thead.innerHTML = `
        <tr>
          <th>#</th>
          <th>Nama &amp; Pendidikan</th>
          <th>Jabatan &amp; Unit</th>
          <th>TWK</th>
          <th>TIU</th>
          <th>TKP</th>
          <th>SKD</th>
          <th>Status</th>
        </tr>
      `;
      const simRowHtml = state.page === 1 && !q ? `
        <tr class="sim-row">
          <td class="tabular">#${fmtInt.format(rk.rank)}</td>
          <td><strong>SIMULASI SKOR NISA</strong><div class="hint">Acuan perbandingan langsung</div></td>
          <td>${esc(state.jobFilter === 'ALL' ? 'Semua Jabatan SLTA Aceh' : shortJobLabel(state.jobFilter))}</td>
          <td class="tabular">${s.twk}</td>
          <td class="tabular">${s.tiu}</td>
          <td class="tabular">${s.tkp}</td>
          <td class="tabular"><strong>${s.skd}</strong></td>
          <td><span class="badge ${s.passPg ? 'badge-ok' : 'badge-bad'}">${s.passPg ? 'Lulus PG' : 'Belum PG'}</span></td>
        </tr>
      ` : '';
      tbody.innerHTML = simRowHtml + pageRows.map((r, i) => `
        <tr>
          <td class="tabular">${fmtInt.format(startIdx + i + 1)}</td>
          <td><strong>${esc(r.nama)}</strong><div class="hint">${esc(r.pendidikan)} | ${esc(r.id)}</div></td>
          <td>${esc(shortJobLabel(r.jabatan))}<div class="hint">${esc(r.lokasi)}</div></td>
          <td class="tabular">${r.twk ?? '-'}</td>
          <td class="tabular">${r.tiu ?? '-'}</td>
          <td class="tabular">${r.tkp ?? '-'}</td>
          <td class="tabular"><strong>${r.skd ?? '-'}</strong></td>
          <td>${statusBadge(r.status)}</td>
        </tr>
      `).join('');
    } else {
      thead.innerHTML = `
        <tr>
          <th>#</th>
          <th>Nama &amp; Pendidikan</th>
          <th>Jabatan &amp; Unit</th>
          <th>SKD</th>
          <th>SKB</th>
          <th>Akhir</th>
          <th>Status</th>
        </tr>
      `;
      const simRowHtml = state.page === 1 && !q ? `
        <tr class="sim-row">
          <td class="tabular">#${fmtInt.format(rk.rank)}</td>
          <td><strong>SIMULASI SKOR NISA</strong><div class="hint">Acuan perbandingan langsung</div></td>
          <td>${esc(state.jobFilter === 'ALL' ? 'Semua Jabatan SLTA Aceh' : shortJobLabel(state.jobFilter))}</td>
          <td class="tabular">${s.skd}</td>
          <td class="tabular">${fmt2.format(s.skb)}</td>
          <td class="tabular"><strong>${fmt3.format(s.akhir)}</strong></td>
          <td><span class="badge ${s.passPg ? 'badge-ok' : 'badge-bad'}">${s.passPg ? 'Simulasi' : 'Belum PG'}</span></td>
        </tr>
      ` : '';
      tbody.innerHTML = simRowHtml + pageRows.map((r, i) => `
        <tr>
          <td class="tabular">${fmtInt.format(startIdx + i + 1)}</td>
          <td><strong>${esc(r.nama)}</strong><div class="hint">${esc(r.pendidikan)} | ${esc(r.id)}</div></td>
          <td>${esc(shortJobLabel(r.jabatan))}<div class="hint">${esc(r.lokasi)}</div></td>
          <td class="tabular">${r.skd}</td>
          <td class="tabular">${fmt2.format(r.skb)}</td>
          <td class="tabular"><strong>${fmt3.format(r.akhir)}</strong></td>
          <td>${statusBadge(r.status)}</td>
        </tr>
      `).join('');
    }

    document.getElementById('page-info').textContent =
      `Halaman ${fmtInt.format(state.page)} / ${fmtInt.format(totalPages)} (${fmtInt.format(sorted.length)} data)`;
    document.getElementById('btn-prev').disabled = state.page <= 1;
    document.getElementById('btn-next').disabled = state.page >= totalPages;
  }

  function refreshAll() {
    updateScoreUI();
    if (state.mainTab === 'nisa') renderNisa2026();
    if (state.mainTab === 'target') renderTargets();
    if (state.mainTab === 'saingan') renderSaingan();
  }

  const mainTabBtns = [...document.querySelectorAll('.tab-btn')];
  const panels = {
    nisa: document.getElementById('panel-nisa'),
    hitung: document.getElementById('panel-hitung'),
    target: document.getElementById('panel-target'),
    saingan: document.getElementById('panel-saingan')
  };

  function setMainTab(tabKey) {
    state.mainTab = tabKey;
    mainTabBtns.forEach((b) => {
      const k = b.id.replace('tab-', '');
      b.setAttribute('aria-selected', String(k === tabKey));
    });
    Object.entries(panels).forEach(([k, el]) => {
      el.hidden = k !== tabKey;
    });
    refreshAll();
  }

  mainTabBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => setMainTab(btn.id.replace('tab-', '')));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        const next = mainTabBtns[(idx + 1) % mainTabBtns.length];
        next.focus();
        next.click();
      } else if (e.key === 'ArrowLeft') {
        const prev = mainTabBtns[(idx - 1 + mainTabBtns.length) % mainTabBtns.length];
        prev.focus();
        prev.click();
      }
    });
  });

  const subBtns = [...document.querySelectorAll('.subtab-btn')];
  subBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.subTab = btn.id.replace('subtab-', '');
      state.statusFilter = 'ALL';
      state.page = 1;
      subBtns.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
      renderSaingan();
    });
  });

  // Nisa eligibility filters
  document.getElementById('nisa-tinggi').addEventListener('change', (e) => {
    state.nisaTinggi = e.target.value;
    renderNisa2026();
  });
  document.getElementById('nisa-nilai').addEventListener('change', (e) => {
    state.nisaNilai = e.target.value;
    renderNisa2026();
  });
  document.getElementById('nisa-pref').addEventListener('change', (e) => {
    state.nisaPref = e.target.value;
    renderNisa2026();
  });

  const bindNum = (id, key, min, max, syncRangeId) => {
    const el = document.getElementById(id);
    el.addEventListener('input', () => {
      state[key] = clamp(Number(el.value), min, max);
      if (syncRangeId) document.getElementById(syncRangeId).value = state[key];
      refreshAll();
    });
  };
  bindNum('in-twk', 'twk', 0, 150);
  bindNum('in-tiu', 'tiu', 0, 175);
  bindNum('in-tkp', 'tkp', 0, 225);
  bindNum('in-skb', 'skbDirect', 0, 100, 'in-skb-range');
  bindNum('in-skb-cat', 'skbCat', 0, 500);
  bindNum('in-skb-noncat', 'skbNonCat', 0, 100);

  document.getElementById('in-skb-range').addEventListener('input', (e) => {
    state.skbDirect = Number(e.target.value);
    document.getElementById('in-skb').value = state.skbDirect;
    refreshAll();
  });

  document.getElementById('in-skb-mode').addEventListener('change', (e) => {
    state.skbMode = e.target.value;
    document.getElementById('skb-direct-wrap').hidden = state.skbMode !== 'direct';
    document.getElementById('skb-split-wrap').hidden = state.skbMode !== 'split';
    refreshAll();
  });

  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = Number(btn.dataset.preset);
      const map = {
        311: [65, 80, 166],
        383: [85, 110, 188],
        410: [100, 115, 195],
        440: [105, 140, 195]
      };
      const [twk, tiu, tkp] = map[p];
      state.twk = twk; state.tiu = tiu; state.tkp = tkp;
      document.getElementById('in-twk').value = twk;
      document.getElementById('in-tiu').value = tiu;
      document.getElementById('in-tkp').value = tkp;
      refreshAll();
    });
  });

  document.getElementById('f-search').addEventListener('input', (e) => {
    state.search = e.target.value;
    state.page = 1;
    renderSaingan();
  });
  document.getElementById('f-status').addEventListener('change', (e) => {
    state.statusFilter = e.target.value;
    state.page = 1;
    renderSaingan();
  });
  document.getElementById('f-pend').addEventListener('change', (e) => {
    state.pendFilter = e.target.value;
    state.page = 1;
    renderSaingan();
  });
  document.getElementById('f-sort').addEventListener('change', (e) => {
    state.sortDir = e.target.value;
    state.page = 1;
    renderSaingan();
  });
  document.getElementById('page-size').addEventListener('change', (e) => {
    state.pageSize = Number(e.target.value);
    state.page = 1;
    renderSaingan();
  });
  document.getElementById('btn-prev').addEventListener('click', () => {
    if (state.page > 1) { state.page--; renderSaingan(); }
  });
  document.getElementById('btn-next').addEventListener('click', () => {
    state.page++; renderSaingan();
  });

  function resetAllFilters() {
    state.jobFilter = 'ALL';
    state.statusFilter = 'ALL';
    state.pendFilter = 'ALL';
    state.sortDir = 'desc';
    state.search = '';
    state.page = 1;
    document.getElementById('f-search').value = '';
    document.getElementById('f-sort').value = 'desc';
    renderJobPills();
    renderSaingan();
  }
  document.getElementById('btn-reset-filters').addEventListener('click', resetAllFilters);
  document.getElementById('btn-empty-reset').addEventListener('click', resetAllFilters);

  renderJobPills();
  refreshAll();
})();
