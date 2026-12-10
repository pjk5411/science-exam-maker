/* 과학 출제 스튜디오 — 공용 계산 (app.js·hwpx.js가 함께 쓴다)
   답안칸(blanks)·필기 줄(blankLines)·글자 수 자동 계산, 공통 표기 */
(function () {
  'use strict';
  const SEM = {};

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

  /* blankLines 자동 계산: 단답 1~2 · 서술/이유 5~6 · 계산·복합 8~10 */
  SEM.autoBlankLines = function (part) {
    const q = String((part && part.question) || '');
    const a = String((part && part.answer) || '');
    const blanks = SEM.blanksOf(part);
    const hasWrite = blanks.some(b => WRITE_RE.test(b));
    if (/풀이|계산|구하|구하여|얼마인지|몇\s*(N|J|W|V|A|Ω|℃|배|m\/s)/.test(q) || blanks.some(b => /풀이/.test(b))) {
      return a.length > 40 || q.length > 110 ? 10 : 8;
    }
    if (/서술|설명|까닭|이유|논하|비교|왜|어떻게\s*되는지/.test(q) || blanks.some(b => /서술|설명|까닭|이유|논/.test(b))) {
      return a.length > 60 ? 6 : 5;
    }
    if (hasWrite) return 5;
    if (a.length >= 25 || q.length > 70) return 4;
    if (a.length <= 8) return 1;
    if (blanks.length === 1 && SHORT_RE.test(blanks[0])) return 2;
    return 2;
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
    return (item.parts || []).map(p => `${p.label} ${String(p.answer || '').trim() || '—'}`).join(' / ');
  };

  window.SEM = SEM;
})();
