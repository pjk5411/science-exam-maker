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
  const APP_VERSION = '1.0';

  const DEFAULT_BLUEPRINT = {
    meta: {
      school: '주례여자중학교', year: '2026', grade: 1, semester: 2, examName: '중간고사',
      subject: '과학', subjectCode: '06', examDate: '', footerGrade: 1,
      notice: '문항에 따른 답은 답안지의 해당란에 바르게 기입하시오.'
    },
    standards: ['9과05-01', '9과05-02', '9과05-03', '9과05-04'],
    customStandards: [],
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
    template: null   // { name, size, b64, info } — 학교 .hwpx 양식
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
  function renderStdChips() {
    const box = $('#stdSelected');
    box.innerHTML = '';
    if (!state.bp.standards.length) {
      box.innerHTML = '<span class="std-chip ghost">선택한 성취기준 없음</span>';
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
      return `- [${normalizeCode(code)}] ${s ? s.text : '(직접 추가한 성취기준)'}`;
    }).join('\n') || '- (선택 없음)';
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

[문항 구성 — 정확히 지킬 것]
${compositionText()}

[중복 금지 — 아래 기출·출판사 문항과 상황(소재)·수치·질문 관점이 겹치면 안 됨]
${state.bp.avoid.trim() || '(등록된 금지 문항 없음)'}

[출제 원칙]
1. 성취기준 범위: 위 평가계획 성취기준의 개념만 사용합니다. 목록에 없는 성취기준의 개념, 고등학교 수준 공식(F=ma, 운동 방정식 등)이나 용어는 쓰지 않습니다. 중학교 과학 교과서에 나오는 표현과 수준을 지킵니다.
2. 성취기준 누락 금지: 위 성취기준마다 최소 1문항 이상 반드시 배정합니다. 모든 문항의 standard 필드에 코드를 정확히 적습니다.
3. 중복 회피: 금지 목록과 소재·수치·질문 관점이 2가지 이상 겹치면 안 됩니다. 기출 문장을 숫자만 바꿔 쓰지 말고 완전히 새로운 실험·일상 상황을 만듭니다.
4. 서답형 세트: 하나의 상황(자료) 아래 소문항 ${state.bp.blocks.filter(b => b.type === 'essay').map(b => b.subs).join('/') || 3}개가 개념 → 적용 → 오개념 판별 순으로 이어지게 합니다. 각 소문항에 정답, 채점기준(상/중/하), 배점(points — 소문항 배점의 합이 문항 배점과 같게), 답안칸 이름(blanks: "풀이과정", "그 까닭은" 등)을 넣습니다.
5. 객관식: 보기는 정확히 5개, 정답은 1~5의 숫자(1=①)로 표시하고, 매력적인 오답과 오답풀이(explanation, wrongNote)를 넣습니다.
6. 그림: 필요한 경우 diagram에 단순한 SVG를 넣습니다. 검은 선·흰 배경·viewBox 포함, 한국어 라벨 포함, 사진·그라데이션·외부 이미지 금지. 그림이 필요 없으면 diagram을 null로 둡니다.
7. 과학적 정확성: 단위(N, kg, m, cm, N/kg 등)와 계산을 검산하고, 질량과 무게를 구분합니다. 수식은 ×, ÷, ², → 같은 유니코드 기호로 씁니다(LaTeX $...$ 금지).
8. 표가 필요하면 item.table에 {"header":["열1","열2"],"rows":[["값","값"]]} 형식으로 넣습니다.

[JSON 스키마 — 이 구조 그대로]
{
  "meta": {"school":"${m.school}", "year":"${m.year}", "grade":${m.grade}, "semester":${m.semester}, "examName":"${m.examName}", "subject":"${m.subject}", "subjectCode":"${m.subjectCode}", "examDate":"${m.examDate}", "footerGrade":${m.grade}, "notice":"${m.notice}"},
  "config": {"standards": ${JSON.stringify(state.bp.standards)}, "blocks": ${JSON.stringify(state.bp.blocks)}},
  "items": [
    {
      "no": 1, "type": "essay", "points": ${c.items[0] ? c.items[0].points : 15}, "standard": "${state.bp.standards[0] || '9과05-01'}",
      "difficulty": "중", "intent": "이 문항의 출제의도 한 문장",
      "stem": "상황·자료를 설명하는 발문",
      "diagram": "<svg xmlns=\\"http://www.w3.org/2000/svg\\" viewBox=\\"0 0 380 140\\" width=\\"380\\" height=\\"140\\">...</svg> 또는 null",
      "table": {"header": ["추의 질량(g)", "100", "200"], "rows": [["늘어난 길이(cm)", "2", "4"]]},
      "parts": [
        {"label": "1-1", "points": 5, "question": "소문항 발문", "answer": "정답", "rubric": "상: ... / 중: ... / 하: ...", "blanks": ["풀이과정"]}
      ],
      "wrongNote": "예상 오답과 지도 포인트"
    },
    {
      "no": ${c.essaySets + 1}, "type": "choice", "points": ${(c.items.find(i => i.type === 'choice') || {}).points || 8}, "standard": "${state.bp.standards[0] || '9과05-01'}",
      "difficulty": "하", "intent": "출제의도 한 문장", "stem": "발문",
      "choices": ["보기 내용1", "보기 내용2", "보기 내용3", "보기 내용4", "보기 내용5"],
      "answer": 1, "explanation": "정답 해설", "wrongNote": "오답풀이"
    }
  ]
}
※ choices에는 ①②③④⑤ 기호를 넣지 말고 내용만 5개 넣으세요. diagram·table이 필요 없으면 필드를 생략하거나 null로 두세요.
※ 문항 번호 no는 1부터 순서대로, 배점 합계는 정확히 100점이어야 합니다.

[출력]
설명·인사말·코드펜스 없이 위 스키마의 JSON 객체 하나만 출력하세요.`;
  }
  function renderPrompt() {
    const out = $('#promptOut');
    if (out) out.textContent = buildPrompt();
    const meta = $('#promptMeta');
    if (meta) meta.textContent = `${state.bp.standards.length}개 성취기준 · ${composition().count}문항`;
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
        o.parts = Array.isArray(it.parts) ? it.parts.map((p, i) => ({
          label: p.label || `${o.no}-${i + 1}`,
          points: p.points != null && p.points !== '' ? Number(p.points) : null,
          question: p.question || '',
          answer: p.answer || '',
          rubric: p.rubric || '',
          blanks: Array.isArray(p.blanks) && p.blanks.length ? p.blanks : ['풀이과정']
        })) : [];
      }
      items.push(o);
    });
    exam.items = items;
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
    renderChecks(); renderPreview(); renderCta(); scheduleSave();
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
          if (!p.points) issues.push({ level: 'info', tag: '배점', no: it.no, text: `${it.no}번 ${p.label}에 소문항 배점이 없어 시험지에 점수를 찍지 않습니다.` });
        });
        const subTotal = (it.parts || []).reduce((s, p) => s + (Number(p.points) || 0), 0);
        if (subTotal && subTotal !== Number(it.points)) {
          issues.push({ level: 'warn', tag: '배점', no: it.no, text: `${it.no}번 소문항 배점 합계가 ${subTotal}점인데 문항 배점은 ${it.points}점입니다.` });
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

    const critical = issues.filter(i => i.level === 'critical').length;
    const warn = issues.filter(i => i.level === 'warn').length;
    const verdict = critical ? 'fail' : (warn ? 'warn' : 'pass');
    const label = critical ? '보완 필요' : (warn ? '확인 권장' : '통과');
    return {
      verdict, label, gates, issues,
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
    renderCta();
  }

  /* ---------------- preview ---------------- */
  function sanitizeSvg(svg) {
    if (!svg || typeof svg !== 'string') return '';
    try {
      const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
      if (doc.getElementsByTagName('parsererror').length) return '';
      const root = doc.documentElement;
      if (!root || root.nodeName.toLowerCase() !== 'svg') return '';
      root.querySelectorAll('script,foreignObject,iframe,image').forEach(n => n.remove());
      const walk = (el) => {
        Array.from(el.attributes || []).forEach(a => {
          if (/^on/i.test(a.name) || (/href$/i.test(a.name) && !/^data:|^#/.test(a.value))) el.removeAttribute(a.name);
        });
        Array.from(el.children).forEach(walk);
      };
      walk(root);
      if (!root.getAttribute('viewBox') && root.getAttribute('width') && root.getAttribute('height')) {
        root.setAttribute('viewBox', `0 0 ${parseFloat(root.getAttribute('width'))} ${parseFloat(root.getAttribute('height'))}`);
      }
      return new XMLSerializer().serializeToString(root);
    } catch (e) { return ''; }
  }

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

  function buildItemFragments(it) {
    const frags = [];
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

    if (it.type === 'choice') {
      const ol = document.createElement('ol');
      ol.className = 'q-choices';
      const marks = ['①', '②', '③', '④', '⑤'];
      ol.innerHTML = (it.choices || []).map((c, i) => `<li>${marks[i] || ''} ${esc(keepUnit(c))}</li>`).join('');
      head.appendChild(ol);
      frags.push(head);
    } else {
      frags.push(head);
      let figBlock = null;
      if (it.diagram) {
        const svg = sanitizeSvg(it.diagram);
        if (svg) {
          figBlock = document.createElement('div');
          figBlock.className = 'q-item q-figureblock';
          figBlock.dataset.no = it.no;
          figBlock.dataset.keep = '1';
          figBlock.innerHTML = `<div class="q-figure">${svg}</div>`;
          frags.push(figBlock);
        }
      }
      if (it.table && it.table.header) {
        const t = document.createElement('table');
        t.className = 'q-table';
        t.innerHTML = `<tr>${it.table.header.map(h => `<td>${esc(h)}</td>`).join('')}</tr>` +
          (it.table.rows || []).map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('');
        const tb = document.createElement('div');
        tb.className = 'q-item q-tableblock';
        tb.dataset.no = it.no;
        tb.dataset.keep = '1';
        tb.appendChild(t);
        frags.push(tb);
      }
      (it.parts || []).forEach(p => {
        const f = document.createElement('div');
        f.className = 'q-item q-partblock';
        f.dataset.no = it.no;
        const q = document.createElement('div');
        q.className = 'q-part';
        const pp = partPoints(p, it);
        q.innerHTML = `<span class="plabel">${esc(p.label)}.</span> ${esc(keepUnit(p.question))}` +
          (pp ? ` <span class="q-pts">[${pp}점]</span>` : '');
        f.appendChild(q);
        (p.blanks && p.blanks.length ? p.blanks : ['풀이과정']).forEach(b => {
          const bl = document.createElement('p');
          bl.className = 'q-blank';
          bl.innerHTML = `• ${esc(b)}:`;
          f.appendChild(bl);
        });
        frags.push(f);
      });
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
          if (p.rubric) h += `<div style="color:#333"><b>채점기준</b> ${esc(p.rubric)}</div>`;
        });
      }
      if (it.wrongNote) h += `<div style="color:#8c2a20"><b>오답풀이</b> ${esc(it.wrongNote)}</div>`;
      el.innerHTML = h;
      blocks.push({ el });
    });
    return blocks;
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
    const contentH = paperH - padT - padB;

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

    const blocks = [];
    frags.forEach((el, i) => blocks.push({ el, h: measured[i], no: el.dataset.no, keep: el.dataset.keep === '1' }));
    let keyBlocks = [];
    if (state.view === 'teacher') {
      keyBlocks = buildAnswerKeyBlocks();
      const tmp = document.createElement('div');
      tmp.style.width = colW + 'px';
      meas.appendChild(tmp);
      keyBlocks.forEach(b => tmp.appendChild(b.el));
      keyBlocks.forEach(b => { b.h = b.el.getBoundingClientRect().height; });
      keyBlocks.forEach(b => b.el.remove());
      meas.removeChild(tmp);
      keyBlocks.forEach(b => blocks.push(b));
    }

    // 머리·도식·표는 같은 단에 묶어 흐르게 한다(문항이 단을 넘어 쪼개지지 않도록)
    const GAP = 8;
    const groups = [];
    blocks.forEach(b => {
      const last = groups[groups.length - 1];
      const join = b.keep && last && !last.full && !b.full && last.no === b.no &&
        (last.h + b.h + GAP) <= contentH * 0.62;
      if (join) { last.els.push(b.el); last.h += b.h + GAP; }
      else groups.push({ els: [b.el], h: b.h, no: b.no, full: b.full });
    });

    const headGap = headerH + 16;
    const firstCapL = contentH - headGap - pointsH;
    const firstCapR = contentH - headGap;
    const normalCap = contentH - 8;
    const pages = [];
    let cur = { cols: [[], []], full: [] }, col = 0, used = 0, pageIdx = 0;
    const capFor = () => (pageIdx === 0 ? (col === 0 ? firstCapL : firstCapR) : normalCap) - (cur.fullH || 0);
    const flush = () => {
      pages.push(cur); cur = { cols: [[], []], full: [] };
      col = 0; used = 0; pageIdx++;
    };
    groups.forEach((b) => {
      if (b.full) {
        if (cur.cols[0].length || cur.cols[1].length || cur.full.length) flush();
        b.els.forEach(el => cur.full.push(el));
        cur.fullH = (cur.fullH || 0) + b.h + 6;
        used = 0; col = 0;
        return;
      }
      const h = b.h + GAP;
      if (used > 0 && used + h > capFor()) {
        col++; used = 0;
        if (col > 1) flush();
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
    gemini: ['gemini-2.5-pro', 'gemini-2.5-flash', 'gemini-2.0-flash'],
    openai: ['gpt-4.1', 'gpt-4.1-mini', 'gpt-4o', 'gpt-4o-mini'],
    claude: ['claude-sonnet-4-5-20250929', 'claude-opus-4-1-20250805', 'claude-haiku-4-5-20251001']
  };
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

  function setTplStatus(html, cls) {
    const el = $('#tplStatus');
    if (!el) return;
    el.hidden = false;
    el.className = 'tpl-status' + (cls ? ' ' + cls : '');
    el.innerHTML = html;
  }

  function showTemplateError(err, fileName) {
    const T = window.HwpxTemplate || {};
    const code = (err && err.code) || 'corrupt';
    const msg = (T.guides && T.guides[code]) || '파일을 읽지 못했습니다.';
    const needHowto = ['hwp', 'encrypted', 'nothwpx', 'corrupt', 'damaged'].includes(code);
    setTplStatus(
      `<b>${esc(fileName || '올린 파일')}</b> — ${esc(msg)}` +
      (needHowto ? `<span class="howto"><b>이렇게 해 주세요.</b> ${esc(T.howto || '')}</span>` : ''),
      'is-error'
    );
    toast('학교 양식을 읽지 못했습니다 — 안내를 확인하세요', 3600);
  }

  function renderTemplate() {
    const t = state.template;
    const info = $('#tplInfo'), reset = $('#btnTplReset'), badge = $('#tplBadge');
    if (!info) return;
    if (!t) {
      info.hidden = true; info.innerHTML = '';
      if (reset) reset.hidden = true;
      if (badge) badge.hidden = true;
      setTplStatus('지금은 <b>기본 양식(주례여중)</b>으로 내보냅니다. 학교 원본 .hwpx를 올리면 그 양식 그대로 나옵니다.');
      applyTemplateCss();
      return;
    }
    const i = t.info || {};
    const mm = (u) => Math.round(u * 25.4 / 7200);
    const pageW = mm((i.page && i.page.w) || 59528), pageH = mm((i.page && i.page.h) || 84188);
    const item = (k, v, cls) => `<div class="tpl-item${cls ? ' ' + cls : ''}"><dt>${k}</dt><dd>${v}</dd></div>`;
    info.innerHTML = [
      item('올린 파일', `${esc(t.name)} <span class="hint">${(t.size / 1024).toFixed(0)}KB</span>`),
      item('용지 · 단', `${pageW}×${pageH}mm · <b>${i.columns || 1}단</b>`),
      item('본문 글꼴 · 크기', `${esc(i.font || '-')} · ${i.fontPt || '-'}pt`),
      item('줄간격', `${i.lineSpacing || '-'}%`),
      item('머리 표', i.hasHeadTable ? '감지 ✓ 그대로 씁니다' : '없음', i.hasHeadTable ? 'ok' : 'no'),
      item('문항배점 표', i.hasPointsTable ? '감지 ✓ 숫자만 교체' : '없음', i.hasPointsTable ? 'ok' : 'no'),
      item('꼬리말', i.hasFooter ? '감지 ✓ 그대로 씁니다' : '없음', i.hasFooter ? 'ok' : 'no')
    ].join('');
    info.hidden = false;
    if (reset) reset.hidden = false;
    if (badge) badge.hidden = false;
    setTplStatus(`<b>‘${esc(t.name)}’</b> 양식을 적용했습니다. 이제 <b>.hwpx 다운로드</b>가 이 학교 양식 그대로 나갑니다.` +
      (t.persisted === false ? '<span class="howto">저장 공간이 부족해 이번 화면에서만 유지됩니다. 새로고침하면 다시 올려 주세요.</span>' : ''), 'is-ok');
    applyTemplateCss();
  }

  function applyTemplateCss() {
    const root = document.documentElement;
    const t = state.template;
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
    root.style.setProperty('--tpl-pad-t', mm(m.t || 4535));
    root.style.setProperty('--tpl-pad-b', mm(m.b || 4535));
    root.style.setProperty('--tpl-pad-l', mm(m.l || 4535));
    root.style.setProperty('--tpl-pad-r', mm(m.r || 4535));
  }

  function persistTemplate() {
    if (!state.template) return;
    try {
      localStorage.setItem(LS_TPL, JSON.stringify(state.template));
      state.template.persisted = true;
    } catch (e) {
      state.template.persisted = false;   // 용량 초과 → 이번 화면에서만 유지
      try { localStorage.removeItem(LS_TPL); } catch (_) { /* ignore */ }
    }
  }

  async function restoreTemplate() {
    let raw = null;
    try { raw = localStorage.getItem(LS_TPL); } catch (e) { raw = null; }
    if (!raw) { renderTemplate(); return; }
    try {
      const t = JSON.parse(raw);
      if (!t || !t.b64) throw new Error('empty');
      const bytes = u8FromB64(t.b64);
      const info = await window.HwpxTemplate.inspect(bytes, t.name);
      state.template = { name: t.name || info.fileName, size: bytes.length, b64: t.b64, info, persisted: true };
    } catch (e) {
      state.template = null;
      try { localStorage.removeItem(LS_TPL); } catch (_) { /* ignore */ }
    }
    renderTemplate();
    if (state.exam) renderPreview();
  }

  async function pickTemplateFile(file) {
    if (!file) return;
    setTplStatus(`<b>‘${esc(file.name)}’</b> 양식을 읽는 중…`, 'is-busy');
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      const info = await window.HwpxTemplate.inspect(buf, file.name);
      state.template = { name: file.name, size: buf.length, b64: b64FromU8(buf), info };
      persistTemplate();
      renderTemplate();
      renderPreview();
      toast('학교 양식을 적용했습니다 — .hwpx에 그대로 반영됩니다');
    } catch (e) {
      state.template = null;
      try { localStorage.removeItem(LS_TPL); } catch (_) { /* ignore */ }
      renderTemplate();
      showTemplateError(e, file.name);
    }
  }

  function resetTemplate() {
    state.template = null;
    try { localStorage.removeItem(LS_TPL); } catch (e) { /* ignore */ }
    renderTemplate();
    renderPreview();
    toast('기본 양식으로 돌아왔습니다');
  }

  /* ---------------- HWPX ---------------- */
  function fileName(ext) {
    const m = state.exam ? state.exam.meta : state.bp.meta;
    const safe = (s) => String(s || '').replace(/[\\/:*?"<>|\s]+/g, '_');
    return `${m.year}학년도_${m.grade}학년_${m.semester}학기_${m.examName}_${m.subject}_시험지.${ext}`;
  }
  async function exportHwpx() {
    if (!state.exam) { toast('먼저 시험지를 불러오세요'); return; }
    const btn = $('#btnHwpx');
    const st = $('#hwStatus');
    btn.disabled = true; btn.textContent = '생성 중…';
    st.hidden = false; st.className = 'hw-status'; st.textContent = '한글(.hwpx) 파일을 만들고 있습니다…';
    try {
      const tpl = state.template;
      const blob = tpl
        ? await window.HwpxTemplate.build(templateBytes(), state.exam, { includeKey: true })
        : await window.buildHwpx(state.exam, { includeKey: true });
      download(blob, fileName('hwpx'));
      st.className = 'hw-status';
      st.textContent = tpl
        ? `학교 양식 ‘${tpl.name}’ 그대로 내려받았습니다 (${(blob.size / 1024).toFixed(0)} KB). 원본의 글꼴·글자 크기·줄간격·표 틀·꼬리말이 그대로 들어 있고, 문항과 머리 표 정보만 새 시험으로 바뀌었습니다. 교사용 정답·해설 포함.`
        : `내려받았습니다 (${(blob.size / 1024).toFixed(0)} KB). 한글에서 열어 학교 양식에 맞게 마무리하세요. 교사용 정답·해설이 함께 들어 있습니다.`;
      toast(tpl ? '.hwpx 다운로드 완료 (학교 양식)' : '.hwpx 다운로드 완료');
    } catch (e) {
      st.className = 'hw-status is-error';
      st.textContent = 'HWPX 생성 실패: ' + (e && e.message ? e.message : e);
    } finally {
      btn.disabled = false; btn.textContent = '.hwpx 다운로드';
    }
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
      pickTemplateFile(f);
    });
    $('#btnTplReset').addEventListener('click', resetTemplate);

    $$('#viewMode button').forEach(b => b.addEventListener('click', () => {
      state.view = b.dataset.val;
      setSeg('viewMode', state.view);
      renderPreview();
    }));
    $('#zoomIn').addEventListener('click', () => { state.fit = false; state.zoom = Math.min(1.6, (state._scale || 1) + 0.1); applyFit(); });
    $('#zoomOut').addEventListener('click', () => { state.fit = false; state.zoom = Math.max(0.3, (state._scale || 1) - 0.1); applyFit(); });
    $('#zoomFit').addEventListener('click', () => { state.fit = true; applyFit(); });
    $('#btnPrint').addEventListener('click', () => { if (state.exam) window.print(); else toast('먼저 시험지를 불러오세요'); });
    $('#btnHwpx').addEventListener('click', exportHwpx);
    $('#btnSaveJson').addEventListener('click', () => {
      if (!state.exam) { toast('먼저 시험지를 불러오세요'); return; }
      download(new Blob([JSON.stringify(state.exam, null, 2)], { type: 'application/json' }), fileName('json'));
    });
    $('#btnResetBlueprint').addEventListener('click', () => {
      if (!confirm('설계 내용을 처음 상태로 되돌릴까요? (불러온 시험지는 그대로 남습니다)')) return;
      state.bp = clone(DEFAULT_BLUEPRINT);
      syncMeta(); renderBlocks(); renderStdChips(); renderStdUnits();
      $('#avoidText').value = ''; $('#avoidCount').textContent = '0줄';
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
    } catch (e) { /* ignore */ }

    bind();
    syncMeta();
    $('#avoidText').value = state.bp.avoid || '';
    $('#avoidCount').textContent = `${(state.bp.avoid || '').split('\n').filter(s => s.trim()).length}줄`;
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
    renderCta();
    renderTemplate();
    restoreTemplate();
    document.documentElement.dataset.appVersion = APP_VERSION;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
