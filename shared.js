/* 과학 출제 스튜디오 — 공용 계산 (app.js·hwpx.js가 함께 쓴다)
   답안칸(blanks)·필기 줄(blankLines)·글자 수 자동 계산, 공통 표기 */
(function () {
  'use strict';
  const SEM = {};

  /* ---------------- 쪽·단 기하 (HWPUNIT = 1/7200 inch) ----------------
     미리보기(HTML)와 HWPX가 **같은 숫자**를 쓰도록 여기 한 곳에 둔다. */
  SEM.PAGE = { W: 59528, H: 84188, ML: 8504, MR: 8504, MT: 5668, MB: 4252, MH: 4252, MF: 4252, GAP: 1134 };
  SEM.U_PER_MM = 7200 / 25.4;                      // 283.46 HWPUNIT / mm
  SEM.mmOf = function (u) { return Number(u || 0) / SEM.U_PER_MM; };
  SEM.uOf = function (mm) { return Number(mm || 0) * SEM.U_PER_MM; };
  SEM.contentW = function () { const p = SEM.PAGE; return p.W - p.ML - p.MR; };
  SEM.colW = function () { return Math.floor((SEM.contentW() - SEM.PAGE.GAP) / 2); };
  /* 본문이 실제로 들어가는 높이 — 머리말·꼬리말 띠까지 빼고 보수적으로 */
  SEM.bodyH = function () {
    const p = SEM.PAGE;
    return p.H - (p.MT + p.MH) - (p.MB + p.MF);
  };
  SEM.bodyHMm = function () { return SEM.mmOf(SEM.bodyH()); };

  /* 글자 폭을 em 단위로 어림한다(한글 1자 = 1em) — 내어쓰기 폭·표 열 폭 계산에 쓴다 */
  const NBSP = '\u00a0';
  SEM.charEm = function (ch) {
    if (/[\u1100-\u11FF\u2E80-\u9FFF\u3000-\u303F\u3130-\u318F\uAC00-\uD7A3\uFF00-\uFFEF]/.test(ch)) return 1;
    if (ch === ' ' || ch === NBSP) return 0.33;
    if (/[0-9]/.test(ch)) return 0.5;
    if (/[A-Z]/.test(ch)) return 0.62;
    if (/[a-z]/.test(ch)) return 0.5;
    if (ch === '.' || ch === ',') return 0.25;
    if (ch === '-' || ch === '\u2013') return 0.5;
    if (ch === '(' || ch === ')') return 0.33;
    return 0.5;
  };
  SEM.emOf = function (s) {
    let w = 0;
    for (const ch of String(s == null ? '' : s)) w += SEM.charEm(ch);
    return w;
  };
  /* 가지문제 번호('1-1. ') 폭 → 내어쓰기 폭(em) */
  SEM.labelEm = function (label) {
    let lab = String(label == null ? '' : label).trim() || '1-1.';
    if (!/[.．]$/.test(lab)) lab += '.';
    return SEM.emOf(lab + ' ');
  };

  /* 표 열 폭 — 첫 열(항목 열)이 '기체의 부피(mL)'처럼 단위 괄호에서 찢어지지 않게
     첫 열에 가장 긴 낱말(단위 덩어리) 폭 + 여백을 준다. 나머지 열은 균등. */
  SEM.unitGroup = function (s) {
    /* '기체의 부피(mL)' → '기체의 부피 (mL)' : 줄이 바뀔 때 괄호 단위째로 내려가게 */
    return String(s == null ? '' : s).replace(/([^\s(])\s*\(([^()]{1,10})\)/g, '$1 ($2)');
  };
  SEM.tableWidths = function (table, totalW, fontH) {
    const heads = (table && table.header) || [];
    const n = Math.max(1, heads.length);
    const W = Math.max(1000, Math.round(totalW));
    if (n === 1) return [W];
    const fh = fontH || 1000;
    const padEm = 0.7;                       // 칸 좌우 여백
    const cells = [heads[0]].concat(((table && table.rows) || []).map(r => (r && r[0]) || ''));
    const words = (s) => SEM.unitGroup(s).split(/\s+/).filter(Boolean);
    let needEm = 0;
    cells.forEach(t => {
      const ws = words(t);
      if (!ws.length) return;
      const full = SEM.emOf(SEM.unitGroup(t));
      const widest = Math.max.apply(null, ws.map(w => SEM.emOf(w)));
      // 두 줄로 접었을 때의 가장 좁은 폭
      let two = full;
      for (let k = 1; k < ws.length; k++) {
        const a = SEM.emOf(ws.slice(0, k).join(' '));
        const b = SEM.emOf(ws.slice(k).join(' '));
        two = Math.min(two, Math.max(a, b));
      }
      needEm = Math.max(needEm, n <= 3 ? full : Math.min(full, Math.max(widest, two)));
    });
    const eq = (W - padEm * fh * n) / n;
    const eqEm = eq / fh;
    let fullEm = 0;
    cells.forEach(t => { fullEm = Math.max(fullEm, SEM.emOf(SEM.unitGroup(t))); });
    /* 항목 열은 글자를 한 줄에 넣을 수 있으면 그만큼 주고, 너무 길면 두 줄로 접는다 */
    const target = Math.max(needEm, Math.min(fullEm, eqEm * 1.55));
    let w0 = Math.round((target + padEm) * fh);
    w0 = Math.max(w0, Math.round(eq * 0.95));
    w0 = Math.min(w0, Math.round(W * 0.44), Math.round(W - (n - 1) * fh * 1.6));
    const rest = Math.max(n - 1, 1);
    const each = Math.floor((W - w0) / rest);
    const out = [w0];
    for (let i = 1; i < n; i++) out.push(i === n - 1 ? W - w0 - each * (n - 2) : each);
    return out;
  };

  /* 그림 글자 최소 크기 — viewBox 380 기준 13, viewBox가 크면 같은 실물 크기가 되도록 비례해서 */
  /* 그림은 한 단 폭(약 73mm)으로 줄여 들어간다 → viewBox가 256보다 넓으면 실제 인쇄 크기가
     그만큼 작아진다. 그래서 최소 글자 크기를 viewBox에 비례해 올린다(인쇄 ≈ 9pt). */
  SEM.figMinFont = function (vbW) {
    const w = Number(vbW) || 380;
    return Math.max(13, Math.min(30, Math.round(13 * Math.max(1, w / 256))));
  };

  SEM.clamp = function (v, min, max) {
    const n = Number(v);
    if (!Number.isFinite(n)) return min;
    return Math.max(min, Math.min(max, n));
  };

  /* 발문이 요구하는 답안 항목 — 문자열/배열 모두 허용 */
  SEM.blanksOf = function (part) {
    let b = part && part.blanks;
    if (typeof b === 'string') b = b.split(/[,，\n]/);
    if (!Array.isArray(b)) b = [];
    const out = b.map(x => String(x == null ? '' : x).trim()).filter(Boolean);
    return out.length ? out : ['풀이과정'];
  };

  const WRITE_RE = /풀이|과정|서술|설명|까닭|이유|논하|비교|방법|계산|구하|증명|예상/;
  const SHORT_RE = /^(힘|방향|세기|크기|값|수|개수|이름|기호|단위|번호|온도|질량|무게|속력|거리|시간|전압|전류|저항|밀도|부피|농도)\s*(\(|:|$)/;

  /* blankLines 자동 계산 — 단답 2 · 이유·풀이과정 5 · 복잡한 계산 최대 10 */
  SEM.autoBlankLines = function (part) {
    const q = String((part && part.question) || '');
    const a = String((part && part.answer) || '');
    const blanks = SEM.blanksOf(part);
    const hay = q + ' ' + blanks.join(' ');
    const isCalc = /풀이|계산|과정|구하|구하여|얼마인지|몇\s*(N|J|W|V|A|Ω|℃|배|m\/s)|식/.test(hay);
    const isReason = /서술|설명|까닭|이유|논하|비교|왜|어떻게\s*되는지/.test(hay);
    // 계산 과정이 많거나 답이 긴 문항은 최대 10줄
    const complex = a.length > 40 || q.length > 100 || blanks.filter(b => WRITE_RE.test(b)).length > 1;
    if (isCalc) return complex ? 10 : 5;
    if (isReason) return complex ? 8 : 5;
    if (blanks.some(b => WRITE_RE.test(b))) return 5;
    return 2;   // 단답(값·방향·이름·기호)은 2줄
  };

  SEM.blankLinesOf = function (part) {
    const raw = part && part.blankLines;
    const n = Number(raw);
    if (raw != null && raw !== '' && Number.isFinite(n) && n >= 1) return Math.round(SEM.clamp(n, 1, 10));
    return Math.round(SEM.clamp(SEM.autoBlankLines(part), 1, 10));
  };

  /* 답안칸마다 몇 줄을 줄지: 짧은 칸은 1줄, 서술·풀이 칸이 나머지를 가져간다 */
  SEM.slotLines = function (part) {
    const blanks = SEM.blanksOf(part);
    const total = SEM.blankLinesOf(part);
    if (blanks.length === 1) return [{ label: blanks[0], lines: total }];
    const slots = blanks.map(label => {
      const short = SHORT_RE.test(label) || /\(.*\)/.test(label);
      return { label, lines: short ? 1 : 1 };
    });
    let writeIdx = blanks.findIndex(b => WRITE_RE.test(b));
    if (writeIdx < 0) {
      // 짧은 칸이 아닌 마지막 칸을 필기 칸으로
      for (let i = blanks.length - 1; i >= 0; i--) {
        if (!(SHORT_RE.test(blanks[i]) || /\(.*\)/.test(blanks[i]))) { writeIdx = i; break; }
      }
    }
    if (writeIdx < 0) writeIdx = blanks.length - 1;
    const rest = Math.max(1, total - (blanks.length - 1));
    slots[writeIdx].lines = rest;
    // 짧은 칸은 1줄로 고정
    slots.forEach((s, i) => {
      if (i !== writeIdx && (SHORT_RE.test(s.label) || /\(.*\)/.test(s.label))) s.lines = 1;
    });
    return slots;
  };

  SEM.blankNeed = function (part) { return SEM.blanksOf(part).join(', '); };

  SEM.fmtPts = function (v) {
    const n = Number(v);
    return Number.isFinite(n) ? String(Math.round(n * 10) / 10) : '';
  };

  SEM.keepUnit = function (s) {
    return String(s == null ? '' : s).replace(/(\d+(?:\.\d+)?)\s*(N|kg|cm|mm|km|mL|g|m|s|℃|%|L|J|W|V|A|Ω)\b/g, '$1\u00a0$2');
  };

  SEM.examTitle = function (m) {
    const nm = String((m && m.examName) || '');
    const label = /고사$/.test(nm) && nm.length > 2 ? `(${nm.slice(0, -2)})고사` : `(${nm})`;
    return `${m.year}학년도 (${m.grade})학년 (${m.semester})학기 ${label} (${m.subject})`;
  };

  SEM.stdOf = function (code) {
    const c = String(code || '').trim();
    const list = window.STANDARDS_FLAT || [];
    let hit = list.find(s => s.code === c);
    if (!hit) {
      const m = c.match(/9\s*과\s*(\d{1,2})\s*-\s*(\d{1,2})/);
      if (m) {
        const norm = `9과${String(m[1]).padStart(2, '0')}-${String(m[2]).padStart(2, '0')}`;
        hit = list.find(s => s.code === norm);
      }
    }
    return hit || null;
  };

  /* 평가요소 자동 판정 — 지식·이해 / 적용 */
  SEM.evalElementOf = function (item, part) {
    if (item && item.evalElement) return item.evalElement;
    const q = String((part && part.question) || (item && item.stem) || '');
    const blanks = part ? SEM.blanksOf(part).join(' ') : '';
    if (/적용|활용|실험|측정|계산|구하|그래프|해석|설계|고안|비교/.test(q + ' ' + blanks)) return '적용';
    return '지식·이해';
  };

  /* 이원목적분류표 정답 표기 */
  SEM.answerTextOf = function (item) {
    if (!item) return '';
    if (item.type === 'choice') {
      const marks = ['①', '②', '③', '④', '⑤'];
      return marks[(Number(item.answer) || 1) - 1] || '';
    }
    return '별도파일 첨부'; // 서답형 정답은 정답·채점기준표 파일로 따로 제출
  };

  /* ---------------- 용어 바로잡기 (지도서 표기) ----------------
     화살촉·힘의 세기처럼 중학교 지도서에 쓰지 않는 말을 지도서 표현으로 바꿈. */
  SEM.TERM_FIXES = [
    { re: /화살촉[의을를이가]*\s*방향/g, to: '화살표의 방향', why: '지도서는 화살표의 방향(작용점·힘의 크기·힘의 방향)으로 씁니다.' },
    { re: /화살\s*촉/g, to: '화살표', why: '지도서는 화살표로 씁니다.' },
    { re: /화살촉/g, to: '화살표', why: '지도서는 화살표로 씁니다.' },
    { re: /힘의\s*세기/g, to: '힘의 크기', why: '힘은 크기로 나타냅니다.' },
    { re: /마찰력의\s*세기/g, to: '마찰력의 크기', why: '힘은 크기로 나타냅니다.' },
    { re: /합력/g, to: '알짜힘', why: '2022 개정 교육과정부터 알짜힘으로 씁니다.' }
  ];
  SEM.fixTerms = function (text) {
    let s = String(text == null ? '' : text);
    SEM.TERM_FIXES.forEach(f => { s = s.replace(f.re, f.to); });
    return s;
  };
  SEM.termHits = function (text) {
    const t = String(text == null ? '' : text);
    const out = [];
    SEM.TERM_FIXES.forEach(f => {
      const m = t.match(f.re);
      if (m) out.push({ word: m[0], to: f.to, why: f.why });
    });
    return out;
  };

  /* ---------------- 문항 순서: 단원·성취기준 순서 ---------------- */
  SEM.stdOrder = function (code) {
    const list = window.STANDARDS_FLAT || [];
    const c = String(code || '').trim();
    const i = list.findIndex(s => s.code === c);
    return i < 0 ? 9999 : i;
  };
  /* 단원·성취기준 순서로 정렬한다.
     · 유형(서답형·객관식)은 섞지 않는다 — 출제 설계(묶음)가 유형별 배점을 정해 두었기 때문.
       같은 유형 안에서만 단원 순서로 줄을 세우고, 같은 성취기준 안에서는 들어온 순서를 지킨다. */
  SEM.sortExamItems = function (exam) {
    if (!exam || !Array.isArray(exam.items)) return exam;
    const before = exam.items.map(it => it.no).join(',');
    const typeRank = new Map();
    exam.items.forEach(it => { if (!typeRank.has(it.type)) typeRank.set(it.type, typeRank.size); });
    const indexed = exam.items.map((it, i) => ({
      it, i,
      t: typeRank.has(it.type) ? typeRank.get(it.type) : 9,
      key: SEM.stdOrder(it.standard)
    }));
    indexed.sort((a, b) => (a.t - b.t) || (a.key - b.key) || (a.i - b.i));
    const items = indexed.map(x => x.it);
    items.forEach((it, i) => {
      const no = i + 1;
      const prev = String(it.no);
      it.no = no;
      (it.parts || []).forEach((p, pi) => {
        const lab = String(p.label == null ? '' : p.label);
        if (!lab || /^\d+\s*-\s*\d+$/.test(lab)) p.label = `${no}-${pi + 1}`;
        else if (lab.indexOf(prev + '-') === 0) p.label = `${no}-${lab.slice(prev.length + 1)}`;
      });
    });
    exam.items = items;
    exam.sortedFrom = before;
    return exam;
  };

  window.SEM = SEM;
})();
