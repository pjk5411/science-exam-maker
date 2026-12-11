/* 과학 출제 스튜디오 — app.js
   출제 설계 · 프롬프트/API 생성 · 자동 검수 · 2단 시험지 미리보기 · HWPX 내려받기 */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const LS_BP = 'sem.blueprint.v1';
  const LS_KEYS = 'sem.apikeys.v1';
  const LS_MODE = 'sem.mode.v1';
  const LS_TPL = 'sem.template.v1';
  const LS_TPL_ANS = 'sem.template.answer.v2';
  const LS_TPL_RUB = 'sem.template.rubric.v2';
  const LS_UI = 'sem.ui.v2';
  const APP_VERSION = '2.0';

  const DEFAULT_BLUEPRINT = {
    meta: {
      school: '주례여자중학교', year: '2026', grade: 1, semester: 2, examName: '중간고사',
      subject: '과학', subjectCode: '06', examDate: '', footerGrade: 1,
      notice: '문항에 따른 답은 답안지의 해당란에 바르게 기입하시오.'
    },
    standards: ['9과05-01', '9과05-02', '9과05-03', '9과05-04'],
    customStandards: [],
    stdNotes: {},        // { '9과05-01': { diff: '자동|하|중|상', memo: '오개념·중점 포인트' } }
    tone: '',            // 전체 출제 기조 · 추가 요청
    blocks: [
      { type: 'essay', count: 4, pointsEach: 15, subs: 3 },
      { type: 'choice', count: 5, pointsEach: 8, subs: 0 }
    ],
    avoid: ''
  };

  const AVOID_SAMPLE = [
    '2025학년도 2학기 중간고사 3번: 줄다리기에서 두 팀이 각각 300 N, 250 N으로 당길 때 줄이 움직이는 방향',
    '2025학년도 2학기 중간고사 5번: 무게 5 N인 책을 2 m 들어 올릴 때 한 일의 양',
    '2025학년도 2학기 기말고사 8번: 달 표면에서 질량 60 kg인 사람의 무게와 질량 비교',
    '비상교육 과학① p.152: 아이스크림 막대를 책상에 문질러 마찰력의 크기를 비교하는 실험',
    '천재교육 과학① p.88: 용수철저울 두 개로 고리를 양쪽에서 당겨 힘의 평형을 확인하는 실험',
    '미래엔 과학① p.134: 자석 두 개를 서로 다른 극으로 가까이할 때 힘의 방향과 크기',
    '동아출판 과학① p.121: 엘리베이터가 올라갈 때 몸이 무거워지는 까닭을 관성으로 설명'
  ].join('\n');

  const state = {
    bp: clone(DEFAULT_BLUEPRINT),
    exam: null,
    checks: null,
    mode: 'copy',
    view: 'student',
    zoom: 1,
    fit: true,
    gradeFilter: 0,
    search: '',
    apiProvider: 'gemini',
    keys: {},
    template: null,      // { name, size, b64, info } — 학교 .hwpx 양식(시험지)
    tplAnswer: null,     // 서답형 학생 답안지 양식
    tplRubric: null,     // 정답 및 채점기준표 양식
    doc: 'exam',         // exam | answer | rubric | map
    blankMode: 'paper',  // paper: 시험지에도 여백 / answer: 답안지에만 여백
    openItems: {}        // 문항 편집기 펼침 상태
  };

  /* ---------------- utils ---------------- */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function normalizeCode(s) {
    const m = String(s || '').match(/9\s*과\s*(\d{1,2})\s*-\s*(\d{1,2})/);
    if (!m) return String(s || '').trim();
    return `9과${String(m[1]).padStart(2, '0')}-${String(m[2]).padStart(2, '0')}`;
  }
  function toast(msg, ms = 2200) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(t._tm);
    t._tm = setTimeout(() => t.classList.remove('is-on'), ms);
  }
  let saveTimer = null;
  function scheduleSave() {
    const el = $('#saveState');
    el.textContent = '저장 중…'; el.classList.add('is-saving');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(LS_BP, JSON.stringify(state.bp));
        localStorage.setItem(LS_KEYS, JSON.stringify(state.keys));
        localStorage.setItem(LS_MODE, state.mode);
        localStorage.setItem(LS_UI, JSON.stringify({ blankMode: state.blankMode }));
        el.textContent = '자동 저장'; el.classList.remove('is-saving');
      } catch (e) { el.textContent = '저장 불가'; }
    }, 350);
  }
  function download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  /* ---------------- tabs ---------------- */
  function switchTab(n) {
    $$('.tab-btn').forEach(b => b.classList.toggle('is-active', b.dataset.tab === String(n)));
    $$('.panel').forEach(p => p.classList.toggle('is-active', p.id === `panel-${n}`));
    if (Number(n) === 3) { requestAnimationFrame(() => { renderPreview(); applyFit(); }); }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------------- meta ---------------- */
  function setSeg(id, val) {
    $$(`#${id} button`).forEach(b => b.classList.toggle('is-on', String(b.dataset.val) === String(val)));
  }
  function getSeg(id) {
    const b = $(`#${id} button.is-on`);
    return b ? b.dataset.val : '';
  }
  function syncMeta() {
    const m = state.bp.meta;
    $('#m-school').value = m.school || '';
    $('#m-year').value = m.year || '';
    $('#m-subject').value = m.subject || '과학';
    $('#m-code').value = m.subjectCode || '';
    $('#m-date').value = m.examDate || '';
    $('#m-notice').value = m.notice || '';
    $('#m-footer').value = `${m.grade}학년`;
    setSeg('m-grade', m.grade);
    setSeg('m-semester', m.semester);
    setSeg('m-exam', m.examName);
  }
  function readMeta() {
    const m = state.bp.meta;
    m.school = $('#m-school').value.trim();
    m.year = $('#m-year').value.trim();
    m.subject = $('#m-subject').value.trim() || '과학';
    m.subjectCode = $('#m-code').value.trim();
    m.examDate = $('#m-date').value.trim();
    m.notice = $('#m-notice').value.trim();
    m.grade = Number(getSeg('m-grade') || 1);
    m.semester = Number(getSeg('m-semester') || 1);
    m.examName = getSeg('m-exam') || '중간고사';
    m.footerGrade = m.grade;
    $('#m-footer').value = `${m.grade}학년`;
    scheduleSave();
    renderPrompt(); renderCta();
  }

  /* ---------------- blocks ---------------- */
  function renderBlocks() {
    const body = $('#blocksBody');
    body.innerHTML = '';
    state.bp.blocks.forEach((b, i) => {
      const row = document.createElement('div');
      row.className = 'block-row' + (b.type === 'choice' ? ' is-choice' : '');
      row.innerHTML = `
        <div class="cell"><label>유형</label>
          <select data-f="type"><option value="essay">서답형 세트</option><option value="choice">객관식</option></select></div>
        <div class="cell"><label>문항 수</label><input data-f="count" type="number" min="1" max="40" inputmode="numeric"></div>
        <div class="cell"><label>문항당 배점</label><input data-f="pointsEach" type="number" min="1" max="100" inputmode="numeric"></div>
        <div class="cell subs-cell"><label>소문항 수</label><input data-f="subs" type="number" min="1" max="8" inputmode="numeric"></div>
        <button class="del" type="button" title="삭제" aria-label="묶음 삭제">×</button>`;
      row.querySelector('[data-f=type]').value = b.type;
      row.querySelector('[data-f=count]').value = b.count;
      row.querySelector('[data-f=pointsEach]').value = b.pointsEach;
      row.querySelector('[data-f=subs]').value = b.subs || 3;
      row.addEventListener('input', () => {
        b.type = row.querySelector('[data-f=type]').value;
        b.count = clampInt(row.querySelector('[data-f=count]').value, 1, 40, 1);
        b.pointsEach = clampInt(row.querySelector('[data-f=pointsEach]').value, 1, 100, 1);
        b.subs = clampInt(row.querySelector('[data-f=subs]').value, 1, 8, 3);
        if (b.type === 'choice') b.subs = 0;
        row.classList.toggle('is-choice', b.type === 'choice');
        updateTotals();
      });
      row.querySelector('[data-f=type]').addEventListener('change', () => {
        b.type = row.querySelector('[data-f=type]').value;
        if (b.type === 'choice') { b.subs = 0; row.querySelector('[data-f=subs]').value = 3; }
        else if (!b.subs) { b.subs = 3; row.querySelector('[data-f=subs]').value = 3; }
        row.classList.toggle('is-choice', b.type === 'choice');
        updateTotals();
      });
      row.querySelector('.del').addEventListener('click', () => {
        if (state.bp.blocks.length === 1) { toast('묶음은 최소 1개 필요합니다'); return; }
        state.bp.blocks.splice(i, 1);
        renderBlocks(); updateTotals();
      });
      body.appendChild(row);
    });
    updateTotals();
  }
  function clampInt(v, min, max, dflt) {
    const n = parseInt(v, 10);
    if (!Number.isFinite(n)) return dflt;
    return Math.max(min, Math.min(max, n));
  }
  function composition() {
    let total = 0, count = 0, essaySets = 0, essaySubs = 0, essayPoints = 0, choiceCount = 0, choicePoints = 0;
    const items = [];
    let no = 1;
    state.bp.blocks.forEach(b => {
      for (let i = 0; i < b.count; i++) {
        const pts = Number(b.pointsEach) || 0;
        items.push({ no: no++, type: b.type, points: pts, subs: b.type === 'essay' ? (b.subs || 3) : 0 });
        total += pts; count++;
      }
      if (b.type === 'essay') { essaySets += b.count; essaySubs += b.count * (b.subs || 3); essayPoints += b.count * b.pointsEach; }
      else { choiceCount += b.count; choicePoints += b.count * b.pointsEach; }
    });
    return { total, count, essaySets, essaySubs, essayPoints, choiceCount, choicePoints, items, lastNo: no - 1 };
  }
  function updateTotals() {
    const c = composition();
    const box = $('#blockSummary');
    const diff = 100 - c.total;
    box.innerHTML = `<span>총 <strong>${c.count}문항</strong> · <strong>${c.total}점</strong></span>
      <span>서답형 ${c.essaySets}세트(${c.essaySubs}소문항·${c.essayPoints}점) · 객관식 ${c.choiceCount}문항(${c.choicePoints}점)</span>
      ${diff === 0 ? '<span style="font-weight:700">100점 ✓</span>' : `<span class="warn-txt">${diff > 0 ? diff + '점 부족' : Math.abs(diff) + '점 초과'}</span><button class="link-btn" type="button" id="btnFit100">100점 맞추기</button>`}`;
    const fit = $('#btnFit100');
    if (fit) fit.addEventListener('click', fitTo100);
    renderPrompt(); renderCta();
    scheduleSave();
  }
  function fitTo100() {
    const c = composition();
    if (!c.count) return;
    const blocks = state.bp.blocks;
    const last = blocks[blocks.length - 1];
    const restTotal = blocks.slice(0, -1).reduce((s, b) => s + b.count * b.pointsEach, 0);
    const remain = 100 - restTotal;
    let each = Math.floor(remain / last.count);
    if (each < 1) { toast('배점을 조정할 수 없습니다. 문항 수를 확인하세요'); return; }
    last.pointsEach = each;
    renderBlocks(); updateTotals();
    if (composition().total !== 100) toast(`배점을 ${each}점으로 맞췄습니다. 남는 ${100 - composition().total}점은 마지막 문항에서 조정하세요`);
  }

  /* ---------------- standards ---------------- */
  function customList() { return state.bp.customStandards || (state.bp.customStandards = []); }
  function stdByCode(code) {
    const c = normalizeCode(code);
    return (window.STANDARDS_FLAT || []).find(s => s.code === c) || customList().find(s => normalizeCode(s.code) === c);
  }

  /* ---- 성취기준별 난이도 · 오개념 메모 ---- */
  const DIFF_LEVELS = ['자동', '하', '중', '상'];
  const DIFF_GUIDE = {
    '하': '교과서 개념 확인 수준 — 단일 개념·한 단계 계산, 익숙한 상황',
    '중': '개념을 새 상황에 적용 — 두 단계 추론, 표·그래프 자료 해석',
    '상': '여러 개념 결합·조건 판단·오개념 함정 — 서답형은 풀이 과정 3단계 이상'
  };
  function stdNote(code) {
    const k = normalizeCode(code);
    const n = (state.bp.stdNotes || {})[k];
    return {
      diff: n && DIFF_LEVELS.includes(n.diff) ? n.diff : '자동',
      memo: n && n.memo ? String(n.memo) : ''
    };
  }
  function isStdNoteSet(code) { const n = stdNote(code); return n.diff !== '자동' || !!n.memo; }
  function setStdNote(code, patch) {
    const k = normalizeCode(code);
    const next = Object.assign(stdNote(k), patch);
    state.bp.stdNotes = state.bp.stdNotes || {};
    if (next.diff === '자동' && !String(next.memo || '').trim()) delete state.bp.stdNotes[k];
    else state.bp.stdNotes[k] = { diff: next.diff, memo: String(next.memo || '') };
    updateStdDetailBadge();
    renderPrompt(); scheduleSave();
  }
  function updateStdDetailBadge() {
    const badge = $('#stdDetailBadge');
    if (!badge) return;
    const codes = state.bp.standards.map(normalizeCode);
    const n = codes.filter(isStdNoteSet).length;
    badge.textContent = codes.length ? `${codes.length}개 중 ${n}개 지정` : '성취기준 없음';
    badge.className = 'badge' + (n ? ' badge-blue' : '');
  }
  function renderStdDetails() {
    const box = $('#stdDetailList');
    if (!box) return;
    const empty = $('#stdDetailEmpty');
    const codes = state.bp.standards.map(normalizeCode);
    box.innerHTML = '';
    if (empty) empty.hidden = codes.length > 0;
    codes.forEach(code => {
      const s = stdByCode(code);
      const note = stdNote(code);
      const row = document.createElement('div');
      row.className = 'sd-row' + (isStdNoteSet(code) ? ' is-set' : '');
      row.dataset.code = code;
      row.innerHTML = `
        <div class="sd-head">
          <span class="sd-code">${esc(code)}</span>
          <span class="sd-text" title="${esc(s ? s.text : '')}">${esc(s ? s.text : '직접 추가한 성취기준')}</span>
        </div>
        <div class="sd-controls">
          <div class="seg seg-sm sd-seg" role="group" aria-label="${esc(code)} 난이도">
            ${DIFF_LEVELS.map(d => `<button type="button" data-diff="${d}" class="${d === note.diff ? 'is-on' : ''}">${d}</button>`).join('')}
          </div>
          <input class="sd-memo" type="text" maxlength="200" autocomplete="off" value="${esc(note.memo)}"
            placeholder="예: 작용·반작용과 힘의 평형 구분, 단위 환산 함정 출제" aria-label="${esc(code)} 오개념·중점 포인트">
        </div>`;
      row.querySelectorAll('.sd-seg button').forEach(btn => {
        btn.addEventListener('click', () => {
          row.querySelectorAll('.sd-seg button').forEach(b => b.classList.toggle('is-on', b === btn));
          setStdNote(code, { diff: btn.dataset.diff });
          row.classList.toggle('is-set', isStdNoteSet(code));
        });
      });
      const memo = row.querySelector('.sd-memo');
      memo.addEventListener('input', () => {
        setStdNote(code, { memo: memo.value });
        row.classList.toggle('is-set', isStdNoteSet(code));
      });
      box.appendChild(row);
    });
    updateStdDetailBadge();
  }
  function renderStdChips() {
    const box = $('#stdSelected');
    box.innerHTML = '';
    if (!state.bp.standards.length) {
      box.innerHTML = '<span class="std-chip ghost">선택한 성취기준 없음</span>';
      renderStdDetails();
      return;
    }
    state.bp.standards.forEach(code => {
      const s = stdByCode(code);
      const chip = document.createElement('span');
      chip.className = 'std-chip';
      chip.innerHTML = `${esc(normalizeCode(code))}<button type="button" aria-label="삭제">×</button>`;
      chip.title = s ? s.text : '';
      chip.querySelector('button').addEventListener('click', () => {
        state.bp.standards = state.bp.standards.filter(c => c !== code);
        renderStdChips(); renderStdUnits(); renderPrompt();
      });
      box.appendChild(chip);
    });
    box.insertAdjacentHTML('beforeend', `<span class="std-chip ghost">${state.bp.standards.length}개 선택</span>`);
    renderStdDetails();
  }
  function renderStdUnits() {
    const box = $('#stdUnits');
    box.innerHTML = '';
    const q = state.search.trim().toLowerCase();
    (window.STANDARDS || []).forEach(u => {
      if (state.gradeFilter && u.grade !== state.gradeFilter) return;
      const items = u.items.filter(([code, text]) =>
        !q || code.toLowerCase().includes(q) || text.toLowerCase().includes(q) || u.name.toLowerCase().includes(q));
      if (!items.length) return;
      const selCount = items.filter(([code]) => state.bp.standards.includes(code)).length;
      const el = document.createElement('div');
      el.className = 'unit' + (q ? ' is-open' : '');
      el.innerHTML = `<button class="unit-head" type="button">
          <span class="u-caret">▶</span><span class="u-name">${esc(u.name)}</span>
          <span class="u-count">${u.grade}학년 · ${items.length}개${selCount ? ` · <b style="color:#1f4ed8">${selCount} 선택</b>` : ''}</span>
        </button><div class="unit-body"></div>`;
      const body = el.querySelector('.unit-body');
      items.forEach(([code, text]) => {
        const row = document.createElement('label');
        row.className = 'std-item' + (state.bp.standards.includes(code) ? ' is-on' : '');
        row.innerHTML = `<input type="checkbox" ${state.bp.standards.includes(code) ? 'checked' : ''}>
          <span class="txt"><span class="code">${code}</span>${esc(text)}</span>`;
        row.querySelector('input').addEventListener('change', (e) => {
          if (e.target.checked) {
            if (!state.bp.standards.includes(code)) state.bp.standards.push(code);
          } else {
            state.bp.standards = state.bp.standards.filter(c => c !== code);
          }
          row.classList.toggle('is-on', e.target.checked);
          renderStdChips(); renderPrompt(); updateUnitCounts();
        });
        body.appendChild(row);
      });
      el.querySelector('.unit-head').addEventListener('click', () => el.classList.toggle('is-open'));
      box.appendChild(el);
    });
    if (!box.children.length) box.innerHTML = '<div class="empty" style="padding:18px">검색 결과가 없습니다</div>';
  }
  function updateUnitCounts() {
    $$('.unit', $('#stdUnits')).forEach(el => {
      const name = el.querySelector('.u-name').textContent;
      const u = (window.STANDARDS || []).find(x => x.name === name);
      if (!u) return;
      const sel = u.items.filter(([c]) => state.bp.standards.includes(c)).length;
      const total = el.querySelectorAll('.std-item').length;
      el.querySelector('.u-count').innerHTML = `${u.grade}학년 · ${total}개${sel ? ` · <b style="color:#1f4ed8">${sel} 선택</b>` : ''}`;
    });
  }

  /* ---------------- prompt ---------------- */
  function standardLines() {
    return state.bp.standards.map(code => {
      const s = stdByCode(code);
      const r = ruleFor(code);
      const u = r ? ruleUnit(r.u) : null;
      return `- [${normalizeCode(code)}] ${s ? s.text : '(직접 추가한 성취기준)'}${u && r.u !== 'common' ? ` 〔${u.no}단원 ${u.name}〕` : ''}`;
    }).join('\n') || '- (선택 없음)';
  }
  function stdGuideLines() {
    const lines = [];
    state.bp.standards.map(normalizeCode).forEach(code => {
      const n = stdNote(code);
      const bits = [];
      if (n.diff !== '자동') bits.push(`난이도 ${n.diff}`);
      if (n.memo) bits.push(`오개념·중점 — ${n.memo}`);
      if (bits.length) lines.push(`- [${code}] ${bits.join(' / ')}`);
    });
    return lines.join('\n') || '- (지정 없음 — 모든 성취기준 자동 난이도)';
  }
  function stdDiffUsed() {
    return state.bp.standards.map(normalizeCode).some(c => stdNote(c).diff !== '자동');
  }
  function stdNoteCount() {
    return state.bp.standards.map(normalizeCode).filter(isStdNoteSet).length;
  }

  /* ---------------- 단원 규칙 · 오개념 · 그림 함정 (rules.js) ---------------- */
  function ruleFor(code) {
    const R = window.STANDARD_RULES || {};
    return (R.codes || {})[normalizeCode(code)] || null;
  }
  function ruleUnit(key) {
    const R = window.STANDARD_RULES || {};
    if (!key) return null;
    if (key === 'common') return R.common || null;
    return (R.units || {})[key] || null;
  }
  /* 선택한 성취기준 → 단원별 묶음 [{key, unit, codes:[{code, focus}]}] (선택 순서 유지) */
  function ruleGroups(codes) {
    const map = new Map();
    (codes || []).map(normalizeCode).forEach(code => {
      const r = ruleFor(code);
      if (!r) return;
      if (!map.has(r.u)) map.set(r.u, { key: r.u, unit: ruleUnit(r.u), codes: [] });
      map.get(r.u).codes.push({ code, focus: r.focus || '' });
    });
    return Array.from(map.values()).filter(g => g.unit);
  }
  function ruleUnitCount(codes) {
    return ruleGroups(codes).length;
  }
  function ruleBlockLines(codes) {
    const groups = ruleGroups(codes);
    if (!groups.length) return '- (선택한 성취기준에 해당하는 단원 규칙 데이터가 없습니다 — 위 [출제 원칙]만 적용)'; 
    return groups.map(g => {
      const u = g.unit;
      const head = g.key === 'common'
        ? `[${u.name}] — ${g.codes.map(c => c.code).join(', ')}`
        : `[${u.no}단원 ${u.name}] (${u.grade}학년·${u.area}) — ${g.codes.map(c => c.code).join(', ')}`;
      const out = [head];
      if (u.keep && u.keep.length) out.push(`· 지킬 것: ${u.keep.join(' / ')}`);
      if (u.avoid && u.avoid.length) out.push(`· 다루지 않음(발문·보기·정답·그림·해설 어디에도 쓰지 않음): ${u.avoid.join(' / ')}`);
      if (u.miscon && u.miscon.length) out.push(`· 오개념(매력적 오답·오개념 판별 소문항의 소재): ${u.miscon.join(' / ')}`);
      if (u.fig && u.fig.length) out.push(`· 그림·모형 함정: ${u.fig.join(' / ')}`);
      if (g.codes.length) out.push(`· 성취기준별: ${g.codes.map(c => `${c.code} — ${c.focus}`).join(' / ')}`);
      return out.join('\n');
    }).join('\n');
  }
  function figSpecLines(compact) {
    const s = window.EXAM_FIGURE_SPEC || null;
    const lines = s ? (compact ? s.compact : s.full) : [];
    return lines.length ? lines.map(l => `· ${l}`).join('\n') : '· (도식 규격 데이터 없음)'; 
  }
  function figSpecTitle() {
    return (window.EXAM_FIGURE_SPEC && window.EXAM_FIGURE_SPEC.title) || '한국 교육과정평가원 스타일';
  }
  function commonRuleLines(compact) {
    const c = window.EXAM_COMMON_RULES || null;
    const lines = c ? (compact ? c.compact : c.full) : [];
    return lines.length ? lines.map(l => `· ${l}`).join('\n') : '· (공통 규칙 데이터 없음)';
  }
  /* 용어(지도서 표기) — 프롬프트에 금지어·권장어를 그대로 넣는다 */
  function termLines(compact) {
    const T = window.EXAM_TERMS || null;
    if (!T) return '· (용어 규칙 데이터 없음)';
    const lines = compact ? T.compact : T.full;
    const ban = (T.banned || []).map(([bad, good, why]) => `· 「${bad}」→ 「${good}」 (${why})`).join('\n');
    return lines.map(l => `· ${l}`).join('\n') + (compact ? '' : `\n${ban}`);
  }
  /* 그림 ↔ 문장 공간·방향 일치 */
  function spatialLines(compact) {
    const S = window.EXAM_SPATIAL_RULES || null;
    const lines = S ? (compact ? S.compact : S.full) : [];
    return lines.length ? lines.map(l => `· ${l}`).join('\n') : '· (공간·방향 규칙 데이터 없음)';
  }
  function scoringLines(compact) {
    const S = window.EXAM_SCORING || null;
    const lines = S ? (compact ? S.compact : S.full) : [];
    if (!lines.length) return '· (채점기준 규칙 데이터 없음)';
    const ex = (S && S.example) ? `\n· 예시) ${String(S.example).split('\n').map((l, i) => (i ? '\n  ' : '') + l).join('')}` : '';
    return lines.map(l => `· ${l}`).join('\n') + ex;
  }
  function scoringTitle() { return (window.EXAM_SCORING && window.EXAM_SCORING.title) || '채점기준 — 요소별 배점'; }
  function termTitle() { return (window.EXAM_TERMS && window.EXAM_TERMS.title) || '중학교 과학 지도서 표기'; }
  function spatialTitle() { return (window.EXAM_SPATIAL_RULES && window.EXAM_SPATIAL_RULES.title) || '문장과 그림의 공간·방향 일치'; }
  function ruleSource() {
    return (window.STANDARD_RULES && window.STANDARD_RULES.source) || 'pjk5411/science tools/rules';
  }
  function compositionText() {
    const c = composition();
    const lines = [];
    let no = 1;
    state.bp.blocks.forEach(b => {
      const end = no + b.count - 1;
      if (b.type === 'essay') lines.push(`- ${no}~${end}번: 서답형 세트 ${b.count}문항, 문항당 ${b.pointsEach}점, 문항마다 소문항 ${b.subs}개`);
      else lines.push(`- ${no}~${end}번: 객관식 5지선다 ${b.count}문항, 문항당 ${b.pointsEach}점`);
      no = end + 1;
    });
    lines.push(`- 합계: ${c.count}문항 / ${c.total}점 (반드시 100점이 되도록 배점)`);
    return lines.join('\n');
  }
  function buildPrompt() {
    const m = state.bp.meta;
    const c = composition();
    const diffBlock = stdDiffUsed()
      ? `\n\n[난이도 기준 — 위에서 지정한 난이도에 이 뜻을 적용]\n${DIFF_LEVELS.filter(d => d !== '자동').map(d => `- ${d}: ${DIFF_GUIDE[d]}`).join('\n')}\n`
      : '';
    return `[역할]
당신은 대한민국 중학교 과학 교사 겸 출제 전문가입니다. 2022 개정 교육과정 중학교 과학 수준에서 아래 [출제 설계]에 맞는 새로운 지필평가 문항을 창작하고, 결과를 지정된 JSON 형식 하나로만 출력하세요.

[시험 정보]
- 학교: ${m.school || '(미입력)'}
- 학년도·학기·고사: ${m.year}학년도 ${m.grade}학년 ${m.semester}학기 ${m.examName}
- 과목: ${m.subject} (과목코드 ${m.subjectCode || '-'})
- 시행일시: ${m.examDate || '(미입력)'}
- 총 배점: 100점

[이번 평가계획 성취기준 — 반드시 이 목록 안에서만 출제]
${standardLines()}

[성취기준별 난이도 · 오개념 지침 — 지정된 성취기준은 이대로]
${stdGuideLines()}
※ 난이도를 지정한 성취기준의 문항은 difficulty 필드에도 그 값을 적습니다. 오개념·중점 포인트는 그 성취기준 문항의 발문·보기·소문항(오개념 판별)에 실제로 드러나게 합니다. 지정하지 않은 성취기준은 자동(교과서·평가계획 기본 수준)입니다.${diffBlock}
[단원 규칙 · 오개념 · 그림 함정 — 선택한 성취기준의 단원만] (출처: ${ruleSource()})
${ruleBlockLines(state.bp.standards)}
※ '지킬 것'은 모든 문항이 지키고, '다루지 않음'은 발문·보기·정답·해설·그림 어디에도 쓰지 않으며, '오개념'은 매력적 오답과 오개념 판별 소문항의 소재로 씁니다.

[공통 규칙 — 모든 문항] (출처: ${ruleSource()})
${commonRuleLines(false)}

[용어 — ${termTitle()}] (출처: ${ruleSource()} · 교과서·지도서 표현)
${termLines(false)}

[그림과 문장의 공간·방향 일치 — 최우선 규칙] (출처: ${ruleSource()})
${spatialLines(false)}
※ 문장이 말한 위치·방향과 그림의배치가 하나라도 어긋나면 그 문항은 틀린 것입니다. 그리기 전에 발문의 방향·위치 말을 먼저 확인하세요.

[채점기준 — ${scoringTitle()}] (출처: ${ruleSource()} · 2026-12 채점 방식)
${scoringLines(false)}

[문항 구성 — 정확히 지킬 것]
${compositionText()}

[전체 출제 기조 · 추가 요청 — 모든 문항 공통]
${(state.bp.tone || '').trim() || '(따로 없음)'}

[중복 금지 — 아래 기출·출판사 문항과 상황(소재)·수치·질문 관점이 겹치면 안 됨]
${state.bp.avoid.trim() || '(등록된 금지 문항 없음)'}

[출제 원칙]
1. 성취기준 범위: 위 평가계획 성취기준의 개념만 사용합니다. 목록에 없는 성취기준의 개념, 고등학교 수준 공식(F=ma, 운동 방정식 등)이나 용어는 쓰지 않습니다. 중학교 과학 교과서에 나오는 표현과 수준을 지킵니다.
2. 성취기준 누락 금지: 위 성취기준마다 최소 1문항 이상 반드시 배정합니다. 모든 문항의 standard 필드에 코드를 정확히 적습니다.
2-1. 문항 순서: items 배열은 **단원 번호 → 성취기준 번호 순서**로 놓습니다(예: 9과05-01 → 9과05-02 → 9과06-01). 같은 성취기준 안에서만 난이도·소재 순서를 정합니다. 번호(no)도 1부터 그 순서대로입니다.
3. 중복 회피: 금지 목록과 소재·수치·질문 관점이 2가지 이상 겹치면 안 됩니다. 기출 문장을 숫자만 바꿔 쓰지 말고 완전히 새로운 실험·일상 상황을 만듭니다.
4. 서답형 세트: 하나의 상황(자료) 아래 소문항 ${state.bp.blocks.filter(b => b.type === 'essay').map(b => b.subs).join('/') || 3}개가 개념 → 적용 → 오개념 판별 순으로 이어지게 합니다. 각 소문항에 정답, 채점기준(rubric — 상/중/하 금지, 채점 요소마다 (+N점)과 「소계 N점」, 오개념·틀린 내용 -1점), 배점(points — 소문항 배점의 합이 문항 배점과 같게)을 넣습니다.
4-1. 답안칸(blanks)은 발문이 요구하는 모든 항목을 넣습니다. '풀이과정' 하나로 뭉개지 마세요.
   · 예: '힘의 크기와 방향을 구하고 풀이과정을 쓰시오' → ["힘 (N)", "방향", "풀이과정"]
   · 단답 항목은 '크기 (N)', '방향', '까닭', '관계'처럼 학생이 무엇을 쓸지 알 수 있는 이름으로 씁니다.
4-2. 소문항마다 blankLines(답안지·시험지에 인쇄할 필기 줄 수, 1~10)를 정합니다 — 단답 2줄, 이유·까닭·설명을 적는 문항 5줄, 풀이과정·계산이 복잡한 문항은 8~10줄.
4-3. 소문항마다 acceptedAnswers(인정할 수 있는 다른 표기·표현의 정답 예시)와 deductionRules(단위 누락·부분 점수 등 감점과 오답 기준)를 넣습니다.
5. 객관식: 보기는 정확히 5개, 정답은 1~5의 숫자(1=①)로 표시하고, 매력적인 오답과 오답풀이(explanation, wrongNote)를 넣습니다. 정답 번호가 ①~⑤에 고르게 퍼지도록 배치합니다.
6. 그림: 필요한 경우 diagram에 수능·모평·학업성취도평가 스타일의 흑백 선화 SVG를 넣습니다(아래 [도식 규격]을 함께 적용).
   · 색은 먹색 #111111과 흰색 #FFFFFF만 씁니다. currentColor·var(--…)·CSS 변수·부모 색 상속은 절대 쓰지 마세요(그림을 파일로 떼어 내면 선이 사라져 그림이 통째로 비어 나갑니다). 회색·색상·그라데이션·사진·그림자·이모지 금지.
   · stroke·fill 값은 요소마다 직접 적습니다. 선만 그리는 도형은 fill="none", 면을 채우는 도형은 fill="#FFFFFF" stroke="#111111"로 씁니다.
   · viewBox를 반드시 넣고(예: viewBox="0 0 380 200"), 그림 내용은 viewBox 가장자리에서 사방 15px 이상 안쪽에 그립니다(잘림 방지). 배경은 흰 사각형으로 채웁니다.
   · 라벨은 고딕(맑은 고딕/Noto Sans) 계열 font-size="17"~"20"(viewBox 360~420 기준 — 한 단으로 줄여 인쇄하면 약 9pt로 본문 10pt와 어울립니다), 한국어로 씁니다. 15 이하는 쓰지 않습니다(인쇄하면 읽을 수 없습니다). 글자끼리, 글자와 도형·선은 최소 10px 이상 떨어뜨려 겹치지 않게 하고, 도형 안에 넣을 때는 도형을 키워 글자 둘레에 빈 곳을 둡니다. 화살표 끝·교점 위에는 글자를 두지 않습니다.
   · 힘은 물체에 닿는 작용점에서 화살표로 표시하고 '힘 이름 + 크기 + 단위'(예: 마찰력 20 N)를 함께 적으며, 화살표 방향은 물체가 실제로 밀리거나 당겨지는 방향과 맞춥니다. 화살표의 시작점(작용점)·길이(힘의 크기)·방향(힘의 방향)으로만 말하고 「화살촉」은 쓰지 않습니다.
   · 과학적으로 틀리면 안 됩니다: 전기 회로는 전지·전구·도선이 끊김 없이 닫힌 고리(폐곡선)로 이어지고 +극·-극과 전류 방향이 맞아야 합니다. 빛은 직진하고 거울에서는 입사각과 반사각이 같게 그립니다. 용수철저울·비커·빗면·도르래는 실제 모양을 단순화해 그리고 눈금·단위·기호를 빠뜨리지 않습니다.
   · 실험 기구는 실제 모양으로 그립니다 — 삼각플라스크(목이 좁고 아래가 넓은 삼각형 몸통 + 고무마개), 비커·수조(위가 열린 통, 물 표면은 물결선, 바닥은 필요할 때 빗금), 주사기(원통 + 피스톤 + 끝을 막은 노즐), 유리관(가는 관), 잉크 방울(관 속의 작은 먹점), 수평면(바닥선 + 빗금). 기구를 사각형 하나로 대신하지 마세요.
   · 수치 라벨(예: 2 kg)은 물체 안이나 바로 위 한 곳에만 두고, 힘 화살표는 물체의 바깥 경계에서 시작하거나 경계에서 끝나게 그립니다. 화살표·지시선이 라벨 글자를 지나가면 안 됩니다(겹치면 라벨을 도형 밖으로 옮기세요).
   · 그림 속 수치·단위는 발문·보기와 어긋나면 안 됩니다.
   · 그림이 필요 없으면 diagram을 null로 둡니다.
7. 과학적 정확성: 단위(N, kg, m, cm, N/kg 등)와 계산을 검산하고, 질량과 무게를 구분합니다. 수식은 ×, ÷, ², → 같은 유니코드 기호로 씁니다(LaTeX $...$ 금지).
8. 표가 필요하면 item.table에 {"header":["열1","열2"],"rows":[["값","값"]]} 형식으로 넣습니다.
9. 단원 규칙 우선: 위 [단원 규칙]의 '지킬 것'은 반드시 지키고, '다루지 않음'에 있는 용어·개념·계산은 발문·보기·정답·해설·그림에 절대 쓰지 않습니다. '오개념'은 매력적인 오답이나 오개념 판별 소문항의 소재로 활용합니다.

[도식 규격 — ${figSpecTitle()}]
${figSpecLines(false)}
※ 위 6번 그림 지침과 내용이 다르면 이 도식 규격을 우선합니다.

[JSON 스키마 — 이 구조 그대로]
{
  "meta": {"school":"${m.school}", "year":"${m.year}", "grade":${m.grade}, "semester":${m.semester}, "examName":"${m.examName}", "subject":"${m.subject}", "subjectCode":"${m.subjectCode}", "examDate":"${m.examDate}", "footerGrade":${m.grade}, "notice":"${m.notice}"},
  "config": {"standards": ${JSON.stringify(state.bp.standards)}, "blocks": ${JSON.stringify(state.bp.blocks)}},
  "items": [
    {
      "no": 1, "type": "essay", "points": ${c.items[0] ? c.items[0].points : 15}, "standard": "${state.bp.standards[0] || '9과05-01'}",
      "difficulty": "중", "evalElement": "적용", "intent": "이 문항의 출제의도 한 문장",
      "stem": "상황·자료를 설명하는 발문",
      "diagram": "<svg xmlns=\\"http://www.w3.org/2000/svg\\" viewBox=\\"0 0 380 140\\" width=\\"380\\" height=\\"140\\">...</svg> 또는 null",
      "table": {"header": ["추의 질량(g)", "100", "200"], "rows": [["늘어난 길이(cm)", "2", "4"]]},
      "parts": [
        {"label": "1-1", "points": 5, "question": "힘의 크기와 방향을 구하고 풀이과정을 쓰시오.", "answer": "15 N, 오른쪽", "rubric": "• 힘의 크기를 바르게 씀 (+1점)\\n• 힘의 방향을 바르게 씀 (+2점)\\n• 풀이 과정을 논리적으로 씀 (+2점)\\n소계 5점\\n※ 과학적 오개념이나 틀린 내용이 있으면 -1점(최소 0점)", "blanks": ["힘 (N)", "방향", "풀이과정"], "blankLines": 6, "acceptedAnswers": ["15 N, 오른쪽", "15N, 오른쪽 방향"], "deductionRules": "단위(N)를 쓰지 않으면 1점 감점, 방향을 쓰지 않으면 2점 감점"}
      ],
      "wrongNote": "예상 오답과 지도 포인트"
    },
    {
      "no": ${c.essaySets + 1}, "type": "choice", "points": ${(c.items.find(i => i.type === 'choice') || {}).points || 8}, "standard": "${state.bp.standards[0] || '9과05-01'}",
      "difficulty": "하", "evalElement": "지식·이해", "intent": "출제의도 한 문장", "stem": "발문",
      "choices": ["보기 내용1", "보기 내용2", "보기 내용3", "보기 내용4", "보기 내용5"],
      "answer": 1, "explanation": "정답 해설", "wrongNote": "오답풀이"
    }
  ]
}
※ evalElement는 '지식·이해' 또는 '적용' 중 하나로 적습니다(이원목적분류표에 그대로 들어감).
※ choices에는 ①②③④⑤ 기호를 넣지 말고 내용만 5개 넣으세요. diagram·table이 필요 없으면 필드를 생략하거나 null로 두세요.
※ 문항 번호 no는 1부터 순서대로, 배점 합계는 정확히 100점이어야 합니다.

[출력]
설명·인사말·코드펜스 없이 위 스키마의 JSON 객체 하나만 출력하세요.`;
  }
  function renderPrompt() {
    const out = $('#promptOut');
    if (out) out.textContent = buildPrompt();
    const meta = $('#promptMeta');
    if (meta) meta.textContent = `${state.bp.standards.length}개 성취기준 · ${composition().count}문항${stdNoteCount() ? ` · 난이도·오개념 ${stdNoteCount()}개` : ''}${ruleUnitCount(state.bp.standards) ? ` · 단원 규칙 ${ruleUnitCount(state.bp.standards)}개 단원 자동 주입` : ''}`;
  }

  /* ---------------- CTA ---------------- */
  function renderCta() {
    const c = composition();
    const missing = [];
    if (!state.bp.meta.school) missing.push('학교명');
    if (!state.bp.standards.length) missing.push('성취기준');
    const info = `총 <strong>${c.count}문항 ${c.total}점</strong> · 성취기준 <strong>${state.bp.standards.length}개</strong>${missing.length ? ` · <span style="color:#c0392b">${missing.join(', ')} 확인</span>` : ''}`;
    const a = $('#ctaInfo'); if (a) a.innerHTML = info;
    const b = $('#ctaInfo2');
    if (b) b.innerHTML = state.exam
      ? `검수 결과 <strong>${state.checks ? state.checks.label : '대기'}</strong> · ${state.exam.items.length}문항 ${totalPoints(state.exam)}점`
      : '아직 불러온 시험지가 없습니다.';
  }
  function totalPoints(exam) {
    return (exam.items || []).reduce((s, it) => s + (Number(it.points) || 0), 0);
  }

  /* ---------------- exam load ---------------- */
  function normalizeExam(raw) {
    if (!raw || typeof raw !== 'object') throw new Error('JSON 객체가 아닙니다.');
    const exam = clone(raw);
    if (!Array.isArray(exam.items) || !exam.items.length) throw new Error('items 배열이 없습니다.');
    exam.meta = Object.assign({}, state.bp.meta, exam.meta || {});
    exam.meta.grade = Number(exam.meta.grade) || state.bp.meta.grade;
    exam.meta.semester = Number(exam.meta.semester) || state.bp.meta.semester;
    exam.meta.footerGrade = Number(exam.meta.footerGrade || exam.meta.grade);
    exam.meta.school = exam.meta.school || state.bp.meta.school;
    const items = [];
    let n = 1;
    exam.items.forEach((it) => {
      const o = Object.assign({}, it);
      o.no = Number(it.no) || n;
      n = o.no + 1;
      o.type = it.type === 'choice' ? 'choice' : 'essay';
      o.points = Number(it.points) || 0;
      o.standard = normalizeCode(it.standard || it.standard_code || it.code || '');
      if (o.type === 'choice') {
        o.choices = Array.isArray(it.choices) ? it.choices.map(c => String(c).replace(/^[①②③④⑤]\s*/, '')) : [];
        o.answer = Number(it.answer) || 0;
      } else {
        o.parts = Array.isArray(it.parts) ? it.parts.map((p, i) => {
          const blanksRaw = p.blanks;
          let blanks = Array.isArray(blanksRaw) ? blanksRaw.map(x => String(x).trim()).filter(Boolean)
            : (typeof blanksRaw === 'string' ? blanksRaw.split(/[,，\n]/).map(x => x.trim()).filter(Boolean) : []);
          if (!blanks.length) blanks = ['풀이과정'];
          const acc = p.acceptedAnswers != null
            ? (Array.isArray(p.acceptedAnswers) ? p.acceptedAnswers.map(String) : String(p.acceptedAnswers).split(/[,，;\n]/).map(x => x.trim()).filter(Boolean))
            : [];
          const part = {
            label: p.label || `${o.no}-${i + 1}`,
            points: p.points != null && p.points !== '' ? Number(p.points) : null,
            question: p.question || '',
            answer: p.answer || '',
            rubric: p.rubric || '',
            blanks,
            acceptedAnswers: acc,
            deductionRules: p.deductionRules || ''
          };
          const bl = Number(p.blankLines);
          part.blankLines = (p.blankLines != null && p.blankLines !== '' && Number.isFinite(bl)) ? Math.max(1, Math.min(10, Math.round(bl))) : null;
          return part;
        }) : [];
      }
      o.difficulty = it.difficulty || '중';
      o.evalElement = it.evalElement || '';
      /* 용어 자동 교정 — 화살촉·힘의 세기·합력 같은 비표준 용어를 지도서 표기로 */
      /* 발문 끝에 이미 붙어 온 [총15점]·[5점]은 지운다(앱이 배점을 따로 찍으므로 두 번 찍혔다) */
      const stripPts = (s) => String(s == null ? '' : s)
        .replace(/\s*\[\s*총?\s*\d+(?:\.\d+)?\s*점\s*\]\s*$/g, '').trim();
      o.stem = SEM.fixTerms(stripPts(o.stem));
      o.intent = SEM.fixTerms(o.intent || '');
      o.explanation = SEM.fixTerms(o.explanation || '');
      o.wrongNote = SEM.fixTerms(o.wrongNote || '');
      if (o.choices) o.choices = o.choices.map(c => SEM.fixTerms(c));
      (o.parts || []).forEach(p => {
        p.question = SEM.fixTerms(stripPts(p.question));
        p.answer = SEM.fixTerms(p.answer || '');
        p.rubric = SEM.fixTerms(p.rubric || '');
        p.deductionRules = SEM.fixTerms(p.deductionRules || '');
        p.acceptedAnswers = (p.acceptedAnswers || []).map(a => SEM.fixTerms(a));
      });
      if (o.table) {
        if (Array.isArray(o.table.header)) o.table.header = o.table.header.map(c => SEM.fixTerms(c));
        if (Array.isArray(o.table.rows)) o.table.rows = o.table.rows.map(r => (Array.isArray(r) ? r.map(c => SEM.fixTerms(c)) : r));
      }
      // 발문이 그림을 가리키는데 diagram이 비어 있으면, 지문의 실험 기구와 맞는 클립아트를 넣는다
      if (!o.diagram && o.type === 'essay' && /그림/.test(String(o.stem || '')) && typeof window.matchClipart === 'function') {
        const clip = window.matchClipart(`${o.stem} ${(o.parts || []).map(p => p.question || '').join(' ')}`);
        if (clip) { o.diagram = clip.svg; o.autoClip = clip.name; }
      }
      items.push(o);
    });
    exam.items = items;
    /* 문항 번호는 늘 단원·성취기준 순서 — 같은 단원 안에서는 들어온(난이도) 순서 유지 */
    SEM.sortExamItems(exam);
    return exam;
  }
  function loadExam(raw, srcLabel) {
    let exam;
    try { exam = normalizeExam(raw); }
    catch (e) { toast('불러오기 실패: ' + e.message, 3200); return false; }
    state.exam = exam;
    // 설계 탭도 생성 결과에 맞춰 동기화
    state.bp.meta = Object.assign({}, exam.meta);
    if (exam.config && Array.isArray(exam.config.standards) && exam.config.standards.length) {
      state.bp.standards = exam.config.standards.map(normalizeCode);
    }
    if (exam.config && Array.isArray(exam.config.blocks) && exam.config.blocks.length) {
      state.bp.blocks = exam.config.blocks.map(b => ({
        type: b.type === 'choice' ? 'choice' : 'essay',
        count: Number(b.count) || 1,
        pointsEach: Number(b.pointsEach) || 1,
        subs: b.type === 'choice' ? 0 : (Number(b.subs) || 3)
      }));
    }
    syncMeta(); renderBlocks(); renderStdChips(); renderStdUnits();
    state.checks = runChecks();
    renderChecks(); renderItemEditor(); renderPreview(); renderCta(); scheduleSave();
    if (srcLabel) toast(`${srcLabel} · ${exam.items.length}문항 ${totalPoints(exam)}점 불러옴`);
    return true;
  }

  /* ---------------- checks ---------------- */
  const STOP = new Set(['그림', '다음', '것을', '것은', '때문', '대한', '이때', '하면', '에서', '으로', '하고', '한다', '있는', '없는', '같이', '보기', '물음', '답하시오', '서술하시오', '구하시오', '쓰시오', '학생', '자료', '경우', '때의', '대해', '관해', '위해', '어떻게', '무엇', '옳은', '옳지', '아래', '각각']);

  function keywords(text) {
    const set = new Set();
    (String(text).match(/[가-힣]{2,}/g) || []).forEach(w => {
      if (w.length < 2 || STOP.has(w)) return;
      set.add(w);
    });
    return set;
  }
  function numbers(text) {
    const set = new Set();
    const re = /(\d+(?:\.\d+)?)\s*(N|kg|g|m|cm|mm|초|분|℃|%|J|W|mL|L)?/g;
    let m;
    while ((m = re.exec(String(text)))) {
      const num = m[1], unit = m[2] || '';
      if (unit) set.add(`${num} ${unit}`);
      else if (Number(num) >= 10) set.add(num);
    }
    return set;
  }
  function itemText(it) {
    const parts = [it.stem || ''];
    (it.parts || []).forEach(p => parts.push(p.question || ''));
    (it.choices || []).forEach(c => parts.push(c));
    if (it.table) parts.push((it.table.header || []).join(' ') + ' ' + (it.table.rows || []).map(r => r.join(' ')).join(' '));
    return parts.join(' ');
  }

  function runChecks() {
    const exam = state.exam;
    const gates = [];
    const issues = [];
    if (!exam) return null;
    /* 문항 번호는 늘 단원·성취기준 순서로 (같은 단원 안에서는 들어온 순서 유지) */
    SEM.sortExamItems(exam);
    const selected = state.bp.standards.map(normalizeCode);
    const items = exam.items;

    /* 1. 성취기준 */
    const unknown = [];
    const mapping = new Map();
    selected.forEach(code => mapping.set(code, { code, count: 0, points: 0, nos: [] }));
    items.forEach(it => {
      const code = normalizeCode(it.standard);
      if (!selected.includes(code)) unknown.push(it);
      if (!mapping.has(code)) mapping.set(code, { code, count: 0, points: 0, nos: [], extra: true });
      const row = mapping.get(code);
      row.count++; row.points += Number(it.points) || 0; row.nos.push(it.no);
    });
    const missing = Array.from(mapping.values()).filter(r => !r.extra && r.count === 0);
    unknown.forEach(it => issues.push({
      level: 'critical', tag: '범위 외', no: it.no,
      text: `${it.no}번의 성취기준 [${it.standard || '없음'}]이(가) 이번 평가계획에 없습니다. 이 문항은 그대로 낼 수 없습니다.`
    }));
    missing.forEach(r => issues.push({
      level: 'critical', tag: '누락', no: null,
      text: `[${r.code}] 성취기준에 배정된 문항이 0개입니다. 평가계획에 넣은 성취기준은 반드시 1문항 이상 출제해야 합니다.`
    }));
    gates.push({
      key: 'standard', label: '평가계획 성취기준 일치',
      status: unknown.length || missing.length ? 'fail' : 'pass',
      desc: unknown.length || missing.length
        ? `범위 외 ${unknown.length}문항 · 누락 ${missing.length}개 성취기준`
        : `선택한 ${selected.length}개 성취기준에 ${items.length}문항이 모두 배정되었습니다.`
    });

    gates.push({
      key: 'order', label: '문항 순서(단원·성취기준)',
      status: 'pass',
      desc: `단원 번호 → 성취기준 번호 순서로 자동 정렬했습니다 (${items.map(it => it.standard).filter((v, i, a) => a.indexOf(v) === i).join(' → ') || '-'}).`
    });

    /* 2. 기출·출판사 중복 */
    const avoidLines = state.bp.avoid.split('\n').map(s => s.trim()).filter(Boolean);
    let dupCount = 0;
    items.forEach(it => {
      const t = itemText(it);
      const kw = keywords(t), nums = numbers(t);
      avoidLines.forEach(line => {
        const lkw = keywords(line), lnums = numbers(line);
        const sharedKw = [...kw].filter(w => lkw.has(w));
        const sharedNum = [...nums].filter(n => lnums.has(n));
        const score = sharedKw.length + sharedNum.length * 2;
        if (score >= 6 || (sharedNum.length && sharedKw.length >= 3)) {
          dupCount++;
          issues.push({ level: 'critical', tag: '중복', no: it.no, text: `${it.no}번이 금지 목록과 강하게 겹칩니다 — ‘${[...sharedNum, ...sharedKw].slice(0, 5).join('’, ‘')}’ (${line.slice(0, 40)}…)` });
        } else if (score >= 3) {
          dupCount++;
          issues.push({ level: 'warn', tag: '중복', no: it.no, text: `${it.no}번이 금지 목록과 일부 겹칩니다 — ‘${[...sharedNum, ...sharedKw].slice(0, 4).join('’, ‘')}’ (${line.slice(0, 36)}…)` });
        }
      });
    });
    gates.push({
      key: 'duplicate', label: '기출·출판사 중복',
      status: !avoidLines.length ? 'skip' : (dupCount ? 'warn' : 'pass'),
      desc: !avoidLines.length ? '금지 목록이 비어 있어 비교하지 못했습니다. 작년 기출·출판사 문항을 넣어 두세요.'
        : (dupCount ? `${dupCount}건이 겹칩니다. 소재·수치를 바꾸세요.` : `${avoidLines.length}개 금지 문항과 겹침이 없습니다.`)
    });

    /* 3. 형식·배점·꼬리말 */
    let fmtOk = true;
    let scoreBad = 0;
    const total = totalPoints(exam);
    if (total !== 100) { fmtOk = false; issues.push({ level: 'critical', tag: '배점', no: null, text: `배점 합계가 ${total}점입니다. 100점이어야 합니다.` }); }
    const blue = composition();
    if (items.length !== blue.count) { fmtOk = false; issues.push({ level: 'warn', tag: '문항 수', no: null, text: `문항 수가 설계(${blue.count})와 다릅니다(현재 ${items.length}).` }); }
    const essayItems = items.filter(i => i.type === 'essay');
    const choiceItems = items.filter(i => i.type === 'choice');
    if (essayItems.length !== blue.essaySets) issues.push({ level: 'warn', tag: '유형', no: null, text: `서답형 세트가 설계 ${blue.essaySets}개와 다릅니다(현재 ${essayItems.length}개).` });
    if (choiceItems.length !== blue.choiceCount) issues.push({ level: 'warn', tag: '유형', no: null, text: `객관식이 설계 ${blue.choiceCount}문항과 다릅니다(현재 ${choiceItems.length}문항).` });
    const planned = new Map(composition().items.map(x => [x.no, x]));
    items.forEach(it => {
      const plan = planned.get(Number(it.no));
      if (plan) {
        if (plan.type !== it.type) issues.push({ level: 'warn', tag: '유형', no: it.no, text: `${it.no}번은 설계상 ${plan.type === 'essay' ? '서답형' : '객관식'}인데 ${it.type === 'essay' ? '서답형' : '객관식'}으로 만들어졌습니다.` });
        if (plan.type === 'essay' && plan.subs && (it.parts || []).length !== plan.subs) issues.push({ level: 'warn', tag: '소문항', no: it.no, text: `${it.no}번 소문항이 설계 ${plan.subs}개와 다릅니다(현재 ${(it.parts || []).length}개).` });
        if (plan.points !== Number(it.points)) issues.push({ level: 'info', tag: '배점', no: it.no, text: `${it.no}번 배점 ${it.points}점이 설계 ${plan.points}점과 다릅니다.` });
      }
      if (!it.points) { fmtOk = false; issues.push({ level: 'critical', tag: '배점', no: it.no, text: `${it.no}번 배점이 없습니다.` }); }
      if (it.type === 'choice') {
        if ((it.choices || []).length !== 5) { fmtOk = false; issues.push({ level: 'critical', tag: '보기', no: it.no, text: `${it.no}번 보기가 ${(it.choices || []).length}개입니다. 5지선다여야 합니다.` }); }
        if (!(it.answer >= 1 && it.answer <= 5)) { fmtOk = false; issues.push({ level: 'critical', tag: '정답', no: it.no, text: `${it.no}번 정답 번호가 1~5가 아닙니다(현재 ${it.answer || '없음'}).` }); }
        if ((it.choices || []).some(c => !String(c).trim())) issues.push({ level: 'warn', tag: '보기', no: it.no, text: `${it.no}번에 빈 보기가 있습니다.` });
      } else {
        if (!(it.parts || []).length) { fmtOk = false; issues.push({ level: 'critical', tag: '서답형', no: it.no, text: `${it.no}번에 소문항(parts)이 없습니다.` }); }
        (it.parts || []).forEach(p => {
          if (!p.answer) issues.push({ level: 'warn', tag: '정답', no: it.no, text: `${it.no}번 ${p.label}의 정답이 비어 있습니다.` });
          if (!p.rubric) issues.push({ level: 'warn', tag: '채점', no: it.no, text: `${it.no}번 ${p.label}의 채점기준이 비어 있습니다.` });
          /* 채점기준은 상/중/하 등급 대신 요소별 배점 — 등급이 남아 있으면 경고 */
          const rub = String(p.rubric || '');
          if (/^\s*(상|중|하)\s*[:：]/m.test(rub)) {
            scoreBad++;
            issues.push({
              level: 'warn', tag: '채점', no: it.no,
              text: `${it.no}번 ${p.label} 채점기준이 ‘상/중/하’ 등급식입니다 — 채점 요소마다 (+N점)과 ‘소계 N점’으로 바꾸세요.`
            });
          }
          const plus = (rub.match(/\(\s*\+\s*(\d+(?:\.\d+)?)\s*점\s*\)/g) || [])
            .reduce((s2, m) => s2 + Number((m.match(/(\d+(?:\.\d+)?)/) || [0, 0])[1]), 0);
          const partPts = Number(p.points);
          if (plus > 0 && Number.isFinite(partPts) && partPts > 0 && Math.abs(plus - partPts) > 0.01) {
            scoreBad++;
            issues.push({
              level: 'warn', tag: '채점', no: it.no,
              text: `${it.no}번 ${p.label} 채점 요소 점수 합이 ${plus}점인데 소문항 배점은 ${partPts}점입니다.`
            });
          }
          if (!p.points) issues.push({ level: 'info', tag: '배점', no: it.no, text: `${it.no}번 ${p.label}에 소문항 배점이 없어 시험지에 점수를 찍지 않습니다.` });
        });
        const subTotal = (it.parts || []).reduce((s, p) => s + (Number(p.points) || 0), 0);
        if (subTotal && subTotal !== Number(it.points)) {
          issues.push({ level: 'critical', tag: '배점', no: it.no, text: `${it.no}번 소문항 배점 합계가 ${subTotal}점인데 문항 배점은 ${it.points}점입니다.` });
        }
      }
      if (!it.standard) issues.push({ level: 'critical', tag: '성취기준', no: it.no, text: `${it.no}번에 성취기준 코드가 없습니다.` });
      if (!it.intent) issues.push({ level: 'info', tag: '정보', no: it.no, text: `${it.no}번 출제의도가 비어 있습니다.` });
    });
    if (!exam.meta.examDate) issues.push({ level: 'info', tag: '정보', no: null, text: '시행일시가 비어 있습니다. 머리 표에 그대로 들어갑니다.' });
    if (!exam.meta.school) issues.push({ level: 'info', tag: '정보', no: null, text: '학교명이 비어 있습니다.' });
    if (!exam.meta.subjectCode) issues.push({ level: 'info', tag: '정보', no: null, text: '과목코드가 비어 있습니다.' });
    if (Number(exam.meta.footerGrade) !== Number(exam.meta.grade)) {
      fmtOk = false;
      issues.push({ level: 'critical', tag: '꼬리말', no: null, text: `머리 표는 ${exam.meta.grade}학년인데 꼬리말은 ${exam.meta.footerGrade}학년입니다.` });
    }
    const nos = items.map(i => Number(i.no));
    if (new Set(nos).size !== nos.length) { fmtOk = false; issues.push({ level: 'critical', tag: '번호', no: null, text: '문항 번호가 중복됩니다.' }); }
    gates.push({
      key: 'format', label: '형식·배점·꼬리말',
      status: fmtOk ? 'pass' : 'fail',
      desc: fmtOk ? `${items.length}문항 ${total}점 · 꼬리말 ${exam.meta.footerGrade}학년 일치 · 보기 5개/정답 확인` : '형식 문제가 있습니다. 아래 항목을 확인하세요.'
    });

    gates.push({
      key: 'rubric', label: '채점기준(요소별 배점)',
      status: scoreBad ? 'warn' : 'pass',
      desc: scoreBad ? `${scoreBad}곳 — 상/중/하 등급을 지우고 채점 요소마다 (+N점)·소계를 맞추세요.`
        : '채점기준이 요소별 배점(+N점·소계)으로 되어 있고, 요소 합이 소문항 배점과 같습니다.'
    });

    /* 4. 필수 단서 조항 */
    let clueCount = 0;
    const clueAdd = (it, text) => {
      clueCount++;
      issues.push({ level: 'warn', tag: '단서', no: it.no, text });
    };
    items.forEach(it => {
      const t = itemText(it);
      const calcish = /구하|계산|얼마|몇\s*(N|J|W|V|A|Ω|℃|배|m\/s)|무게/.test(t);
      if (/무게|중력/.test(t) && /\d+(\.\d+)?\s*N\b/.test(t) && calcish && !/(1\s*kg|질량\s*1\s*kg)[^.]{0,24}(9\.8|10)\s*N|9\.8\s*N|N\s*\/\s*kg|중력\s*가속도/.test(t)) {
        clueAdd(it, `${it.no}번에 중력(무게) 계산에 필요한 ‘중력가속도 9.8 N/kg(또는 10 N/kg)’ 단서가 없습니다.`);
      }
      const frictionGiven = /마찰력[^.]{0,12}\d+(\.\d+)?\s*N/.test(t);
      if (calcish && !frictionGiven && /마찰|공기\s*저항/.test(t) && !/무시|마르는 것으로|없는 것으로|마찰력이 0|마찰이 0|마찰이 없는/.test(t)) {
        clueAdd(it, `${it.no}번에 ‘마찰(공기 저항)은 무시한다’ 조건이 없습니다.`);
      }
      if (/열량|열\s*평형|비커|가열|온도가|열손실/.test(t) && !/열\s*손실|열손실|열이 출입|열 출입|단열|외부와의 열/.test(t)) {
        clueAdd(it, `${it.no}번에 ‘열 손실은 무시한다’ 조건이 없습니다.`);
      }
    });
    gates.push({
      key: 'clue', label: '필수 단서 조항',
      status: clueCount ? 'warn' : 'pass',
      desc: clueCount ? `${clueCount}건 — 계산·실험 조건을 발문에 적으세요.` : '중력·마찰·열 손실 단서가 필요한 곳에 모두 적혀 있습니다.'
    });

    /* 5. 객관식 정답 번호 분포 */
    const dist = [0, 0, 0, 0, 0];
    choiceItems.forEach(c => { const a = Number(c.answer); if (a >= 1 && a <= 5) dist[a - 1]++; });
    const nChoice = choiceItems.length;
    const maxCount = Math.max.apply(null, dist);
    const skewed = nChoice >= 4 && maxCount / nChoice >= 0.4;
    const skewedNo = skewed ? dist.indexOf(maxCount) + 1 : 0;
    if (skewed) {
      issues.push({
        level: 'warn', tag: '정답분포', no: null,
        text: `객관식 ${nChoice}문항 중 ${maxCount}문항(${Math.round(maxCount / nChoice * 100)}%)의 정답이 ${'①②③④⑤'[skewedNo - 1]}번입니다. ‘정답 번호 고르게 섞기’로 보기와 정답을 함께 재배치하세요.`
      });
    }
    gates.push({
      key: 'dist', label: '객관식 정답 번호 분포',
      status: !nChoice ? 'skip' : (skewed ? 'warn' : 'pass'),
      desc: !nChoice ? '객관식 문항이 없습니다.'
        : `①~⑤ ${dist.map((n, i) => `${i + 1}번 ${n}`).join(' · ')}${skewed ? ' — 한 번호에 쏠렸습니다.' : ''}`
    });

    /* 6. 2022 개정·지도서 용어 */
    const TERM_RULES = [
      { re: /합력/g, good: '알짜힘', why: '2022 개정 교육과정부터 ‘알짜힘’으로 씁니다.' },
      { re: /힘의\s*세기/g, good: '힘의 크기', why: '힘은 ‘크기’로 나타냅니다.' },
      { re: /마찰력의\s*세기/g, good: '마찰력의 크기', why: '힘은 ‘크기’로 나타냅니다.' },
      { re: /화살촉/g, good: '화살표', why: '지도서는 화살표의 방향·길이·시작점으로 씁니다(화살촉은 쓰지 않음).' },
      { re: /화살\s*머리/g, good: '화살표', why: '지도서는 화살표로 씁니다.' },
      { re: /무게가\s*(무겁|가볍)/g, good: '무게가 크다/작다', why: '무게는 ‘크다·작다’로 표현합니다.' },
      { re: /질량이\s*(무겁|가볍)/g, good: '질량이 크다/작다', why: '질량은 ‘크다·작다’로 표현합니다.' }
    ];
    let termCount = 0;
    items.forEach(it => {
      const t = itemText(it);
      TERM_RULES.forEach(r => {
        if (r.re.test(t)) {
          termCount++;
          issues.push({ level: 'info', tag: '용어', no: it.no, text: `${it.no}번에 ‘${t.match(r.re)[0]}’ — ${r.why} ‘${r.good}’로 바꾸세요.` });
        }
        r.re.lastIndex = 0;
      });
      if (/무게[^.]{0,12}\d+(\.\d+)?\s*kg/.test(t)) {
        termCount++;
        issues.push({ level: 'warn', tag: '용어', no: it.no, text: `${it.no}번에 무게를 kg으로 표기했습니다. 무게는 N, 질량은 kg입니다.` });
      }
      if (/질량[^.]{0,12}\d+(\.\d+)?\s*N\b/.test(t)) {
        termCount++;
        issues.push({ level: 'warn', tag: '용어', no: it.no, text: `${it.no}번에 질량을 N으로 표기했습니다. 질량은 kg, 무게는 N입니다.` });
      }
    });
    gates.push({
      key: 'term', label: '2022 개정 용어',
      status: termCount ? 'warn' : 'pass',
      desc: termCount ? `${termCount}건 — 개정 용어·단위를 확인하세요.` : '개정 용어와 단위 표기가 맞습니다.'
    });

    /* 7. 답안칸(blanks) 누락 */
    const NEED_RULES = [
      { re: /(크기|세기)[와과를을]?\s*(구하|쓰|적|나타내|말하)/, want: /크기|세기|힘|N\b|값/, skipIf: /풀이|과정|계산/, label: '크기' },
      { re: /방향[을를]?\s*(구하|쓰|적|나타내)/, want: /방향/, skipIf: /풀이|과정/, label: '방향' },
      { re: /까닭|이유|왜/, want: /까닭|이유|서술|설명|논|관계/, label: '까닭' },
      { re: /풀이\s*과정|과정을\s*쓰|계산\s*과정|식을\s*쓰/, want: /풀이|과정|계산|식/, label: '풀이과정' },
      { re: /비교|논하/, want: /비교|논|서술|차이/, label: '비교' }
    ];
    let blankMiss = 0;
    items.filter(i => i.type === 'essay').forEach(it => {
      (it.parts || []).forEach(p2 => {
        const q = String(p2.question || '');
        const have = SEM.blanksOf(p2).join(' ');
        NEED_RULES.forEach(r => {
          if (r.skipIf && r.skipIf.test(have)) return;
          if (r.re.test(q) && !r.want.test(have)) {
            blankMiss++;
            issues.push({
              level: 'warn', tag: '답안칸', no: it.no,
              text: `${it.no}번 ${p2.label} 발문은 ‘${r.label}’을 요구하는데 blanks에 없습니다(현재: ${have}).`
            });
          }
        });
      });
    });
    gates.push({
      key: 'blanks', label: '답안칸 · 발문 일치',
      status: blankMiss ? 'warn' : 'pass',
      desc: blankMiss ? `${blankMiss}곳에서 발문이 요구하는 답안칸이 빠졌습니다.` : '발문이 요구하는 답안 항목이 blanks에 모두 들어 있습니다.'
    });

    /* 8. 그림(SVG) */
    let figBad = 0;
    const FIG_TEXT = {
      currentColor: 'currentColor 색을 썼습니다 — 한글 파일에서 선이 사라집니다. #111111로 바꾸세요.',
      cssvar: 'CSS 변수(var(--…)) 색을 썼습니다 — 한글 파일에서 선이 사라집니다. #111111로 바꾸세요.',
      textOverlap: '그림의 글자 라벨이 서로 겹칩니다. 라벨 위치·크기를 조정하세요.',
      outside: '그림 일부가 viewBox 밖으로 나가 잘립니다. viewBox를 넓히거나 안쪽으로 옮기세요.',
      empty: '그림에 도형·글자가 하나도 없습니다(빈 그림). diagram을 다시 채우세요.',
      textLine: '그림의 글자 위로 선·화살표가 지나갑니다. 화살표는 물체 바깥 경계에서 시작·끝나게 하고 라벨은 도형 밖으로 빼세요.',
      boxOnly: '그림이 사각형과 글자뿐입니다 — 실험 기구를 네모 하나로 대신한 그림입니다. 클립아트(삼각플라스크·주사기·수조)로 바꾸거나 기구 모양을 그리세요.',
      tinyFont: '그림 글자가 작아 최소 가독 크기(viewBox에 맞춰 키움 — 인쇄 약 9pt)로 자동 보정했습니다 — 그림 SVG의 font-size를 17~20으로 고쳐 두세요.'
    };
    items.forEach(it => {
      const stem = String(it.stem || '');
      if (it.diagram) {
        const info = svgInfo(it.diagram, { measure: true });
        if (!info.ok) {
          figBad++;
          issues.push({ level: 'warn', tag: '그림', no: it.no, text: `${it.no}번 그림(SVG)을 그릴 수 없습니다 — ${info.reason}. diagram을 고치거나 클립아트로 바꾸세요.` });
        } else if (info.issues && info.issues.length) {
          figBad++;
          info.issues.forEach(k => issues.push({ level: 'warn', tag: '그림', no: it.no, text: `${it.no}번 ${FIG_TEXT[k] || k}` }));
        }
      } else if (/그림|그래프|자료/.test(stem) && /(다음|위|아래)\s*(그림|그래프|자료)|그림\s*[ⅠⅡⅢⅣⅤ]?\s*[과와]?/.test(stem)) {
        figBad++;
        issues.push({ level: 'warn', tag: '그림', no: it.no, text: `${it.no}번 발문이 그림·그래프를 가리키는데 diagram이 비어 있습니다(그림 누락 의심).` });
      }
    });
    gates.push({
      key: 'figure', label: '그림(SVG) 렌더링',
      status: figBad ? 'warn' : 'pass',
      desc: figBad ? `${figBad}문항의 그림을 확인하세요.` : '그림이 있는 문항은 모두 정상 SVG입니다.'
    });

    const critical = issues.filter(i => i.level === 'critical').length;
    const warn = issues.filter(i => i.level === 'warn').length;
    const verdict = critical ? 'fail' : (warn ? 'warn' : 'pass');
    const label = critical ? '보완 필요' : (warn ? '확인 권장' : '통과');
    return {
      verdict, label, gates, issues,
      dist: { counts: dist, skewed, skewedNo, n: nChoice },
      mapping: Array.from(mapping.values()).sort((a, b) => a.code.localeCompare(b.code)),
      stats: { total, count: items.length, essay: essayItems.length, choice: choiceItems.length, critical, warn }
    };
  }

  function renderChecks() {
    const box = $('#checkResult');
    const c = state.checks;
    const badge = $('#checkBadge');
    if (!c) {
      badge.hidden = true;
      box.innerHTML = `<div class="empty"><strong>아직 검수할 시험지가 없습니다</strong>
        <p>샘플을 불러오거나 생성 결과를 넣으면 성취기준 매핑표와 검수 결과가 나타납니다.</p>
        <button class="btn btn-soft" id="btnSample2" type="button">샘플 불러오기</button></div>`;
      const b = $('#btnSample2'); if (b) b.onclick = loadSample;
      return;
    }
    badge.hidden = false;
    badge.textContent = c.label;
    badge.className = 'badge ' + (c.verdict === 'pass' ? 'badge-ok' : c.verdict === 'warn' ? 'badge-warn' : 'badge-bad');
    const icon = c.verdict === 'pass' ? '✓' : c.verdict === 'warn' ? '!' : '×';
    const sub = `치명 ${c.stats.critical} · 주의 ${c.stats.warn} · ${c.stats.count}문항 ${c.stats.total}점`;
    let html = `<div class="verdict ${c.verdict}"><div class="v-icon">${icon}</div>
      <div><div class="v-title">${c.label}</div><div class="v-sub">${sub}</div></div></div>
      <div class="gates">${c.gates.map(g => `<div class="gate ${g.status}"><span class="dot"></span>
        <div><div class="g-title">${esc(g.label)}</div><div class="g-desc">${esc(g.desc)}</div></div></div>`).join('')}</div>`;

    if (c.dist && c.dist.skewed) {
      html += `<div class="check-action"><span>객관식 정답이 ${esc('①②③④⑤'[c.dist.skewedNo - 1])}번에 쏠렸습니다.</span>
        <button class="btn btn-soft btn-sm" id="btnShuffleAnswers" type="button">🔀 정답 번호 고르게 섞기</button></div>`;
    }

    html += `<div class="sec-title"><span>성취기준별 매핑표 (이원목적분류표 요약)</span><span class="hint">${c.mapping.length}개 기준</span></div>
      <table class="map-table"><thead><tr><th>성취기준</th><th>문항</th><th class="num">수</th><th class="num">배점</th></tr></thead><tbody>`;
    c.mapping.forEach(r => {
      const s = stdByCode(r.code);
      html += `<tr class="${r.count === 0 || r.extra ? 'unused' : ''}">
        <td><span class="code">[${esc(r.code)}]</span><div style="color:#66708a;font-size:10.5px;margin-top:2px">${esc((s && s.text || '').slice(0, 44))}${s && s.text && s.text.length > 44 ? '…' : ''}</div></td>
        <td>${r.nos.join(', ') || '—'}${r.extra ? ' <span class="badge badge-bad">계획 외</span>' : ''}</td>
        <td class="num">${r.count}</td><td class="num">${r.points}</td></tr>`;
    });
    const sumPts = c.mapping.filter(r => !r.extra).reduce((s, r) => s + r.points, 0);
    html += `<tr><td colspan="2"><b>합계</b></td><td class="num"><b>${c.mapping.filter(r => !r.extra).reduce((s, r) => s + r.count, 0)}</b></td><td class="num"><b>${sumPts}</b></td></tr></tbody></table>`;

    if (c.issues.length) {
      const order = { critical: 0, warn: 1, info: 2 };
      const list = c.issues.slice().sort((a, b) => order[a.level] - order[b.level]);
      html += `<div class="sec-title"><span>검수 항목</span><span class="hint">${c.issues.length}건</span></div>
        <ul class="issues">${list.map(i => `<li class="issue ${i.level}"><span class="tag">${i.tag}</span><span>${esc(i.text)}</span></li>`).join('')}</ul>`;
    } else {
      html += `<div class="sec-title"><span>검수 항목</span><span class="hint">0건</span></div>
        <div class="issue info"><span class="tag">완료</span><span>성취기준·형식 검사를 통과했습니다.${state.bp.avoid.trim() ? ' 기출·출판사 중복도 겹침이 없습니다.' : ' 금지 목록이 비어 있어 기출 중복은 비교하지 않았습니다.'} 문항의 과학적 내용은 한 번 더 눈으로 확인하세요.</span></div>`;
    }
    box.innerHTML = html;
    const sb = $('#btnShuffleAnswers');
    if (sb) sb.onclick = shuffleAnswers;
    renderCta();
  }

  /* ---------------- 시험지 그림(SVG) ---------------- */
  const SVG_MAX = 400000;
  function extractSvgSource(raw) {
    if (!raw) return '';
    if (typeof raw === 'object') return extractSvgSource(raw.svg || raw.source || raw.content || '');
    if (typeof raw !== 'string') return '';
    let s = raw.trim();
    if (!s) return '';
    s = s.replace(/^```[a-zA-Z]*\s*/, '').replace(/```\s*$/, '').trim();
    s = s.replace(/^<\?xml[\s\S]*?\?>/i, '').replace(/^<!DOCTYPE[\s\S]*?>/i, '').trim();
    return s;
  }
  const escapeBareAmp = (s) => String(s).replace(/&(?!(?:#\d+|#x[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);)/g, '&amp;');

  function parseSvgSource(src) {
    for (const t of [src, escapeBareAmp(src)]) {
      try {
        const doc = new DOMParser().parseFromString(t, 'image/svg+xml');
        if (!doc.getElementsByTagName('parsererror').length) {
          const root = doc.documentElement;
          if (root && root.nodeName.toLowerCase() === 'svg') return root;
        }
      } catch (e) { /* 다음 방법 */ }
    }
    // HTML 파서 폴백: 속성 따옴표·닫힘 태그가 조금 틀려도 브라우저가 고쳐 준다
    try {
      const holder = document.createElement('div');
      holder.innerHTML = src;
      const el = holder.querySelector('svg');
      if (el) return el;
    } catch (e) { /* ignore */ }
    return null;
  }


  /* 그림 속 글자 뒤에 흰 테두리(paint-order)를 깔아, 화살표·선이 글자를 지나도 글자가 묻히지 않게 한다.
     "2 kg" 위로 힘 화살표가 겹치는 문제를 어떤 SVG가 들어와도 막는 안전장치. */
  function applyTextHalo(svgEl) {
    const texts = Array.from(svgEl.querySelectorAll('text'));
    texts.forEach(t => {
      if (t.getAttribute('data-halo') === '1') return;
      const fs = parseFloat(t.getAttribute('font-size') || '') || parseFloat((svgEl.getAttribute('font-size') || '')) || 11;
      const stroke = String(t.getAttribute('stroke') || '').toLowerCase();
      const painted = stroke && stroke !== 'none';
      t.setAttribute('data-halo', '1');
      if (!painted) {
        t.setAttribute('stroke', '#ffffff');
        t.setAttribute('stroke-width', String(Math.max(2.6, Math.round(fs * 0.28 * 10) / 10)));
        t.setAttribute('stroke-linejoin', 'round');
        t.setAttribute('stroke-linecap', 'round');
        t.setAttribute('paint-order', 'stroke');
      }
      if (!t.getAttribute('fill') && !/fill\s*=/.test(t.getAttribute('style') || '')) t.setAttribute('fill', '#111111');
    });
  }

  const DROP_TAGS = ['script', 'foreignobject', 'iframe', 'image', 'animate', 'set', 'audio', 'video'];

  /* 그림 속 글자가 너무 작으면(인쇄하면 안 읽히는 크기) 최소 가독 크기로 올린다.
     "그림 글자가 작다"는 지적을 어떤 SVG가 들어와도 막는 안전장치 — viewBox 380 기준 13,
     viewBox가 크면 실물 크기가 같아지게 비례해서 올린다. */
  function applyFontFloor(svgEl) {
    const vb = (svgEl.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
    const okVb = vb.length === 4 && vb.every(v => Number.isFinite(v));
    const vbW = okVb && vb[2] ? Math.abs(vb[2]) : 380;
    const minFs = (window.SEM && SEM.figMinFont) ? SEM.figMinFont(vbW) : 16;
    const rootFs = parseFloat(svgEl.getAttribute('font-size') || '') || 0;
    const emOf = (window.SEM && SEM.emOf) ? SEM.emOf : (t => String(t || '').length * 0.6);
    const x0 = okVb ? vb[0] : 0, y0 = okVb ? vb[1] : 0;
    const x1 = okVb ? vb[0] + vb[2] : vbW, y1 = okVb ? vb[1] + vb[3] : 200;
    let changed = 0;
    if (rootFs && rootFs < minFs) { svgEl.setAttribute('font-size', String(minFs)); changed++; }
    Array.from(svgEl.querySelectorAll('text')).forEach(t => {
      let fs = parseFloat(t.getAttribute('font-size') || '');
      if (!Number.isFinite(fs)) fs = rootFs || 11;
      if (fs >= minFs) return;
      /* 키운 글자가 그림 밖으로 나가면 되돌린다(잘리거나 겹치는 것보다 작은 편이 낫다) */
      const txt = t.textContent || '';
      const wEm = emOf(txt) * minFs;
      const tx = parseFloat(t.getAttribute('x') || '0');
      const anchor = t.getAttribute('text-anchor') || 'start';
      const left = anchor === 'middle' ? tx - wEm / 2 : anchor === 'end' ? tx - wEm : tx;
      const right = left + wEm;
      const ty = parseFloat(t.getAttribute('y') || '0');
      if (left < x0 - 1 || right > x1 + 1 || ty > y1 + 1 || ty < y0 - minFs) return;
      t.setAttribute('font-size', String(minFs));
      changed++;
    });
    return { changed, minFs };
  }

  function svgInfo(raw, opts) {
    opts = opts || {};
    try {
      const src = extractSvgSource(raw);
      if (!src) return { ok: false, svg: '', reason: 'diagram이 비어 있습니다', issues: [] };
      if (src.length > SVG_MAX) return { ok: false, svg: '', reason: '그림이 너무 큽니다', issues: [] };
      if (!/<svg[\s>]/i.test(src)) return { ok: false, svg: '', reason: '<svg> 태그가 없습니다', issues: [] };
      const root = parseSvgSource(src);
      if (!root) return { ok: false, svg: '', reason: 'SVG 문법을 해석하지 못했습니다', issues: [] };

      const out = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      Array.from(root.attributes || []).forEach(a => {
        const n = a.name.toLowerCase();
        if (n.startsWith('on')) return;
        try { out.setAttribute(a.name, a.value); } catch (e) { /* ignore */ }
      });
      const copyChildren = (node, parent) => {
        Array.from(node.childNodes).forEach(ch => {
          if (ch.nodeType === 3) { parent.appendChild(document.createTextNode(ch.nodeValue)); return; }
          if (ch.nodeType !== 1) return;
          const tag = ch.nodeName.toLowerCase();
          if (DROP_TAGS.includes(tag)) return;
          const el = document.createElementNS('http://www.w3.org/2000/svg', ch.nodeName);
          Array.from(ch.attributes || []).forEach(a => {
            const n = a.name.toLowerCase();
            if (n.startsWith('on')) return;
            if ((n === 'href' || n === 'xlink:href') && !/^#/.test(a.value)) return;
            if (n === 'style' && /url\s*\(\s*['"]?https?:/i.test(a.value)) return;
            try { el.setAttribute(a.name, a.value); } catch (e) { /* ignore */ }
          });
          copyChildren(ch, el);
          parent.appendChild(el);
        });
      };
      copyChildren(root, out);
      const fontBump = applyFontFloor(out);
      applyTextHalo(out);

      const num = (v) => { const n = parseFloat(v); return Number.isFinite(n) && n > 0 ? n : 0; };
      if (!out.getAttribute('viewBox')) {
        const w = num(out.getAttribute('width')), h = num(out.getAttribute('height'));
        if (w && h) out.setAttribute('viewBox', `0 0 ${w} ${h}`);
      }
      if (!out.getAttribute('viewBox')) {
        out.setAttribute('viewBox', '0 0 380 200');
      }
      if (!out.getAttribute('width') && !out.getAttribute('height')) {
        const vb = (out.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
        out.setAttribute('width', String(vb[2] || 380));
      }
      if (!out.getAttribute('font-family')) {
        out.setAttribute('font-family', "'Malgun Gothic','Noto Sans CJK KR','Apple SD Gothic Neo',sans-serif");
      }
      const issues = [];
      if (/currentcolor/i.test(src)) issues.push('currentColor');
      if (/var\(\s*--/i.test(src)) issues.push('cssvar');
      if (opts.measure) issues.push(...svgMeasure(out));
      return { ok: true, svg: new XMLSerializer().serializeToString(out), reason: '', issues, fontBump: fontBump.changed };
    } catch (e) {
      return { ok: false, svg: '', reason: 'SVG 처리 중 오류: ' + (e && e.message ? e.message : e), issues: [] };
    }
  }


  /* 선분이 글자 상자(약간 부풀린)를 지나가는지 */
  function segCrossRect(x1, y1, x2, y2, r, pad) {
    const p = pad == null ? 1 : pad;
    const x0 = r.x - p, y0 = r.y - p, x3 = r.x + r.w + p, y3 = r.y + r.h + p;
    if ((x1 < x0 && x2 < x0) || (x1 > x3 && x2 > x3) || (y1 < y0 && y2 < y0) || (y1 > y3 && y2 > y3)) return false;
    const inside = (x, y) => x >= x0 && x <= x3 && y >= y0 && y <= y3;
    // 지시선은 라벨에 닿는 것이 정상 — 한 끝이 글자 상자 안이면 '지나간 것'으로 보지 않는다
    if (inside(x1, y1) || inside(x2, y2)) return false;
    // 짧은 지시선(20px 미만)은 라벨과 붙어 있는 것으로 본다
    if (Math.hypot(x2 - x1, y2 - y1) < 20) return false;
    const seg = (ax, ay, bx, by) => {
      const d = (bx - ax) * (y2 - y1) - (by - ay) * (x2 - x1);
      if (!d) return false;
      const t = ((x1 - ax) * (y2 - y1) - (y1 - ay) * (x2 - x1)) / d;
      const u = ((x1 - ax) * (by - ay) - (y1 - ay) * (bx - ax)) / d;
      return t >= 0 && t <= 1 && u >= 0 && u <= 1;
    };
    return seg(x0, y0, x3, y0) || seg(x3, y0, x3, y3) || seg(x3, y3, x0, y3) || seg(x0, y3, x0, y0);
  }

  /* 그림의 시각적 오류 검수: 글자 겹침 · viewBox 이탈 · 도형 없음 */
  function svgMeasure(svgEl) {
    const out = [];
    const vb = (svgEl.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
    const ok = vb.length === 4 && vb.every(v => Number.isFinite(v));
    const holder = document.createElement('div');
    holder.setAttribute('aria-hidden', 'true');
    holder.style.cssText = 'position:fixed;left:-30000px;top:0;overflow:hidden;pointer-events:none;'
      + `width:${ok ? vb[2] : 380}px;height:${ok ? vb[3] : 200}px`;
    const clone = svgEl.cloneNode(true);
    holder.appendChild(clone);
    document.body.appendChild(holder);
    try {
      const base = clone.getBoundingClientRect();
      const kx = ok && base.width ? vb[2] / base.width : 1;
      const ky = ok && base.height ? vb[3] / base.height : 1;
      const toUser = (r) => ({
        x: (ok ? vb[0] : 0) + (r.left - base.left) * kx,
        y: (ok ? vb[1] : 0) + (r.top - base.top) * ky,
        w: r.width * kx, h: r.height * ky
      });
      const draw = Array.from(clone.querySelectorAll('path,line,rect,circle,ellipse,polygon,polyline,text'));
      if (!draw.length) out.push('empty');
      const boxes = [];
      const shapes = [];
      draw.forEach(el => {
        const g = el.getBoundingClientRect();
        const b = toUser(g);
        if (!b.w && !b.h) return;
        if (ok) {
          const x2 = vb[0] + vb[2], y2 = vb[1] + vb[3];
          if (b.x < vb[0] - 3 || b.y < vb[1] - 3 || b.x + b.w > x2 + 3 || b.y + b.h > y2 + 3) out.push('outside');
        }
        const tag = el.tagName.toLowerCase();
        if (tag === 'text') boxes.push(b);
        else shapes.push({ el, b });
      });
      // 글자 위로 선·화살표가 지나가는지 — 발문의 수치 라벨("2 kg")이 화살표에 가리는 문제
      boxes.forEach(tb => {
        const cx = tb.x + tb.w / 2, cy = tb.y + tb.h / 2;
        for (const sh of shapes) {
          const tag = sh.el.tagName.toLowerCase();
          if (tag !== 'line' && tag !== 'path' && tag !== 'polyline' && tag !== 'polygon') continue;
          if (sh.b.x > tb.x + tb.w || sh.b.x + sh.b.w < tb.x || sh.b.y > tb.y + tb.h || sh.b.y + sh.b.h < tb.y) continue;
          if (tag === 'line') {
            const x1 = parseFloat(sh.el.getAttribute('x1') || 0), y1 = parseFloat(sh.el.getAttribute('y1') || 0);
            const x2 = parseFloat(sh.el.getAttribute('x2') || 0), y2 = parseFloat(sh.el.getAttribute('y2') || 0);
            if (segCrossRect(x1, y1, x2, y2, tb)) { out.push('textLine'); break; }
          } else if (tag === 'polyline' || tag === 'polygon') {
            const pts = (sh.el.getAttribute('points') || '').trim().split(/[\s,]+/).map(Number);
            for (let i = 0; i + 3 < pts.length; i += 2) {
              if (segCrossRect(pts[i], pts[i + 1], pts[i + 2], pts[i + 3], tb)) { out.push('textLine'); break; }
            }
            if (out[out.length - 1] === 'textLine') break;
          }
        }
      });
      // 사각형·글자만 있는 그림 = 기구를 네모 하나로 대신한 그림
      const kinds = new Set(shapes.map(sh => sh.el.tagName.toLowerCase()));
      if (shapes.length && !['line', 'path', 'polyline', 'polygon', 'circle', 'ellipse'].some(k => kinds.has(k))) out.push('boxOnly');
      // 글자 라벨끼리 겹치는지 (작은 쪽 면적의 25% 이상 겹칠 때)
      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i], b = boxes[j];
          const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
          const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
          if (w <= 0 || h <= 0) continue;
          const small = Math.min(a.w * a.h, b.w * b.h) || 1;
          if ((w * h) / small >= 0.25) out.push('textOverlap');
        }
      }
    } catch (e) { /* 측정 실패는 무시 */ }
    document.body.removeChild(holder);
    return Array.from(new Set(out));
  }

  function sanitizeSvg(svg) { return svgInfo(svg).svg; }
  window.SEMSvg = { sanitize: sanitizeSvg, info: svgInfo };
  /* 시험지 머리 표 — 주례여중 원본과 같이 2줄(과목코드 | 제목 / 과목코드값 | 시행일시 | 학교명) */
  function examTitleText(m) {
    const nm = String(m.examName || '');
    const label = /고사$/.test(nm) && nm.length > 2 ? `(${nm.slice(0, -2)})고사` : `(${nm})`;
    return `${esc(m.year)}학년도 (${esc(m.grade)})학년 (${esc(m.semester)})학기 ${esc(label)} (${esc(m.subject)})`;
  }

  function buildExamHead(exam) {
    const m = exam.meta;
    const wrap = document.createElement('div');
    wrap.className = 'exam-head';
    wrap.innerHTML = `<table>
      <colgroup><col style="width:15%"><col style="width:40%"><col style="width:25%"><col style="width:20%"></colgroup>
      <tr><td class="lbl">과목코드</td><td class="title" colspan="3">${examTitleText(m)}</td></tr>
      <tr><td class="code">${esc(m.subjectCode || '')}</td><td class="when" colspan="2">시행일시 : ${esc(m.examDate || '')}</td><td class="school">${esc(m.school)}</td></tr>
    </table>`;
    return wrap;
  }

  /* 답안 안내 문구 — 1쪽 왼쪽 단, 문항배점 상자 바로 아래 */
  function buildNotice(exam) {
    const text = exam.meta && exam.meta.notice;
    if (!text) return null;
    const p = document.createElement('p');
    p.className = 'q-item paper-notice';
    p.textContent = text;
    return p;
  }

  /* 문항배점 상자 — 1쪽 왼쪽 단 맨 위 */
  function sumPoints(list) { return list.reduce((s, it) => s + (Number(it.points) || 0), 0); }

  function buildPointsBox(exam) {
    const items = exam.items || [];
    const essay = items.filter(it => it.type === 'essay');
    const choice = items.filter(it => it.type === 'choice');
    const box = document.createElement('div');
    box.className = 'q-item points-block';
    let body = `<p class="pb-line">■ 총 ( ${items.length} )문항 --> ${sumPoints(items)}점</p>`;
    if (choice.length) body += `<p class="pb-line pb-sub">객관식 : ( ${choice.length} )문항(${sumPoints(choice)}점)</p>`;
    if (essay.length) body += `<p class="pb-line pb-sub">서답형 : ( ${essay.length} )문항(${sumPoints(essay)}점)</p>`;
    body += `<p class="pb-note">• 모든 문항에 배점 표시되어 있음.</p>`;
    box.innerHTML = `<div class="points-box"><div class="pb-title">문항배점</div><div class="pb-body">${body}</div></div>`;
    return box;
  }

  /* 배점 표기: 5 → 5, 2.5 → 2.5 */
  function fmtPts(v) {
    const n = Number(v);
    return Number.isFinite(n) ? String(Math.round(n * 10) / 10) : '';
  }

  /* 수량과 단위 사이에서 줄이 바뀌지 않게(40 N, 3 m) */
  function keepUnit(s) {
    return String(s == null ? '' : s).replace(/(\d+(?:\.\d+)?)\s*(N|kg|cm|mm|km|mL|g|m|s|℃|%|L)\b/g, (m, n, u) => `${n}\u00a0${u}`);
  }

  function partPoints(p, it) {
    if (p && p.points != null && p.points !== '') return fmtPts(p.points);
    return '';
  }

  let trimMap = {};   // 문항별 답안 줄 수 조정 계수(한 단에 넣기 위해)
  function buildItemFragments(it) {
    const frags = [];
    const trim = trimMap[it.no] || 1;
    const head = document.createElement('div');
    head.className = 'q-item q-head';
    head.dataset.no = it.no;
    const stem = document.createElement('p');
    stem.className = 'q-stem';
    const noHtml = it.type === 'choice'
      ? `<span class="q-no">${esc(it.no)}.</span>`
      : `<span class="q-no q-tag">[서답형${esc(it.no)}]</span>`;
    const ptsLabel = it.type === 'choice' ? `[${esc(fmtPts(it.points))}점]` : `[총${esc(fmtPts(it.points))}점]`;
    stem.innerHTML = `${noHtml} ${esc(keepUnit(it.stem || ''))} <span class="q-pts">${ptsLabel}</span>`;
    head.appendChild(stem);

    frags.push(head);
    {
      let figBlock = null;
      if (it.diagram) {
        const info = svgInfo(it.diagram);
        figBlock = document.createElement('div');
        figBlock.className = 'q-item q-figureblock';
        figBlock.dataset.no = it.no;
        figBlock.dataset.keep = '1';
        if (info.ok) {
          figBlock.innerHTML = `<div class="q-figure">${info.svg}</div>`;
        } else {
          figBlock.innerHTML = `<div class="q-figure q-figure-error">그림을 표시하지 못했습니다 — ${esc(info.reason)}</div>`;
        }
        frags.push(figBlock);
      }
      if (it.table && it.table.header) {
        const t = document.createElement('table');
        t.className = 'q-table';
        /* 첫 열(항목 열)이 '기체의 부피(mL)'처럼 단위 괄호에서 찢어지지 않게 열 폭을 잡는다 — HWPX와 같은 계산 */
        const totalW = Math.max(4000, (window.SEM ? SEM.colW() : 20693) - 1400);
        const ws = (window.SEM && SEM.tableWidths) ? SEM.tableWidths(it.table, totalW, 800)
          : Array(it.table.header.length).fill(Math.floor(totalW / it.table.header.length));
        const sum = ws.reduce((a, b) => a + b, 0) || totalW;
        const cg = document.createElement('colgroup');
        ws.forEach(w => {
          const col = document.createElement('col');
          col.style.width = (w / sum * 100).toFixed(2) + '%';
          cg.appendChild(col);
        });
        t.appendChild(cg);
        const cellTxt = (c) => esc(keepUnit((window.SEM && SEM.unitGroup) ? SEM.unitGroup(c) : c));
        const hr = document.createElement('tr');
        it.table.header.forEach(h => { const td = document.createElement('td'); td.innerHTML = cellTxt(h); hr.appendChild(td); });
        t.appendChild(hr);
        (it.table.rows || []).forEach(r => {
          const tr = document.createElement('tr');
          r.forEach(c => { const td = document.createElement('td'); td.innerHTML = cellTxt(c); tr.appendChild(td); });
          t.appendChild(tr);
        });
        const tb = document.createElement('div');
        tb.className = 'q-item q-tableblock';
        tb.dataset.no = it.no;
        tb.dataset.keep = '1';
        tb.appendChild(t);
        frags.push(tb);
      }
      (it.parts || []).forEach((p, pi) => {
        const f = document.createElement('div');
        f.className = 'q-item q-partblock';
        f.dataset.no = it.no;
        // 가지문제 사이는 한 칸(한 줄) 띄운다
        if (pi) {
          const gap = document.createElement('div');
          gap.className = 'q-partgap';
          gap.dataset.no = it.no;
          f.appendChild(gap);
        }
        const q = document.createElement('div');
        q.className = 'q-part';
        const pp = partPoints(p, it);
        q.innerHTML = `<span class="plabel">${esc(p.label)}.</span> ${esc(keepUnit(p.question))}` +
          (pp ? ` <span class="q-pts">[${pp}점]</span>` : '');
        f.appendChild(q);
        SEM.slotLines(p).forEach(slot => {
          const bl = document.createElement('p');
          bl.className = 'q-blank';
          bl.innerHTML = `• ${esc(slot.label)}:`;
          f.appendChild(bl);
          if (state.blankMode === 'paper') {
            const lines = document.createElement('div');
            lines.className = 'q-lines';
            const nLines = Math.max(1, Math.round(slot.lines * trim));
            for (let i = 0; i < nLines; i++) {
              const d = document.createElement('span');
              d.className = 'q-line';
              lines.appendChild(d);
            }
            f.appendChild(lines);
          }
        });
        frags.push(f);
      });
      if (it.type === 'choice') {
        const ol = document.createElement('ol');
        ol.className = 'q-choices';
        const marks = ['①', '②', '③', '④', '⑤'];
        ol.innerHTML = (it.choices || []).map((c, i) => `<li>${marks[i] || ''} ${esc(keepUnit(c))}</li>`).join('');
        const cb = document.createElement('div');
        cb.className = 'q-item q-choiceblock';
        cb.dataset.no = it.no;
        cb.appendChild(ol);
        frags.push(cb);
      }
    }
    return frags;
  }

  function buildAnswerKeyBlocks() {
    const exam = state.exam;
    const blocks = [];
    const title = document.createElement('div');
    title.className = 'q-item';
    title.innerHTML = `<div class="section-title">정답 및 해설</div>`;
    title.style.marginBottom = '0';
    blocks.push({ el: title, full: true });

    const choices = exam.items.filter(i => i.type === 'choice');
    if (choices.length) {
      const t = document.createElement('table');
      t.className = 'answer-table';
      t.innerHTML = `<tr><td style="width:22%">문항</td>${choices.map(c => `<td>${c.no}</td>`).join('')}</tr>
        <tr><td>정답</td>${choices.map(c => `<td><b>${c.answer || ''}</b></td>`).join('')}</tr>`;
      const box = document.createElement('div');
      box.className = 'q-item';
      box.appendChild(t);
      blocks.push({ el: box });
    }
    exam.items.forEach(it => {
      const el = document.createElement('div');
      el.className = 'key-block';
      let h = `<div class="kh">${esc(it.no)}. ${esc(it.intent || '')}</div>`;
      if (it.standard) h += `<div style="color:#444;font-size:8.4pt">[${esc(it.standard)}]${it.difficulty ? ' · 난이도 ' + esc(it.difficulty) : ''}</div>`;
      if (it.type === 'choice') {
        h += `<div><b>정답</b> ${'①②③④⑤'[(it.answer || 1) - 1] || ''} — ${esc(it.explanation || '')}</div>`;
      } else {
        (it.parts || []).forEach(p => {
          h += `<div><b>${esc(p.label)} 정답</b> ${esc(p.answer || '')}</div>`;
          if (p.rubric) h += `<div style="color:#333"><b>채점기준</b> ${esc(p.rubric).replace(/\n/g, '<br>')}</div>`;
        });
      }
      if (it.wrongNote) h += `<div style="color:#8c2a20"><b>오답풀이</b> ${esc(it.wrongNote)}</div>`;
      el.innerHTML = h;
      blocks.push({ el });
    });
    return blocks;
  }

  function renderExamPaper(area) {
    if (!state.exam) {
      area.innerHTML = `<div class="empty empty-paper"><strong>시험지가 없습니다</strong>
        <p>2단계에서 샘플을 불러오면 이곳에 학교 양식 시험지가 나타납니다.</p>
        <button class="btn btn-soft" id="btnSample3" type="button">샘플 불러오기</button></div>`;
      const b = $('#btnSample3'); if (b) b.onclick = loadSample;
      return;
    }
    area.innerHTML = '';
    const scaleWrap = document.createElement('div');
    scaleWrap.className = 'paper-scale';
    area.appendChild(scaleWrap);

    const tplPaper = !!state.template;   // 학교 양식이면 글꼴·크기·줄간격·여백을 CSS 변수로 반영
    const meas = document.createElement('div');
    meas.className = 'paper' + (tplPaper ? ' use-tpl' : '');
    Object.assign(meas.style, { position: 'fixed', left: '-30000px', top: '0', visibility: 'hidden', margin: '0' });
    document.body.appendChild(meas);

    const head = buildExamHead(state.exam);
    meas.appendChild(head);
    const cols = document.createElement('div');
    cols.className = 'columns';
    cols.innerHTML = '<div class="col"><div class="col-inner"></div></div><div class="col"><div class="col-inner"></div></div>';
    meas.appendChild(cols);
    const innerL = cols.querySelectorAll('.col-inner')[0];
    const innerR = cols.querySelectorAll('.col-inner')[1];

    const paperRect = meas.getBoundingClientRect();
    const paperH = paperRect.height, paperW = paperRect.width;
    const cs = getComputedStyle(meas);
    const padT = parseFloat(cs.paddingTop), padB = parseFloat(cs.paddingBottom);
    const colW = innerL.getBoundingClientRect().width;
    const headerH = head.getBoundingClientRect().height;
    /* 본문 높이는 HWPX와 같은 숫자(shared.js SEM.bodyH) — 머리말·꼬리말 띠를 뺜 높이 */
    const bodyMm = (window.SEM && SEM.mmOf) ? SEM.mmOf(SEM.bodyH()) : 232;
    const contentH = bodyMm * (paperW / 210);

    // 1쪽 왼쪽 단 맨 위에 들어가는 문항배점 상자 + 답안 안내(높이 미리 재기)
    const pointsBox = buildPointsBox(state.exam);
    const noticeEl = buildNotice(state.exam);
    innerL.appendChild(pointsBox);
    if (noticeEl) innerL.appendChild(noticeEl);
    const pointsH = pointsBox.getBoundingClientRect().height + 8 + (noticeEl ? noticeEl.getBoundingClientRect().height + 8 : 0);
    pointsBox.remove();
    if (noticeEl) noticeEl.remove();

    const frags = [];
    state.exam.items.forEach(it => buildItemFragments(it).forEach(el => frags.push(el)));
    frags.forEach(el => innerL.appendChild(el));
    const measured = frags.map(el => {
      const cs2 = getComputedStyle(el);
      return el.getBoundingClientRect().height + (parseFloat(cs2.marginBottom) || 0);
    });
    frags.forEach(el => el.remove());

    let blocks = [];
    frags.forEach((el, i) => blocks.push({ el, h: measured[i], no: el.dataset.no, keep: el.dataset.keep === '1' }));

    // 한 단보다 큰 문항은 답안 줄 수를 줄여 통째로 들어가게 한다(HWPX와 같은 규칙)
    const capFull = contentH - headerH - 40;   // 1쪽 머리 표까지 고려한 한 단 높이
    const byNo = new Map();
    blocks.forEach(b => { if (b.no != null) byNo.set(b.no, (byNo.get(b.no) || 0) + b.h + 8); });
    const over = [];
    byNo.forEach((h, no) => { if (h - 8 > capFull) over.push([no, h - 8]); });
    if (over.length) {
      trimMap = {};
      over.forEach(([no, h]) => { trimMap[no] = Math.max(0.55, (capFull / h) * 0.9); });
      const rebuild = [];
      state.exam.items.forEach(it => {
        if (trimMap[it.no]) buildItemFragments(it).forEach(el => rebuild.push(el));
      });
      rebuild.forEach(el => innerL.appendChild(el));
      const m2 = rebuild.map(el => {
        const cs2 = getComputedStyle(el);
        return el.getBoundingClientRect().height + (parseFloat(cs2.marginBottom) || 0);
      });
      rebuild.forEach(el => el.remove());
      const byItem = new Map();
      rebuild.forEach((el, i) => {
        if (!byItem.has(el.dataset.no)) byItem.set(el.dataset.no, []);
        byItem.get(el.dataset.no).push({ el, h: m2[i], no: el.dataset.no, keep: el.dataset.keep === '1' });
      });
      const out2 = [];
      blocks.forEach(b => {
        if (trimMap[b.no] && byItem.has(b.no)) {
          if (!b.__done) out2.push(...byItem.get(b.no));
          blocks.forEach(x => { if (x.no === b.no) x.__done = true; });
        } else out2.push(b);
      });
      blocks = out2;
    }
    let keyBlocks = [];
    if (state.view === 'teacher') {
      keyBlocks = (state.template ? [] : buildAnswerKeyBlocks());
      const tmp = document.createElement('div');
      tmp.style.width = colW + 'px';
      meas.appendChild(tmp);
      keyBlocks.forEach(b => tmp.appendChild(b.el));
      keyBlocks.forEach(b => { b.h = b.el.getBoundingClientRect().height; });
      keyBlocks.forEach(b => b.el.remove());
      meas.removeChild(tmp);
      keyBlocks.forEach(b => blocks.push(b));
    }

    const headGap = headerH + 16;
    const firstCapL = contentH - headGap - pointsH;
    const firstCapR = contentH - headGap;
    const normalCap = contentH - 8;

    // 한 문항의 조각(머리·그림·표·소문항·보기)은 통째로 한 덩어리로 묶어 단을 넘지 않게 한다.
    // 단, 한 단보다 긴 문항은 어쩔 수 없이 나누어 흘린다(잘라 버리지 않는다).
    const GAP = 8;
    const byItem = new Map();
    blocks.forEach(b => {
      if (b.no == null || b.full) return;
      if (!byItem.has(b.no)) byItem.set(b.no, 0);
      byItem.set(b.no, byItem.get(b.no) + b.h + GAP);
    });
    const tallItems = new Set();
    byItem.forEach((h, no) => { if (h - GAP > normalCap * 0.98) tallItems.add(no); });
    const groups = [];
    blocks.forEach(b => {
      const last = groups[groups.length - 1];
      const sameItem = last && !b.full && !last.full && b.no != null && last.no != null &&
        last.no === b.no && !tallItems.has(b.no);
      if (sameItem) { last.els.push(b.el); last.hs.push(b.h + GAP); last.h += b.h + GAP; }
      else groups.push({ els: [b.el], hs: [b.h + GAP], h: b.h, no: b.no, full: b.full });
    });
    const pages = [];
    let cur = { cols: [[], []], full: [] }, col = 0, used = 0, pageIdx = 0;
    const capFor = () => (pageIdx === 0 ? (col === 0 ? firstCapL : firstCapR) : normalCap) - (cur.fullH || 0);
    const flush = () => {
      pages.push(cur); cur = { cols: [[], []], full: [] };
      col = 0; used = 0; pageIdx++;
    };
    const nextCol = () => { col++; used = 0; if (col > 1) flush(); };
    groups.forEach((b) => {
      if (b.full) {
        if (cur.cols[0].length || cur.cols[1].length || cur.full.length) flush();
        b.els.forEach(el => cur.full.push(el));
        cur.fullH = (cur.fullH || 0) + b.h + 6;
        used = 0; col = 0;
        return;
      }
      const h = b.h + GAP;
      // 지금 단에 안 들어가면 다음 단/쪽으로 — 단, 지금 단이 비어 있으면 절대 넘기지 않는다.
      // (1쪽 왼쪽 단은 문항배점 상자·안내문 뒤라 좁아도 1번 문항이 여기서 시작해야 한다)
      if (used + h > capFor() && used > 0) nextCol();
      if (used + h > capFor()) {
        // 빈 단에서 시작하는 긴 문항 — 조각(발문·그림·표·가지문제) 경계에서만 단을 넘긴다
        b.els.forEach((el, k) => {
          const hh = (b.hs && b.hs[k]) || (h / b.els.length);
          if (used > 0 && used + hh > capFor()) nextCol();
          cur.cols[col].push(el);
          used += hh;
        });
        return;
      }
      b.els.forEach(el => cur.cols[col].push(el));
      used += h;
    });
    if (cur.cols[0].length || cur.cols[1].length || cur.full.length || !pages.length) pages.push(cur);
    document.body.removeChild(meas);

    const totalPages = pages.length;
    const m = state.exam.meta;
    pages.forEach((pg, pi) => {
      const paper = document.createElement('div');
      paper.className = 'paper' + (tplPaper ? ' use-tpl' : '');
      if (pi === 0) paper.appendChild(buildExamHead(state.exam));
      if (pg.full && pg.full.length) {
        const fw = document.createElement('div');
        fw.className = 'full-block';
        pg.full.forEach(el => fw.appendChild(el));
        paper.appendChild(fw);
      }
      const usable = (pi === 0 ? firstCapR : normalCap) - (pg.fullH || 0);
      const c = document.createElement('div');
      c.className = 'columns';
      c.style.height = usable + 'px';
      ['L', 'R'].forEach((side, idx) => {
        const colEl = document.createElement('div');
        colEl.className = 'col';
        colEl.style.height = usable + 'px';
        const inner = document.createElement('div');
        inner.className = 'col-inner';
        if (pi === 0 && idx === 0) {
          inner.appendChild(pointsBox);
          if (noticeEl) inner.appendChild(noticeEl);
        }
        pg.cols[idx].forEach(el => inner.appendChild(el));
        colEl.appendChild(inner);
        c.appendChild(colEl);
      });
      paper.appendChild(c);
      const foot = document.createElement('div');
      foot.className = 'paper-foot';
      foot.innerHTML = `<div class="foot-page">${esc(m.footerGrade || m.grade)}학년 ${esc(m.subject)} ${pi + 1}/${totalPages}</div>
        <p class="foot-copy">이 시험문제의 저작권은 부산시교육청(${esc(m.school)})에 있습니다.<br>저작권법에 의해 보호받는 저작물이므로 전재와 복제는 금지되며, 이를 어길 시 저작권법에 의거 처벌될 수 있습니다.</p>`;
      paper.appendChild(foot);
      scaleWrap.appendChild(paper);
    });

    // 페이지 높이를 CSS(.paper 297mm)와 맞추기 위해 스타일 확인
    scaleWrap._papers = pages.length;
    applyFit();
  }

  function applyFit() {
    const wrap = $('#paperArea');
    const sw = wrap && wrap.querySelector('.paper-scale');
    if (!sw) return;
    const papers = $$('.paper', sw);
    if (!papers.length) return;
    const pw = papers[0].offsetWidth;
    const ph = papers.reduce((s, p) => s + p.offsetHeight + 20, 0);
    const avail = wrap.clientWidth - 24;
    const s = state.fit ? Math.max(0.3, Math.min(1, avail / pw)) : state.zoom;
    sw.style.transform = `scale(${s})`;
    sw.style.width = Math.round(pw * s) + 'px';
    sw.style.height = Math.round(ph * s) + 'px';
    const zv = $('#zoomVal');
    if (zv) zv.textContent = Math.round(s * 100) + '%';
    state._scale = s;
  }

  /* ---------------- sample ---------------- */
  function loadSample() {
    if (!window.SAMPLE_EXAM) { toast('샘플을 불러올 수 없습니다'); return; }
    const ok = loadExam(window.SAMPLE_EXAM, '샘플 시험지');
    if (ok) { switchTab(2); toast('샘플을 불러왔습니다 · 검수 결과를 확인하세요'); }
  }

  /* ---------------- API ---------------- */
  const MODEL_LISTS = {
    // 2.0-flash는 제공 종료, 2.5-flash·2.5-pro도 사용 중단(deprecated) — 지금 살아 있는 무료 티어 모델로
    gemini: ['gemini-3.8-flash', 'gemini-4-hydrogen', 'gemini-3.6-flash'],
    openai: ['gpt-4.1', 'gpt-4.1-mini', 'gpt-4o', 'gpt-4o-mini'],
    claude: ['claude-sonnet-4-5-20250929', 'claude-opus-4-1-20250805', 'claude-haiku-4-5-20251001']
  };
  // 모바일에서도 한 번에 고를 수 있게 — 입력칸은 그대로 두고 추천 모델을 칩으로 붙인다.
  const MODEL_SHORT = {
    gemini: m => m.replace(/^gemini-/, ''),
    openai: m => m.replace(/^gpt-/, ''),
    claude: m => m.replace(/^claude-/, '').replace(/-\d{8}$/, '')
  };
  const MODEL_FLAGS = {
    'gemini-3.8-flash': '추천',
    'gemini-4-hydrogen': '최신'
  };
  const MODEL_HELP = {
    gemini: 'gemini-2.0-flash는 제공이 종료되어 기본을 3.8-flash로 바뀌었습니다. 흰 칩은 모두 무료 티어에서 쓸 수 있고, 목록에 없으면 직접 입력하세요.',
    openai: '위 칩을 누르면 바로 바뀝니다. 목록에 없으면 직접 입력하세요.',
    claude: '위 칩을 누르면 바로 바뀝니다. 목록에 없으면 직접 입력하세요.'
  };
  function renderModelChips(p) {
    const box = $('#modelPresets');
    if (!box) return;
    const short = MODEL_SHORT[p] || (m => m);
    box.innerHTML = MODEL_LISTS[p].map((m) => {
      const label = esc(short(m));
      const full = esc(m);
      const flag = MODEL_FLAGS[m] ? `<span class="model-chip-flag">${MODEL_FLAGS[m]}</span>` : '';
      return `<button type="button" class="chip-btn model-chip" data-model="${full}" title="${full}" aria-pressed="false" aria-label="모델 ${full}">${flag}${label}</button>`;
    }).join('');
    syncModelChips();
  }
  function syncModelChips() {
    const cur = ($('#apiModel').value || '').trim();
    $$('#modelPresets .model-chip').forEach(b => {
      const on = b.dataset.model === cur;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  const KEY_HELP = {
    gemini: 'Google AI Studio(aistudio.google.com)에서 무료 티어 키를 발급받을 수 있습니다.',
    openai: 'platform.openai.com → API keys에서 발급합니다. (ChatGPT Plus 구독과 별개)',
    claude: 'console.anthropic.com → API keys에서 발급합니다. (Claude Pro 구독과 별개)'
  };
  function setProvider(p) {
    state.apiProvider = p;
    setSeg('apiProvider', p);
    const dl = $('#modelList');
    dl.innerHTML = MODEL_LISTS[p].map(m => `<option value="${m}"></option>`).join('');
    $('#apiModel').value = MODEL_LISTS[p][0];
    if ($('#modelHelp')) $('#modelHelp').textContent = MODEL_HELP[p] || '';
    renderModelChips(p);
    $('#apiKey').value = state.keys[p] || '';
    $('#keyHelp').textContent = KEY_HELP[p];
  }
  function saveKey() {
    state.keys[state.apiProvider] = $('#apiKey').value.trim();
    scheduleSave();
  }

  function extractJson(text) {
    let t = String(text || '').trim();
    t = t.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
    const s = t.indexOf('{'), e = t.lastIndexOf('}');
    if (s === -1 || e === -1 || e <= s) throw new Error('JSON을 찾지 못했습니다.');
    return JSON.parse(t.slice(s, e + 1));
  }

  async function callGemini(model, key, prompt) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
    const r = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 16384, responseMimeType: 'application/json' }
      })
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((data.error && data.error.message) || `HTTP ${r.status}`);
    const cand = (data.candidates || [])[0];
    if (!cand) throw new Error('응답이 비어 있습니다.');
    return (cand.content && cand.content.parts || []).map(p => p.text || '').join('');
  }
  async function callOpenAI(model, key, prompt) {
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        messages: [{ role: 'system', content: '너는 중학교 과학 교사다. 요청된 JSON만 출력한다.' }, { role: 'user', content: prompt }],
        temperature: 0.7,
        response_format: { type: 'json_object' }
      })
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((data.error && data.error.message) || `HTTP ${r.status}`);
    return data.choices && data.choices[0] && data.choices[0].message.content || '';
  }
  async function callClaude(model, key, prompt) {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model, max_tokens: 16000, temperature: 0.7,
        system: '너는 대한민국 중학교 과학 교사 겸 출제 전문가다. 요청된 JSON만 출력한다.',
        messages: [{ role: 'user', content: prompt }]
      })
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((data.error && data.error.message) || `HTTP ${r.status}`);
    return (data.content || []).map(c => c.text || '').join('');
  }

  async function generate() {
    const provider = state.apiProvider;
    const model = $('#apiModel').value.trim();
    const key = $('#apiKey').value.trim();
    const status = $('#apiStatus');
    const btn = $('#btnGenerate');
    if (!key) { status.hidden = false; status.className = 'api-status is-error'; status.textContent = 'API 키를 입력하세요.'; return; }
    if (!model) { status.hidden = false; status.className = 'api-status is-error'; status.textContent = '모델 이름을 입력하세요.'; return; }
    saveKey();
    btn.disabled = true; btn.textContent = '생성 중…';
    status.hidden = false; status.className = 'api-status'; status.textContent = '문항을 생성하고 있습니다. 30초~2분 정도 걸릴 수 있어요.';
    const t0 = Date.now();
    try {
      const prompt = buildPrompt();
      const text = provider === 'gemini' ? await callGemini(model, key, prompt)
        : provider === 'openai' ? await callOpenAI(model, key, prompt)
          : await callClaude(model, key, prompt);
      const sec = ((Date.now() - t0) / 1000).toFixed(1);
      status.className = 'api-status is-ok';
      status.textContent = `생성 완료 (${sec}초). 결과를 검수합니다…`;
      $('#jsonIn').value = text.trim();
      const ok = loadExam(extractJson(text), 'AI 생성 결과');
      if (!ok) { status.className = 'api-status is-error'; status.textContent = '응답은 받았지만 JSON 형식이 맞지 않습니다. 붙여넣기 칸의 내용을 확인하세요.'; }
      else { status.textContent = `생성 완료 (${sec}초). 자동 검수 결과를 확인하세요.`; switchTab(2); }
    } catch (e) {
      status.className = 'api-status is-error';
      status.textContent = '생성 실패: ' + String(e.message || e).slice(0, 300) + (String(e.message || '').includes('Failed to fetch') ? ' — 키·모델·네트워크(회사 방화벽)를 확인하세요.' : '');
    } finally {
      btn.disabled = false; btn.textContent = '문항 생성 시작';
    }
  }

  async function testConnection() {
    const status = $('#apiStatus');
    const key = $('#apiKey').value.trim();
    const model = $('#apiModel').value.trim();
    if (!key) { status.hidden = false; status.className = 'api-status is-error'; status.textContent = 'API 키를 먼저 입력하세요.'; return; }
    status.hidden = false; status.className = 'api-status'; status.textContent = `연결 확인 중… (${state.apiProvider})`;
    try {
      const text = state.apiProvider === 'gemini' ? await callGemini(model, key, '{"ok":true}라고만 답하세요.')
        : state.apiProvider === 'openai' ? await callOpenAI(model, key, '{"ok":true}라고만 답하세요.')
          : await callClaude(model, key, '{"ok":true}라고만 답하세요.');
      status.className = 'api-status is-ok';
      status.textContent = '연결 성공 — 키가 유효합니다.';
    } catch (e) {
      status.className = 'api-status is-error';
      status.textContent = '연결 실패: ' + String(e.message || e).slice(0, 240);
    }
  }

  /* ---------------- 학교 .hwpx 양식 ---------------- */
  const b64FromU8 = (u8) => {
    let s = '';
    const chunk = 0x8000;
    for (let i = 0; i < u8.length; i += chunk) s += String.fromCharCode.apply(null, u8.subarray(i, i + chunk));
    return btoa(s);
  };
  const u8FromB64 = (b64) => {
    const bin = atob(b64);
    const u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return u8;
  };
  const templateBytes = () => (state.template ? u8FromB64(state.template.b64) : null);

  function setTplStatus(kind, html, cls) {
    const el = $(TPL_KINDS[kind].status);
    if (!el) return;
    el.hidden = false;
    el.className = 'tpl-status' + (cls ? ' ' + cls : '');
    el.innerHTML = html;
  }

  function showTemplateError(kind, err, fileName) {
    const T = window.HwpxTemplate || {};
    const code = (err && err.code) || 'corrupt';
    const msg = (T.guides && T.guides[code]) || '파일을 읽지 못했습니다.';
    const needHowto = ['hwp', 'encrypted', 'nothwpx', 'corrupt', 'damaged'].includes(code);
    setTplStatus(kind,
      `<b>${esc(fileName || '올린 파일')}</b> — ${esc(msg)}` +
      (needHowto ? `<span class="howto"><b>이렇게 해 주세요.</b> ${esc(T.howto || '')}</span>` : ''),
      'is-error'
    );
    toast('학교 양식을 읽지 못했습니다 — 안내를 확인하세요', 3600);
  }

  const TPL_DEFAULT_TEXT = {
    exam: '지금은 <b>기본 양식(주례여중)</b>으로 내보냅니다. 학교 원본 .hwpx를 올리면 그 양식 그대로 나옵니다.',
    answer: '지금은 <b>깔끔한 학교 표준 서답형 답안지</b>로 만듭니다. 학교 답안지 .hwpx를 올리면 그 구조·글꼴 그대로 나옵니다.',
    rubric: '지금은 <b>기본 채점기준표</b>로 만듭니다. 학교 채점기준표 .hwpx를 올리면 그 양식 그대로 나옵니다.'
  };

  function renderTpl(kind) {
    const K = TPL_KINDS[kind];
    const t = tplOf(kind);
    const info = $(K.info), reset = $(K.reset), badge = $(K.badge);
    if (!info) return;
    if (!t) {
      info.hidden = true; info.innerHTML = '';
      if (reset) reset.hidden = true;
      if (badge) badge.hidden = true;
      setTplStatus(kind, TPL_DEFAULT_TEXT[kind]);
      applyTemplateCss();
      return;
    }
    const i = t.info || {};
    const mm = (u) => Math.round(u * 25.4 / 7200);
    const pageW = mm((i.page && i.page.w) || 59528), pageH = mm((i.page && i.page.h) || 84188);
    const item = (k, v, cls) => `<div class="tpl-item${cls ? ' ' + cls : ''}"><dt>${k}</dt><dd>${v}</dd></div>`;
    const rows = [
      item('올린 파일', `${esc(t.name)} <span class="hint">${(t.size / 1024).toFixed(0)}KB</span>`),
      item('용지 · 단', `${pageW}×${pageH}mm · <b>${i.columns || 1}단</b>`),
      item('본문 글꼴 · 크기', `${esc(i.font || '-')} · ${i.fontPt || '-'}pt`),
      item('줄간격', `${i.lineSpacing || '-'}%`),
      item('머리 표', i.hasHeadTable ? '감지 ✓ 그대로 씁니다' : '없음', i.hasHeadTable ? 'ok' : 'no'),
      item('꼬리말', i.hasFooter ? '감지 ✓ 그대로 씁니다' : '없음', i.hasFooter ? 'ok' : 'no')
    ];
    if (kind === 'exam') rows.splice(5, 0, item('문항배점 표', i.hasPointsTable ? '감지 ✓ 숫자만 교체' : '없음', i.hasPointsTable ? 'ok' : 'no'));
    info.innerHTML = rows.join('');
    info.hidden = false;
    if (reset) reset.hidden = false;
    if (badge) badge.hidden = false;
    setTplStatus(kind, `<b>‘${esc(t.name)}’</b> 양식을 적용했습니다. 이제 <b>${K.label} 내보내기</b>가 이 학교 양식 그대로 나갑니다.` +
      (t.persisted === false ? '<span class="howto">저장 공간이 부족해 이번 화면에서만 유지됩니다. 새로고침하면 다시 올려 주세요.</span>' : ''), 'is-ok');
    applyTemplateCss();
  }

  const renderTemplate = () => renderTpl('exam');

  function activeTpl() {
    if (state.doc === 'map') return null;   // 분류표는 학교 양식이 없으므로 항상 기본(가운데)
    if (state.doc === 'answer') return state.tplAnswer || state.template;
    if (state.doc === 'rubric') return state.tplRubric || state.template;
    return state.template;
  }

  function applyTemplateCss() {
    const root = document.documentElement;
    const t = activeTpl();
    const vars = ['--tpl-font', '--tpl-body-size', '--tpl-line-height', '--tpl-title-size',
      '--tpl-pad-t', '--tpl-pad-r', '--tpl-pad-b', '--tpl-pad-l'];
    if (!t || !t.info) { vars.forEach(v => root.style.removeProperty(v)); return; }
    const i = t.info;
    const mm = (u) => (u * 25.4 / 7200).toFixed(1) + 'mm';
    const m = i.margins || {};
    root.style.setProperty('--tpl-font', `"${String(i.font || '').replace(/"/g, '')}", var(--paper-font)`);
    root.style.setProperty('--tpl-body-size', `${i.fontPt || 10}pt`);
    root.style.setProperty('--tpl-line-height', String(Math.max(1, (i.lineSpacing || 150) / 100)).slice(0, 5));
    root.style.setProperty('--tpl-title-size', `${i.titlePt || Math.max(i.fontPt || 10, 14)}pt`);
    root.style.setProperty('--tpl-pad-t', mm((m.t || 4535) + (m.header || 4252)));
    root.style.setProperty('--tpl-pad-b', mm((m.b || 4535) + (m.footer || 4252)));
    root.style.setProperty('--tpl-pad-l', mm(m.l || 4535));
    root.style.setProperty('--tpl-pad-r', mm(m.r || 4535));
  }

  function persistTpl(kind) {
    const K = TPL_KINDS[kind];
    const t = tplOf(kind);
    if (!t) return;
    try {
      localStorage.setItem(K.ls, JSON.stringify(t));
      t.persisted = true;
    } catch (e) {
      t.persisted = false;   // 용량 초과 → 이번 화면에서만 유지
      try { localStorage.removeItem(K.ls); } catch (_) { /* ignore */ }
    }
  }

  async function restoreTpl(kind) {
    const K = TPL_KINDS[kind];
    let raw = null;
    try { raw = localStorage.getItem(K.ls); } catch (e) { raw = null; }
    if (!raw) { renderTpl(kind); return; }
    try {
      const t = JSON.parse(raw);
      if (!t || !t.b64) throw new Error('empty');
      const bytes = u8FromB64(t.b64);
      const info = await window.HwpxTemplate.inspect(bytes, t.name);
      state[K.key] = { name: t.name || info.fileName, size: bytes.length, b64: t.b64, info, persisted: true };
    } catch (e) {
      state[K.key] = null;
      try { localStorage.removeItem(K.ls); } catch (_) { /* ignore */ }
    }
    renderTpl(kind);
    if (state.exam) renderPreview();
  }
  const restoreTemplate = () => restoreTpl('exam');

  async function pickTplFile(kind, file) {
    const K = TPL_KINDS[kind];
    if (!file) return;
    setTplStatus(kind, `<b>‘${esc(file.name)}’</b> 양식을 읽는 중…`, 'is-busy');
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      const info = await window.HwpxTemplate.inspect(buf, file.name);
      state[K.key] = { name: file.name, size: buf.length, b64: b64FromU8(buf), info };
      persistTpl(kind);
      renderTpl(kind);
      renderPreview();
      toast('학교 양식을 적용했습니다 — 내보내기에 그대로 반영됩니다');
    } catch (e) {
      state[K.key] = null;
      try { localStorage.removeItem(K.ls); } catch (_) { /* ignore */ }
      renderTpl(kind);
      showTemplateError(kind, e, file.name);
    }
  }

  function resetTpl(kind) {
    const K = TPL_KINDS[kind];
    state[K.key] = null;
    try { localStorage.removeItem(K.ls); } catch (e) { /* ignore */ }
    renderTpl(kind);
    renderPreview();
    toast('기본 양식으로 돌아왔습니다');
  }

  /* ---------------- HWPX ---------------- */
  async function exportHwpx(kind, btn) {
    if (!state.exam) { toast('먼저 시험지를 불러오세요'); return; }
    const st = $('#hwStatus');
    const tpl = kind === 'map' ? null : tplOf(kind);
    btn.disabled = true;
    const oldLabel = btn.textContent;
    btn.textContent = '생성 중…';
    st.hidden = false; st.className = 'hw-status'; st.textContent = `${DOC_LABEL[kind]} 한글(.hwpx) 파일을 만들고 있습니다…`;
    try {
      const blob = await buildDocBlob(kind);
      download(blob, fileName('hwpx', kind));
      const warns = Array.isArray(blob.warnings) ? blob.warnings : [];
      st.className = warns.length ? 'hw-status is-warn' : 'hw-status';
      st.textContent = (tpl
        ? `학교 양식 ‘${tpl.name}’ 그대로 내려받았습니다 (${(blob.size / 1024).toFixed(0)} KB).`
        : `${DOC_LABEL[kind]} .hwpx를 내려받았습니다 (${(blob.size / 1024).toFixed(0)} KB). 한글에서 열어 확인하세요.`)
        + (warns.length ? ` · 확인할 것: ${warns.join(' / ')}` : '');
      toast(`${DOC_LABEL[kind]} .hwpx 다운로드 완료` + (warns.length ? ` · 확인 ${warns.length}건` : ''));
    } catch (e) {
      st.className = 'hw-status is-error';
      st.textContent = 'HWPX 생성 실패: ' + (e && e.message ? e.message : e);
    } finally {
      btn.disabled = false; btn.textContent = oldLabel;
    }
  }

  /* ================= 결재 4종 문서 미리보기 ================= */
  function docPaperClass() {
    const tpl = state.doc === 'answer' ? (state.tplAnswer || null)
      : state.doc === 'rubric' ? (state.tplRubric || null)
        : state.doc === 'map' ? null : state.template;
    return 'paper' + (tpl ? ' use-tpl' : '');
  }

  /* 한 단 문서(답안지·채점기준표·분류표) — 숨김 용지에서 높이를 재어 쪽을 나눈다 */
  function paginateSingle(area, headEls, blocks) {
    const scaleWrap = document.createElement('div');
    scaleWrap.className = 'paper-scale';
    area.appendChild(scaleWrap);

    const meas = document.createElement('div');
    meas.className = docPaperClass();
    Object.assign(meas.style, { position: 'fixed', left: '-30000px', top: '0', visibility: 'hidden', margin: '0' });
    document.body.appendChild(meas);
    headEls.forEach(el => meas.appendChild(el));
    const body = document.createElement('div');
    body.className = 'doc-body';
    meas.appendChild(body);
    blocks.forEach(b => body.appendChild(b.el));

    const box = meas.getBoundingClientRect();
    const cs = getComputedStyle(meas);
    const padT = parseFloat(cs.paddingTop), padB = parseFloat(cs.paddingBottom);
    const contentH = box.height - padT - padB;
    const headH = headEls.reduce((s, el) => s + el.getBoundingClientRect().height + 3, 0);
    const heights = blocks.map(b => b.el.getBoundingClientRect().height + (parseFloat(getComputedStyle(b.el).marginBottom) || 0));
    blocks.forEach(b => b.el.remove());
    document.body.removeChild(meas);

    const pages = [];
    let cur = [], used = 0, cap = contentH - headH - 8;
    blocks.forEach((b, i) => {
      const h = heights[i];
      if (cur.length && used + h > cap) { pages.push(cur); cur = []; used = 0; cap = contentH; }
      cur.push(b.el);
      used += h;
    });
    if (cur.length || !pages.length) pages.push(cur);

    pages.forEach((els, pi) => {
      const paper = document.createElement('div');
      paper.className = meas.className;
      if (pi === 0) headEls.forEach(el => paper.appendChild(el));
      const b = document.createElement('div');
      b.className = 'doc-body';
      els.forEach(el => b.appendChild(el));
      paper.appendChild(b);
      scaleWrap.appendChild(paper);
    });
    applyFit();
    return pages.length;
  }

  function buildDocHead(exam) {
    return [buildExamHead(exam)];
  }

  /* ================= 서답형 답안지 — 시안 C =================
     A4 세로 · 3열 표(문항 | 답안 작성란 | 득점)만 · 발문 없음
     줄 높이·여백·글자를 단계별로 조여 2쪽(양면 1장) 안에 넣는다. */
  const AS_LEVELS = [
    { line: '7.2mm', pad: '1.1mm 1.8mm', fs: '9.8pt', sub: '8.4pt', set: '10pt', head: '9.2pt', gap: '1.1mm' },
    { line: '6.6mm', pad: '1.05mm 1.7mm', fs: '9.6pt', sub: '8.2pt', set: '9.8pt', head: '9pt', gap: '1mm' },
    { line: '6mm', pad: '1mm 1.6mm', fs: '9.4pt', sub: '8pt', set: '9.6pt', head: '9pt', gap: '.9mm' },
    { line: '5.5mm', pad: '.95mm 1.5mm', fs: '9.2pt', sub: '7.8pt', set: '9.4pt', head: '8.8pt', gap: '.8mm' },
    { line: '5mm', pad: '.95mm 1.5mm', fs: '9pt', sub: '7.6pt', set: '9.2pt', head: '8.6pt', gap: '.7mm' },
    { line: '4.6mm', pad: '.85mm 1.4mm', fs: '8.8pt', sub: '7.4pt', set: '9pt', head: '8.4pt', gap: '.6mm' },
    { line: '4.2mm', pad: '.8mm 1.3mm', fs: '8.6pt', sub: '7.2pt', set: '8.8pt', head: '8.2pt', gap: '.5mm' },
    { line: '3.9mm', pad: '.7mm 1.2mm', fs: '8.4pt', sub: '7pt', set: '8.6pt', head: '8pt', gap: '.4mm' }
  ];

  const MM = (v) => v * 96 / 25.4;   /* mm → px (미리보기 용지 좌표) */

  function answerTotal(exam) {
    return (exam.items || []).filter(it => it.type === 'essay')
      .reduce((s, it) => s + (Number(it.points) || 0), 0);
  }

  function applyAsStyle(el, lv) {
    el.style.setProperty('--as-line', lv.line);
    el.style.setProperty('--as-pad', lv.pad);
    el.style.setProperty('--as-fs', lv.fs);
    el.style.setProperty('--as-sub', lv.sub);
    el.style.setProperty('--as-set', lv.set);
    el.style.setProperty('--as-head', lv.head);
    el.style.setProperty('--as-gap', lv.gap);
  }

  function buildAnswerTitle() {
    const el = document.createElement('div');
    el.className = 'doc-title as-title';
    el.textContent = '서답형 답안지';
    return el;
  }

  /* 학번 | (빈칸) | 이름 | (빈칸) | 총점 | / 서답형 만점 */
  function buildIdTable(exam) {
    const t = document.createElement('table');
    t.className = 'as-id';
    const total = exam ? answerTotal(exam) : 0;
    t.innerHTML = `<colgroup><col style="width:11%"><col style="width:30%"><col style="width:11%"><col style="width:30%"><col style="width:8%"><col style="width:10%"></colgroup>
      <tr><th>학번</th><td></td><th>이름</th><td></td><th>총점</th><td class="as-total">/ ${esc(fmtPts(total))}점</td></tr>`;
    return t;
  }

  /* 세트 = [세트 머리행, 소문항 행...] — 쪽을 넘길 때 세트가 쪼개지지 않게 묶는다 */
  function answerGroups(exam) {
    const items = (exam.items || []).filter(it => it.type === 'essay');
    return items.map(it => {
      const rows = [{ kind: 'set', text: `[서답형 ${it.no}] (${fmtPts(it.points)}점)` }];
      const parts = it.parts || [];
      if (!parts.length) {
        rows.push({ kind: 'part', no: String(it.no), pts: it.points, slots: [{ label: '풀이과정', lines: 5 }] });
      } else {
        parts.forEach((part, pi) => rows.push({
          kind: 'part',
          no: part.label || `${it.no}-${pi + 1}`,
          pts: part.points,
          slots: SEM.slotLines(part)
        }));
      }
      return rows;
    });
  }

  function asSlotsHtml(slots) {
    return slots.map(s => {
      const n = Math.max(1, s.lines);
      let out = `<div class="as-line as-line-lbl"><span class="as-lbl">• ${esc(s.label)} :</span></div>`;
      for (let i = 1; i < n; i++) out += '<div class="as-line"></div>';
      return `<div class="as-slot">${out}</div>`;
    }).join('');
  }

  function asRowsHtml(rows) {
    return rows.map(r => (r.kind === 'set'
      ? `<tr class="as-setrow"><td colspan="3">${esc(r.text)}</td></tr>`
      : `<tr class="as-row"><td class="as-no">${esc(r.no)}${r.pts != null && r.pts !== '' ? `<span class="as-pt-sub">(${esc(fmtPts(r.pts))}점)</span>` : ''}</td><td class="as-ans">${asSlotsHtml(r.slots)}</td><td class="as-score">/ ${r.pts != null && r.pts !== '' ? esc(fmtPts(r.pts)) : ''}</td></tr>`
    )).join('');
  }

  function asTable(rows) {
    const t = document.createElement('table');
    t.className = 'as-table';
    t.innerHTML = `<colgroup><col class="as-c-no"><col class="as-c-ans"><col class="as-c-pt"></colgroup>
      <thead><tr><th>문항</th><th>답안 작성란</th><th>득점</th></tr></thead>
      <tbody>${asRowsHtml(rows)}</tbody>`;
    return t;
  }

  function asHeadEls(exam) {
    return buildDocHead(exam).concat([buildAnswerTitle(), buildIdTable(exam)]);
  }

  /* 쪽 나누기 — 세트 단위로 넘기고, 한 세트가 한 쪽보다 크면 행 단위로 자른다 */
  function layoutAnswer(exam, groups, lv) {
    const rows = [].concat(...groups);
    const groupOf = [];
    groups.forEach((g, gi) => g.forEach(() => groupOf.push(gi)));

    const meas = document.createElement('div');
    meas.className = docPaperClass();
    Object.assign(meas.style, { position: 'fixed', left: '-30000px', top: '0', visibility: 'hidden', margin: '0' });
    applyAsStyle(meas, lv);
    document.body.appendChild(meas);

    const headBox = document.createElement('div');
    headBox.className = 'as-head';
    asHeadEls(exam).forEach(el => headBox.appendChild(el));
    meas.appendChild(headBox);
    const body = document.createElement('div');
    body.className = 'doc-body';
    const table = asTable(rows);
    body.appendChild(table);
    meas.appendChild(body);

    const box = meas.getBoundingClientRect();
    const cs = getComputedStyle(meas);
    const padT = parseFloat(cs.paddingTop), padB = parseFloat(cs.paddingBottom);
    const headH = headBox.getBoundingClientRect().height;
    const theadH = table.tHead ? table.tHead.getBoundingClientRect().height : 0;
    const rowHs = Array.from(table.tBodies[0].rows).map(r => r.getBoundingClientRect().height);
    meas.remove();

    const contentH = box.height - padT - padB - MM(6);   /* 꼬리말 자리 */
    const cap1 = contentH - headH - theadH - MM(1);
    const capN = contentH - theadH - MM(1);

    const pages = [];
    let cur = [], used = 0, cap = cap1, i = 0;
    while (i < rowHs.length) {
      const g = groupOf[i];
      let j = i, groupH = 0;
      while (j < rowHs.length && groupOf[j] === g) { groupH += rowHs[j]; j++; }
      if (used + groupH <= cap) {
        for (let k = i; k < j; k++) cur.push(rows[k]);
        used += groupH; i = j; continue;
      }
      if (!cur.length) {          /* 세트 하나가 한 쪽보다 큼 → 행 단위로 채운다 */
        let k = i;
        while (k < j && used + rowHs[k] <= cap) { cur.push(rows[k]); used += rowHs[k]; k++; }
        if (k === i) { cur.push(rows[i]); used += rowHs[i]; k = i + 1; }
        i = k;
      }
      pages.push(cur); cur = []; used = 0; cap = capN;
    }
    if (cur.length) pages.push(cur);
    return pages;
  }

  function renderAnswerPreview(area) {
    const exam = state.exam;
    const groups = answerGroups(exam);
    if (!groups.length) {
      const d = document.createElement('div');
      d.className = 'empty empty-paper';
      d.innerHTML = '<strong>서답형 문항이 없습니다</strong><p>설계에서 서답형 세트를 넣으면 이곳에 답안 칸이 만들어집니다.</p>';
      area.appendChild(d);
      return;
    }
    let pages = null, lv = AS_LEVELS[0];
    AS_LEVELS.some(cand => {
      pages = layoutAnswer(exam, groups, cand);
      lv = cand;
      return pages.length <= 2;
    });
    const scaleWrap = document.createElement('div');
    scaleWrap.className = 'paper-scale';
    area.appendChild(scaleWrap);
    pages.forEach((rows, pi) => {
      const paper = document.createElement('div');
      paper.className = docPaperClass();
      applyAsStyle(paper, lv);
      if (pi === 0) {
        const headBox = document.createElement('div');
        headBox.className = 'as-head';
        asHeadEls(exam).forEach(el => headBox.appendChild(el));
        paper.appendChild(headBox);
      }
      const b = document.createElement('div');
      b.className = 'doc-body';
      b.appendChild(asTable(rows));
      paper.appendChild(b);
      scaleWrap.appendChild(paper);
    });
    applyFit();
  }

  /* 표 칸 — 줄바꿈은 <br>로(채점기준의 요소별 줄) */
  const fmtCell = (v) => {
    const t = String(v == null ? '' : v).trim();
    if (!t) return '<span class="cell-empty">—</span>';
    return esc(t).replace(/\n/g, '<br>');
  };
  const fmtRubricCell = (v) => {
    const t = String(v == null ? '' : v).trim();
    if (!t) return '<span class="cell-empty">—</span>';
    return esc(t).replace(/\n/g, '<br>');
  };

  function rubricBlocks(exam) {
    const blocks = [];
    const essays = (exam.items || []).filter(i => i.type === 'essay');
    const choices = (exam.items || []).filter(i => i.type === 'choice');
    const note = document.createElement('p');
    note.className = 'rub-note';
    note.textContent = '※ 소문항 배점의 합이 문항 배점과 같도록 하였고, 인정 정답과 감점·오답 기준을 함께 적었습니다.';
    blocks.push({ el: note });
    if (essays.length) {
      const HEAD = '<colgroup><col style="width:7%"><col style="width:8%"><col style="width:15%"><col style="width:5%"><col style="width:34%"><col style="width:13%"><col style="width:18%"></colgroup>\n        <tr><th>문항</th><th>소문항</th><th>정답</th><th>배점</th><th>채점기준 (요소별 배점)</th><th>인정 정답</th><th>감점·오답 기준</th></tr>';
      essays.forEach(it => {
        const t = document.createElement('table');
        t.className = 'rub-table';
        let html = HEAD;
        const parts = it.parts || [];
        if (!parts.length) {
          html += `<tr><td><b>${esc(it.no)}</b> <span class="hint">(${esc(fmtPts(it.points))}점)</span></td><td>—</td><td>—</td><td>${esc(fmtPts(it.points))}</td><td>${fmtCell(it.wrongNote)}</td><td>—</td><td>—</td></tr>`;
        } else {
          parts.forEach((p, i) => {
            html += `<tr><td>${i === 0 ? `<b>${esc(it.no)}</b> <span class="hint">(${esc(fmtPts(it.points))}점)</span>` : ''}</td>
              <td>${esc(p.label || '')}</td>
              <td>${fmtCell(p.answer)}</td>
              <td>${esc(p.points != null && p.points !== '' ? fmtPts(p.points) : '')}</td>
              <td>${fmtRubricCell(p.rubric)}</td>
              <td>${fmtCell((p.acceptedAnswers || []).join(' / '))}</td>
              <td>${fmtCell(p.deductionRules)}</td></tr>`;
          });
        }
        t.innerHTML = html;
        blocks.push({ el: t });
      });
    }
    if (choices.length) {
      const t2 = document.createElement('table');
      t2.className = 'rub-table';
      let html = `<colgroup><col style="width:9%"><col style="width:9%"><col style="width:6%"><col style="width:41%"><col style="width:35%"></colgroup>
        <tr><th>문항</th><th>정답</th><th>배점</th><th>해설</th><th>오답풀이</th></tr>`;
      choices.forEach(c => {
        html += `<tr><td><b>${esc(c.no)}</b></td><td>${esc('①②③④⑤'[(Number(c.answer) || 1) - 1] || '')}</td><td>${esc(fmtPts(c.points))}</td><td>${fmtCell(c.explanation)}</td><td>${fmtCell(c.wrongNote)}</td></tr>`;
      });
      t2.innerHTML = html;
      blocks.push({ el: t2 });
    }
    return blocks;
  }

  function buildDocTitle(text) {
    const el = document.createElement('div');
    el.className = 'doc-title';
    el.textContent = text;
    return el;
  }

  function renderRubricPreview(area) {
    paginateSingle(area, buildDocHead(state.exam).concat([buildDocTitle('정답 및 채점기준표')]), rubricBlocks(state.exam));
  }

  function mapTableRows(exam) {
    const rows = [['문항번호', '성취기준', '평가요소', '난이도', '문항유형', '배점', '정답']];
    (exam.items || []).forEach(it => {
      rows.push([
        String(it.no), it.standard || '',
        SEM.evalElementOf(it, (it.parts || [])[0]), it.difficulty || '중',
        it.type === 'choice' ? '선택형' : '서답형', Number(it.points) || 0, SEM.answerTextOf(it)
      ]);
    });
    const total = (exam.items || []).reduce((s, it) => s + (Number(it.points) || 0), 0);
    rows.push(['합계', '', '', '', '', total, '']);
    return rows;
  }

  function renderMapPreview(area) {
    const rows = mapTableRows(state.exam);
    const t = document.createElement('table');
    t.className = 'map-doc-table';
    let html = `<colgroup><col style="width:11%"><col style="width:19%"><col style="width:15%"><col style="width:10%"><col style="width:13%"><col style="width:9%"><col style="width:23%"></colgroup><tr>`;
    rows[0].forEach(h => { html += `<th>${esc(h)}</th>`; });
    html += '</tr>';
    rows.slice(1).forEach((r, ri) => {
      const total = ri === rows.length - 2;
      html += `<tr${total ? ' class="is-total"' : ''}>` + r.map((v, ci) => `<td${ci === 0 ? ' class="c"' : ''}>${esc(v)}</td>`).join('') + '</tr>';
    });
    t.innerHTML = html;
    paginateSingle(area, buildDocHead(state.exam).concat([buildDocTitle('이원목적분류표')]), [{ el: t }]);
  }

  function renderPreview() {
    const area = $('#paperArea');
    if (!state.exam) {
      area.innerHTML = `<div class="empty empty-paper"><strong>시험지가 없습니다</strong>
        <p>2단계에서 샘플을 불러오면 이곳에 학교 양식 시험지가 나타납니다.</p>
        <button class="btn btn-soft" id="btnSample3" type="button">샘플 불러오기</button></div>`;
      const b = $('#btnSample3'); if (b) b.onclick = loadSample;
      return;
    }
    area.innerHTML = '';
    if (state.doc === 'answer') return renderAnswerPreview(area);
    if (state.doc === 'rubric') return renderRubricPreview(area);
    if (state.doc === 'map') return renderMapPreview(area);
    return renderExamPaper(area);
  }

  function setDoc(doc) {
    state.doc = ['exam', 'answer', 'rubric', 'map'].includes(doc) ? doc : 'exam';
    $$('#docSwitch button').forEach(b => b.classList.toggle('is-on', b.dataset.doc === state.doc));
    const vm = $('#viewMode'); if (vm) vm.hidden = state.doc !== 'exam';
    const bm = $('#blankModeWrap'); if (bm) bm.hidden = state.doc !== 'exam';
    const x = $('#btnXlsx'); if (x) x.hidden = state.doc !== 'map';
    const cv = $('#btnCsv'); if (cv) cv.hidden = state.doc !== 'map';
    applyTemplateCss();
    renderPreview();
  }

  /* ================= 결재 문서 내보내기 ================= */
  const DOC_LABEL = { exam: '시험지', answer: '서답형답안지', rubric: '채점기준표', map: '이원목적분류표' };
  function fileName(ext, doc) {
    const m = state.exam ? state.exam.meta : state.bp.meta;
    const safe = (s) => String(s || '').replace(/[\\/:*?"<>|\s]+/g, '_');
    return `${m.year}학년도_${m.grade}학년_${m.semester}학기_${m.examName}_${m.subject}_${DOC_LABEL[doc || 'exam']}.${ext}`;
  }
  const TPL_KINDS = {
    exam: { key: 'template', ls: LS_TPL, file: '#tplFile', status: '#tplStatus', info: '#tplInfo', badge: '#tplBadge', reset: '#btnTplReset', label: '시험지' },
    answer: { key: 'tplAnswer', ls: LS_TPL_ANS, file: '#tplFileAns', status: '#tplStatusAns', info: '#tplInfoAns', badge: '#tplBadgeAns', reset: '#btnTplAnsReset', label: '서답형 답안지' },
    rubric: { key: 'tplRubric', ls: LS_TPL_RUB, file: '#tplFileRub', status: '#tplStatusRub', info: '#tplInfoRub', badge: '#tplBadgeRub', reset: '#btnTplRubReset', label: '채점기준표' }
  };
  const tplOf = (kind) => {
    const K = TPL_KINDS[kind] || TPL_KINDS.exam;
    return state[K.key];
  };
  const tplBytes = (kind) => {
    const t = tplOf(kind);
    return t ? u8FromB64(t.b64) : null;
  };

  async function buildDocBlob(kind) {
    const opts = { includeKey: true, blankMode: state.blankMode };
    const bytes = kind === 'map' ? null : tplBytes(kind);
    if (bytes) opts.templateBytes = bytes;
    return window.buildDoc(kind, state.exam, opts);
  }

  function mapTableRowsForXlsx(exam) {
    const rows = mapTableRows(exam);
    const m = exam.meta;
    const title = `${m.year}학년도 ${m.grade}학년 ${m.semester}학기 ${m.examName} (${m.subject}) 이원목적분류표`;
    return [[title], rows[0], ...rows.slice(1)];
  }

  async function exportXlsx() {
    if (!state.exam) { toast('먼저 시험지를 불러오세요'); return; }
    try {
      const rows = mapTableRowsForXlsx(state.exam);
      const blob = await window.buildXlsxBlob([{
        name: '이원목적분류표', rows, widths: [10, 16, 14, 8, 10, 7, 18],
        titleRows: 1, merges: ['A1:G1']
      }]);
      download(blob, fileName('xlsx', 'map'));
      toast('이원목적분류표 엑셀(.xlsx) 내려받음');
    } catch (e) {
      toast('엑셀 생성 실패: ' + (e && e.message ? e.message : e), 3200);
    }
  }

  function exportCsv() {
    if (!state.exam) { toast('먼저 시험지를 불러오세요'); return; }
    const rows = mapTableRows(state.exam);
    const csv = '\uFEFF' + rows.map(r => r.map(v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    download(new Blob([csv], { type: 'text/csv;charset=utf-8' }), fileName('csv', 'map'));
    toast('이원목적분류표 CSV(UTF-8) 내려받음');
  }

  async function exportZip() {
    if (!state.exam) { toast('먼저 시험지를 불러오세요'); return; }
    const btn = $('#btnZip'), st = $('#hwStatus');
    const old = btn.textContent;
    btn.disabled = true; btn.textContent = '묶는 중…';
    st.hidden = false; st.className = 'hw-status';
    try {
      const zip = new JSZip();
      for (const kind of ['exam', 'answer', 'rubric', 'map']) {
        st.textContent = `${DOC_LABEL[kind]} 문서를 만들고 있습니다…`;
        const blob = await buildDocBlob(kind);
        zip.file(fileName('hwpx', kind), blob);
      }
      st.textContent = '이원목적분류표 엑셀을 만들고 있습니다…';
      const xrows = mapTableRowsForXlsx(state.exam);
      const xblob = await window.buildXlsxBlob([{
        name: '이원목적분류표', rows: xrows, widths: [10, 16, 14, 8, 10, 7, 18],
        titleRows: 1, merges: ['A1:G1']
      }]);
      zip.file(fileName('xlsx', 'map'), xblob);
      st.textContent = '압축 파일을 만들고 있습니다…';
      const out = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
      const m = state.exam.meta;
      download(out, `${m.year}학년도_${m.grade}학년_${m.semester}학기_${m.examName}_${m.subject}_결재4종세트.zip`);
      st.className = 'hw-status';
      st.textContent = `결재 4종 세트를 내려받았습니다 (${(out.size / 1024).toFixed(0)} KB) — ① 시험지 ② 서답형 답안지 ③ 정답 및 채점기준표 ④ 이원목적분류표(.hwpx + .xlsx)`;
      toast('결재 4종 세트 다운로드 완료');
    } catch (e) {
      st.className = 'hw-status is-error';
      st.textContent = '4종 세트 생성 실패: ' + (e && e.message ? e.message : e);
    } finally {
      btn.disabled = false; btn.textContent = old;
    }
  }

  /* ================= 문항 편집기 ================= */
  const DIFFS = ['상', '중', '하'];

  function selOpts(list, cur) {
    return list.map(v => `<option value="${esc(v)}"${String(v) === String(cur) ? ' selected' : ''}>${esc(v)}</option>`).join('');
  }

  function itemEditorHtml(it, idx) {
    const isC = it.type === 'choice';
    let body = `<div class="ie-grid">
      <label>성취기준<input class="ie-in" data-idx="${idx}" data-path="standard" value="${esc(it.standard || '')}" placeholder="9과05-01"></label>
      <label>난이도<select class="ie-in" data-idx="${idx}" data-path="difficulty">${selOpts(DIFFS, it.difficulty || '중')}</select></label>
      <label>평가요소<select class="ie-in" data-idx="${idx}" data-path="evalElement">${selOpts(['', '지식·이해', '적용'], it.evalElement || '')}</select></label>
      <label>출제의도<input class="ie-in" data-idx="${idx}" data-path="intent" value="${esc(it.intent || '')}"></label>
    </div>
    <label>발문<textarea class="ie-in" data-idx="${idx}" data-path="stem" rows="2">${esc(it.stem || '')}</textarea></label>`;

    if (isC) {
      body += `<div class="ie-choices">` + (it.choices || []).map((c, i) =>
        `<label class="ie-choice"><span>${'①②③④⑤'[i] || ''}</span><input class="ie-in" data-idx="${idx}" data-path="choices.${i}" value="${esc(c)}"></label>`).join('') + `</div>
      <div class="ie-grid">
        <label>정답<select class="ie-in" data-idx="${idx}" data-path="answer" data-kind="num">${[1, 2, 3, 4, 5].map(v => `<option value="${v}"${Number(it.answer) === v ? ' selected' : ''}>${'①②③④⑤'[v - 1]}</option>`).join('')}</select></label>
        <label>배점<input class="ie-in" type="number" data-idx="${idx}" data-path="points" data-kind="num" value="${esc(it.points)}"></label>
      </div>
      <label>해설<input class="ie-in" data-idx="${idx}" data-path="explanation" value="${esc(it.explanation || '')}"></label>
      <label>오답풀이<input class="ie-in" data-idx="${idx}" data-path="wrongNote" value="${esc(it.wrongNote || '')}"></label>`;
    } else {
      body += `<div class="ie-grid"><label>배점<input class="ie-in" type="number" data-idx="${idx}" data-path="points" data-kind="num" value="${esc(it.points)}"></label></div>`;
      body += (it.parts || []).map((p, pi) => `<div class="ie-part" data-idx="${idx}" data-part="${pi}">
        <div class="ie-part-head"><b>${esc(p.label)}</b><button type="button" class="link-btn ie-del" data-act="del-part" data-idx="${idx}" data-part="${pi}">삭제</button></div>
        <label>소문항 질문<textarea class="ie-in" data-idx="${idx}" data-path="parts.${pi}.question" rows="2">${esc(p.question || '')}</textarea></label>
        <div class="ie-grid">
          <label>답안칸 (쉼표로 구분)<input class="ie-in" data-idx="${idx}" data-path="parts.${pi}.blanks" data-kind="blanks" value="${esc(SEM.blanksOf(p).join(', '))}" placeholder="힘 (N), 풀이과정"></label>
          <label>필기 줄 (1~10)<input class="ie-in" type="number" min="1" max="10" data-idx="${idx}" data-path="parts.${pi}.blankLines" data-kind="num" value="${p.blankLines != null ? p.blankLines : ''}" placeholder="자동 ${SEM.blankLinesOf(p)}"></label>
          <label>배점<input class="ie-in" type="number" data-idx="${idx}" data-path="parts.${pi}.points" data-kind="num" value="${p.points != null ? p.points : ''}"></label>
        </div>
        <label>정답<input class="ie-in" data-idx="${idx}" data-path="parts.${pi}.answer" value="${esc(p.answer || '')}"></label>
        <label>채점기준 (상/중/하)<textarea class="ie-in" data-idx="${idx}" data-path="parts.${pi}.rubric" rows="2">${esc(p.rubric || '')}</textarea></label>
        <div class="ie-grid">
          <label>인정 정답 (쉼표)<input class="ie-in" data-idx="${idx}" data-path="parts.${pi}.acceptedAnswers" data-kind="list" value="${esc((p.acceptedAnswers || []).join(', '))}"></label>
          <label>감점·오답 기준<input class="ie-in" data-idx="${idx}" data-path="parts.${pi}.deductionRules" value="${esc(p.deductionRules || '')}"></label>
        </div>
      </div>`).join('');
      body += `<button type="button" class="btn btn-ghost btn-sm ie-add" data-act="add-part" data-idx="${idx}">+ 소문항 추가</button>`;
    }

    const figInfo = it.diagram ? svgInfo(it.diagram) : null;
    body += `<div class="ie-figure">
      <div class="ie-figure-head"><b>그림</b><span class="hint">${it.diagram ? (figInfo.ok ? 'SVG 정상' : 'SVG 문제: ' + esc(figInfo.reason)) : '없음'}</span></div>
      <textarea class="ie-in ie-svg" data-idx="${idx}" data-path="diagram" rows="3" placeholder="<svg viewBox=&quot;0 0 380 140&quot;>…</svg> — 비워 두면 그림 없음">${esc(it.diagram || '')}</textarea>
      <div class="btn-row" style="margin-top:6px">
        <button type="button" class="btn btn-soft btn-sm" data-act="clipart" data-idx="${idx}">📎 클립아트 넣기</button>
        <button type="button" class="btn btn-ghost btn-sm" data-act="clear-diagram" data-idx="${idx}">그림 지우기</button>
      </div>
    </div>
    <div class="ie-actions"><button type="button" class="btn btn-soft btn-sm" data-act="refine" data-idx="${idx}">🤖 이 문항만 다듬기</button></div>`;

    const tag = isC ? '객관식' : '서답형';
    return `<details class="item-editor" data-idx="${idx}">
      <summary><span class="ie-no">${esc(it.no)}</span><span class="ie-tag ${isC ? 'is-choice' : ''}">${tag}</span><span class="ie-stem">${esc(String(it.stem || '').slice(0, 60))}</span><span class="ie-pts">${esc(fmtPts(it.points))}점</span></summary>
      <div class="ie-body">${body}</div>
    </details>`;
  }

  function renderItemEditor() {
    const box = $('#itemEditor');
    if (!box) return;
    if (!state.exam) {
      box.innerHTML = `<div class="empty" style="padding:14px"><strong>편집할 문항이 없습니다</strong><p>샘플을 불러오거나 생성 결과를 넣으면 문항별로 고칠 수 있습니다.</p></div>`;
      return;
    }
    box.innerHTML = state.exam.items.map((it, i) => itemEditorHtml(it, i)).join('');
    $$('#itemEditor details').forEach(d => { if (state.openItems['i' + d.dataset.idx]) d.open = true; });
    $$('#itemEditor details').forEach(d => d.addEventListener('toggle', () => {
      state.openItems['i' + d.dataset.idx] = d.open;
    }));
    const badge = $('#editorBadge');
    if (badge) badge.textContent = `${state.exam.items.length}문항`;
  }

  const normPath = (raw) => {
    if (raw == null) return null;
    const s = String(raw).trim();
    if (!s) return null;
    return /^\d+(\.\d+)?$/.test(s) ? Number(s) : s;
  };

  let editorTimer = null;
  function onEditorInput(e) {
    const el = e.target.closest ? e.target.closest('.ie-in') : e.target;
    if (!el || !state.exam) return;
    const idx = Number(el.dataset.idx);
    const it = state.exam.items[idx];
    if (!it) return;
    const path = el.dataset.path;
    const kind = el.dataset.kind;
    let val = el.value;
    const segs = path.split('.');
    let obj = it;
    for (let i = 0; i < segs.length - 1; i++) obj = obj[segs[i]];
    const leaf = segs[segs.length - 1];
    if (kind === 'blanks') {
      obj[leaf] = String(val).split(/[,，]/).map(s => s.trim()).filter(Boolean);
      if (!obj[leaf].length) obj[leaf] = ['풀이과정'];
    } else if (kind === 'list') {
      obj[leaf] = String(val).split(/[,，;]/).map(s => s.trim()).filter(Boolean);
    } else if (kind === 'num') {
      const n = normPath(val);
      if (leaf === 'blankLines') obj[leaf] = n == null ? null : Math.max(1, Math.min(10, Math.round(Number(n))));
      else obj[leaf] = n == null ? (leaf === 'answer' ? 0 : null) : Number(n);
    } else {
      obj[leaf] = val;
    }
    const details = el.closest('details');
    if (details && (path === 'stem' || path === 'points')) {
      const s = details.querySelector('summary .ie-stem');
      if (s) s.textContent = String(it.stem || '').slice(0, 60);
      const p = details.querySelector('summary .ie-pts');
      if (p) p.textContent = fmtPts(it.points) + '점';
    }
    clearTimeout(editorTimer);
    editorTimer = setTimeout(() => {
      state.checks = runChecks();
      renderChecks();
      renderPreview();
      renderCta();
      scheduleSave();
    }, 320);
  }

  function onEditorClick(e) {
    const btn = e.target.closest('[data-act]');
    if (!btn || !state.exam) return;
    const act = btn.dataset.act;
    const idx = Number(btn.dataset.idx);
    const it = state.exam.items[idx];
    if (act === 'add-part') {
      if (!it) return;
      it.parts = it.parts || [];
      const n = it.parts.length;
      it.parts.push({ label: `${it.no}-${n + 1}`, points: null, question: '', answer: '', rubric: '', blanks: ['풀이과정'], blankLines: null, acceptedAnswers: [], deductionRules: '' });
      state.openItems['i' + idx] = true;
      renderItemEditor(); state.checks = runChecks(); renderChecks(); renderPreview();
    } else if (act === 'del-part') {
      if (!it) return;
      const pi = Number(btn.dataset.part);
      it.parts.splice(pi, 1);
      it.parts.forEach((p, i) => { if (!p.label || /^\d+-\d+$/.test(p.label)) p.label = `${it.no}-${i + 1}`; });
      state.openItems['i' + idx] = true;
      renderItemEditor(); state.checks = runChecks(); renderChecks(); renderPreview();
    } else if (act === 'clipart') {
      openClipart(idx);
    } else if (act === 'clear-diagram') {
      if (!it) return;
      it.diagram = null;
      renderItemEditor(); state.checks = runChecks(); renderChecks(); renderPreview();
    } else if (act === 'refine') {
      openRefine(idx);
    }
  }

  /* ================= 클립아트 ================= */
  function openClipart(idx) {
    const dlg = $('#clipartDialog');
    state.clipartIdx = idx;
    const it = state.exam && state.exam.items[idx];
    $('#clipartFor').textContent = it ? `${it.no}번 문항의 그림으로 넣습니다 — 그림을 고르세요.` : '';
    const grid = $('#clipartGrid');
    grid.innerHTML = (window.SVG_CLIPARTS || []).map(c =>
      `<button type="button" class="clip-item" data-clip="${esc(c.id)}"><span class="clip-img">${c.svg}</span><span class="clip-name">${esc(c.name)}</span><span class="clip-group">${esc(c.group)}</span></button>`).join('');
    grid.onclick = (e) => {
      const b = e.target.closest('[data-clip]');
      if (!b) return;
      const clip = window.getClipart(b.dataset.clip);
      const item = state.exam.items[state.clipartIdx];
      if (!clip || !item) return;
      item.diagram = clip.svg;
      dlg.close();
      renderItemEditor(); state.checks = runChecks(); renderChecks(); renderPreview();
      toast(`‘${clip.name}’ 그림을 ${item.no}번에 넣었습니다`);
    };
    if (dlg.showModal) dlg.showModal();
  }

  /* ================= 1문항 AI 다듬기 ================= */
  function itemGuideLines(it) {
    const code = normalizeCode(it.standard || '');
    const n = stdNote(code);
    const s = code ? stdByCode(code) : null;
    const lines = [];
    if (code) lines.push(`- 성취기준: [${code}] ${s ? s.text : '(직접 추가한 성취기준)'}`);
    lines.push(n.diff === '자동'
      ? '- 지정 난이도: 자동 (교과서·평가계획 기본 수준)'
      : `- 지정 난이도: ${n.diff} — ${DIFF_GUIDE[n.diff]}`);
    if (n.memo) lines.push(`- 학생 오개념·중점 포인트: ${n.memo}`);
    const tone = (state.bp.tone || '').trim();
    if (tone) lines.push(`- 전체 출제 기조·추가 요청: ${tone}`);
    return lines.join('\n');
  }
  function buildItemPrompt(it, req) {
    return `[역할]\n당신은 대한민국 중학교 과학 교사 겸 출제 전문가입니다. 아래 문항 하나만 요청에 맞게 고쳐서, 같은 형식의 문항 JSON 하나로만 출력하세요.\n\n[요청]\n${req || '(같은 성취기준으로 상황·소재를 다른 실험·일상 상황으로 바꾸고 수치를 새로 잡아 주세요.)'}\n\n[성취기준 지침 — 이 문항에 반드시 적용]\n${itemGuideLines(it)}\n\n[단원 규칙 · 오개념 · 그림 함정 — 이 문항의 성취기준] (출처: ${ruleSource()})\n${ruleBlockLines([it.standard])}\n\n[공통 규칙 — 모든 문항]\n${commonRuleLines(true)}\n\n[도식 규격 — ${figSpecTitle()}]\n${figSpecLines(true)}\n\n[지킬 것]\n0. 위 [성취기준 지침]의 난이도·오개념 포인트와 [단원 규칙]의 '지킬 것'을 문항(발문·보기·소문항·그림)에 실제로 반영하고, difficulty 필드에도 그 난이도를 적습니다. '다루지 않음'에 있는 개념·용어·계산은 쓰지 않고, '오개념'은 매력적 오답·오개념 판별 소문항의 소재로 씁니다.\n1. 문항 번호(no), 유형(type), 배점(points), 성취기준(standard)은 바꾸지 않습니다.\n2. 소문항(parts)마다 발문이 요구하는 모든 답안 항목을 blanks에 넣습니다. 예: 힘의 크기와 방향을 구하고 풀이과정을 쓰시오 → ["힘 (N)", "방향", "풀이과정"] 처럼 ‘풀이과정’ 하나로 뭉개지 않습니다.\n3. parts마다 blankLines(1~10: 단답 2, 이유·설명 5, 복잡한 풀이·계산 8~10), acceptedAnswers(인정 정답 예시), deductionRules(감점·오답 기준)를 채웁니다.\n4. 그림이 필요하면 diagram에 수능·모평·학업성취도평가 스타일 흑백 선화 SVG를 넣고 위 [도식 규격]을 그대로 지킵니다 — 색은 #111111과 흰 배경만 쓰고 currentColor·var(--…)는 금지, stroke·fill은 요소마다 직접 적고, viewBox 사방 15px 안쪽에 그리고, 글자끼리·글자와 선은 8px 이상 떨어뜨립니다. 회로는 닫힌 고리로, 힘은 작용점에서 방향에 맞게, 빛은 입사각=반사각으로 그립니다. 실험 기구는 실제 모양(삼각플라스크·비커·주사기·유리관)으로 그려 사각형 하나로 대신하지 말고, 유리관·모세관 속 잉크·액체 기둥은 관 내경보다 얇게(관 벽을 뚫거나 밖으로 튀어나오지 않게), 힘 화살표는 물체 바깥 경계에서 시작·끝나 수치 라벨을 지나지 않게 합니다. 필요 없으면 null.\n5. 중학교 과학 수준을 지키고 수식은 ×, ÷, ², → 같은 유니코드 기호로 씁니다($ 기호 금지).\n\n[원래 문항 JSON]\n${JSON.stringify(it, null, 2)}\n\n[출력]\n설명·코드펜스 없이 문항 JSON 객체 하나만 출력하세요.`;
  }

  function openRefine(idx) {
    if (!state.exam) return;
    state.refineIdx = idx;
    const it = state.exam.items[idx];
    $('#refineTarget').textContent = `${it.no}번 · ${it.type === 'choice' ? '객관식' : '서답형'} · ${String(it.stem || '').slice(0, 50)}`;
    $('#refineReq').value = '';
    $('#refinePaste').value = '';
    $('#refineStatus').hidden = true;
    const hasKey = !!($('#apiKey').value || '').trim() || !!state.keys[state.apiProvider];
    $('#btnRefineApi').disabled = !hasKey;
    $('#refineHint').textContent = hasKey
      ? 'API 키가 있어 이 문항만 바로 다시 만들 수 있습니다. 키 없이도 복사용 프롬프트로 클로드·챗지피티에 붙여 넣고 결과를 아래에 붙여넣으면 됩니다.'
      : 'API 키가 없어도 됩니다 — 복사용 프롬프트를 AI에 붙여 넣고, 받은 1문항 JSON을 아래에 붙여넣으세요.';
    $('#refineDialog').showModal && $('#refineDialog').showModal();
  }

  function applyRefinedItem(raw) {
    const idx = state.refineIdx;
    const old = state.exam.items[idx];
    if (!old) throw new Error('문항을 찾지 못했습니다.');
    let obj = raw;
    if (obj && obj.item) obj = obj.item;
    if (Array.isArray(obj)) obj = obj[0];
    if (!obj || typeof obj !== 'object' || !obj.stem) throw new Error('문항 JSON이 아닙니다.');
    const givenDifficulty = obj && obj.difficulty ? String(obj.difficulty) : '';
    obj.no = old.no;
    obj.type = old.type;
    const exam = normalizeExam({ meta: state.exam.meta, items: [obj] });
    const it = exam.items[0];
    it.no = old.no;
    if (!Number(it.points)) it.points = old.points;
    if (!it.standard) it.standard = old.standard;
    // AI가 난이도를 적지 않았으면 성취기준에 지정한 난이도로 채운다
    const note = stdNote(it.standard);
    if (note.diff !== '자동' && (!givenDifficulty || givenDifficulty === '자동')) it.difficulty = note.diff;
    state.exam.items[idx] = it;
    state.openItems['i' + idx] = true;
    renderItemEditor();
    state.checks = runChecks();
    renderChecks(); renderPreview(); renderCta(); scheduleSave();
    return it;
  }

  async function refineWithApi() {
    const idx = state.refineIdx;
    const it = state.exam.items[idx];
    const st = $('#refineStatus');
    const key = ($('#apiKey').value || '').trim() || state.keys[state.apiProvider] || '';
    const model = $('#apiModel').value.trim();
    if (!key) { st.hidden = false; st.className = 'api-status is-error'; st.textContent = 'API 키가 없습니다. 복사용 프롬프트를 쓰거나 키를 넣어 주세요.'; return; }
    st.hidden = false; st.className = 'api-status'; st.textContent = '이 문항만 다시 만들고 있습니다…';
    try {
      const prompt = buildItemPrompt(it, $('#refineReq').value.trim());
      const text = state.apiProvider === 'gemini' ? await callGemini(model, key, prompt)
        : state.apiProvider === 'openai' ? await callOpenAI(model, key, prompt)
          : await callClaude(model, key, prompt);
      const obj = extractJson(text);
      const made = applyRefinedItem(obj);
      st.className = 'api-status is-ok';
      st.textContent = `${made.no}번 문항을 교체했습니다.`;
      toast(`${made.no}번 문항을 AI로 다듬었습니다`);
      setTimeout(() => { const d = $('#refineDialog'); if (d && d.open) d.close(); }, 900);
    } catch (e) {
      st.className = 'api-status is-error';
      st.textContent = '다듬기 실패: ' + String(e && e.message ? e.message : e).slice(0, 260);
    }
  }

  /* ================= 정답 번호 섞기 ================= */
  function shuffleAnswers() {
    if (!state.exam) return;
    const choices = state.exam.items.filter(i => i.type === 'choice');
    if (!choices.length) { toast('객관식 문항이 없습니다'); return; }
    const n = choices.length;
    const targets = [];
    for (let i = 0; i < n; i++) targets.push((i % 5) + 1);
    for (let i = targets.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = targets[i]; targets[i] = targets[j]; targets[j] = t;
    }
    choices.forEach((c, i) => {
      const want = targets[i];
      const cur = Number(c.answer) || 1;
      if (cur !== want && (c.choices || []).length >= want && c.choices[cur - 1] != null) {
        const tmp = c.choices[want - 1];
        c.choices[want - 1] = c.choices[cur - 1];
        c.choices[cur - 1] = tmp;
        c.answer = want;
      }
    });
    state.checks = runChecks();
    renderChecks(); renderPreview(); renderItemEditor(); scheduleSave();
    toast('보기와 정답 번호를 함께 섞었습니다');
  }

  /* ---------------- events ---------------- */
  function bind() {
    $$('.tab-btn').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));
    $('#btnGo2').addEventListener('click', () => switchTab(2));
    $('#btnGo3').addEventListener('click', () => switchTab(3));
    $('#btnHelp').addEventListener('click', () => $('#helpDialog').showModal());

    ['#m-school', '#m-year', '#m-subject', '#m-code', '#m-date', '#m-notice'].forEach(sel => {
      $(sel).addEventListener('input', readMeta);
    });
    ['m-grade', 'm-semester', 'm-exam'].forEach(id => {
      $$(`#${id} button`).forEach(b => b.addEventListener('click', () => { setSeg(id, b.dataset.val); readMeta(); }));
    });

    $('#btnAddBlock').addEventListener('click', () => {
      state.bp.blocks.push({ type: 'choice', count: 1, pointsEach: 5, subs: 0 });
      renderBlocks(); updateTotals();
    });
    $$('#presetRow .chip-btn').forEach(b => b.addEventListener('click', () => {
      const p = b.dataset.preset;
      if (p === 'essay') state.bp.blocks = [{ type: 'essay', count: 5, pointsEach: 20, subs: 4 }];
      if (p === 'choice') state.bp.blocks = [{ type: 'choice', count: 20, pointsEach: 5, subs: 0 }];
      if (p === 'mixed') state.bp.blocks = [{ type: 'essay', count: 4, pointsEach: 15, subs: 3 }, { type: 'choice', count: 5, pointsEach: 8, subs: 0 }];
      renderBlocks(); updateTotals();
    }));

    $('#stdSearch').addEventListener('input', (e) => { state.search = e.target.value; renderStdUnits(); });
    $$('#stdGradeFilter button').forEach(b => b.addEventListener('click', () => {
      state.gradeFilter = Number(b.dataset.val);
      setSeg('stdGradeFilter', b.dataset.val);
      renderStdUnits();
    }));
    $('#stdAddCustom').addEventListener('click', () => {
      const code = normalizeCode($('#stdCustomCode').value);
      const text = $('#stdCustomText').value.trim();
      if (!/9과\d{2}-\d{2}/.test(code) || !text) { toast('코드(예: 9과05-01)와 문장을 넣어 주세요'); return; }
      if (!state.bp.customStandards.some(s => normalizeCode(s.code) === code)) state.bp.customStandards.push({ code, text });
      if (!state.bp.standards.includes(code)) state.bp.standards.push(code);
      $('#stdCustomCode').value = ''; $('#stdCustomText').value = '';
      renderStdChips(); renderStdUnits(); renderPrompt(); toast('성취기준을 추가했습니다');
    });

    $('#avoidText').addEventListener('input', (e) => {
      state.bp.avoid = e.target.value;
      $('#avoidCount').textContent = `${state.bp.avoid.split('\n').filter(s => s.trim()).length}줄`;
      scheduleSave(); renderPrompt();
    });
    $('#btnAvoidSample').addEventListener('click', () => {
      $('#avoidText').value = AVOID_SAMPLE;
      state.bp.avoid = AVOID_SAMPLE;
      $('#avoidCount').textContent = `${AVOID_SAMPLE.split('\n').length}줄`;
      scheduleSave(); renderPrompt(); toast('힘과 운동 예시를 넣었습니다');
    });

    const toneEl = $('#toneText');
    if (toneEl) {
      toneEl.addEventListener('input', () => {
        state.bp.tone = toneEl.value;
        const cnt = $('#toneCount');
        if (cnt) cnt.textContent = `${toneEl.value.length}자`;
        renderPrompt(); scheduleSave();
      });
    }
    const toneClear = $('#btnToneClear');
    if (toneClear) toneClear.addEventListener('click', () => {
      if (!toneEl) return;
      toneEl.value = '';
      state.bp.tone = '';
      const cnt = $('#toneCount');
      if (cnt) cnt.textContent = '0자';
      renderPrompt(); scheduleSave();
      toneEl.focus();
    });

    $('#btnCopyPrompt').addEventListener('click', async () => {
      const text = buildPrompt();
      try { await navigator.clipboard.writeText(text); toast('프롬프트를 복사했습니다 · AI에 붙여넣으세요'); }
      catch (e) {
        const ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); toast('프롬프트를 복사했습니다'); } catch (_) { toast('복사 실패 — 프롬프트를 펼쳐 직접 선택하세요'); }
        ta.remove();
      }
    });
    $('#btnTogglePrompt').addEventListener('click', () => {
      const p = $('#promptOut');
      p.classList.toggle('is-collapsed');
      $('#btnTogglePrompt').textContent = p.classList.contains('is-collapsed') ? '펼치기' : '접기';
    });

    $$('#modeSwitch button').forEach(b => b.addEventListener('click', () => {
      state.mode = b.dataset.mode;
      setSeg('modeSwitch', state.mode);
      $('#copyColumn').hidden = state.mode !== 'copy';
      $('#apiColumn').hidden = state.mode !== 'api';
      scheduleSave();
    }));

    $$('#apiProvider button').forEach(b => b.addEventListener('click', () => setProvider(b.dataset.val)));
    $('#btnToggleKey').addEventListener('click', () => {
      const k = $('#apiKey');
      k.type = k.type === 'password' ? 'text' : 'password';
      $('#btnToggleKey').textContent = k.type === 'password' ? '보기' : '숨기기';
    });
    $('#apiKey').addEventListener('change', saveKey);
    const modelBox = $('#modelPresets');
    if (modelBox) modelBox.addEventListener('click', (e) => {
      const b = e.target.closest('.model-chip');
      if (!b) return;
      $('#apiModel').value = b.dataset.model;
      syncModelChips();
    });
    $('#apiModel').addEventListener('input', syncModelChips);
    $('#btnGenerate').addEventListener('click', generate);
    $('#btnTestApi').addEventListener('click', testConnection);

    $('#btnLoadJson').addEventListener('click', () => {
      const raw = $('#jsonIn').value.trim();
      if (!raw) { toast('JSON을 붙여넣어 주세요'); return; }
      try {
        const obj = extractJson(raw);
        if (loadExam(obj, '붙여넣은 시험지')) { renderPrompt(); switchTab(2); }
      } catch (e) {
        $('#jsonHint').innerHTML = `<span style="color:#c0392b">JSON을 읽지 못했습니다: ${esc(e.message)}</span>`;
      }
    });
    $('#fileJson').addEventListener('change', (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => { $('#jsonIn').value = r.result; $('#btnLoadJson').click(); };
      r.readAsText(f, 'utf-8');
      e.target.value = '';
    });
    ['btnSample', 'btnSample2', 'btnSample3'].forEach(id => {
      const el = document.getElementById(id); if (el) el.addEventListener('click', loadSample);
    });

    $('#tplFile').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      pickTplFile('exam', f);
    });
    $('#btnTplReset').addEventListener('click', () => resetTpl('exam'));
    [['answer', '#tplFileAns', '#btnTplAnsReset'], ['rubric', '#tplFileRub', '#btnTplRubReset']].forEach(([kind, fileSel, resetSel]) => {
      const fi = $(fileSel), rs = $(resetSel);
      if (fi) fi.addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        e.target.value = '';
        pickTplFile(kind, f);
      });
      if (rs) rs.addEventListener('click', () => resetTpl(kind));
    });

    $$('#docSwitch button').forEach(b => b.addEventListener('click', () => setDoc(b.dataset.doc)));
    $$('#blankMode button').forEach(b => b.addEventListener('click', () => {
      state.blankMode = b.dataset.val;
      setSeg('blankMode', state.blankMode);
      renderPreview();
      scheduleSave();
    }));
    $('#btnZip').addEventListener('click', exportZip);
    const xb = $('#btnXlsx'); if (xb) xb.addEventListener('click', exportXlsx);
    const cb = $('#btnCsv'); if (cb) cb.addEventListener('click', exportCsv);

    const editor = $('#itemEditor');
    if (editor) {
      editor.addEventListener('input', onEditorInput);
      editor.addEventListener('change', onEditorInput);
      editor.addEventListener('click', onEditorClick);
    }
    const rApi = $('#btnRefineApi');
    if (rApi) rApi.addEventListener('click', refineWithApi);
    const rPrompt = $('#btnRefinePrompt');
    if (rPrompt) rPrompt.addEventListener('click', async () => {
      const it = state.exam && state.exam.items[state.refineIdx];
      if (!it) return;
      const text = buildItemPrompt(it, $('#refineReq').value.trim());
      try { await navigator.clipboard.writeText(text); toast('1문항 프롬프트를 복사했습니다 · AI에 붙여넣으세요'); }
      catch (e) {
        const ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); toast('1문항 프롬프트를 복사했습니다'); } catch (_) { toast('복사 실패 — 프롬프트를 직접 선택하세요'); }
        ta.remove();
      }
      $('#refinePasteWrap').hidden = false;
    });
    const rApply = $('#btnRefineApply');
    if (rApply) rApply.addEventListener('click', () => {
      const st = $('#refineStatus');
      const raw = $('#refinePaste').value.trim();
      if (!raw) { st.hidden = false; st.className = 'api-status is-error'; st.textContent = '붙여넣은 1문항 JSON이 없습니다.'; return; }
      try {
        const made = applyRefinedItem(extractJson(raw));
        st.hidden = false; st.className = 'api-status is-ok'; st.textContent = `${made.no}번 문항을 교체했습니다.`;
        toast(`${made.no}번 문항을 교체했습니다`);
        setTimeout(() => { const d = $('#refineDialog'); if (d && d.open) d.close(); }, 800);
      } catch (e) {
        st.hidden = false; st.className = 'api-status is-error'; st.textContent = '교체 실패: ' + (e && e.message ? e.message : e);
      }
    });

    $$('#viewMode button').forEach(b => b.addEventListener('click', () => {
      state.view = b.dataset.val;
      setSeg('viewMode', state.view);
      renderPreview();
    }));
    $('#zoomIn').addEventListener('click', () => { state.fit = false; state.zoom = Math.min(1.6, (state._scale || 1) + 0.1); applyFit(); });
    $('#zoomOut').addEventListener('click', () => { state.fit = false; state.zoom = Math.max(0.3, (state._scale || 1) - 0.1); applyFit(); });
    $('#zoomFit').addEventListener('click', () => { state.fit = true; applyFit(); });
    $('#btnPrint').addEventListener('click', () => { if (state.exam) window.print(); else toast('먼저 시험지를 불러오세요'); });
    $$('#hwButtons button').forEach(b => b.addEventListener('click', () => exportHwpx(b.dataset.kind, b)));
    $('#btnSaveJson').addEventListener('click', () => {
      if (!state.exam) { toast('먼저 시험지를 불러오세요'); return; }
      download(new Blob([JSON.stringify(state.exam, null, 2)], { type: 'application/json' }), fileName('json'));
    });
    $('#btnResetBlueprint').addEventListener('click', () => {
      if (!confirm('설계 내용을 처음 상태로 되돌릴까요? (불러온 시험지는 그대로 남습니다)')) return;
      state.bp = clone(DEFAULT_BLUEPRINT);
      syncMeta(); renderBlocks(); renderStdChips(); renderStdUnits();
      $('#avoidText').value = ''; $('#avoidCount').textContent = '0줄';
      if ($('#toneText')) $('#toneText').value = '';
      if ($('#toneCount')) $('#toneCount').textContent = '0자';
      renderStdDetails();
      renderPrompt(); updateTotals(); scheduleSave();
    });

    let rz;
    window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (state.fit) applyFit(); }, 150); });
  }

  /* ---------------- init ---------------- */
  function init() {
    try {
      const bp = JSON.parse(localStorage.getItem(LS_BP) || 'null');
      if (bp && bp.meta) {
        state.bp = Object.assign(clone(DEFAULT_BLUEPRINT), bp);
        state.bp.meta = Object.assign(clone(DEFAULT_BLUEPRINT.meta), bp.meta || {});
      }
      state.keys = JSON.parse(localStorage.getItem(LS_KEYS) || '{}') || {};
      state.mode = localStorage.getItem(LS_MODE) || 'copy';
      const ui = JSON.parse(localStorage.getItem(LS_UI) || '{}') || {};
      if (ui.blankMode === 'answer') state.blankMode = 'answer';
    } catch (e) { /* ignore */ }

    bind();
    syncMeta();
    $('#avoidText').value = state.bp.avoid || '';
    $('#avoidCount').textContent = `${(state.bp.avoid || '').split('\n').filter(s => s.trim()).length}줄`;
    if ($('#toneText')) $('#toneText').value = state.bp.tone || '';
    if ($('#toneCount')) $('#toneCount').textContent = `${(state.bp.tone || '').length}자`;
    renderBlocks();
    renderStdChips();
    renderStdUnits();
    renderPrompt();
    setProvider(state.apiProvider);
    if (state.mode === 'api') {
      setSeg('modeSwitch', 'api');
      $('#copyColumn').hidden = true; $('#apiColumn').hidden = false;
    }
    setSeg('viewMode', 'student');
    setSeg('blankMode', state.blankMode);
    renderCta();
    renderTemplate();
    renderItemEditor();
    setDoc('exam');
    restoreTemplate();
    restoreTpl('answer');
    restoreTpl('rubric');
    document.documentElement.dataset.appVersion = APP_VERSION;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
