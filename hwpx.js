/* HWPX 생성기 — 브라우저에서 바로 한글(.hwpx) 파일을 만든다.
   패키지: mimetype(STORE) / version.xml / settings.xml / META-INF / Contents / BinData */
(function () {
  const NS = 'xmlns:ha="http://www.hancom.co.kr/hwpml/2011/app" xmlns:hp="http://www.hancom.co.kr/hwpml/2011/paragraph" xmlns:hp10="http://www.hancom.co.kr/hwpml/2016/paragraph" xmlns:hs="http://www.hancom.co.kr/hwpml/2011/section" xmlns:hc="http://www.hancom.co.kr/hwpml/2011/core" xmlns:hh="http://www.hancom.co.kr/hwpml/2011/head" xmlns:hhs="http://www.hancom.co.kr/hwpml/2011/history" xmlns:hm="http://www.hancom.co.kr/hwpml/2011/master-page" xmlns:hpf="http://www.hancom.co.kr/schema/2011/hpf" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:opf="http://www.idpf.org/2007/opf" xmlns:ooxmlchart="http://www.hancom.co.kr/hwpml/2016/ooxmlchart" xmlns:hwpunitchar="http://www.hancom.co.kr/hwpml/2016/HwpUnitChar" xmlns:epub="http://www.idpf.org/2007/ops" xmlns:config="urn:oasis:names:tc:opendocument:xmlns:config:1.0"';

  const PAGE_W = 59528, PAGE_H = 84188;
  /* 여백은 한/글 기본값(좌우 30 · 위 20 · 아래 15 · 머리말·꼬리말 15 mm).
     실제 한/글에서 더 좁은 여백이 반영되지 않아 표가 본문 밖으로 넘쳤으므로 기본값에 맞춘다. */
  const ML = 8504, MR = 8504, MT = 5668, MB = 4252, MH = 4252, MF = 4252;
  const CONTENT_W = PAGE_W - ML - MR;
  const GAP = 1134;
  const COL_W = Math.floor((CONTENT_W - GAP) / 2);

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  let pid = 0;
  const nextId = () => ++pid;
  /* 가지문제(1-1. 등) 내어쓰기 폭 —「번호. 」의 실제 글자 폭을 재서 정한다.
     (고정 1560 이면 9.5pt에서 번호 폭보다 짧아 둘째 줄이 번호 시작보다 왼쪽으로 나왔다) */
  const labelEm = (label) => (window.SEM && window.SEM.labelEm) ? window.SEM.labelEm(label) : 2.08;
  const hangOf = (fontH, label) => Math.round(labelEm(label || '1-1.') * (fontH || 950));
  const HANG = hangOf(950, '1-1.');

  /* ---------- header.xml ---------- */
  function headerXml() {
    const fontfaces = ['HANGUL', 'LATIN', 'HANJA', 'JAPANESE', 'OTHER', 'SYMBOL', 'USER'].map(lang =>
      `<hh:fontface lang="${lang}" fontCnt="1"><hh:font id="0" face="함초롬바탕" type="TTF" isEmbedded="0"/></hh:fontface>`).join('');

    const bf = (id, fill) => `<hh:borderFill id="${id}" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0">
      <hh:slash type="NONE" Crooked="0" isCounter="0"/><hh:backSlash type="NONE" Crooked="0" isCounter="0"/>
      <hh:leftBorder type="SOLID" width="0.12 mm" color="#000000"/><hh:rightBorder type="SOLID" width="0.12 mm" color="#000000"/>
      <hh:topBorder type="SOLID" width="0.12 mm" color="#000000"/><hh:bottomBorder type="SOLID" width="0.12 mm" color="#000000"/>
      ${fill ? `<hc:fillBrush><hc:winBrush faceColor="${fill}" hatchColor="#000000" alpha="0"/></hc:fillBrush>` : ''}
    </hh:borderFill>`;
    const bfLine = `<hh:borderFill id="6" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0">
        <hh:slash type="NONE" Crooked="0" isCounter="0"/><hh:backSlash type="NONE" Crooked="0" isCounter="0"/>
        <hh:leftBorder type="NONE" width="0.1 mm" color="#000000"/><hh:rightBorder type="NONE" width="0.1 mm" color="#000000"/>
        <hh:topBorder type="NONE" width="0.1 mm" color="#000000"/><hh:bottomBorder type="SOLID" width="0.12 mm" color="#333333"/>
      </hh:borderFill>`;
    const bfSide = (id, s, fill) => `<hh:borderFill id="${id}" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0">
      <hh:slash type="NONE" Crooked="0" isCounter="0"/><hh:backSlash type="NONE" Crooked="0" isCounter="0"/>
      <hh:leftBorder type="${s.l || 'NONE'}" width="0.12 mm" color="#000000"/><hh:rightBorder type="${s.r || 'NONE'}" width="0.12 mm" color="#000000"/>
      <hh:topBorder type="${s.t || 'NONE'}" width="0.12 mm" color="#000000"/><hh:bottomBorder type="${s.b || 'NONE'}" width="0.12 mm" color="#000000"/>
      ${fill ? `<hc:fillBrush><hc:winBrush faceColor="${fill}" hatchColor="#000000" alpha="0"/></hc:fillBrush>` : ''}
    </hh:borderFill>`;
    const borderFills = `<hh:borderFill id="1" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0">
        <hh:slash type="NONE" Crooked="0" isCounter="0"/><hh:backSlash type="NONE" Crooked="0" isCounter="0"/>
        <hh:leftBorder type="NONE" width="0.1 mm" color="#000000"/><hh:rightBorder type="NONE" width="0.1 mm" color="#000000"/>
        <hh:topBorder type="NONE" width="0.1 mm" color="#000000"/><hh:bottomBorder type="NONE" width="0.1 mm" color="#000000"/>
      </hh:borderFill>` + bf(2) + bf(3, '#FDF2C9') + bf(4, '#F2F4F8') + bf(5, '#FFFFFF') + bfLine
      + bfSide(7, { b: 'SOLID' }) + bfSide(8, { l: 'SOLID', r: 'SOLID', b: 'SOLID' });   // 7: 답안지 필기줄(아래선만) · 8: 문항·득점 칸(좌·우·아래)

    // charPr: 0 본문10 / 1 본문10볼드 / 2 제목16볼드 / 3 8pt / 4 8pt볼드 / 5 9.5pt / 6 13pt볼드 / 7 7pt
    const cp = (id, height, opts = {}) => `<hh:charPr id="${id}" height="${height}" textColor="${opts.color || '#000000'}" shadeColor="none" useFontSpace="0" useKerning="0" symMark="NONE" borderFillIDRef="1">
      <hh:fontRef hangul="0" latin="0" hanja="0" japanese="0" other="0" symbol="0" user="0"/>
      <hh:ratio hangul="100" latin="100" hanja="100" japanese="100" other="100" symbol="100" user="100"/>
      <hh:spacing hangul="0" latin="0" hanja="0" japanese="0" other="0" symbol="0" user="0"/>
      <hh:relSz hangul="100" latin="100" hanja="100" japanese="100" other="100" symbol="100" user="100"/>
      <hh:offset hangul="0" latin="0" hanja="0" japanese="0" other="0" symbol="0" user="0"/>
      ${opts.bold ? '<hh:bold/>' : ''}<hh:underline type="NONE" shape="SOLID" color="#000000"/><hh:strikeout shape="NONE" color="#000000"/>
      <hh:outline type="NONE"/><hh:shadow type="NONE" color="#000000" offsetX="0" offsetY="0"/></hh:charPr>`;
    const charProperties = `<hh:charProperties itemCnt="9">` +
      cp(0, 1000) + cp(1, 1000, { bold: true }) + cp(2, 1600, { bold: true }) +
      cp(3, 800) + cp(4, 800, { bold: true }) + cp(5, 950) + cp(6, 1300, { bold: true }) + cp(7, 700) +
      cp(8, 1200, { bold: true }) +
      `</hh:charProperties>`;

    const pp = (id, align, ls, prev = 0, next = 0, indent = 0, keep = 0, border = 1, left = 0, keepLines = 0) => `<hh:paraPr id="${id}" tabPrIDRef="0" condense="0" fontLineHeight="0" snapToGrid="1" suppressLineNumbers="0" checked="0">
      <hh:align horizontal="${align}" vertical="BASELINE"/>
      <hh:heading type="NONE" idRef="0" level="0"/>
      <hh:breakSetting breakLatinWord="KEEP_WORD" breakNonLatinWord="KEEP_WORD" widowOrphan="0" keepWithNext="${keep}" keepLines="${keepLines}" pageBreakBefore="0" lineWrap="BREAK"/>
      <hh:autoSpacing eAsianEng="0" eAsianNum="0"/>
      <hp:switch><hp:case hp:required-namespace="http://www.hancom.co.kr/hwpml/2016/HwpUnitChar"><hh:margin><hc:intent value="${indent}" unit="HWPUNIT"/><hc:left value="${left}" unit="HWPUNIT"/><hc:right value="0" unit="HWPUNIT"/><hc:prev value="${prev}" unit="HWPUNIT"/><hc:next value="${next}" unit="HWPUNIT"/></hh:margin><hh:lineSpacing type="PERCENT" value="${ls}" unit="HWPUNIT"/></hp:case>
      <hp:default><hh:margin><hc:intent value="${indent}" unit="HWPUNIT"/><hc:left value="${left}" unit="HWPUNIT"/><hc:right value="0" unit="HWPUNIT"/><hc:prev value="${prev}" unit="HWPUNIT"/><hc:next value="${next}" unit="HWPUNIT"/></hh:margin><hh:lineSpacing type="PERCENT" value="${ls}" unit="HWPUNIT"/></hp:default></hp:switch>
      <hh:border borderFillIDRef="${border}" offsetLeft="0" offsetRight="0" offsetTop="0" offsetBottom="0" connect="0" ignoreMargin="0"/></hh:paraPr>`;
    const paraProperties = `<hh:paraProperties itemCnt="25">` +
      pp(0, 'JUSTIFY', 150, 0, 0, 0, 0, 1, 0, 1) +   // 본문(문단이 단·쪽 경계에서 쪼개지지 않게)
      pp(1, 'CENTER', 150, 0, 0, 0) +    // 가운데
      pp(2, 'LEFT', 150, 0, 0, 0) +      // 왼쪽
      pp(3, 'LEFT', 150, 60, 30, 600, 0, 1, 0, 1) +  // 소문항
      pp(4, 'JUSTIFY', 140, 40, 40, 0) + // 선택지
      pp(5, 'RIGHT', 140, 0, 0, 0) +
      pp(6, 'CENTER', 150, 300, 200, 0) +// 제목
      pp(7, 'LEFT', 150, 0, 0, 900) +    // 답안칸
      pp(8, 'LEFT', 140, 40, 0, 0) +
      pp(9, 'CENTER', 130, 0, 0, 0) +    // 꼬리말 쪽번호
      pp(10, 'LEFT', 130, 0, 0, 0) +     // 꼬리말 저작권
      pp(11, 'JUSTIFY', 150, 0, 0, 0, 1, 1, 0, 1) +   // 문항 머리(다음 문단과 붙임·줄 유지)
      pp(12, 'LEFT', 150, 60, 30, 600, 1, 1, 0, 1) +  // 소문항(붙임·줄 유지)
      pp(13, 'LEFT', 150, 0, 0, 900, 1) +    // 답안칸(붙임)
      pp(14, 'JUSTIFY', 140, 40, 40, 0, 1) +  // 선택지(붙임)
      pp(15, 'CENTER', 150, 0, 0, 0, 1) +    // 도식(붙임)
      pp(16, 'LEFT', 180, 30, 0, 900, 0, 6) +   // 답안 필기 줄(밑줄)
      pp(17, 'CENTER', 150, 200, 200, 0, 1) +   // 문서 제목(답안지·채점기준표)
      pp(18, 'LEFT', 180, 30, 0, 900, 1, 6) +   // 답안 필기 줄(다음 문단과 붙임)
      pp(19, 'LEFT', 180, 30, 0, 0, 0, 6) +     // 답안지 표 안 필기 줄(칸 너비 전체)
      pp(20, 'LEFT', 60, 0, 0, 0, 0, 1) +       // 답안지 표 칸 문단(줄 간격 좁게 — 칸 높이는 표가 정한다)
      pp(21, 'LEFT', 150, 60, 30, -HANG, 1, 1, HANG, 1) +   // 소문항 내어쓰기(다음 문단과 붙임) — 다음 줄이 본문 시작 위치
      pp(22, 'LEFT', 150, 60, 30, -HANG, 0, 1, HANG, 1) +   // 소문항 내어쓰기
      pp(23, 'LEFT', 150, 30, 0, 0, 0, 1, HANG, 0) +        // • 답안칸(가지문 본문 시작 위치에)
      pp(24, 'LEFT', 150, 0, 0, 0, 0, 1, 0, 0) +            // 단 채우기용 빈 줄(글자 7pt → 3.7mm)
      `</hh:paraProperties>`;

    return `<?xml version="1.0" encoding="UTF-8" standalone="yes" ?>
<hh:head ${NS} version="1.2" secCnt="1"><hh:beginNum page="1" footnote="1" endnote="1" pic="1" tbl="1" equation="1"/>
<hh:refList>
<hh:fontfaces itemCnt="7">${fontfaces}</hh:fontfaces>
<hh:borderFills itemCnt="8">${borderFills}</hh:borderFills>
${charProperties}
<hh:tabProperties itemCnt="1"><hh:tabPr id="0" autoTabLeft="0" autoTabRight="0"/></hh:tabProperties>
${paraProperties}
<hh:styles itemCnt="1"><hh:style id="0" type="PARA" name="바탕글" engName="Normal" paraPrIDRef="0" charPrIDRef="0" nextStyleIDRef="0" langID="1042" lockForm="0"/></hh:styles>
</hh:refList>
<hh:compatibleDocument targetProgram="HWP201X"><hh:layoutCompatibility/></hh:compatibleDocument>
<hh:docOption><hh:linkinfo path="" pageInherit="0" footnoteInherit="0"/></hh:docOption>
<hh:trackchageConfig flags="56"/></hh:head>`;
  }

  /* ---------- section 빌더 ---------- */
  function p(runs, paraPr = 0, opts = {}) {
    const list = Array.isArray(runs) ? runs : [{ t: runs }];
    const body = list.map(r => {
      if (r.pic) return `<hp:run charPrIDRef="${r.charPr ?? 0}">${r.pic}</hp:run>`;
      if (r.tbl) return `<hp:run charPrIDRef="${r.charPr ?? 0}">${r.tbl}</hp:run>`;
      if (r.ctrl) return `<hp:run charPrIDRef="${r.charPr ?? 0}">${r.ctrl}</hp:run>`;
      if (r.br) return `<hp:run charPrIDRef="${r.charPr ?? 0}"><hp:lineBreak/></hp:run>`;
      if (r.empty) return `<hp:run charPrIDRef="${r.charPr ?? 0}"/>`;
      return `<hp:run charPrIDRef="${r.charPr ?? 0}"><hp:t>${esc(r.t)}</hp:t></hp:run>`;
    }).join('');
    const sid = opts.styleId != null ? opts.styleId : '0';
    return `<hp:p id="${nextId()}" paraPrIDRef="${paraPr}" styleIDRef="${sid}" pageBreak="${opts.pageBreak ? 1 : 0}" columnBreak="${opts.columnBreak ? 1 : 0}" merged="0">${body}</hp:p>`;
  }

  function secPrStart(footer) {
    return `<hp:p id="${nextId()}" paraPrIDRef="0" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"><hp:run charPrIDRef="0">` +
      `<hp:secPr id="" textDirection="HORIZONTAL" spaceColumns="1134" tabStop="8000" tabStopVal="4000" tabStopUnit="HWPUNIT" outlineShapeIDRef="0" memoShapeIDRef="0" textVerticalWidthHead="0" masterPageCnt="0">` +
      `<hp:grid lineGrid="0" charGrid="0" wonggojiFormat="0"/><hp:startNum pageStartsOn="BOTH" page="0" pic="0" tbl="0" equation="0"/>` +
      `<hp:visibility hideFirstHeader="0" hideFirstFooter="0" hideFirstMasterPage="0" border="SHOW_ALL" fill="SHOW_ALL" hideFirstPageNum="0" hideFirstEmptyLine="0" showLineNumber="0"/>` +
      `<hp:lineNumberShape restartType="0" countBy="0" distance="0" startNumber="0"/>` +
      `<hp:pagePr landscape="WIDELY" width="${PAGE_W}" height="${PAGE_H}" gutterType="LEFT_ONLY"><hp:margin header="${MH}" footer="${MF}" gutter="0" left="${ML}" right="${MR}" top="${MT}" bottom="${MB}"/></hp:pagePr>` +
      `<hp:footNotePr><hp:autoNumFormat type="DIGIT" userChar="" prefixChar="" suffixChar=")" supscript="0"/><hp:noteLine length="0" type="NONE" width="0.1 mm" color="#000000"/><hp:noteSpacing betweenNotes="0" belowLine="0" aboveLine="0"/><hp:numbering type="CONTINUOUS" newNum="0"/><hp:placement place="EACH_COLUMN" beneathText="0"/></hp:footNotePr>` +
      `<hp:endNotePr><hp:autoNumFormat type="DIGIT" userChar="" prefixChar="" suffixChar=")" supscript="0"/><hp:noteLine length="0" type="NONE" width="0.1 mm" color="#000000"/><hp:noteSpacing betweenNotes="0" belowLine="0" aboveLine="0"/><hp:numbering type="CONTINUOUS" newNum="0"/><hp:placement place="END_OF_DOCUMENT" beneathText="0"/></hp:endNotePr>` +
      `<hp:pageBorderFill type="BOTH" borderFillIDRef="1" textBorder="CONTENT" headerInside="0" footerInside="0" fillArea="PAPER"><hp:offset left="1417" right="1417" top="1417" bottom="1417"/></hp:pageBorderFill></hp:secPr></hp:run>` +
      (footer ? `<hp:run charPrIDRef="0"><hp:ctrl>${footer}</hp:ctrl></hp:run>` : '') +
      `</hp:p>`;
  }

  /* 꼬리말: 쪽번호(현재/전체) + 저작권 2줄. 쪽번호는 한/글이 스스로 세는 hp:autoNum */
  function footerBlock(grade, subject, school) {
    const numFmt = '<hp:autoNumFormat type="DIGIT" userChar="" prefixChar="" suffixChar="" supscript="0"/>';
    const autoNum = (kind) => `<hp:ctrl><hp:autoNum numType="${kind}" num="1" userChar="" prefixChar="" suffixChar="" supscript="0">${numFmt}</hp:autoNum></hp:ctrl>`;
    const line = `<hp:p id="${nextId()}" paraPrIDRef="9" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"><hp:run charPrIDRef="3">` +
      `<hp:t>${esc(grade)}학년 ${esc(subject)} </hp:t>${autoNum('PAGE')}<hp:t>/</hp:t>${autoNum('TOTAL_PAGE')}</hp:run></hp:p>`;
    const copy = (text) => `<hp:p id="${nextId()}" paraPrIDRef="10" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"><hp:run charPrIDRef="7"><hp:t>${esc(text)}</hp:t></hp:run></hp:p>`;
    return `<hp:footer id="0" applyPageType="BOTH"><hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="TOP" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">` +
      line +
      copy(`이 시험문제의 저작권은 부산시교육청(${school})에 있습니다.`) +
      copy('저작권법에 의해 보호받는 저작물이므로 전재와 복제는 금지되며, 이를 어길 시 저작권법에 의거 처벌될 수 있습니다.') +
      `</hp:subList></hp:footer>`;
  }

  const COL_LINE = '<hp:colLine type="SOLID" width="0.12 mm" color="#333333"/>';
  const colCtrl = (count) => `<hp:ctrl><hp:colPr id="" type="NEWSPAPER" layout="LEFT" colCount="${count}" sameSz="1" sameGap="${GAP}">${count > 1 ? COL_LINE : ''}</hp:colPr></hp:ctrl>`;
  /* 2단 이상 colPr에는 항상 단 구분선(colLine)을 넣는다 — 페이지 바닥까지 이어지게 */
  const withColLine = (xml) => String(xml || '').replace(/<hp:colPr\b([^>]*?)\/>/g, (m, attrs) => {
    const n = Number((attrs.match(/colCount="(\d+)"/) || [])[1] || 1);
    return n > 1 ? `<hp:colPr${attrs}>${COL_LINE}</hp:colPr>` : m;
  });

  /* ---------------------------------------------------------------------
     단 구분선을 페이지 바닥까지 — 한/글은 단 구분선을 그 쪽에서 "내용이 닿은 높이"
     까지만 그린다. 내용이 반만 찬 쪽에서는 선이 중간에 끊기므로, 각 단이 끝나는
     자리에 보이지 않는 빈 줄 문단을 채워 단의 사용 높이를 본문 높이까지 늘린다.
     · 채울 양은 배치 계산(플래너)의 단별 사용 높이에서 정한다(추정이 아니라 같은 계산).
     · 단이 닫히는 순서와 단·쪽 나눔 문단의 순서가 같으므로, 나눔 문단 앞에 차례로 넣는다.
     --------------------------------------------------------------------- */
  function fillQueueOf(usage, capAt, lastPg, lineH, reserveLines) {
    const RES = reserveLines == null ? 5 : reserveLines;
    /* 쪽마다 "마지막으로 내용이 있는 단" 하나만 채운다 — 단 구분선은 그 쪽에서 가장 긴 단까지만 그어진다.
       모든 단을 채우면 추정 오차가 다음 단·쪽으로 밀려 빈 쪽이 생기므로 마지막 단만 손댄다. */
    const q = [];
    const LH = Math.max(400, Math.round(lineH));
    for (let pg = 0; pg <= lastPg; pg++) {
      const u = usage[pg] || { cols: [0, 0] };
      const cl = (u.cols[1] || 0) > 0 ? 1 : 0;
      const cap = capAt(pg, cl);
      const used = Math.min(cap, u.cols[cl] || 0);
      const room = cap - used;
      /* 1쪽은 머리 표·문항배점 상자 실측 오차가 커서 넉넉히 남기고, 그 뒤 쪽은 한 줄만 남긴다
         (배치 추정이 실제보다 조금 크게 잡히므로 넘쳐 한 줄짜리 쪽이 생기는 일은 드물다) */
      const res = pg === 0 ? Math.max(RES, 4) : RES;
      q.push(room > LH * (res + 1) ? Math.max(0, Math.floor((room - LH * res) / LH)) : 0);
    }
    return q;
  }
  function padColumns(blocks, startIdx, endIdx, queue, mk) {
    if (!queue || !queue.some(n => n > 0)) return blocks;
    const out = [];
    let qi = 0;
    const put = () => { const n = qi < queue.length ? queue[qi++] : 0; for (let k = 0; k < n; k++) out.push(mk()); };
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      // 쪽이 닫히는 자리(쪽 나눔 문단) 앞에 그 쪽의 빈 자리를 채운다
      if (i >= startIdx && qi < queue.length && /<hp:p\b/.test(b) && /pageBreak="1"/.test(b)) put();
      out.push(b);
      if (endIdx != null && i === endIdx - 1) { while (qi < queue.length) put(); }
    }
    return out;
  }
  /* 사용 높이 표에서 마지막으로 내용이 있는 쪽·단 */
  function lastFilled(usage) {
    let pg = Math.max(0, usage.length - 1);
    while (pg > 0 && !(usage[pg].cols[0] || usage[pg].cols[1])) pg--;
    const col = (usage[pg].cols[1] || 0) > 0 ? 1 : 0;
    return { pg, col };
  }

  /* 표: rows = [[{text, span, rowSpan, charPr, paraPr, fill}|null, ...], ...]
     null = 바로 위 칸(rowSpan)이 덮은 자리 → 칸 없이 열만 넘긴다 */
  function table(rows, opts = {}) {
    const widths = opts.widths;
    const rowH = opts.rowH || rows.map(() => 2200);
    const cp = opts.cellPad || { l: 283, r: 283, t: 120, b: 120 };
    const totalW = widths.reduce((a, b) => a + b, 0);
    const totalH = rowH.reduce((a, b) => a + b, 0);
    let trs = '';
    let rowAddr = 0;
    rows.forEach((cells, ri) => {
      let colAddr = 0;
      let tcs = '';
      cells.forEach((cell) => {
        if (!cell) { colAddr += 1; return; } // 병합으로 가려진 칸
        const span = cell.span || 1;
        const rspan = cell.rowSpan || 1;
        const w = widths.slice(colAddr, colAddr + span).reduce((a, b) => a + b, 0);
        const h = rowH.slice(ri, ri + rspan).reduce((a, b) => a + b, 0);
        const subs = (cell.paras || [{ text: cell.text || '', charPr: cell.charPr ?? 0, paraPr: cell.paraPr ?? 1 }]) .map(sp =>
          `<hp:p id="${nextId()}" paraPrIDRef="${sp.paraPr ?? 1}" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"><hp:run charPrIDRef="${sp.charPr ?? 0}">${sp.text ? `<hp:t>${esc(sp.text)}</hp:t>` : ''}</hp:run></hp:p>`).join('');
        tcs += `<hp:tc name="" header="0" hasMargin="0" protect="0" editable="0" dirty="0" borderFillIDRef="${cell.fill || opts.cellBF || opts.borderFill || 2}">` +
          `<hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="CENTER" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">${subs}</hp:subList>` +
          `<hp:cellAddr colAddr="${colAddr}" rowAddr="${rowAddr}"/><hp:cellSpan colSpan="${span}" rowSpan="${rspan}"/>` +
          `<hp:cellSz width="${w}" height="${h}"/><hp:cellMargin left="${cp.l}" right="${cp.r}" top="${cp.t}" bottom="${cp.b}"/></hp:tc>`;
        colAddr += span;
      });
      trs += `<hp:tr>${tcs}</hp:tr>`;
      rowAddr++;
    });
    const gridCols = widths.length;
    return `<hp:tbl id="${nextId()}" zOrder="0" numberingType="NONE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" pageBreak="${opts.pageBreak || 'CELL'}" repeatHeader="${opts.repeatHeader ? 1 : 0}" rowCnt="${rows.length}" colCnt="${gridCols}" cellSpacing="0" borderFillIDRef="${opts.tableBF || opts.borderFill || 2}" noAdjust="0">` +
      `<hp:sz width="${totalW}" widthRelTo="ABSOLUTE" height="${totalH}" heightRelTo="ABSOLUTE" protect="0"/>` +
      `<hp:pos treatAsChar="1" affectLSpacing="0" flowWithText="0" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="PARA" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/>` +
      `<hp:outMargin left="0" right="0" top="0" bottom="0"/><hp:inMargin left="283" right="283" top="120" bottom="120"/>` +
      `${trs}</hp:tbl>`;
  }

  function pic(img, wUnit, hUnit) {
    const id = nextId();
    return `<hp:pic id="${id}" zOrder="0" numberingType="NONE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" href="" groupLevel="0" instid="${id}000" reverse="0">` +
      `<hp:offset x="0" y="0"/><hp:orgSz width="${wUnit}" height="${hUnit}"/><hp:curSz width="${wUnit}" height="${hUnit}"/>` +
      `<hp:flip horizontal="0" vertical="0"/><hp:rotationInfo angle="0" centerX="${Math.round(wUnit / 2)}" centerY="${Math.round(hUnit / 2)}" rotateimage="0"/>` +
      `<hp:renderingInfo><hc:transMatrix e1="1" e2="0" e3="0" e4="0" e5="1" e6="0"/><hc:scaMatrix e1="1" e2="0" e3="0" e4="0" e5="1" e6="0"/><hc:rotMatrix e1="1" e2="0" e3="0" e4="0" e5="1" e6="0"/></hp:renderingInfo>` +
      `<hp:imgRect><hc:pt0 x="0" y="0"/><hc:pt1 x="${wUnit}" y="0"/><hc:pt2 x="${wUnit}" y="${hUnit}"/><hc:pt3 x="0" y="${hUnit}"/></hp:imgRect>` +
      `<hp:imgClip left="0" right="${wUnit}" top="0" bottom="${hUnit}"/><hp:inMargin left="0" right="0" top="0" bottom="0"/>` +
      `<hp:imgDim dimwidth="${wUnit}" dimheight="${hUnit}"/>` +
      `<hc:img binaryItemIDRef="${img.name}" bright="0" contrast="0" effect="REAL_PIC" alpha="0"/>` +
      `<hp:effects/><hp:sz width="${wUnit}" widthRelTo="ABSOLUTE" height="${hUnit}" heightRelTo="ABSOLUTE" protect="0"/>` +
      `<hp:pos treatAsChar="1" affectLspacing="0" flowWithText="0" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="COLUMN" vertAlign="TOP" horzAlign="CENTER" vertOffset="0" horzOffset="0"/>` +
      `<hp:outMargin left="0" right="0" top="0" bottom="0"/></hp:pic>`;
  }

  /* ---------- SVG → PNG ---------- */
  /* currentColor·CSS 변수는 그림을 파일로 떼어 낼 때 색을 잃어 투명·흰색이 된다.
     명시적인 먹색(#111111)으로 바꿔 두면 한/글·미리보기 어디서나 선이 살아난다. */
  function sanitizeSvgPaint(svg) {
    return String(svg == null ? '' : svg)
      .replace(/var\(\s*--[\w-]+\s*(?:,[^)]*)?\)/gi, '#111111')
      .replace(/currentcolor/gi, '#111111');
  }

  /* 그림 가장자리에 닿은 선 굵기가 잘리지 않게 viewBox를 조금 넓힌다 */
  function padViewBox(svg, ratio = 0.02) {
    const src = String(svg || '');
    const m = src.match(/viewBox\s*=\s*["']([^"']+)["']/i);
    if (!m) return src;
    const p = m[1].trim().split(/[\s,]+/).map(Number);
    if (p.length < 4 || p.some(v => !Number.isFinite(v))) return src;
    const pad = Math.max(2, Math.round(Math.max(Math.abs(p[2]), Math.abs(p[3])) * ratio));
    const box = `${p[0] - pad} ${p[1] - pad} ${p[2] + pad * 2} ${p[3] + pad * 2}`;
    return src.replace(m[0], `viewBox="${box}"`);
  }

  async function rasterize(svg, targetW) {
    /* 앱의 SVG 정리기(sanitize)를 거쳐 굽는다 — 글자 흰 테두리(겹침 방지)도 여기서 함께 들어간다 */
    let src = svg;
    try {
      if (window.SEMSvg && window.SEMSvg.info) {
        const info = window.SEMSvg.info(svg);
        if (info && info.ok && info.svg) src = info.svg;
      }
    } catch (e) { /* 정리기가 없으면 원본 그대로 */ }
    const clean = padViewBox(sanitizeSvgPaint(src));
    const blob = new Blob([clean], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image();
      img.decoding = 'sync';
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
      const nw = img.naturalWidth || 380, nh = img.naturalHeight || 140;
      const scale = Math.max(1, Math.min(3, 900 / nw));
      const cv = document.createElement('canvas');
      cv.width = Math.round(nw * scale); cv.height = Math.round(nh * scale);
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.drawImage(img, 0, 0, cv.width, cv.height);
      // 실제로 먹이 찍혔는지 센다 — 빈 PNG를 문서에 넣어 그림이 사라지는 일을 막는다
      let ink = -1;
      try {
        const px = ctx.getImageData(0, 0, cv.width, cv.height).data;
        ink = 0;
        for (let i = 0; i < px.length; i += 4) {
          if (px[i] < 205 || px[i + 1] < 205 || px[i + 2] < 205) ink++;
        }
      } catch (e) { ink = -1; }
      const dataUrl = cv.toDataURL('image/png');
      const wUnit = Math.round(Math.min(nw * 75, targetW));
      const hUnit = Math.round(wUnit * nh / nw);
      return { data: dataUrl.split(',')[1], wUnit, hUnit, ink, blank: ink >= 0 && ink < 12 };
    } finally { URL.revokeObjectURL(url); }
  }

  const b64ToBytes = (b64) => {
    const bin = atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  };

  /* ---------- 본문 ---------- */
  const NBSP = '\u00a0';
  const keepUnit = (s) => String(s == null ? '' : s)
    .replace(/(\d+(?:\.\d+)?)\s*(N|kg|cm|mm|km|mL|g|m|s|℃|%|L)\b/g, `$1${NBSP}$2`);

  const fmtPts = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? String(Math.round(n * 10) / 10) : '';
  };

  function examTitle(m) {
    const nm = String(m.examName || '');
    const label = /고사$/.test(nm) && nm.length > 2 ? `(${nm.slice(0, -2)})고사` : `(${nm})`;
    return `${m.year}학년도 (${m.grade})학년 (${m.semester})학기 ${label} (${m.subject})`;
  }

  /* 머리 표(과목코드 | 제목 / 과목코드 값 | 시행일시 | 학교) — 기본·양식 공용 */
  function headTableXml(exam, o = {}) {
    const m = exam.meta || {};
    const W = o.width || CONTENT_W;
    const w1 = Math.round(W * 0.153), w2 = Math.round(W * 0.40), w3 = Math.round(W * 0.25);
    const w4 = W - w1 - w2 - w3;
    const small = o.small != null ? o.small : 3, body = o.body != null ? o.body : 1;
    const title = o.title != null ? o.title : 6, bold = o.bold != null ? o.bold : 4;
    const center = o.center != null ? o.center : 1, fill = o.fill != null ? o.fill : 3;
    return table([
      [{ text: '과목코드', charPr: small, paraPr: center }, { text: examTitle(m), charPr: title, paraPr: center, span: 3, fill }],
      [{ text: `${m.subjectCode || ''}`, charPr: body, paraPr: center },
        { text: `시행일시 : ${m.examDate || ''}`, charPr: small, paraPr: center, span: 2 },
        { text: `${m.school || ''}`, charPr: bold, paraPr: center }]
    ], { widths: [w1, w2, w3, w4], rowH: [4700, 2400], tableBF: o.tableBF, cellBF: o.cellBF });
  }

  /* 칸 너비에 맞춘 줄 수로 행 높이를 잡는다(긴 채점기준이 잘리지 않게) */
  /* 칸의 글자를 여러 문단으로 나눠 넣는다(채점기준 요소별 줄) */
  const multiParaCell = (text, charPr, paraPr) => {
    const lines = String(text == null ? '' : text).split('\n').map(t => t.trim()).filter(Boolean);
    if (!lines.length) return { text: '', charPr, paraPr };
    return { text: lines.join('\n'), charPr, paraPr, paras: lines.map(t => ({ text: t, charPr, paraPr })) };
  };

  function autoRowH(rows, widths, ptUnit = 900, minH = 1200) {
    return rows.map(cells => {
      let lines = 1, col = 0;
      cells.forEach(cell => {
        if (!cell) return;
        const span = cell.span || 1;
        const w = widths.slice(col, col + span).reduce((a, b) => a + b, 0);
        col += span;
        const text = String(cell.text || '');
        const per = Math.max(4, Math.floor((w - 700) / ptUnit));
        if (cell.paras && cell.paras.length) {
          let n = 0;
          cell.paras.forEach(sp => { n += Math.max(1, Math.ceil(String(sp.text || '').length / per)); });
          lines = Math.max(lines, n);
        } else {
          lines = Math.max(lines, Math.ceil(text.length / per), (text.match(/\n/g) || []).length + 1);
        }
      });
      return Math.max(minH, lines * Math.round(ptUnit * 1.3) + 400);
    });
  }

  /* =====================================================================
     문항 높이 추정 · 단/쪽 강제 배치
     - 한 문항이 단·쪽 경계에서 잘리면 안 된다. 문항마다 (발문 줄 + 그림 + 표 +
       소문항·답안 줄 + 문항 간격)을 계산해, 지금 단에 남은 자리에 다 들어가지
       못하면 명시적으로 columnBreak / pageBreak 를 건다.
     - 글자 폭·줄 높이는 한/글 규칙을 따른다: 한글 1자 = 글자크기(1em),
       줄 높이 = 글자크기 x 줄간격%.
     ===================================================================== */
  const H_ITEM_GAP = 1;   // 문항 사이 1줄
  const H_PART_GAP = 1;   // 가지문제(소문항) 사이 1칸

  function textEm(s) {
    let w = 0;
    for (const ch of String(s == null ? '' : s)) {
      if (/[\u1100-\u11FF\u2E80-\u9FFF\u3000-\u303F\u3130-\u318F\uAC00-\uD7A3\uFF00-\uFFEF]/.test(ch)) w += 100;
      else if (ch === ' ' || ch === '\u00a0') w += 34;
      else w += 52;
    }
    return w / 100;   // 한글 글자 수로 환산한 폭
  }
  const linesFor = (text, perLine) => Math.max(1, Math.ceil(textEm(text) / Math.max(4, perLine)));

  function geomOf(colW, fontH, ls, blankLs) {
    const fh = fontH || 1000;
    return {
      colW, fontH: fh,
      // 한 줄에 들어가는 한글 글자 수 — 한글 한 자 0.92em, 들여쓰기·여백 빼고
      perLine: Math.max(6, Math.floor((colW - 400) / (fh * 0.92))),
      lineH: fh * (ls || 150) / 100,
      blankH: fh * (blankLs || 180) / 100,
      paraAdd: 60
    };
  }

  /* 한 문항을 조각(머리·가지문제)별 높이와 합계로 어림한다 — 단을 넘길 때 어느 가지문제부터
     새 단으로 보낼지 정하는 데도 쓴다. */
  function itemLayout(it, g, o = {}) {
    const per = g.perLine;
    const head = it.type === 'choice' ? `${it.no}. ` : `[서답형${it.no}] `;
    let lead = linesFor(head + (it.stem || '') + ' [총15점]', per) * g.lineH + g.paraAdd;
    if (o.diagramH) lead += o.diagramH + g.paraAdd + 300;
    if (it.table && it.table.header && it.table.header.length) {
      const cols = it.table.header.length;
      const tw = (window.SEM && SEM.tableWidths) ? SEM.tableWidths(it.table, g.colW - 1400, g.fontH)
        : Array(cols).fill(Math.floor((g.colW - 1400) / cols));
      const perOf = (ci) => Math.max(4, Math.floor(((tw[ci] || 3000) - 700) / g.fontH) - 1);
      const rowLines = [1];
      it.table.header.forEach((t, ci) => { rowLines[0] = Math.max(rowLines[0], linesFor(t, perOf(ci))); });
      (it.table.rows || []).forEach(r => {
        let n = 1;
        r.slice(0, cols).forEach((c, ci) => { n = Math.max(n, linesFor(c, perOf(ci))); });
        rowLines.push(n);
      });
      rowLines.forEach(n => { lead += Math.max(1400, n * (g.fontH * 1.4) + 500); });
      lead += g.paraAdd;
    }
    const parts = [];
    if (it.type === 'choice') {
      let h = 0;
      (it.choices || []).forEach(c => { h += linesFor(`① ${c}`, per) * g.lineH; });
      parts.push(h + g.paraAdd);
    } else {
      (it.parts || []).forEach((part, pi) => {
        const slots = (o.slots && o.slots[pi]) || SEM.slotLines(part);
        let h = linesFor(`${part.label}. ${part.question} [10점]`, per - 1) * g.lineH + g.paraAdd;
        slots.forEach(slot => {
          h += g.lineH + g.paraAdd;                       // • 항목 이름:
          if (o.blankMode !== 'answer') h += slot.lines * g.blankH;
        });
        h += g.lineH * H_PART_GAP;                        // 다음 가지문제와 1칸
        parts.push(h);
      });
    }
    const tail = g.lineH * H_ITEM_GAP;                    // 다음 문항과 1줄
    const total = lead + parts.reduce((a, b) => a + b, 0) + tail;
    /* 한/글 실측과 맞춘 보정 — 내어쓰기·답안 줄이 늘어 실제가 더 길어지므로 여유를 둔다 */
    const F = 1.0;
    return { lead: Math.round(lead * F), parts: parts.map(x => Math.round(x * F)), total: Math.round(total * F), tail: Math.round(tail) };
  }

  const itemHeight = (it, g, o = {}) => itemLayout(it, g, o).total;

  /* 답안칸 줄 수 기본값 (가지문제 순서대로) */
  const slotPlan = (it) => (it.parts || []).map(part => SEM.slotLines(part).map(s => ({ label: s.label, lines: s.lines })));
  const scaleSlots = (base, f) => base.map(slots => slots.map(s => ({ label: s.label, lines: Math.max(1, Math.round(s.lines * f)) })));

  /* 한 단에 넣기 위해 답안 줄을 줄여 본다(각 칸 최소 1줄, 전체의 60%까지만) */
  function fitSlots(it, g, o, cap, base, floor = 0.6) {
    const orig = itemHeight(it, g, Object.assign({}, o, { slots: base }));
    for (const f of [0.9, 0.82, 0.75, 0.68, 0.6]) {
      if (f < floor - 1e-6) break;
      const slots = scaleSlots(base, f);
      const h = itemHeight(it, g, Object.assign({}, o, { slots }));
      if (h <= cap) return { slots, h, trimmed: f < 1 };
    }
    return { slots: base, h: orig, trimmed: false };
  }

  /* 문항 하나를 배치한다.
     규칙
     ① 새 문항은 왼쪽/오른쪽 단의 맨 위에서 시작한다.
        다만 앞 문항과 이 문항이 모두 짧아 한 단에 두 개가 넉넉히 들어가면 같은 단 중간에 이어 쓴다.
     ② 지금 단에 다 들어가지 못하면 다음 단·쪽 맨 위로 옮긴다.
     ③ 옮긴 자리에서도 크면 답안 줄을 줄여(60%까지) 넣어 본다.
     ④ 한 단보다 긴 문항은 가지문제(소문항) 경계에서만 다음 단/쪽으로 넘긴다. */
  function placeItem(it, g, o, planner, warnings, base) {
    base = base || slotPlan(it);
    const full = itemHeight(it, g, Object.assign({}, o, { slots: base }));
    const startPos = planner.pos;
    let brk = null;

    // ① 단 맨 위에서 시작 (짧은 두 문항만 같은 단에 이어 씀)
    if (planner.usedNow() > 0 && !planner.shortPair(full)) brk = planner.advance();
    const allCols = () => { const m = {}; (it.parts || []).forEach((_, pi) => { m[pi] = planner.pos.col; }); return m; };
    if (planner.fits(full)) { planner.add(full); planner.itemDone(full); return { plan: base, brk, h: full, partCols: allCols(), startPos, endPos: planner.pos }; }

    // ③ 답안 줄을 줄여 지금 단에 (가지문제가 둘 이상이면 줄이지 않고 가지문제 경계에서 나눈다)
    const canTrim = (it.parts || []).length <= 1;
    if (canTrim) {
      const fit = fitSlots(it, g, o, planner.capNow(), base);
      if (fit.h <= planner.capNow()) {
        planner.add(fit.h); planner.itemDone(fit.h);
        return { plan: fit.slots, brk, h: fit.h, trimmed: fit.trimmed, partCols: allCols(), startPos, endPos: planner.pos };
      }
    }

    // ② 아직 안 옮겼으면 다음 단·쪽으로 옮겨 다시 본다
    if (planner.usedNow() > 0) {
      brk = planner.advance();
      if (planner.fits(full)) { planner.add(full); planner.itemDone(full); return { plan: base, brk, h: full, partCols: allCols(), startPos, endPos: planner.pos }; }
      const fit2 = canTrim ? fitSlots(it, g, o, planner.capNow(), base) : { h: Infinity };
      if (fit2.h <= planner.capNow()) {
        planner.add(fit2.h); planner.itemDone(fit2.h);
        return { plan: fit2.slots, brk, h: fit2.h, trimmed: fit2.trimmed, startPos, endPos: planner.pos };
      }
    }

    // ④ 한 단보다 긴 문항 — 가지문제 경계에서만 나눈다
    const lay = itemLayout(it, g, Object.assign({}, o, { slots: base }));
    const partBreaks = {};
    let tailBreak = null;
    const partCols = {};
    planner.add(lay.lead);
    if (it.type === 'choice') {
      const ch = (lay.parts || [])[0] || 0;
      if (planner.fits(ch)) planner.add(ch);
      else { tailBreak = planner.advance(); planner.add(ch); }
    } else {
      (lay.parts || []).forEach((ph, pi) => {
        if (planner.fits(ph)) { planner.add(ph); partCols[pi] = planner.pos.col; return; }
        partBreaks[pi] = planner.advance();
        planner.add(ph);
        partCols[pi] = planner.pos.col;
      });
    }
    planner.add(lay.tail || 0);
    planner.itemDone(0);
    if (warnings) warnings.push(`${it.no}번 문항이 한 단보다 길어 가지문제 사이에서 단이 나뉩니다.`);
    return { plan: base, brk, h: full, partBreaks, partCols, tailBreak, startPos, endPos: planner.pos };
  }

  /* 지금 단에 들어갈 자리가 있는지 보고, 없으면 다음 단/쪽으로 넘긴다.
     - used/usage: 단마다 얼마나 썼는지 기록 → 마지막 페이지 여백 계산에 쓴다
     - shortPair: 짧은 두 문항만 같은 단에 이어 쓰도록 판단한다 */
  function makePlanner(cfg) {
    let page = 0, col = 0, used = 0, lastItemH = 0;
    const usage = [{ cols: [0, 0] }];
    const ensure = () => { while (usage.length <= page) usage.push({ cols: [0, 0] }); };
    const capAt = (pg, cl) => (pg === 0 ? cfg.firstCaps[cl] : cfg.pageH);
    return {
      capNow() { return capAt(page, col) - used; },
      capAt(pg, cl) { return capAt(pg, cl); },
      usedNow() { return used; },
      nextCap() { return col + 1 < cfg.cols ? capAt(page, col + 1) : cfg.pageH; },
      fits(h) { return h <= capAt(page, col) - used; },
      save() { return { page, col, used, lastItemH, usage: usage.map(u => ({ cols: u.cols.slice() })) }; },
      restore(s) {
        page = s.page; col = s.col; used = s.used; lastItemH = s.lastItemH;
        usage.length = 0; (s.usage || []).forEach(u => usage.push({ cols: u.cols.slice() }));
        ensure();
      },
      /* 한 문항이 남은 자리에 다 들어가지 못하면 다음 단/쪽의 맨 위에서 새로 시작한다 */
      advance() {
        if (col + 1 < cfg.cols) { col++; }
        else { page++; col = 0; ensure(); }
        used = 0; lastItemH = 0;
        usage[page].cols[col] = 0;
        return col === 0 && page > 0 ? 'page' : 'column';
      },
      add(h) { used += h; if (used > usage[page].cols[col]) usage[page].cols[col] = used; },
      itemDone(h) { lastItemH = h; },
      /* 짧은 두 문항이면 같은 단에 이어 쓸 수 있다 */
      shortPair(h) {
        if (used === 0) return true;
        const cap = capAt(page, col);
        return lastItemH > 0 && lastItemH <= cap * 0.45 && h <= cap * 0.45;
      },
      usage() { return usage.map(u => ({ cols: u.cols.slice() })); },
      get pos() { return { page, col, used }; }
    };
  }

  /* 답안 칸에 여유 줄을 더한 계획 (마지막 페이지 채우기) */
  function slotPlanExtra(it, extra) {
    const base = slotPlan(it);
    if (!extra) return base;
    return base.map((slots, pi) => slots.map((s, si) => ({ label: s.label, lines: Math.max(1, s.lines + ((extra[it.no] && extra[it.no][pi] && extra[it.no][pi][si]) || 0)) })));
  }

  /* 문항 배치를 XML 없이 계산한다 (그림 높이는 미리 잰 값) */
  function planAll(items, g, cfg, prep, opts, extra) {
    const planner = makePlanner(cfg);
    const warnings = [];
    const placed = [];
    items.forEach((it, i) => {
      const base = slotPlanExtra(it, extra);
      const st = planner.pos;
      const p = placeItem(it, g, { diagramH: (prep[i] && prep[i].diagramH) || 0, blankMode: opts.blankMode }, planner, extra ? null : warnings, base);
      placed.push(Object.assign({ startPage: st.page, startCol: st.col, endPage: planner.pos.page, endCol: planner.pos.col }, p));
    });
    return { placed, warnings, usage: planner.usage(), pageCount: planner.pos.page + 1 };
  }

  /* 마지막 페이지의 남는 여백을 계산해 문항·가지문제의 풀이 칸을 골고루 늘린다.
     - 마지막 페이지에 끝나는 서답형 문항의 답안 칸부터 늘린다(오른쪽 단 우선)
     - 늘린 뒤에도 쪽수가 그대로이고 바닥 여유가 남을 때만 채택한다 */
  function planWithFill(items, g, cfg, prep, opts) {
    const base = planAll(items, g, cfg, prep, opts, null);
    // 시험지 본문의 마지막 쪽(정답·해설 쪽은 빼고) — 남는 여백을 채울 대상
    const last = base.placed.reduce((m, p) => Math.max(m, p.endPage), 0);
    const caps = (pg) => [pg === 0 ? cfg.firstCaps[0] : cfg.pageH, pg === 0 ? cfg.firstCaps[1] : cfg.pageH];
    const freeCols = (layout) => {
      const u = layout.usage[last] || { cols: [0, 0] };
      const [c0, c1] = caps(last);
      return [Math.max(0, c0 - (u.cols[0] || 0)), Math.max(0, c1 - (u.cols[1] || 0))];
    };
    if (freeCols(base)[0] + freeCols(base)[1] < g.blankH * 3) return base;

    const cloneExtra = (x) => JSON.parse(JSON.stringify(x || {}));
    const candsOf = (layout, col) => {
      const out = [];
      items.forEach((it, i) => {
        if (it.type !== 'essay') return;
        const pl = layout.placed[i];
        if (!pl || pl.endPage !== last) return;
        slotPlan(it).forEach((slots, pi) => {
          const c = (pl.partCols && pl.partCols[pi] != null) ? pl.partCols[pi] : pl.endCol;
          if ((c || 0) !== col) return;
          const lastPart = pi === (it.parts || []).length - 1;
          slots.forEach((s, si) => { if (s.lines >= 2) out.push({ no: it.no, pi, si, cap: (lastPart && si === slots.length - 1) ? 34 : 9 }); });
        });
      });
      return out;
    };
    const addLines = (extra, list, n, cap) => {
      if (!list.length) return 0;
      const added = {};
      let left = n;
      while (left > 0) {
        let progressed = false;
        for (const c of list) {
          if (left <= 0) break;
          const key = `${c.no}-${c.pi}-${c.si}`;
          const used = added[key] || 0;
          const prev = ((extra[c.no] || {})[c.pi] || {})[c.si] || 0;
          if (prev + used >= (c.cap || cap)) continue;
          added[key] = used + 1; left--; progressed = true;
          extra[c.no] = extra[c.no] || {};
          extra[c.no][c.pi] = extra[c.no][c.pi] || {};
          extra[c.no][c.pi][c.si] = (extra[c.no][c.pi][c.si] || 0) + 1;
        }
        if (!progressed) break;
      }
      return n - left;
    };

    let cur = base, acc = {};
    for (let round = 0; round < 6; round++) {
      const free = freeCols(cur);
      // 남은 곳이 넓은 단부터 (보통 오른쪽 단을 바닥까지 채운다)
      const order = free[1] >= free[0] ? [1, 0] : [0, 1];
      let improved = false;
      for (const col of order) {
        const lines = Math.floor((free[col] * 0.95) / g.blankH);
        if (lines < 3) continue;
        const list = candsOf(cur, col);
        if (!list.length) continue;
        const extra = cloneExtra(acc);
        const n = addLines(extra, list, lines, 6);
        if (!n) continue;
        const lay = planAll(items, g, cfg, prep, opts, extra);
        if (lay.pageCount > base.pageCount) continue;
        cur = lay; acc = extra; improved = true;
        break;
      }
      if (!improved) break;
    }
    if (Object.keys(acc).length) cur.fillExtra = acc;
    return cur;
  }

  async function buildSection(exam, opts) {
    const m = exam.meta;
    const items = exam.items || [];
    const blocks = [];
    const images = [];
    const colW = COL_W;

    // 1) 머리 표 — 주례여중 원본과 같이 2줄
    blocks.push(p([{ tbl: headTableXml(exam) }], 1));

    // 2) 2단 전환 — 문항배점 상자는 1쪽 왼쪽 단 맨 위
    blocks.push(p([{ ctrl: colCtrl(2) }], 0));

    const essay = items.filter(it => it.type === 'essay');
    const choice = items.filter(it => it.type === 'choice');
    const sumOf = (list) => list.reduce((s, it) => s + (Number(it.points) || 0), 0);
    const totalPts = sumOf(items);
    const boxParas = [{ text: `■ 총 ( ${items.length} )문항 --> ${totalPts}점`, charPr: 3, paraPr: 8 }];
    if (choice.length) boxParas.push({ text: `   객관식 : ( ${choice.length} )문항(${sumOf(choice)}점)`, charPr: 3, paraPr: 8 });
    if (essay.length) boxParas.push({ text: `   서답형 : ( ${essay.length} )문항(${sumOf(essay)}점)`, charPr: 3, paraPr: 8 });
    boxParas.push({ text: '• 모든 문항에 배점 표시되어 있음.', charPr: 3, paraPr: 8 });
    blocks.push(p([{ tbl: table([
      [{ text: '문항배점', charPr: 4, paraPr: 1 }],
      [{ paras: boxParas }]
    ], { widths: [colW - 1200], rowH: [1200, 4400] }) }], 1));
    if (m.notice) blocks.push(p([{ t: m.notice, charPr: 3 }], 2));

    // 3) 문항 — 한 문항이 단·쪽 경계에서 잘리지 않게 문항별로 높이를 재고 강제로 나눈다
    const KEEP = { 0: 11, 7: 13, 4: 14, 1: 15, 16: 18 };
    const withKeep = (xml) => xml.replace(/paraPrIDRef="(\d+)"/g, (m, id) => `paraPrIDRef="${KEEP[id] ?? id}"`);
    const g = geomOf(colW, 1000, 150, 180);
    /* 1쪽 첫 단 자리 — 한/글 실측(머리 표 2줄 + 문단 여백 ≈ 52mm, 문항배점 상자 ≈ 28mm).
       이 값을 작게 잡으면 1쪽 단에 글이 넘쳐 다음 쪽에 한 줄짜리 쪽이 생긴다. */
    const headBlockH = 15000;
    const pointsH = 8000;
    const noticeH = m.notice ? 2000 : 400;
    /* 본문이 들어가는 높이 — 머리말·꼬리말 여백까지 빼고 보수적으로 잡는다(뷰어 차이 대비) */
    const safeH = PAGE_H - (MT + MH) - (MB + MF);
    const cfg = {
      pageH: safeH, cols: 2,
      firstCaps: [safeH - headBlockH - pointsH - noticeH, safeH - headBlockH]
    };

    // 그림을 먼저 만들어 높이 계산에 넣는다(배치를 다시 계산해도 다시 굽지 않도록 한 번만)
    const warnings = [];
    const prep = [];
    for (const it of items) {
      let img = null, diagramH = 0;
      if (it.diagram) {
        try {
          const r = await rasterize(it.diagram, colW - 1500);
          if (r && !r.blank) {
            img = r; img.name = `image${images.length + 1}`; images.push(img); diagramH = img.hUnit;
          } else {
            warnings.push(`${it.no}번 그림이 빈 이미지로 나와 넣지 않았습니다(선 색·도형을 확인하세요).`);
            img = null;
          }
        } catch (e) {
          warnings.push(`${it.no}번 그림을 PNG로 바꾸지 못했습니다.${e && e.message ? ' (' + e.message + ')' : ''}`);
          img = null;
        }
      }
      prep.push({ img, diagramH });
    }

    // 배치(마지막 페이지 빈 곳은 답안 칸을 늘려 채운다)
    const layout = planWithFill(items, g, cfg, prep, opts);
    /* 단 구분선이 페이지 바닥까지 내려가도록 단별 빈 줄 수를 미리 정한다 */
    const FILL_H = 1050;                       // charPr 7(7pt) × 줄간격 150% ≈ 3.7mm
    const fillLineH = FILL_H;
    const capsAt = (pg, cl) => (pg === 0 ? cfg.firstCaps[cl] : cfg.pageH);
    const lastFilledPos = lastFilled(layout.usage);
    const fillQ = opts.noFill ? [] : fillQueueOf(layout.usage, capsAt, lastFilledPos.pg, fillLineH, 1.5);
    const breakOpt = (kind) => (kind === 'page' ? { pageBreak: true } : kind === 'column' ? { columnBreak: true } : {});
    let prevGapIdx = -1;   // 앞 문항 뒤에 놓인 빈 줄 문단의 위치(여기에 단·쪽 나눔을 건다)
    const addBreak = (xml, kind) => String(xml).replace(/^(<hp:p\b[^>]*?)pageBreak="0" columnBreak="0"/,
      `$1pageBreak="${kind === 'page' ? 1 : 0}" columnBreak="${kind === 'column' ? 1 : 0}"`);
    const itemStartIdx = blocks.length;

    items.forEach((it, i) => {
      const itemXml = [];
      const { img } = prep[i];
      const placed = layout.placed[i];
      const plan = placed.plan;
      const base = slotPlan(it);
      const reduced = plan.some((slots, pi) => slots.some((s, si) => s.lines < ((base[pi] && base[pi][si] && base[pi][si].lines) || s.lines)));
      if (reduced) warnings.push(`${it.no}번 문항을 한 단에 넣으려고 시험지 답안 줄을 줄였습니다(서답형 답안지에는 원래 줄 수대로 인쇄됩니다).`);
      const brk = placed.brk;
      const partBreaks = placed.partBreaks || {};
      // 한/글은 나눔 표시가 있는 문단 뒤에서 단·쪽을 나눈다 → 앞의 빈 줄 문단에 표시를 건다
      if (brk) {
        if (prevGapIdx >= 0) blocks[prevGapIdx] = addBreak(blocks[prevGapIdx], brk);
        else blocks.push(p([{ t: ' ', charPr: 5 }], 2, breakOpt(brk)));
      }

      const headRuns = [{ t: it.type === 'choice' ? `${it.no}. ` : `[서답형${it.no}] `, charPr: 1 }];
      headRuns.push({ t: keepUnit(it.stem || ''), charPr: 0 });
      headRuns.push({ t: it.type === 'choice' ? ` [${fmtPts(it.points)}점]` : ` [총${fmtPts(it.points)}점]`, charPr: 3 });
      itemXml.push(p(headRuns, 0));
      if (img) itemXml.push(p([{ pic: pic(img, img.wUnit, img.hUnit) }], 1));
      if (it.table) {
        const heads = it.table.header || [];
        const rowsData = (it.table.rows || []).map(r => {
          const out = r.slice(0, heads.length);
          while (out.length < heads.length) out.push('');
          return out;
        });
        const widths = (window.SEM && SEM.tableWidths) ? SEM.tableWidths(it.table, colW - 1400, 800)
          : Array(Math.max(1, heads.length)).fill(Math.floor((colW - 1400) / Math.max(1, heads.length)));
        const rows = [heads.map(h => ({ text: keepUnit((window.SEM && SEM.unitGroup) ? SEM.unitGroup(h) : h), charPr: 3, paraPr: 1, fill: 4 }))]
          .concat(rowsData.map(r => r.map(c => ({ text: keepUnit((window.SEM && SEM.unitGroup) ? SEM.unitGroup(c) : c), charPr: 3, paraPr: 1 }))));
        itemXml.push(p([{ tbl: table(rows, { widths, rowH: rows.map(() => 1400) }) }], 1));
      }
      if (it.type === 'choice') {
        const marks = ['①', '②', '③', '④', '⑤'];
        const runs = [];
        (it.choices || []).forEach((c, i2) => {
          if (i2) runs.push({ br: true, charPr: 5 });
          runs.push({ t: `${marks[i2]} ${keepUnit(c)}`, charPr: 5 });
        });
        if (runs.length) {
          if (placed.tailBreak && itemXml.length) itemXml[itemXml.length - 1] = addBreak(itemXml[itemXml.length - 1], placed.tailBreak);
          else if (placed.tailBreak) itemXml.push(p([{ t: ' ', charPr: 5 }], 2, breakOpt(placed.tailBreak)));
          itemXml.push(p(runs, 4));
        }
      } else {
        (it.parts || []).forEach((part, pi) => {
          const runs = [{ t: `${part.label}. ${keepUnit(part.question)}`, charPr: 5 }];
          if (part.points != null && part.points !== '') runs.push({ t: ` [${fmtPts(part.points)}점]`, charPr: 3 });
          // 가지문제 사이는 한 줄(1칸) 띄우고, 넘치는 가지문제는 그 앞 빈 줄에서 단/쪽을 나눈다
          const pb = partBreaks[pi];
          if (pi || pb) itemXml.push(p([{ t: ' ', charPr: 5 }], 2, breakOpt(pb)));
          itemXml.push(p(runs, 21));
          const slots = (plan && plan[pi]) || SEM.slotLines(part);
          slots.forEach(slot => {
            itemXml.push(p([{ t: `• ${slot.label}:`, charPr: 5 }], 23));
            if (opts.blankMode !== 'answer') {
              for (let k = 0; k < slot.lines; k++) itemXml.push(p([{ t: ' ', charPr: 5 }], 16));
            }
          });
        });
      }
      itemXml.forEach((xml, idx) => blocks.push(idx < itemXml.length - 1 ? withKeep(xml) : xml));
      blocks.push(p([{ t: ' ', charPr: 5 }], 2));
      prevGapIdx = blocks.length - 1;
    });
    const bodyEndIdx = blocks.length;

    if (opts.includeKey !== false) {
      blocks.push(p([{ ctrl: colCtrl(1) }], 0, { pageBreak: true }));
      blocks.push(p([{ t: '정답 및 해설', charPr: 6 }], 6));
      const choices = items.filter(it => it.type === 'choice');
      if (choices.length) {
        const widths = [5000].concat(choices.map(() => Math.floor((CONTENT_W - 5000) / choices.length)));
        const rows = [
          [{ text: '문항', charPr: 4, paraPr: 1, fill: 4 }].concat(choices.map(c => ({ text: String(c.no), charPr: 3, paraPr: 1, fill: 4 }))),
          [{ text: '정답', charPr: 4, paraPr: 1 }].concat(choices.map(c => ({ text: `${c.answer || ''}`, charPr: 1, paraPr: 1 })))
        ];
        blocks.push(p([{ tbl: table(rows, { widths, rowH: [1500, 1500] }) }], 1));
      }
      items.forEach(it => {
        const out = [];
        out.push({ t: `${it.no}. ${it.intent ? '출제의도: ' + it.intent : ''}`, charPr: 2 === 0 ? 0 : 5 });
        blocks.push(p(out, 8));
        if (it.type === 'choice') {
          blocks.push(p([{ t: `정답: ${'①②③④⑤'[(it.answer || 1) - 1]}  ${it.explanation || ''}`, charPr: 0 }], 8));
        } else {
          (it.parts || []).forEach(part => {
            blocks.push(p([{ t: `${part.label} 정답: ${part.answer || ''}`, charPr: 0 }], 8));
            if (part.rubric) {
              String(part.rubric).split('\n').map(t => t.trim()).filter(Boolean)
                .forEach((ln, li) => blocks.push(p([{ t: (li ? '   ' : '채점기준: ') + ln, charPr: 3 }], 8)));
            }
          });
        }
        if (it.wrongNote) blocks.push(p([{ t: `오답풀이: ${it.wrongNote}`, charPr: 3 }], 8));
        blocks.push(p([{ t: ' ', charPr: 3 }], 2));
      });
    }

    const secXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes" ?><hs:sec ${NS}>${secPrStart(footerBlock(m.footerGrade || m.grade, m.subject, m.school || ''))}${padColumns(blocks, itemStartIdx, bodyEndIdx, fillQ, () => p([{ t: ' ', charPr: 7 }], 24)).join('')}</hs:sec>`;
    return {
      xml: withColLine(secXml), images, warnings,
      layout: { usage: layout.usage, firstCaps: cfg.firstCaps, pageH: cfg.pageH, fillQ, lineH: fillLineH }
    };
  }

  /* =====================================================================
     결재 4종 문서 — 답안지 · 채점기준표 · 이원목적분류표
     (기본 양식과 학교 양식이 같은 문단 빌더를 쓴다: ids만 다르다)
     ===================================================================== */
  const defIds = () => ({
    bodyChar: '0', bodyPara: '0', smallChar: '3', boldChar: '1', titleChar: '8',
    partPara: '12', choicePara: '14', centerPara: '1', titlePara: '17', linePara: '16',
    ansLinePara: '19', labelPara: '2', tightPara: '20', lineBF: '7', boxBF: '8',
    tableBF: '2', cellBF: '2', headerFill: '4', styleId: '0', contentW: CONTENT_W, colW: CONTENT_W,
    pageH: PAGE_H - MT - MB - MH - MF - 2500, page1H: PAGE_H - MT - MB - MH - MF - 2500 - 17000
  });

  const docTitlePara = (text, ids) => p([{ t: text, charPr: ids.titleChar || ids.boldChar }], ids.titlePara || ids.centerPara, { styleId: ids.styleId });

  function answerIdTableXml(exam, ids) {
    const W = ids.contentW;
    const widths = RATIO(W, [0.11, 0.30, 0.11, 0.30, 0.08, 0.10]);
    const total = (exam.items || []).filter(it => it.type === 'essay')
      .reduce((s, it) => s + (Number(it.points) || 0), 0);
    return table([
      [{ text: '학번', charPr: ids.boldChar, paraPr: ids.centerPara, fill: ids.headerFill },
        { text: '', charPr: ids.bodyChar, paraPr: ids.centerPara },
        { text: '이름', charPr: ids.boldChar, paraPr: ids.centerPara, fill: ids.headerFill },
        { text: '', charPr: ids.bodyChar, paraPr: ids.centerPara },
        { text: '총점', charPr: ids.boldChar, paraPr: ids.centerPara, fill: ids.headerFill },
        { text: `/ ${fmtPts(total)}점`, charPr: ids.smallChar, paraPr: ids.centerPara }]
    ], { widths, rowH: [2600], tableBF: ids.tableBF, cellBF: ids.cellBF });
  }

  /* =====================================================================
     서답형 답안지 — 시안 C
     3열 표(문항 | 답안 작성란 | 득점)만. 발문은 넣지 않는다.
     필기 줄 높이를 줄여 A4 2쪽(양면 1장) 안에 들어가게 맞춘다.
     ===================================================================== */
  function answerSheetRows(exam, maxLines) {
    const items = (exam.items || []).filter(it => it.type === 'essay');
    const rows = [];
    items.forEach(it => {
      rows.push({ set: `[서답형 ${it.no}] (${fmtPts(it.points)}점)` });
      const parts = it.parts || [];
      if (!parts.length) rows.push({ no: String(it.no), pts: it.points, slots: [{ label: '풀이과정', lines: 5 }] });
      else parts.forEach((part, pi) => rows.push({
        no: part.label || `${it.no}-${pi + 1}`, pts: part.points,
        slots: SEM.slotLines(part).map(sl => maxLines ? Object.assign({}, sl, { lines: Math.min(sl.lines, maxLines) }) : sl)
      }));
    });
    return rows;
  }

  /* 표의 행 하나가 필기 줄 한 줄 — 칸 테두리로 줄을 그린다(한글·뷰어 모두 보이게)
     한 표가 쪽을 넘지 않게 쪽마다 표를 따로 만들고, 사이에 쪽 나눔 문단을 넣는다. */
  const ANS_LH = [1700, 1550, 1450, 1350];   // 필기 줄 높이 후보(HWPUNIT) ≈ 5.3~3.7 mm

  /* 머리 부분(머리 표·제목·학번 표)이 차지하는 높이 어림 — 첫 쪽에 남는 자리를 잡는다 */
  function estXmlHeight(xml) {
    const src = String(xml || '');
    let h = 0;
    src.replace(/<hp:sz width="\d+" widthRelTo="ABSOLUTE" height="(\d+)"/g, (m, v) => { h += Number(v) + 300; return m; });
    const rest = src.replace(/<hp:tbl[\s\S]*?<\/hp:tbl>/g, '');
    const paras = (rest.match(/<hp:p\s/g) || []).length;
    return h + paras * 1600;
  }

  /* 한글 원본 문단/표 하나가 차지하는 높이 어림 (표는 원본이 적어 둔 높이를 믿는다) */
  function estBlockHeight(xml) {
    const src = String(xml || '');
    let h = 0;
    let tables = 0;
    let rest = src.replace(/<hp:footer\b[\s\S]*?<\/hp:footer>/g, '').replace(/<hp:header\b[\s\S]*?<\/hp:header>/g, '');
    rest = rest.replace(/<hp:tbl\b[\s\S]*?<\/hp:tbl>/g, (m) => {
      tables++;
      const sz = m.match(/<hp:sz [^>]*height="(\d+)"/);
      h += (sz ? Number(sz[1]) : 0) + 300;
      return '';
    });
    const paras = (rest.match(/<hp:p\s/g) || []).length;
    return h + Math.max(0, paras - tables) * 1600;   // 표만 들어 있는 문단은 줄로 치지 않는다
  }

  function answerSheetBlocks(exam, ids, LH) {
    const W = ids.contentW;
    const noW = Math.round(W * 0.13);
    const lineBF = ids.lineBF || '7';        // 아래선만
    const boxBF = ids.boxBF || ids.cellBF;   // 좌·우·아래
    const labelPara = ids.labelPara || ids.partPara || ids.centerPara;
    const cellPara = ids.tightPara || labelPara;   // 칸 높이는 표(cellSz)가 정하고 글은 그 안에
    const head = [
      { text: '문항', charPr: ids.boldChar, paraPr: ids.centerPara, fill: ids.headerFill },
      { text: '답안 작성란', charPr: ids.boldChar, paraPr: ids.centerPara, fill: ids.headerFill },
      { text: '득점', charPr: ids.boldChar, paraPr: ids.centerPara, fill: ids.headerFill }
    ];
    const blockH = Math.max(LH, 1400);   // 라벨이 붙은 첫 줄은 글자가 커서 조금 더 높인다
    const blocks = [];         // 세트 하나 = 블록 하나(세트 머리행 + 소문항들)
    let cur = null;
    answerSheetRows(exam, ids.maxSlotLines).forEach(r => {
      if (r.set) {
        cur = { rows: [[{ text: r.set, charPr: ids.boldChar, paraPr: labelPara, span: 3, fill: ids.headerFill }]], h: [1400], parts: [] };
        blocks.push(cur);
        return;
      }
      const slots = r.slots || [];
      const hasPts = r.pts != null && r.pts !== '';
      const lines = slots.reduce((s, sl) => s + Math.max(1, sl.lines), 0) || 1;
      const rows = [], h = [];
      let first = true;
      slots.forEach(slot => {
        const n = Math.max(1, slot.lines);
        for (let i = 0; i < n; i++) {
          rows.push([
            first ? {
              paras: [
                { text: String(r.no), charPr: ids.boldChar, paraPr: ids.centerPara },
                { text: hasPts ? `(${fmtPts(r.pts)}점)` : ' ', charPr: ids.smallChar, paraPr: ids.centerPara }
              ], fill: boxBF, rowSpan: lines
            } : null,
            { text: i === 0 ? `• ${slot.label}:` : ' ', charPr: i === 0 ? ids.boldChar : ids.smallChar, paraPr: cellPara, fill: lineBF },
            first ? { text: `/ ${hasPts ? fmtPts(r.pts) : ''}`, charPr: ids.bodyChar, paraPr: ids.centerPara, fill: boxBF, rowSpan: lines } : null
          ]);
          h.push(i === 0 ? blockH : LH);
          first = false;
        }
      });
      const part = { rows, h };
      if (!cur) { cur = { rows: [], h: [], parts: [] }; blocks.push(cur); }
      cur.parts.push(part);
      part.rows.forEach(x => cur.rows.push(x));
      part.h.forEach(x => cur.h.push(x));
    });
    return { head, blocks, widths: [noW, W - noW * 2, noW], headH: LH };
  }

  function answerSheetPlan(exam, ids, LH) {
    const { head, blocks, widths, headH } = answerSheetBlocks(exam, ids, LH);
    const cap1 = ids.page1H || 60000;
    const capN = ids.pageH || 72000;
    const chunks = [];
    let cur = [], used = headH, cap = cap1;
    const put = (b) => {
      const bh = b.h.reduce((a, c) => a + c, 0);
      if (cur.length && used + bh > cap) { chunks.push(cur); cur = []; used = headH; cap = capN; }
      cur.push(b); used += bh;
    };
    blocks.forEach(b => {
      /* 소문항 단위로 쪽을 채운다. 세트 머리행은 첫 소문항과 붙여 둔다 */
      const parts = b.parts || [];
      if (!parts.length) { put(b); return; }
      const headRows = b.rows.length - parts.reduce((s, pt) => s + pt.rows.length, 0);
      parts.forEach((pt, i) => put(i === 0 && headRows
        ? { rows: b.rows.slice(0, headRows).concat(pt.rows), h: b.h.slice(0, headRows).concat(pt.h) }
        : pt));
    });
    if (cur.length) chunks.push(cur);
    return { head, widths, headH, chunks, LH };
  }

  function answerSheetParas(exam, ids) {
    if (!answerSheetRows(exam).length) {
      return [p([{ t: '서답형 문항이 없습니다. 설계에서 서답형 세트를 넣으면 이곳에 답안 칸이 만들어집니다.', charPr: ids.smallChar }], ids.bodyPara, { styleId: ids.styleId })];
    }
    let plan = null;
    // 2쪽을 먼저 노리고, 안 되면 3쪽(칸당 최대 줄 수를 4 → 3줄로) — 그보다 더 줄이지는 않는다
    const tries = [[2, 0], [3, 0], [3, 4], [3, 3]];
    search: for (const [pages, maxSlotLines] of tries) {
      for (const lh of ANS_LH) {
        plan = answerSheetPlan(exam, Object.assign({}, ids, { maxSlotLines }), lh);
        if (plan.chunks.length <= pages) break search;
      }
    }
    const opts = {
      tableBF: ids.tableBF, cellBF: ids.cellBF, pageBreak: 'TABLE',
      cellPad: { l: 283, r: 283, t: 200, b: 110 }
    };
    const out = [];
    plan.chunks.forEach((chunk, ci) => {
      const rows = [plan.head.slice()];
      const rowH = [plan.headH];
      chunk.forEach(b => { b.rows.forEach(r => rows.push(r)); b.h.forEach(h => rowH.push(h)); });
      out.push(p([{ tbl: table(rows, Object.assign({ widths: plan.widths, rowH }, opts)) }], ids.centerPara,
        { styleId: ids.styleId, pageBreak: ci > 0 }));
    });
    return out;
  }

  const RATIO = (W, ratios) => {
    const out = ratios.map(r => Math.round(W * r));
    out[out.length - 1] = W - out.slice(0, -1).reduce((a, b) => a + b, 0);
    return out;
  };

  function rubricParas(exam, ids, opts = {}) {
    const out = [];
    const items = exam.items || [];
    const essays = items.filter(i => i.type === 'essay');
    const choices = items.filter(i => i.type === 'choice');
    const W = ids.contentW;
    out.push(p([{ t: '※ 소문항 배점의 합이 문항 배점과 같도록 하였고, 인정 정답과 감점·오답 기준을 함께 적었습니다.', charPr: ids.smallChar }], ids.bodyPara, { styleId: ids.styleId }));

    if (essays.length) {
      const widths = RATIO(W, [0.07, 0.08, 0.15, 0.05, 0.34, 0.13, 0.18]);
      const HEAD = [
        { text: '문항', charPr: ids.boldChar, paraPr: ids.centerPara, fill: ids.headerFill },
        { text: '소문항', charPr: ids.boldChar, paraPr: ids.centerPara, fill: ids.headerFill },
        { text: '정답', charPr: ids.boldChar, paraPr: ids.centerPara, fill: ids.headerFill },
        { text: '배점', charPr: ids.boldChar, paraPr: ids.centerPara, fill: ids.headerFill },
        { text: '채점기준 (요소별 배점)', charPr: ids.boldChar, paraPr: ids.centerPara, fill: ids.headerFill },
        { text: '인정 정답', charPr: ids.boldChar, paraPr: ids.centerPara, fill: ids.headerFill },
        { text: '감점·오답 기준', charPr: ids.boldChar, paraPr: ids.centerPara, fill: ids.headerFill }
      ];
      /* 문항 하나당 표 하나 — 표(글자처럼 놓인)가 쪽 경계에서 잘려 머리행만 남는 일을 막는다.
         쪽에 들어가는 만큼만 행을 묶고, 넘치면 머리행을 되풀이해 다음 표로 넘긴다. */
      essays.forEach(it => {
        const parts = (it.parts || []);
        const rows = [HEAD.slice()];
        if (!parts.length) {
          rows.push([
            { text: `${it.no} (${fmtPts(it.points)}점)`, charPr: ids.boldChar, paraPr: ids.centerPara },
            { text: '—', charPr: ids.smallChar, paraPr: ids.centerPara },
            { text: '—', charPr: ids.smallChar, paraPr: ids.centerPara },
            { text: fmtPts(it.points), charPr: ids.smallChar, paraPr: ids.centerPara },
            { text: it.wrongNote || '', charPr: ids.smallChar, paraPr: ids.centerPara },
            { text: '', charPr: ids.smallChar, paraPr: ids.centerPara },
            { text: '', charPr: ids.smallChar, paraPr: ids.centerPara }
          ]);
        } else {
          parts.forEach((p2, i) => {
            rows.push([
              { text: i === 0 ? `${it.no} (${fmtPts(it.points)}점)` : '', charPr: ids.boldChar, paraPr: ids.centerPara },
              { text: p2.label || `${it.no}-${i + 1}`, charPr: ids.smallChar, paraPr: ids.centerPara },
              { text: String(p2.answer || ''), charPr: ids.smallChar, paraPr: ids.centerPara },
              { text: p2.points != null && p2.points !== '' ? fmtPts(p2.points) : '', charPr: ids.smallChar, paraPr: ids.centerPara },
              multiParaCell(String(p2.rubric || ''), ids.smallChar, ids.centerPara),
              { text: (p2.acceptedAnswers || []).join(' / '), charPr: ids.smallChar, paraPr: ids.centerPara },
              { text: String(p2.deductionRules || ''), charPr: ids.smallChar, paraPr: ids.centerPara }
            ]);
          });
        }
        const rowH = autoRowH(rows, widths);
        const budget = (ids.pageH || 60000) - 19000;
        let from = 1;
        while (from < rows.length) {
          let to = from, used = rowH[0];
          while (to < rows.length && (to === from || used + rowH[to] <= budget)) used += rowH[to++];
          const chunk = [rows[0]].concat(rows.slice(from, to));
          out.push(p([{ tbl: table(chunk, { widths, rowH: [rowH[0]].concat(rowH.slice(from, to)), tableBF: ids.tableBF, cellBF: ids.cellBF, repeatHeader: true, pageBreak: 'NONE' }) }], ids.centerPara, { styleId: ids.styleId }));
          from = to;
        }
      });
      out.push(p([{ t: ' ', charPr: ids.smallChar }], ids.bodyPara, { styleId: ids.styleId }));
    }

    if (choices.length) {
      const widths = RATIO(W, [0.085, 0.085, 0.055, 0.42, 0.355]);
      const rows = [[
        { text: '문항', charPr: ids.boldChar, paraPr: ids.centerPara, fill: ids.headerFill },
        { text: '정답', charPr: ids.boldChar, paraPr: ids.centerPara, fill: ids.headerFill },
        { text: '배점', charPr: ids.boldChar, paraPr: ids.centerPara, fill: ids.headerFill },
        { text: '해설', charPr: ids.boldChar, paraPr: ids.centerPara, fill: ids.headerFill },
        { text: '오답풀이', charPr: ids.boldChar, paraPr: ids.centerPara, fill: ids.headerFill }
      ]];
      choices.forEach(c => {
        rows.push([
          { text: `${c.no}`, charPr: ids.boldChar, paraPr: ids.centerPara },
          { text: `①②③④⑤`[(Number(c.answer) || 1) - 1] || '', charPr: ids.boldChar, paraPr: ids.centerPara },
          { text: fmtPts(c.points), charPr: ids.smallChar, paraPr: ids.centerPara },
          { text: String(c.explanation || ''), charPr: ids.smallChar, paraPr: ids.centerPara },
          { text: String(c.wrongNote || ''), charPr: ids.smallChar, paraPr: ids.centerPara }
        ]);
      });
      out.push(p([{ tbl: table(rows, { widths, rowH: autoRowH(rows, widths), tableBF: ids.tableBF, cellBF: ids.cellBF, repeatHeader: true, pageBreak: 'NONE' }) }], ids.centerPara, { styleId: ids.styleId }));
    }
    return out;
  }

  function mapRows(exam) {
    const items = exam.items || [];
    const rows = [[
      '문항번호', '성취기준', '평가요소', '난이도', '문항유형', '배점', '정답'
    ]];
    items.forEach(it => {
      rows.push([
        String(it.no),
        it.standard || '',
        (window.SEM && SEM.evalElementOf) ? SEM.evalElementOf(it, (it.parts || [])[0]) : '지식·이해',
        it.difficulty || '중',
        it.type === 'choice' ? '선택형' : '서답형',
        Number(it.points) || 0,
        (window.SEM && SEM.answerTextOf) ? SEM.answerTextOf(it) : ''
      ]);
    });
    const total = items.reduce((s, it) => s + (Number(it.points) || 0), 0);
    rows.push(['합계', '', '', '', '', total, '']);
    return rows;
  }

  function mapParas(exam, ids, opts = {}) {
    const W = ids.contentW;
    const widths = RATIO(W, [0.11, 0.19, 0.15, 0.10, 0.13, 0.09, 0.23]);
    const data = mapRows(exam);
    const headRow = data[0].map(v => ({ text: String(v), charPr: ids.boldChar, paraPr: ids.centerPara, fill: ids.headerFill }));
    const bodyRows = data.slice(1, -1).map(r => r.map((v, ci) => ({
      text: String(v == null ? '' : v),
      charPr: ci === 0 ? ids.boldChar : ids.smallChar,
      paraPr: ids.centerPara
    })));
    const totalCells = [
      { text: '합계', charPr: ids.boldChar, paraPr: ids.centerPara, span: 5 },
      { text: String(data[data.length - 1][5]), charPr: ids.boldChar, paraPr: ids.centerPara },
      { text: '', charPr: ids.smallChar, paraPr: ids.centerPara }
    ];
    // 한 표가 한 쪽을 넘지 않도록 행을 나눠 여러 표로 (머리행은 표마다 반복)
    const budget = 56000;
    const tables = [];
    let cur = [], curH = 2200;
    const flush = (withTotal) => {
      const rows = [headRow.slice()].concat(cur);
      const rowH = [2200].concat(cur.map(c => c.__h || 1600));
      if (withTotal) { rows.push(totalCells); rowH.push(1600); }
      tables.push({ rows, rowH });
      cur = []; curH = 2200;
    };
    bodyRows.forEach(cells => {
      const h = autoRowH([cells], widths, 850, 1200)[0];
      cells.__h = h;
      if (cur.length && curH + h > budget) flush(false);
      cur.push(cells);
      curH += h;
    });
    if (cur.length || !tables.length) flush(true);
    else {
      // 마지막 표에 합계행 붙이기
      const last = tables[tables.length - 1];
      last.rows.push(totalCells);
      last.rowH.push(1600);
    }
    const out = [];
    tables.forEach(t => {
      out.push(p([{ tbl: table(t.rows, { widths, rowH: t.rowH, tableBF: ids.tableBF, cellBF: ids.cellBF, repeatHeader: true, pageBreak: 'NONE' }) }], ids.centerPara, { styleId: ids.styleId }));
    });
    return out;
  }

  function sectionWrap(exam, blocks, images) {
    return { xml: `<?xml version="1.0" encoding="UTF-8" standalone="yes" ?><hs:sec ${NS}>${secPrStart('')}${blocks.join('')}</hs:sec>`, images: images || [] };   // 쪽번호·저작권 꼬리말은 시험지에만
  }

  function buildDefaultDoc(kind, exam, opts = {}) {
    pid = 0;
    const ids = defIds();
    const blocks = [p([{ tbl: headTableXml(exam) }], 1)];
    if (kind === 'answer') {
      blocks.push(docTitlePara('서답형 답안지', ids));
      blocks.push(p([{ tbl: answerIdTableXml(exam, ids) }], 1));
      blocks.push(...answerSheetParas(exam, ids));
    } else if (kind === 'rubric') {
      blocks.push(docTitlePara('정답 및 채점기준표', ids));
      blocks.push(...rubricParas(exam, ids, opts));
    } else if (kind === 'map') {
      blocks.push(docTitlePara('이원목적분류표', ids));
      blocks.push(...mapParas(exam, ids, opts));
    }
    return sectionWrap(exam, blocks);
  }


  function contentHpf(images) {
    const imgs = images.map(im => `<opf:item id="${im.name}" href="BinData/${im.name}.png" media-type="image/png" isEmbeded="1"/>`).join('');
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes" ?><opf:package ${NS} version="" unique-identifier="" id="">
<opf:metadata><opf:title/><opf:language>ko</opf:language><opf:meta name="creator" content="text">과학 출제 스튜디오</opf:meta><opf:meta name="CreatedDate" content="text"/><opf:meta name="ModifiedDate" content="text"/></opf:metadata>
<opf:manifest><opf:item id="header" href="Contents/header.xml" media-type="application/xml"/><opf:item id="section0" href="Contents/section0.xml" media-type="application/xml"/><opf:item id="settings" href="settings.xml" media-type="application/xml"/>${imgs}</opf:manifest>
<opf:spine><opf:itemref idref="header" linear="yes"/><opf:itemref idref="section0" linear="yes"/></opf:spine></opf:package>`;
  }

  const versionXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes" ?><hv:HCFVersion xmlns:hv="http://www.hancom.co.kr/hwpml/2011/version" tagetApplication="WORDPROCESSOR" major="5" minor="1" micro="0" buildNumber="1" os="1" xmlVersion="1.5" application="Hancom Office Hangul" appVersion="11, 0, 0, 3524 WIN32LEWindows_8"/>`;
  const settingsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes" ?><ha:HWPApplicationSetting xmlns:ha="http://www.hancom.co.kr/hwpml/2011/app" xmlns:config="urn:oasis:names:tc:opendocument:xmlns:config:1.0"><ha:CaretPosition listIDRef="0" paraIDRef="0" pos="0"/></ha:HWPApplicationSetting>`;
  const containerXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes" ?><ocf:container xmlns:ocf="urn:oasis:names:tc:opendocument:xmlns:container" xmlns:hpf="http://www.hancom.co.kr/schema/2011/hpf"><ocf:rootfiles><ocf:rootfile full-path="Contents/content.hpf" media-type="application/hwpml-package+xml"/></ocf:rootfiles></ocf:container>`;
  const manifestXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes" ?><odf:manifest xmlns:odf="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0"/>`;

  /* =====================================================================
     학교 .hwpx 양식 복제 엔진
     - 업로드한 원본의 header.xml은 **바이트 그대로** 다시 넣는다(글꼴·charPr·paraPr·
       borderFill·style 보존).
     - section0.xml은 첫 문단(secPr·머리말·꼬리말·단 설정)과 머리 표/문항배점 표를
       문자열 그대로 살리고, 본문 문항 영역만 원본의 paraPrIDRef/charPrIDRef를 달아 새로 만든다.
     - DOMParser/XMLSerializer로 다시 쓰지 않고 원문 문자열을 잘라 쓰므로 네임스페이스가 깨지지 않는다.
     ===================================================================== */
  const tplErr = (code, detail) => { const e = new Error(code); e.code = code; if (detail) e.detail = detail; return e; };
  const decXml = (s) => String(s == null ? '' : s)
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'").replace(/&#10;/g, '\n').replace(/&amp;/g, '&');
  const toU8 = (input) => input instanceof Uint8Array ? input : new Uint8Array(input);

  function parseXml(text) {
    if (!text || !/^\s*</.test(String(text).replace(/^\uFEFF/, ''))) return null;
    try {
      const doc = new DOMParser().parseFromString(String(text).replace(/^\uFEFF/, ''), 'application/xml');
      if (!doc || doc.getElementsByTagName('parsererror').length) return null;
      return doc;
    } catch (e) { return null; }
  }
  const allEls = (node, name) => Array.from(node.getElementsByTagName('*')).filter(e => e.localName === name);
  const firstEl = (node, name) => allEls(node, name)[0] || null;
  const fragText = (xml) => {
    let out = '';
    String(xml).replace(/<hp:t(?:\s[^>]*)?>([\s\S]*?)<\/hp:t>/g, (m, inner) => { out += decXml(inner); return m; });
    return out;
  };
  const textRuns = (xml) => {
    const out = [];
    String(xml).replace(/<hp:t(?:\s[^>]*)?>([\s\S]*?)<\/hp:t>/g, (m, inner) => { out.push(decXml(inner)); return m; });
    return out;
  };

  /* ---- 문단 스캐너: 중첩(<hp:p> 안 표 안 <hp:p>)을 깊이로 구분 ---- */
  function scanParas(xml) {
    const re = /<hp:p\b([^>]*?)(\/?)>|<\/hp:p>/g;
    const stack = [];
    const out = [];
    let m;
    while ((m = re.exec(xml))) {
      if (m[0] === '</hp:p>') {
        const s = stack.pop();
        if (s != null) out.push({ start: s, end: re.lastIndex, depth: stack.length + 1, xml: xml.slice(s, re.lastIndex) });
      } else if (m[2] === '/') {
        out.push({ start: m.index, end: re.lastIndex, depth: stack.length + 1, xml: m[0] });
      } else {
        stack.push(m.index);
      }
    }
    return out.sort((a, b) => a.start - b.start);
  }
  function scanTopParas(xml) {
    const all = scanParas(xml);
    return all.filter(p => !all.some(q => q !== p && q.start < p.start && q.end >= p.end));
  }
  function scanLeafParas(xml) {
    const all = scanParas(xml);
    return all.filter(p => !all.some(q => q !== p && q.start > p.start && q.end <= p.end));
  }

  function rewriteTexts(xml, fn) {
    return String(xml).replace(/<hp:t(\s[^>]*)?>([\s\S]*?)<\/hp:t>/g, (m, attr, inner) => {
      const next = fn(decXml(inner), inner);
      if (next == null) return m;
      return `<hp:t${attr || ''}>${esc(next)}</hp:t>`;
    });
  }
  const modeOf = (counts) => {
    let best = null, n = -1;
    counts.forEach((c, k) => { if (c > n) { n = c; best = k; } });
    return best;
  };
  const addCount = (counts, k) => counts.set(k, (counts.get(k) || 0) + 1);

  function analyseHeader(doc) {
    const fontfaces = {};
    allEls(doc, 'fontface').forEach(ff => {
      const lang = ff.getAttribute('lang') || '';
      fontfaces[lang] = allEls(ff, 'font').map(f => f.getAttribute('face') || '');
    });
    const charPrs = new Map();
    allEls(doc, 'charPr').forEach(cp => {
      const fr = firstEl(cp, 'fontRef');
      charPrs.set(String(cp.getAttribute('id')), {
        id: String(cp.getAttribute('id')),
        height: Number(cp.getAttribute('height') || 0),
        hangul: fr ? Number(fr.getAttribute('hangul') || 0) : 0,
        bold: !!firstEl(cp, 'bold'),
        color: cp.getAttribute('textColor') || '#000000'
      });
    });
    const paraPrs = new Map();
    allEls(doc, 'paraPr').forEach(pp => {
      const al = firstEl(pp, 'align');
      const ls = firstEl(pp, 'lineSpacing');
      const intent = firstEl(pp, 'intent');
      paraPrs.set(String(pp.getAttribute('id')), {
        id: String(pp.getAttribute('id')),
        align: al ? (al.getAttribute('horizontal') || '') : '',
        lineSpacing: ls ? Number(ls.getAttribute('value') || 0) : 0,
        indent: intent ? Number(intent.getAttribute('value') || 0) : 0
      });
    });
    const borderFills = allEls(doc, 'borderFill').map(b => ({ id: String(b.getAttribute('id')), filled: !!firstEl(b, 'fillBrush') }));
    const faces = (id) => {
      const c = charPrs.get(String(id));
      if (!c) return '';
      const list = fontfaces.HANGUL && fontfaces.HANGUL.length ? fontfaces.HANGUL : (fontfaces.LATIN || []);
      return list[c.hangul] || list[0] || '';
    };
    const pt = (id) => { const c = charPrs.get(String(id)); return c ? Math.round(c.height) / 100 : 0; };
    return { fontfaces, charPrs, paraPrs, borderFills, faces, pt };
  }

  function splitSection(text) {
    const open = text.match(/<hs:sec\b[^>]*>/);
    const close = text.lastIndexOf('</hs:sec>');
    if (!open || close < 0) return null;
    const headEnd = open.index + open[0].length;
    const inner = text.slice(headEnd, close);
    return { head: text.slice(0, headEnd), tail: text.slice(close), inner, paras: scanTopParas(inner) };
  }

  const RE_PRESERVE = /<hp:secPr\b|<hp:footer\b|<hp:header\b|<hp:masterPage\b|<hp:colPr\b/;
  const RE_TBL = /<hp:tbl\b/;
  const RE_HEAD_TBL = /학년도|과목코드|시험\s*범위/;
  const RE_POINTS_TBL = /문항배점|배점\s*현황/;
  const RE_NOTICE = /답안지의 해당란|답은 답안지|바르게 기입/;

  function analyseTemplate(secText, headerText) {
    const doc = parseXml(headerText);
    if (!doc) return null;
    const H = analyseHeader(doc);
    const S = splitSection(secText);
    if (!S) return null;
    const secDoc = parseXml(secText);
    const secPr = secDoc ? firstEl(secDoc, 'secPr') : null;
    if (!secPr) return null;
    const pagePr = firstEl(secPr, 'pagePr');
    const marginEl = pagePr ? firstEl(pagePr, 'margin') : null;
    const page = pagePr ? {
      w: Number(pagePr.getAttribute('width') || 59528),
      h: Number(pagePr.getAttribute('height') || 84188),
      landscape: pagePr.getAttribute('landscape') || 'WIDELY'
    } : { w: PAGE_W, h: PAGE_H, landscape: 'WIDELY' };
    const margins = marginEl ? {
      l: Number(marginEl.getAttribute('left') || 0), r: Number(marginEl.getAttribute('right') || 0),
      t: Number(marginEl.getAttribute('top') || 0), b: Number(marginEl.getAttribute('bottom') || 0),
      header: Number(marginEl.getAttribute('header') || 0), footer: Number(marginEl.getAttribute('footer') || 0)
    } : { l: ML, r: MR, t: MT, b: MB, header: 2834, footer: 1701 };

    let colEl = null;
    allEls(SEC_DOC_ALL(secDoc), 'colPr').forEach(c => {
      if (!colEl || Number(c.getAttribute('colCount') || 1) > Number(colEl.getAttribute('colCount') || 1)) colEl = c;
    });
    const colCount = colEl ? Math.max(1, Number(colEl.getAttribute('colCount') || 1)) : 1;
    const colGap = colEl ? Number(colEl.getAttribute('sameGap') || 0) : 0;
    const colXml = colEl ? (secText.match(/<hp:colPr\b[^>]*\/>/) || [''])[0] : '';

    // 문단 분류
    // 한 문단에 표가 여러 개일 수 있으므로 표 단위로 찾는다
    const allTbls = outerEls(S.inner, 'tbl').map(t => ({ x: t.xml }));
    const headTbl = allTbls.find(o => RE_HEAD_TBL.test(fragText(o.x)) && !RE_POINTS_TBL.test(fragText(o.x)));
    const pointsTbl = allTbls.find(o => RE_POINTS_TBL.test(fragText(o.x)));
    const noticePara = S.paras.map(p => ({ p, x: S.inner.slice(p.start, p.end) }))
      .find(o => !RE_TBL.test(o.x) && RE_NOTICE.test(fragText(o.x)));
    const footerEl = firstEl(secDoc, 'footer');
    const wholeText = fragText(secText);
    const schoolFromFooter = (wholeText.match(/\(([^()]{2,24}(?:중학교|고등학교|학교))\)/) || [])[1] || '';

    // 본문(문항) 문단에서 실제 사용된 스타일 Id 추출
    const bodyParas = S.paras.map(p => S.inner.slice(p.start, p.end)).filter(x =>
      !RE_PRESERVE.test(x) && !(RE_TBL.test(x) && RE_HEAD_TBL.test(fragText(x)) && !RE_POINTS_TBL.test(fragText(x))) &&
      !(RE_TBL.test(x) && RE_POINTS_TBL.test(fragText(x))));
    const charCounts = new Map(), paraCounts = new Map(), styleCounts = new Map();
    bodyParas.forEach(x => {
      x.replace(/<hp:run\b[^>]*charPrIDRef="(\d+)"/g, (m, id) => { addCount(charCounts, id); return m; });
      x.replace(/<hp:p\b[^>]*paraPrIDRef="(\d+)"/g, (m, id) => { addCount(paraCounts, id); return m; });
      x.replace(/<hp:p\b[^>]*styleIDRef="(\d+)"/g, (m, id) => { addCount(styleCounts, id); return m; });
    });
    if (!charCounts.size) S.paras.forEach(p => {
      S.inner.slice(p.start, p.end).replace(/<hp:run\b[^>]*charPrIDRef="(\d+)"/g, (m, id) => { addCount(charCounts, id); return m; });
    });
    const bodyChar = modeOf(charCounts) || '0';
    const bodyPara = modeOf(paraCounts) || '0';
    const styleId = modeOf(styleCounts) || '0';

    // 제목 스타일: 머리 표의 '학년도' 글자에 쓰인 charPr
    let titleChar = null;
    if (headTbl) {
      headTbl.x.replace(/<hp:run\b([^>]*)>([\s\S]*?)<\/hp:run>/g, (m, attr, inner) => {
        if (titleChar == null && /학년도/.test(fragText(inner))) {
          const mm = attr.match(/charPrIDRef="(\d+)"/);
          if (mm) titleChar = mm[1];
        }
        return m;
      });
    }
    // 표 테두리 채우기 Id (원본에 있는 것만 사용)
    let tableBF = null, cellBF = null, headerFill = null;
    const tblSrc = pointsTbl ? pointsTbl.x : (headTbl ? headTbl.x : '');
    const mTbl = tblSrc.match(/<hp:tbl\b[^>]*borderFillIDRef="(\d+)"/);
    if (mTbl) tableBF = mTbl[1];
    const tcIds = [];
    tblSrc.replace(/<hp:tc\b[^>]*borderFillIDRef="(\d+)"/g, (m, id) => { tcIds.push(id); return m; });
    const bfFilled = (id) => { const b = H.borderFills.find(x => x.id === String(id)); return !!(b && b.filled); };
    const plainIds = tcIds.filter(id => !bfFilled(id));
    const tcCounts = new Map();
    plainIds.forEach(id => addCount(tcCounts, id));
    cellBF = modeOf(tcCounts) || '';
    headerFill = tcIds.find(id => bfFilled(id)) || '';
    const ids = H.borderFills.map(b => b.id);
    if (!tableBF && ids.length) tableBF = ids[Math.min(2, ids.length - 1)];
    if (!cellBF) cellBF = ids[1] || ids[0] || '1';
    if (!headerFill) headerFill = cellBF;

    return {
      H, S, page, margins, colCount, colGap, colXml,
      headTbl, pointsTbl, noticePara, hasFooter: !!footerEl, schoolFromFooter,
      bodyChar, bodyPara, styleId, titleChar: titleChar || bodyChar, tableBF, cellBF, headerFill
    };
  }
  // secPr가 secDoc 루트일 때 getElementsByTagName('*')가 루트를 건너뛰지 않도록
  const SEC_DOC_ALL = (doc) => doc || { getElementsByTagName: () => [] };

  function pickIds(A) {
    const H = A.H;
    const bodyChar = H.charPrs.has(A.bodyChar) ? A.bodyChar : '0';
    const bodyPara = H.paraPrs.has(A.bodyPara) ? A.bodyPara : '0';
    const bodyH = (H.charPrs.get(bodyChar) || { height: 1000 }).height;
    let smallChar = null, boldChar = null, bestSmall = -1;
    H.charPrs.forEach(c => {
      if (c.id === bodyChar) return;
      if (c.height > 0 && c.height <= bodyH * 0.9 && c.height > bestSmall) { bestSmall = c.height; smallChar = c.id; }
    });
    H.charPrs.forEach(c => {
      if (boldChar == null && c.bold && Math.abs(c.height - bodyH) < 1) boldChar = c.id;
    });
    // 소문항/선지용 문단: 들여쓰기가 있는 paraPr 을 고른다
    const indented = Array.from(H.paraPrs.values()).filter(p => p.indent > 0).sort((a, b) => a.indent - b.indent);
    const partPara = indented.length ? indented[0].id : bodyPara;
    const choicePara = indented.length > 1 ? indented[1].id : (indented.length ? indented[0].id : bodyPara);
    const centers = Array.from(H.paraPrs.values()).filter(p => p.align === 'CENTER' && p.indent === 0);
    const centerPara = centers.length ? centers[0].id : bodyPara;
    const titles = Array.from(H.paraPrs.values()).filter(p => p.align === 'CENTER').sort((a, b) => a.indent - b.indent);
    const titlePara = titles.length ? titles[0].id : bodyPara;
    const contentW = A.page.w - A.margins.l - A.margins.r;
    const colW = Math.floor((contentW - A.colGap * (A.colCount - 1)) / A.colCount);
    return {
      bodyChar, bodyPara, styleId: A.styleId, titleChar: A.titleChar,
      smallChar: smallChar || bodyChar, boldChar: boldChar || bodyChar,
      partPara, choicePara, centerPara, titlePara,
      tableBF: A.tableBF, cellBF: A.cellBF, headerFill: A.headerFill || A.cellBF,
      contentW, colW: colW > 2000 ? colW : Math.floor(contentW)
    };
  }

  const maxIdIn = (xml) => {
    let max = 0;
    String(xml).replace(/\bid="(\d+)"/g, (m, n) => { const v = Number(n); if (v > max) max = v; return m; });
    return max;
  };
  const sumPts = (list) => list.reduce((s, it) => s + (Number(it.points) || 0), 0);

  const TPL_ERROR_GUIDE = {
    hwp: '.hwp는 구버전(바이너리) 형식이라 스타일을 복제할 수 없습니다.',
    encrypted: '이 .hwpx는 암호가 걸려 있어 안을 읽을 수 없습니다.',
    nothwpx: 'HWPX 파일이 아니거나 한글 문서 구조가 없습니다.',
    corrupt: '파일을 열지 못했습니다. 압축이 깨졌거나 확장자만 .hwpx인 파일일 수 있습니다.',
    damaged: '문서 구조(Contents/header.xml·section0.xml)를 읽지 못했습니다.',
    empty: '파일이 비어 있습니다.'
  };
  const TPL_HOWTO = '한컴 한글에서 그 파일을 열고 → [도구 → 보안 설정] 또는 문서 암호를 풀고 → 파일 → 다른 이름으로 저장 → 파일 형식 “HWPX(*.hwpx)”로 저장한 파일을 올려 주세요.';

  async function inspectTemplate(input, fileName) {
    const u8 = toU8(input);
    if (!u8 || u8.length < 64) throw tplErr('empty');
    if (u8[0] === 0xD0 && u8[1] === 0xCF && u8[2] === 0x11 && u8[3] === 0xE0) throw tplErr('hwp');
    let zip;
    try { zip = await JSZip.loadAsync(u8); }
    catch (e) {
      const ascii = new TextDecoder('latin1').decode(u8.slice(0, 40));
      throw tplErr(/HWP Document File/.test(ascii) ? 'hwp' : 'corrupt');
    }
    const names = Object.keys(zip.files);
    const has = (n) => names.indexOf(n) >= 0;
    if (has('META-INF/manifest.xml')) {
      const man = await zip.file('META-INF/manifest.xml').async('string');
      if (/encryption-data/i.test(man)) throw tplErr('encrypted');
    }
    if (!has('Contents/header.xml') || !has('Contents/section0.xml')) throw tplErr('nothwpx');
    const hText = new TextDecoder('utf-8').decode(await zip.file('Contents/header.xml').async('uint8array')).replace(/^\uFEFF/, '');
    const sText = new TextDecoder('utf-8').decode(await zip.file('Contents/section0.xml').async('uint8array')).replace(/^\uFEFF/, '');
    if (!/^\s*</.test(hText) || !/^\s*</.test(sText)) throw tplErr('encrypted');
    const A = analyseTemplate(sText, hText);
    if (!A) throw tplErr('damaged');
    const ids = pickIds(A);
    const bodyChar = A.H.charPrs.get(ids.bodyChar) || { height: 1000 };
    const para = A.H.paraPrs.get(ids.bodyPara) || { lineSpacing: 0 };
    const headRuns = A.headTbl ? textRuns(A.headTbl.x) : [];
    const titleText = (headRuns.find(t => /학년도/.test(t)) || '').trim();
    const codeText = (headRuns.map(t => t.trim()).find(t => /^\d{2}$/.test(t)) || '');
    return {
      ok: true,
      fileName: fileName || '',
      size: u8.length,
      columns: A.colCount,
      page: A.page, margins: A.margins,
      font: A.H.faces(ids.bodyChar) || '기본 글꼴',
      fontPt: Math.round(bodyChar.height) / 100,
      lineSpacing: para.lineSpacing || 0,
      titleFont: A.H.faces(ids.titleChar) || '',
      titlePt: A.H.pt(ids.titleChar),
      hasHeadTable: !!A.headTbl,
      hasPointsTable: !!A.pointsTbl,
      hasFooter: A.hasFooter,
      originalTitle: titleText.trim(),
      originalCode: codeText,
      originalSchool: A.schoolFromFooter
    };
  }

  /* 머리 표: 구조·테두리·셀 서식은 그대로 두고 시험 정보 글자만 바꾼다 */
  function adjustHeadTable(xml, exam, A) {
    const m = exam.meta || {};
    const title = examTitle(m);
    const when = `시행일시 : ${m.examDate || ''}`;
    const school = m.school || '';
    const code = m.subjectCode || '';
    const runs = textRuns(xml).map(t => t.trim());
    const origTitle = runs.find(t => /학년도/.test(t)) || '';
    const origCode = runs.find(t => /^\d{2}$/.test(t)) || '';
    const origSchool = runs.find(t => /(학교)$/.test(t) && !/과목/.test(t)) || A.schoolFromFooter || '';
    const origWhen = runs.find(t => /^시행일시/.test(t)) || '';
    // 칸(셀) 단위로 처리: 제목·시행일시는 그 칸의 첫 글자만 새 값으로, 나머지 조각은 비운다
    const fillCell = (cell, value) => {
      let first = true;
      return rewriteTexts(cell, (t) => {
        if (!t.trim()) return null;
        if (first) { first = false; return value; }
        return '';
      });
    };
    return String(xml).replace(/<hp:tc\b[^>]*>[\s\S]*?<\/hp:tc>/g, (cell) => {
      const txt = fragText(cell).trim();
      if (!txt) return cell;
      if (/학년도/.test(txt) || (origTitle && txt === origTitle)) return fillCell(cell, title);
      if (/^시행일시/.test(txt) || (origWhen && txt === origWhen)) return fillCell(cell, when);
      return rewriteTexts(cell, (t) => {
        const s = t.trim();
        if (!s) return null;
        if (origSchool && s === origSchool) return school;
        if (origCode && s === origCode) return code;
        return null;
      });
    });
  }

  /* 문항배점 표: 숫자만 새 시험 기준으로 */
  function adjustPointsTable(xml, exam) {
    const items = exam.items || [];
    const choice = items.filter(i => i.type === 'choice');
    const essay = items.filter(i => i.type === 'essay');
    const total = sumPts(items);
    const lines = [];
    const paras = scanLeafParas(xml);
    let out = '', cursor = 0;
    paras.forEach(p => {
      const txt = fragText(p.xml).replace(/\s+/g, ' ').trim();
      let rep = null;
      if (/^■?\s*총/.test(txt) && /문항/.test(txt)) rep = `■ 총 ( ${items.length} )문항 --> ${total}점`;
      else if (/^객관식/.test(txt)) rep = choice.length ? `   객관식 : ( ${choice.length} )문항(${sumPts(choice)}점)` : '';
      else if (/^서답형/.test(txt)) rep = essay.length ? `   서답형 : ( ${essay.length} )문항(${sumPts(essay)}점)` : '';
      if (rep === null) return;
      out += xml.slice(cursor, p.start);
      if (rep !== '') out += rewriteTexts(p.xml, (t) => t.trim() === txt ? rep : null);
      cursor = p.end;
      lines.push(rep);
    });
    out += xml.slice(cursor);
    return { xml: out, lines };
  }

  /* 꼬리말: 틀·서식은 그대로, 안의 학교명·학년만 새 시험에 맞게 (글자만 교체) */
  function adjustFooter(xml, exam, A) {
    const m = exam.meta || {};
    const origSchool = A.schoolFromFooter || '';
    const newSchool = m.school || origSchool;
    const grade = m.footerGrade || m.grade;
    return rewriteTexts(xml, (t) => {
      const s = t.trim();
      if (!s) return null;
      if (/^\d학년\s+\S+$/.test(s)) return `${grade}학년 ${m.subject || ''} `;
      if (origSchool && s.indexOf(origSchool) >= 0 && newSchool) return s.split(origSchool).join(newSchool);
      return null;
    });
  }

  function noticeParagraphXml(text, ids) {
    return p([{ t: text, charPr: ids.smallChar }], ids.bodyPara, { styleId: ids.styleId });
  }

  function generatedPointsXml(exam, ids) {
    const items = exam.items || [];
    const choice = items.filter(i => i.type === 'choice');
    const essay = items.filter(i => i.type === 'essay');
    const total = sumPts(items);
    const lines = [`■ 총 ( ${items.length} )문항 --> ${total}점`];
    if (choice.length) lines.push(`   객관식 : ( ${choice.length} )문항(${sumPts(choice)}점)`);
    if (essay.length) lines.push(`   서답형 : ( ${essay.length} )문항(${sumPts(essay)}점)`);
    lines.push('• 모든 문항에 배점 표시되어 있음.');
    return lines.map(t => p([{ t, charPr: ids.smallChar }], ids.bodyPara, { styleId: ids.styleId })).join('');
  }

  function generatedHeadTableXml(exam, ids) {
    const m = exam.meta || {};
    const title = examTitle(m);
    const W = ids.contentW;
    const w1 = Math.round(W * 0.153), w2 = Math.round(W * 0.40), w3 = Math.round(W * 0.25);
    const w4 = W - w1 - w2 - w3;
    const tbl = table([
      [{ text: '과목코드', charPr: ids.smallChar, paraPr: ids.centerPara }, { text: title, charPr: ids.titleChar, paraPr: ids.centerPara, span: 3, fill: ids.headerFill }],
      [{ text: `${m.subjectCode || ''}`, charPr: ids.bodyChar, paraPr: ids.centerPara },
        { text: `시행일시 : ${m.examDate || ''}`, charPr: ids.smallChar, paraPr: ids.centerPara, span: 2 },
        { text: `${m.school || ''}`, charPr: ids.boldChar, paraPr: ids.centerPara }]
    ], { widths: [w1, w2, w3, w4], rowH: [4700, 2400], tableBF: ids.tableBF, cellBF: ids.cellBF });
    return p([{ tbl }], ids.bodyPara, { styleId: ids.styleId });
  }

  async function buildItemParas(exam, ids, ctx, opts = {}) {
    const out = [];
    const colW = ids.colW;
    const keepMap = ctx.keepMap || {};
    const keepXml = (xml) => String(xml).replace(/^(<hp:p\b[^>]*?paraPrIDRef=")(\d+)(")/, (m, a, id, b) => a + (keepMap[id] != null ? keepMap[id] : id) + b);
    const geo = ctx.geo || geomOf(colW, ids.bodyH || 1000, ids.bodyLs || 150, ids.bodyLs || 150);
    const planner = ctx.planner || null;
    const warnings = ctx.warnings || (ctx.warnings = []);

    for (const it of exam.items || []) {
      // 그림을 먼저 만들어 높이 계산에 넣는다
      let img = null, diagramH = 0;
      if (it.diagram) {
        try {
          const r = await rasterize(it.diagram, colW - 1500);
          if (r && !r.blank && r.data) {
            r.name = ctx.imageName();
            ctx.images.push(r); img = r; diagramH = r.hUnit;
          } else {
            warnings.push(`${it.no}번 그림이 빈 이미지로 나와 넣지 않았습니다(선 색·도형을 확인하세요).`);
          }
        } catch (e) {
          warnings.push(`${it.no}번 그림을 PNG로 바꾸지 못했습니다.${e && e.message ? ' (' + e.message + ')' : ''}`);
        }
      }

      const base = slotPlan(it);
      let plan = base;
      const fill = { diagramH, blankMode: opts.blankMode };
      let lay = itemLayout(it, geo, Object.assign({}, fill, { slots: plan }));
      let brk = null;
      let splitAt = null;

      if (planner) {
        // 문항은 단 맨 위에서 시작 (앞 문항과 이 문항이 모두 짧을 때만 같은 단에 이어 씀)
        if (planner.usedNow() > 0 && !planner.shortPair(lay.total)) brk = planner.advance();
        const start = planner.save();
        let placedWhole = false;
        if (planner.fits(lay.total)) {
          planner.add(lay.total); placedWhole = true;
        } else if (planner.usedNow() > 0) {
          // 다음 단·쪽 맨 위에서 통째로 들어가면 옮긴다 (지금 단이 비어 있으면 넘기지 않는다)
          const b = planner.advance();
          if (planner.fits(lay.total)) { brk = b; planner.add(lay.total); placedWhole = true; }
        }
        const canTrim = (it.parts || []).length <= 1;
        if (!placedWhole && canTrim) {
          planner.restore(start);
          // 답안 줄을 줄여 지금 단에
          const fit = fitSlots(it, geo, fill, planner.capNow(), base);
          if (fit.h <= planner.capNow()) { plan = fit.slots; lay = itemLayout(it, geo, Object.assign({}, fill, { slots: plan })); planner.add(lay.total); placedWhole = true; }
        }
        if (!placedWhole && canTrim && planner.usedNow() > 0) {
          planner.restore(start);
          const b = planner.advance();
          const fit = fitSlots(it, geo, fill, planner.capNow(), base);
          if (fit.h <= planner.capNow()) { plan = fit.slots; lay = itemLayout(it, geo, Object.assign({}, fill, { slots: plan })); brk = b; planner.add(lay.total); placedWhole = true; }
        }
        if (!placedWhole) {
          // 한 단보다 긴 문항 — 가지문제 경계에서만 단을 넘긴다(문장이 잘리지 않게)
          planner.restore(start);
          lay = itemLayout(it, geo, Object.assign({}, fill, { slots: base }));
          plan = base;
          splitAt = {};
          const heights = [lay.lead].concat(lay.parts);
          heights.forEach((h, i) => {
            if (!planner.fits(h) && planner.usedNow() > 0) {
              const b = planner.advance();
              splitAt[i] = b || 'column';
            }
            planner.add(h);
          });
          warnings.push(`${it.no}번 문항은 한 단보다 길어 가지문제 경계에서 단을 넘겼습니다.`);
        }
      }

      const brkOpt = (kind) => (kind === 'page' ? { pageBreak: true, styleId: ids.styleId } : { columnBreak: true, styleId: ids.styleId });
      // 한/글은 나눔 표시가 있는 문단 뒤에서 단·쪽을 나눈다 → 앞 빈 줄 문단에 표시를 걸고 문항 머리는 그대로 둔다
      if (brk) out.push(p([{ t: ' ', charPr: ids.smallChar }], ids.bodyPara, brkOpt(brk)));
      const firstOpt = { styleId: ids.styleId };
      const splitOpt = (idx) => (splitAt && splitAt[idx] ? brkOpt(splitAt[idx]) : null);

      if (JSON.stringify(plan) !== JSON.stringify(base)) warnings.push(`${it.no}번 문항을 한 단에 넣으려고 시험지 답안 줄을 줄였습니다(서답형 답안지에는 원래 줄 수대로 인쇄됩니다).`);
      const chunks = [];   // 각 조각 = 첫 문단에 단/쪽 나눔을 달 수 있는 단위
      const headRuns = [
        { t: it.type === 'choice' ? `${it.no}. ` : `[서답형${it.no}] `, charPr: ids.boldChar },
        { t: keepUnit(it.stem || ''), charPr: ids.bodyChar },
        { t: it.type === 'choice' ? ` [${fmtPts(it.points)}점]` : ` [총${fmtPts(it.points)}점]`, charPr: ids.smallChar }
      ];
      const lead = [p(headRuns, ids.bodyPara, firstOpt)];
      if (img) lead.push(p([{ pic: pic(img, img.wUnit, img.hUnit) }], ids.centerPara, { styleId: ids.styleId }));
      if (it.table && it.table.header && it.table.header.length) {
        const heads = it.table.header;
        const rowsData = (it.table.rows || []).map(r => {
          const o2 = r.slice(0, heads.length);
          while (o2.length < heads.length) o2.push('');
          return o2;
        });
        const widths = (window.SEM && SEM.tableWidths) ? SEM.tableWidths(it.table, colW - 1400, (ids.bodyH || 1000))
          : Array(heads.length).fill(Math.floor((colW - 1400) / heads.length));
        const rows = [heads.map(h => ({ text: keepUnit((window.SEM && SEM.unitGroup) ? SEM.unitGroup(h) : h), charPr: ids.smallChar, paraPr: ids.centerPara, fill: ids.headerFill }))]
          .concat(rowsData.map(r => r.map(c => ({ text: keepUnit((window.SEM && SEM.unitGroup) ? SEM.unitGroup(c) : c), charPr: ids.smallChar, paraPr: ids.centerPara }))));
        lead.push(p([{ tbl: table(rows, { widths, rowH: rows.map(() => 1400), tableBF: ids.tableBF, cellBF: ids.cellBF }) }], ids.centerPara, { styleId: ids.styleId }));
      }
      chunks.push(lead);

      if (it.type === 'choice') {
        const marks = ['①', '②', '③', '④', '⑤'];
        const runs = [];
        (it.choices || []).forEach((c, i) => {
          if (i) runs.push({ br: true, charPr: ids.bodyChar });
          runs.push({ t: `${marks[i] || ''} ${keepUnit(c)}`, charPr: ids.bodyChar });
        });
        if (runs.length) chunks.push([p(runs, ids.choicePara, splitOpt(1) || { styleId: ids.styleId })]);
      } else {
        (it.parts || []).forEach((part, pi) => {
          const o2 = splitOpt(pi + 1);
          const xs = [];
          const runs = [{ t: `${part.label}. ${keepUnit(part.question)}`, charPr: ids.bodyChar }];
          if (part.points != null && part.points !== '') runs.push({ t: ` [${fmtPts(part.points)}점]`, charPr: ids.smallChar });
          if (pi) xs.push(p([{ t: ' ', charPr: ids.smallChar }], ids.bodyPara, o2 || { styleId: ids.styleId }));
          xs.push(p(runs, ids.partPara, (pi ? null : o2) || { styleId: ids.styleId }));
          const slots = (plan && plan[pi]) || SEM.slotLines(part);
          const slotPara = ctx.slotPara || ids.partPara;
          slots.forEach(slot => {
            xs.push(p([{ t: `• ${slot.label}:`, charPr: ids.bodyChar }], slotPara, { styleId: ids.styleId }));
            if (opts.blankMode !== 'answer') {
              const lp = ids.linePara || ids.partPara;
              for (let k = 0; k < slot.lines; k++) xs.push(p([{ t: ' ', charPr: ids.smallChar }], lp, { styleId: ids.styleId }));
            }
          });
          chunks.push(xs);
        });
      }

      const flat = [];
      chunks.forEach(xs => xs.forEach((x, i) => flat.push(i < xs.length - 1 || xs !== chunks[chunks.length - 1] ? keepXml(x) : x)));
      flat.forEach(x => out.push(x));
      out.push(p([{ t: ' ', charPr: ids.smallChar }], ids.bodyPara, { styleId: ids.styleId }));
    }
    return out;
  }

  async function buildKeyParas(exam, ids, ctx) {
    const out = [];
    if (ctx.colOneXml) out.push(p([{ ctrl: ctx.colOneXml }], ids.bodyPara, { styleId: ids.styleId, pageBreak: true }));
    else out.push(p([{ t: ' ', charPr: ids.bodyChar }], ids.bodyPara, { styleId: ids.styleId, pageBreak: true }));
    out.push(p([{ t: '정답 및 해설', charPr: ids.titleChar }], ids.titlePara, { styleId: ids.styleId }));
    const choices = (exam.items || []).filter(it => it.type === 'choice');
    if (choices.length) {
      const widths = [5000].concat(choices.map(() => Math.floor((ids.contentW - 5000) / choices.length)));
      const rows = [
        [{ text: '문항', charPr: ids.boldChar, paraPr: ids.centerPara, fill: ids.headerFill }].concat(choices.map(c => ({ text: String(c.no), charPr: ids.smallChar, paraPr: ids.centerPara, fill: ids.headerFill }))),
        [{ text: '정답', charPr: ids.boldChar, paraPr: ids.centerPara }].concat(choices.map(c => ({ text: `${c.answer || ''}`, charPr: ids.bodyChar, paraPr: ids.centerPara })))
      ];
      out.push(p([{ tbl: table(rows, { widths, rowH: [1500, 1500], tableBF: ids.tableBF, cellBF: ids.cellBF }) }], ids.centerPara, { styleId: ids.styleId }));
    }
    (exam.items || []).forEach(it => {
      out.push(p([{ t: `${it.no}. ${it.intent ? '출제의도: ' + it.intent : ''}`, charPr: ids.smallChar }], ids.bodyPara, { styleId: ids.styleId }));
      if (it.type === 'choice') {
        out.push(p([{ t: `정답: ${'①②③④⑤'[(it.answer || 1) - 1] || ''}  ${it.explanation || ''}`, charPr: ids.bodyChar }], ids.bodyPara, { styleId: ids.styleId }));
      } else {
        (it.parts || []).forEach(part => {
          out.push(p([{ t: `${part.label} 정답: ${part.answer || ''}`, charPr: ids.bodyChar }], ids.bodyPara, { styleId: ids.styleId }));
          if (part.rubric) {
            String(part.rubric).split('\n').map(t => t.trim()).filter(Boolean)
              .forEach((ln, li) => out.push(p([{ t: (li ? '   ' : '채점기준: ') + ln, charPr: ids.smallChar }], ids.bodyPara, { styleId: ids.styleId })));
          }
        });
      }
      if (it.wrongNote) out.push(p([{ t: `오답풀이: ${it.wrongNote}`, charPr: ids.smallChar }], ids.bodyPara, { styleId: ids.styleId }));
      out.push(p([{ t: ' ', charPr: ids.smallChar }], ids.bodyPara, { styleId: ids.styleId }));
    });
    return out;
  }

  const forceOneCol = (xml) => String(xml)
    .replace(/(<hp:colPr\b[^>]*?)colCount="\d+"/g, '$1colCount="1"')
    .replace(/(<hp:colPr\b[^>]*?)sameGap="\d+"/g, '$1sameGap="0"');

  /* 학교 양식 header.xml에 ‘밑줄 문단’ 서식 하나만 덧붙인다.
     기존 글꼴·문단·표 서식은 한 글자도 바꾸지 않고 id만 새로 발급한다. */
  function addLineStyle(headerText) {
    const src = String(headerText || '');
    const bfTag = src.match(/<hh:borderFills itemCnt="(\d+)">/);
    const ppTag = src.match(/<hh:paraProperties itemCnt="(\d+)">/);
    if (!bfTag || !ppTag) return { ok: false, header: src, linePara: null };
    const maxId = (re) => {
      let max = -1;
      String(src).replace(re, (m, n) => { const v = Number(n); if (v > max) max = v; return m; });
      return max;
    };
    const bfId = maxId(/<hh:borderFill id="(\d+)"/g) + 1;
    const bfId2 = bfId + 1;
    const ppId = maxId(/<hh:paraPr id="(\d+)"/g) + 1;
    const bf = `<hh:borderFill id="${bfId}" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0"><hh:slash type="NONE" Crooked="0" isCounter="0"/><hh:backSlash type="NONE" Crooked="0" isCounter="0"/><hh:leftBorder type="NONE" width="0.1 mm" color="#000000"/><hh:rightBorder type="NONE" width="0.1 mm" color="#000000"/><hh:topBorder type="NONE" width="0.1 mm" color="#000000"/><hh:bottomBorder type="SOLID" width="0.12 mm" color="#333333"/></hh:borderFill>`;
    const bfBox = `<hh:borderFill id="${bfId2}" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0"><hh:slash type="NONE" Crooked="0" isCounter="0"/><hh:backSlash type="NONE" Crooked="0" isCounter="0"/><hh:leftBorder type="SOLID" width="0.12 mm" color="#000000"/><hh:rightBorder type="SOLID" width="0.12 mm" color="#000000"/><hh:topBorder type="NONE" width="0.1 mm" color="#000000"/><hh:bottomBorder type="SOLID" width="0.12 mm" color="#333333"/></hh:borderFill>`;
    const margin = '<hh:margin><hc:intent value="0" unit="HWPUNIT"/><hc:left value="0" unit="HWPUNIT"/><hc:right value="0" unit="HWPUNIT"/><hc:prev value="0" unit="HWPUNIT"/><hc:next value="0" unit="HWPUNIT"/></hh:margin>';
    const ls = '<hh:lineSpacing type="PERCENT" value="170" unit="HWPUNIT"/>';
    const pp = `<hh:paraPr id="${ppId}" tabPrIDRef="0" condense="0" fontLineHeight="0" snapToGrid="1" suppressLineNumbers="0" checked="0"><hh:align horizontal="LEFT" vertical="BASELINE"/><hh:heading type="NONE" idRef="0" level="0"/><hh:breakSetting breakLatinWord="KEEP_WORD" breakNonLatinWord="KEEP_WORD" widowOrphan="0" keepWithNext="1" keepLines="0" pageBreakBefore="0" lineWrap="BREAK"/><hh:autoSpacing eAsianEng="0" eAsianNum="0"/><hp:switch><hp:case hp:required-namespace="http://www.hancom.co.kr/hwpml/2016/HwpUnitChar">${margin}${ls}</hp:case><hp:default>${margin}${ls}</hp:default></hp:switch><hh:border borderFillIDRef="${bfId}" offsetLeft="0" offsetRight="0" offsetTop="0" offsetBottom="0" connect="0" ignoreMargin="0"/></hh:paraPr>`;
    let h = src;
    h = h.replace(/<\/hh:borderFills>/, bf + bfBox + '</hh:borderFills>');
    h = h.replace(/<hh:borderFills itemCnt="\d+">/, `<hh:borderFills itemCnt="${Number(bfTag[1]) + 2}">`);
    const tight = `<hh:paraPr id="${ppId + 1}" tabPrIDRef="0" condense="0" fontLineHeight="0" snapToGrid="1" suppressLineNumbers="0" checked="0"><hh:align horizontal="LEFT" vertical="BASELINE"/><hh:heading type="NONE" idRef="0" level="0"/><hh:breakSetting breakLatinWord="KEEP_WORD" breakNonLatinWord="KEEP_WORD" widowOrphan="0" keepWithNext="0" keepLines="0" pageBreakBefore="0" lineWrap="BREAK"/><hh:autoSpacing eAsianEng="0" eAsianNum="0"/><hp:switch><hp:case hp:required-namespace="http://www.hancom.co.kr/hwpml/2016/HwpUnitChar">${margin}<hh:lineSpacing type="PERCENT" value="60" unit="HWPUNIT"/></hp:case><hp:default>${margin}<hh:lineSpacing type="PERCENT" value="60" unit="HWPUNIT"/></hp:default></hp:switch><hh:border borderFillIDRef="1" offsetLeft="0" offsetRight="0" offsetTop="0" offsetBottom="0" connect="0" ignoreMargin="0"/></hh:paraPr>`;
    h = h.replace(/<\/hh:paraProperties>/, pp + tight + '</hh:paraProperties>');
    h = h.replace(/<hh:paraProperties itemCnt="\d+">/, `<hh:paraProperties itemCnt="${Number(ppTag[1]) + 2}">`);
    return { ok: true, header: h, linePara: String(ppId), tightPara: String(ppId + 1), lineBF: String(bfId), boxBF: String(bfId2) };
  }

  /* 학교 양식 header.xml의 문단 서식을 그대로 복제해 ‘다음 문단과 함께(keepWithNext)’를
     켠 변형을 만든다. 원본 서식은 한 글자도 바꾸지 않고 id만 새로 발급한다. */

  /* 학교 양식 header.xml에 ‘가지문제 내어쓰기’ 문단 서식을 덧붙인다.
     원본 소문항 문단의 여백만 내어쓰기(왼쪽 H · 첫 줄 -H)로 바꾼 복제본을 만들고,
     같은 H 만큼만 들여쓴 ‘• 답안칸’ 문단도 함께 만든다 — 답안칸이 가지문 본문 시작 위치에 맞는다.
     H 는 원본 글자 크기에서 「1-1. 」의 실제 폭으로 계산한다(고정값 금지). */
  function addHangPara(headerText, partId, hang) {
    const src = String(headerText || '');
    const tag = src.match(/<hh:paraProperties itemCnt="(\d+)">/);
    if (!tag || partId == null) return { ok: false, header: src, id: null, leftId: null };
    const m = src.match(new RegExp(`<hh:paraPr id="${partId}"[\\s\\S]*?</hh:paraPr>`));
    if (!m) return { ok: false, header: src, id: null, leftId: null };
    const H = Math.max(600, Math.round(hang || HANG));
    let max = -1;
    src.replace(/<hh:paraPr id="(\d+)"/g, (mm, n) => { max = Math.max(max, Number(n)); return mm; });
    const id = String(max + 1);
    const leftId = String(max + 2);
    const keep = (x) => /keepWithNext="\d+"/.test(x)
      ? x.replace(/keepWithNext="\d+"/, 'keepWithNext="1"')
      : x.replace(/<hh:breakSetting/, '<hh:breakSetting keepWithNext="1"');
    let x = m[0].replace(`<hh:paraPr id="${partId}"`, `<hh:paraPr id="${id}"`);
    x = x.replace(/hc:intent value="-?\d+"/g, `hc:intent value="${-H}"`)
         .replace(/hc:left value="-?\d+"/g, `hc:left value="${H}"`);
    x = keep(x);
    let x2 = m[0].replace(`<hh:paraPr id="${partId}"`, `<hh:paraPr id="${leftId}"`);
    x2 = x2.replace(/hc:intent value="-?\d+"/g, 'hc:intent value="0"')
           .replace(/hc:left value="-?\d+"/g, `hc:left value="${H}"`);
    let h = src.replace(/<\/hh:paraProperties>/, x + x2 + '</hh:paraProperties>');
    h = h.replace(tag[0], `<hh:paraProperties itemCnt="${Number(tag[1]) + 2}">`);
    return { ok: true, header: h, id, leftId, hang: H };
  }

  /* 단 채우기용 얇은 빈 줄 서식 — 원본 문단 서식을 복제해 줄간격만 낮춘다(글자·표는 그대로) */
  function addFillPara(headerText, baseParaId, lsPct) {
    const src = String(headerText || '');
    const tag = src.match(/<hh:paraProperties itemCnt="(\d+)">/);
    if (!tag || baseParaId == null) return { ok: false, header: src, id: null };
    const m = src.match(new RegExp(`<hh:paraPr id="${baseParaId}"[\\s\\S]*?</hh:paraPr>`));
    if (!m) return { ok: false, header: src, id: null };
    let max = -1;
    src.replace(/<hh:paraPr id="(\d+)"/g, (mm, n) => { max = Math.max(max, Number(n)); return mm; });
    const id = String(max + 1);
    let x = m[0].replace(`<hh:paraPr id="${baseParaId}"`, `<hh:paraPr id="${id}"`);
    x = x.replace(/hc:intent value="-?\d+"/g, 'hc:intent value="0"')
         .replace(/hc:left value="-?\d+"/g, 'hc:left value="0"')
         .replace(/<hh:lineSpacing type="PERCENT" value="\d+"/g, `<hh:lineSpacing type="PERCENT" value="${lsPct}"`)
         .replace(/keepWithNext="\d+"/g, 'keepWithNext="0"');
    let h = src.replace(/<\/hh:paraProperties>/, x + '</hh:paraProperties>');
    h = h.replace(tag[0], `<hh:paraProperties itemCnt="${Number(tag[1]) + 1}">`);
    return { ok: true, header: h, id };
  }

  function addKeepParas(headerText, paraIds) {
    const src = String(headerText || '');
    const tag = src.match(/<hh:paraProperties itemCnt="(\d+)">/);
    if (!tag) return { ok: false, header: src, map: {} };
    let max = -1;
    src.replace(/<hh:paraPr id="(\d+)"/g, (m, n) => { max = Math.max(max, Number(n)); return m; });
    const map = {};
    const clones = [];
    Array.from(new Set(paraIds.filter(x => x != null && x !== ''))).forEach(id => {
      const m = src.match(new RegExp(`<hh:paraPr id="${id}"[\\s\\S]*?</hh:paraPr>`));
      if (!m) return;
      max += 1;
      let x = m[0].replace(`<hh:paraPr id="${id}"`, `<hh:paraPr id="${max}"`);
      x = /keepWithNext="\d+"/.test(x)
        ? x.replace(/keepWithNext="\d+"/, 'keepWithNext="1"')
        : x.replace(/<hh:breakSetting/, '<hh:breakSetting keepWithNext="1"');
      clones.push(x);
      map[String(id)] = String(max);
    });
    if (!clones.length) return { ok: false, header: src, map: {} };
    let h = src.replace(/<\/hh:paraProperties>/, clones.join('') + '</hh:paraProperties>');
    h = h.replace(tag[0], `<hh:paraProperties itemCnt="${Number(tag[1]) + clones.length}">`);
    return { ok: true, header: h, map };
  }

  /* =====================================================================
     학교 원본 표 살리기 — 표·칸의 테두리와 글자 모양은 원본 그대로, 내용만 새 시험으로
     ===================================================================== */
  /* 가장 바깥의 <hp:tag> 요소들 (안쪽에 중첩된 표의 같은 태그는 건너뛴다) */
  function outerEls(xml, tag) {
    const re = new RegExp(`<hp:(tbl|${tag})(?=[\\s>])[^>]*?(/?)>|</hp:(tbl|${tag})>`, 'g');
    const out = [];
    const stack = [];
    let m, start = -1, depth = -1, base = null;   // base: 처음 만난 요소의 표 중첩 깊이
    while ((m = re.exec(xml))) {
      if (m[1]) {
        if (m[2]) continue;
        if (m[1] === tag && start < 0) {
          const d = stack.filter(t => t === 'tbl').length;
          if (base === null) base = d;
          if (d === base) { start = m.index; depth = stack.length; }
        }
        stack.push(m[1]);
      } else {
        stack.pop();
        if (m[3] === tag && start >= 0 && stack.length === depth) {
          out.push({ start, end: re.lastIndex, xml: xml.slice(start, re.lastIndex) });
          start = -1;
        }
      }
    }
    return out;
  }
  const replaceSpans = (xml, spans, fn) => {
    let out = '', cur = 0;
    spans.forEach((s, i) => { out += xml.slice(cur, s.start) + fn(s.xml, i); cur = s.end; });
    return out + xml.slice(cur);
  };
  const dropLineSeg = (xml) => String(xml).replace(/<hp:linesegarray>[\s\S]*?<\/hp:linesegarray>/g, '');

  /* 여러 글자 조각(run)에 걸친 문구도 찾아 바꾼다 — 조각별 글자 모양은 유지 */
  function editText(xml, rules) {
    const re = /<hp:t>([^<]*)<\/hp:t>/g;
    const segs = [];
    let m;
    while ((m = re.exec(xml))) segs.push(decXml(m[1]));
    if (!segs.length) return xml;
    rules.forEach(([pattern, value]) => {
      const joined = segs.join('');
      const hit = pattern.exec(joined);
      if (!hit || value == null) return;
      let from = hit.index, to = from + hit[0].length, pos = 0, placed = false;
      for (let i = 0; i < segs.length; i++) {
        const a = pos, b = pos + segs[i].length;
        pos = b;
        if (b <= from || a >= to) continue;
        const head = segs[i].slice(0, Math.max(0, from - a));
        const tail = segs[i].slice(Math.max(0, to - a));
        segs[i] = head + (placed ? '' : String(value)) + tail;
        placed = true;
      }
    });
    let k = 0;
    return xml.replace(re, () => `<hp:t>${esc(segs[k++])}</hp:t>`);
  }
  const editParas = (xml, rules) => replaceSpans(xml, scanLeafParas(xml).map(q => ({ start: q.start, end: q.end, xml: q.xml })), (x) => editText(x, rules));

  function dateParts(meta) {
    const s = String(meta.examDate || '');
    // "2027년 (4)월 (21)일(수) (2)교시"와 "2027. 4. 21. (수) 2교시" 모두
    const m = s.match(/(\d{4})\s*[.년]\s*\(?\s*(\d{1,2})\s*\)?\s*[.월]\s*\(?\s*(\d{1,2})\s*\)?\s*[.일]?/);
    if (!m) return {};
    const w = s.match(/\(\s*([월화수목금토일])\s*\)/);
    const p = s.match(/\(?\s*(\d)\s*\)?\s*교시/);
    return { y: m[1], m: m[2], d: m[3], w: w ? w[1] : null, p: p ? p[1] : null };
  }
  const shortExam = (meta) => String(meta.examName || '').replace(/고사$/, '');

  /* 시험 정보(학년도·학년·학기·고사·시행일시) 글자 바꾸기 규칙 */
  function infoRules(exam) {
    const m = exam.meta || {};
    const d = dateParts(m);
    return [
      [/\d{4}(?=\s*학년도)/, m.year],
      [/(?<=\(\s*)\d(?=\s*\)\s*학년)/, m.grade],
      [/(?<=\(\s*)\d(?=\s*\)\s*학기)/, m.semester],
      [/(?<=\(\s*)(?:중간|기말)(?=\s*\)\s*고사)/, shortExam(m)],
      [/\d{4}(?=\s*년\s*\()/, d.y],
      [/(?<=\(\s*)\d+(?=\s*\)\s*월)/, d.m],
      [/(?<=\(\s*)\d+(?=\s*\)\s*일)/, d.d],
      [/(?<=일\s*\()[월화수목금토일](?=\))/, d.w],
      [/(?<=\(\s*)\d(?=\s*\)\s*교시)/, d.p],
      [/\d{4}(?=\.\s*\(\s*\d+\s*\)\.)/, d.y],
      [/(?<=\d\.\s*\(\s*)\d+(?=\s*\)\.\s*\()/, d.m],
      [/(?<=\)\.\s*\(\s*)\d+(?=\s*\)\.)/, d.d],
      /* 2025. 10. 15. (수) 2교시 처럼 마침표로 쓴 날짜 */
      [/\d{4}(?=\s*\.\s*\d{1,2}\s*\.)/, d.y],
      [/(?<=\d{4}\.\s*)\d{1,2}(?=\s*\.\s*\d{1,2})/, d.m],
      [/(?<=\d{4}\.\s*\d{1,2}\.\s*)\d{1,2}(?=\s*\.)/, d.d],
      [/(?<=\(\s*)[월화수목금토일](?=\s*\))/, d.w],
      [/(?<=\)\s*)\d(?=\s*교시)/, d.p]
    ];
  }

  /* 문항배점 표: 원본 문구는 두고 숫자만 */
  function adjustPointsNumbers(tbl, exam) {
    const items = exam.items || [];
    const essay = items.filter(i => i.type === 'essay');
    const choice = items.filter(i => i.type === 'choice');
    const paras = scanLeafParas(tbl).map(q => ({ start: q.start, end: q.end, xml: q.xml }));
    const at = paras.findIndex(q => /서답형/.test(fragText(q.xml)));
    const needChoice = choice.length && at >= 0 && !/객관식|선택형|선다형/.test(fragText(tbl));
    return replaceSpans(tbl, paras, (x, i) => {
      const t = fragText(x);
      // 원본에 객관식 줄이 없으면 서답형 줄을 본떠 그 위에 한 줄 넣는다
      let before = '';
      if (needChoice && i === at) {
        before = editText(dropLineSeg(x), [[/서답형/, '객관식'], [/(?<=\(\s*)\d+(?=\s*\)\s*문항)/, choice.length], [/(?<=문항\s*\(\s*)\d+(?=\s*점)/, sumPts(choice)]]);
      }
      const of = (list) => [[/(?<=\(\s*)\d+(?=\s*\)\s*문항)/, list.length], [/(?<=문항\s*\(\s*)\d+(?=\s*점)/, sumPts(list)]];
      if (/총\s*\(/.test(t)) return editText(x, [[/(?<=총\s*\(\s*)\d+/, items.length], [/\d+(?=\s*점)/, sumPts(items)]]);
      if (/서답형/.test(t)) return before + editText(x, of(essay));
      if (/객관식|선택형|선다형/.test(t)) return editText(x, of(choice));
      return x;
    });
  }

  /* 시험지 첫 문단: 표마다 따로 판단한다(원본은 머리 표와 문항배점 표가 한 문단에 있다) */
  function adjustTables(xml, exam, A) {
    return replaceSpans(xml, outerEls(xml, 'tbl'), (tbl) => {
      const t = fragText(tbl);
      if (RE_POINTS_TBL.test(t)) return adjustPointsNumbers(tbl, exam);
      if (!RE_HEAD_TBL.test(t)) return tbl;
      const code = String((exam.meta || {}).subjectCode || '');
      return replaceSpans(tbl, outerEls(tbl, 'tc'), (cell) => {
        const s = fragText(cell).trim();
        if (/^\d{2}$/.test(s)) return editParas(cell, [[/\d{2}/, code]]);
        if (A.schoolFromFooter && s === A.schoolFromFooter) return editParas(cell, [[new RegExp(s), exam.meta.school || s]]);
        return editParas(cell, infoRules(exam));
      });
    });
  }

  /* 시험지 꼬리말: 학년 숫자와, 손으로 적어 둔 전체 쪽수(/5)를 자동 쪽수로 */
  function adjustExamFooter(xml, exam, A) {
    const m = exam.meta || {};
    const total = '<hp:t>/</hp:t><hp:ctrl><hp:autoNum num="1" numType="TOTAL_PAGE"><hp:autoNumFormat type="DIGIT" userChar="" prefixChar="" suffixChar="" supscript="0"/></hp:autoNum></hp:ctrl>';
    return String(xml).replace(/<hp:footer\b[\s\S]*?<\/hp:footer>/g, (f) => f
      .replace(/<hp:t>\d(?=학년)/, `<hp:t>${esc(m.footerGrade || m.grade)}`)
      .replace(/<hp:t>\/\d+<\/hp:t>/, total)
      .split(A.schoolFromFooter || '\u0000').join(m.school ? esc(m.school) : (A.schoolFromFooter || '')));
  }

  /* 원본의 문항 문단에서 글자·문단 모양을 그대로 가져온다 */
  function sampleStyles(A) {
    const paras = A.S.paras.map(q => A.S.inner.slice(q.start, q.end)).filter(x => !RE_TBL.test(x));
    const pick = (re) => {
      const x = paras.find(s => re.test(fragText(s).trim()));
      if (!x) return null;
      const runs = (x.match(/<hp:run\b[^>]*>(?:(?!<\/hp:run>)[\s\S])*?<hp:t>[^<]*\S[^<]*<\/hp:t>/g) || [])
        .map(r => (r.match(/charPrIDRef="(\d+)"/) || [])[1]).filter(Boolean);
      return { para: (x.match(/paraPrIDRef="(\d+)"/) || [])[1], runs };
    };
    return { stem: pick(/^\[서답형\s*1\]|^1\s*\./), part: pick(/^1-1\s*\./) };
  }

  const SOLID_BF = (id) => `<hh:borderFill id="${id}" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0"><hh:slash type="NONE" Crooked="0" isCounter="0"/><hh:backSlash type="NONE" Crooked="0" isCounter="0"/><hh:leftBorder type="SOLID" width="0.12 mm" color="#000000"/><hh:rightBorder type="SOLID" width="0.12 mm" color="#000000"/><hh:topBorder type="SOLID" width="0.12 mm" color="#000000"/><hh:bottomBorder type="SOLID" width="0.12 mm" color="#000000"/></hh:borderFill>`;
  /* 문항 속 자료 표에 쓸 '네 변 실선' 테두리를 하나 덧붙인다(원본 서식은 건드리지 않음) */
  function addSolidBorder(header) {
    const tag = header.match(/<hh:borderFills itemCnt="(\d+)">/);
    if (!tag) return null;
    let max = 0;
    header.replace(/<hh:borderFill id="(\d+)"/g, (m, n) => { max = Math.max(max, Number(n)); return m; });
    const id = max + 1;
    return {
      id: String(id),
      header: header.replace(/<\/hh:borderFills>/, SOLID_BF(id) + '</hh:borderFills>').replace(tag[0], `<hh:borderFills itemCnt="${Number(tag[1]) + 1}">`)
    };
  }

  /* 원본 칸(sample)의 테두리·여백·정렬을 유지한 채 글·위치·병합만 바꾼 칸 */
  function makeCell(sample, lines, { row, rowSpan = 1, height }) {
    const paraXml = scanLeafParas(sample)[0].xml;
    const open = paraXml.match(/^<hp:p\b[^>]*>/)[0].replace(/pageBreak="1"/, 'pageBreak="0"');
    const runs = paraXml.match(/<hp:run\b[^>]*charPrIDRef="\d+"/g) || ['<hp:run charPrIDRef="0"'];
    const textRun = (sample.match(/<hp:run\b[^>]*charPrIDRef="(\d+)"[^>]*>(?:(?!<\/hp:run>)[\s\S])*?<hp:t>[^<]*\S[^<]*<\/hp:t>/) || [])[1]
      || (runs[0].match(/charPrIDRef="(\d+)"/) || [])[1];
    const body = (lines.length ? lines : ['']).map(t => `${open}<hp:run charPrIDRef="${textRun}">${t ? `<hp:t>${esc(t)}</hp:t>` : ''}</hp:run></hp:p>`).join('');
    return sample
      .replace(/(<hp:subList\b[^>]*>)[\s\S]*(<\/hp:subList>)/, `$1${body.replace(/\$/g, '$$$$')}$2`)
      .replace(/rowAddr="\d+"/, `rowAddr="${row}"`)
      .replace(/rowSpan="\d+"/, `rowSpan="${rowSpan}"`)
      .replace(/(<hp:cellSz width="\d+" height=")\d+/, `$1${height}`);
  }

  /* 표의 머리행·끝행(총점)은 남기고 가운데 행을 새로 짠다 */
  function rebuildTable(tbl, bodyRows, bodyH, hasTotal) {
    const rows = outerEls(tbl, 'tr');
    const head = rows[0], last = rows[rows.length - 1];
    const parts = [head.xml.replace(/header="0"/g, 'header="1"')].concat(bodyRows);
    const headH = Number((head.xml.match(/<hp:cellSz width="\d+" height="(\d+)"/) || [0, 3600])[1]);
    let totalH = headH + bodyH;
    if (hasTotal) {
      parts.push(last.xml.replace(/rowAddr="\d+"/g, `rowAddr="${bodyRows.length + 1}"`));
      totalH += Number((last.xml.match(/<hp:cellSz width="\d+" height="(\d+)"/) || [0, 3600])[1]);
    }
    return (tbl.slice(0, head.start) + parts.join('') + tbl.slice(last.end))
      .replace(/rowCnt="\d+"/, `rowCnt="${parts.length}"`)
      .replace(/(<hp:sz width="\d+" widthRelTo="ABSOLUTE" height=")\d+/, `$1${totalH}`)
      .replace(/pageBreak="NONE"/, 'pageBreak="CELL"')
      .replace(/repeatHeader="0"/, 'repeatHeader="1"');
  }

  /* 답안지·채점기준표: '문항번호' 머리행이 있는 본표를 찾아 행만 갈아끼운다. 못 찾으면 null */
  function fillSchoolForm(sectionXml, exam, kind) {
    // 답안지는 서답형만(객관식은 OMR). 채점기준표에는 객관식 정답도 함께 적는다
    const essays = (exam.items || []).map(i => {
      if (i.type === 'essay') return i;
      if (kind !== 'rubric' || i.type !== 'choice') return null;
      const mark = '①②③④⑤'.charAt(Number(i.answer) - 1);
      return { no: i.no, points: i.points, parts: [{ label: String(i.no), points: i.points, answer: `${mark} ${(i.choices || [])[Number(i.answer) - 1] || ''}`, rubric: `정답 ${fmtPts(i.points)}점, 그 밖의 답 0점` }] };
    }).filter(i => i && (i.parts || []).length);
    if (!essays.length) return null;
    const tables = outerEls(sectionXml, 'tbl');
    const main = tables.find(t => {
      const first = outerEls(t.xml, 'tr')[0];
      return first && /문항\s*번호/.test(fragText(first.xml));
    });
    if (!main) return null;
    const rows = outerEls(main.xml, 'tr');
    const need = kind === 'answer' ? [4, 3] : [6, 4];
    const s1 = rows[1] && outerEls(rows[1].xml, 'tc').map(c => c.xml);
    const s2 = rows[2] && outerEls(rows[2].xml, 'tc').map(c => c.xml);
    if (!s1 || !s2 || s1.length !== need[0] || s2.length !== need[1]) return null;

    const bodyRows = [];
    let r = 1, bodyH = 0;
    essays.forEach(it => {
      const heights = [];
      const from = bodyRows.length;
      it.parts.forEach((part, i) => {
        const first = i === 0;
        const span = it.parts.length;
        const label = part.label || `${it.no}-${i + 1}`;
        const pts = part.points != null ? fmtPts(part.points) : '';
        let cells, h;
        if (kind === 'answer') {
          const slots = SEM.slotLines(part);
          const lines = [];
          slots.forEach((sl, k) => {
            lines.push(slots.length === 1 ? `${label}. ${sl.label} :` : `${k ? '' : label + '. '}• ${sl.label}:`);
            for (let n = 1; n < Math.min(sl.lines, 3); n++) lines.push('');
          });
          h = Math.max(2800, lines.length * 1350 + 500);
          const [ans, score, mark] = first ? s1.slice(1) : s2;
          cells = [makeCell(ans, lines, { row: r, height: h }), makeCell(score, [pts], { row: r, height: h }), makeCell(mark, [''], { row: r, height: h })];
          if (first) cells.unshift(makeCell(s1[0], [String(it.no)], { row: r, rowSpan: span, height: h }));
        } else {
          const model = [`${label}. ${part.answer || ''}`];
          if ((part.acceptedAnswers || []).length) model.push(`(유사) ${part.acceptedAnswers.join(' / ')}`);
          const rule = String(part.rubric || '').split(/\s*\/\s*(?=[상중하]\s*:)/).filter(Boolean);
          if (part.deductionRules) rule.push(`※ ${part.deductionRules}`);
          const count = (list, per) => list.reduce((s, t) => s + Math.max(1, Math.ceil(t.length / per)), 0);
          h = Math.max(1482, Math.max(count(model, 18), count(rule, 20)) * 1300 + 400);   // 모자라면 한/글이 늘린다
          const [sub, ans, crit, partial] = first ? s1.slice(2) : s2;
          cells = [makeCell(sub, [pts], { row: r, height: h }), makeCell(ans, model, { row: r, height: h }),
            makeCell(crit, rule, { row: r, height: h }), makeCell(partial, [''], { row: r, height: h })];
          if (first) cells.unshift(makeCell(s1[0], [String(it.no)], { row: r, rowSpan: span, height: h }),
            makeCell(s1[1], [fmtPts(it.points)], { row: r, rowSpan: span, height: h }));
        }
        bodyRows.push(`<hp:tr>${cells.join('')}</hp:tr>`);
        bodyH += h;
        heights.push(h);
        r++;
      });
      const sum = heights.reduce((a, b) => a + b, 0);
      bodyRows[from] = replaceSpans(bodyRows[from], outerEls(bodyRows[from], 'tc'), (c) => /rowSpan="1"/.test(c) || it.parts.length === 1 ? c : c.replace(/(<hp:cellSz width="\d+" height=")\d+/, `$1${sum}`));
    });
    const newMain = rebuildTable(main.xml, bodyRows, bodyH, kind === 'answer');

    // 본표 밖(머리 표·연도·결재란)은 시험 정보만 바꾼다
    const m = exam.meta || {};
    const adjust = (xml) => {
      let out = replaceSpans(xml, outerEls(xml, 'tbl'), (tbl) => replaceSpans(tbl, outerEls(tbl, 'tr'), (tr) => {
        const cells = outerEls(tr, 'tc');
        return replaceSpans(tr, cells, (cell, i) => {
          const t = fragText(cell).trim();
          const next = cells[i + 1] ? fragText(cells[i + 1].xml).trim() : '';
          if (/^\(.*\)$/.test(t) && next === '학년') return editParas(cell, [[/\d/, m.grade]]);
          if (/^\(.*\)$/.test(t) && next === '학기') return editParas(cell, [[/\d/, m.semester]]);
          if (/^\(.*\)$/.test(t) && next === '고사') return editParas(cell, [[/중간|기말/, shortExam(m)]]);
          if (/^\([가-힣]+\)$/.test(t)) return editParas(cell, [[/[가-힣]+/, m.subject]]);
          let c = editParas(cell, infoRules(exam));
          const d = dateParts(m);
          if (/교시/.test(t) && /^\d{4}\./.test(t)) c = editParas(c, [[/(?<=\(\s*)\d(?=\s*\)\s*교시)/, d.p]]);
          return c;
        });
      }));
      const outside = outerEls(out, 'tbl');
      let result = '', cur = 0;
      outside.forEach(s => { result += editText(out.slice(cur, s.start), [[/\d{4}(?=\s*학년도)/, m.year]]) + s.xml; cur = s.end; });
      return result + editText(out.slice(cur), [[/\d{4}(?=\s*학년도)/, m.year]]);
    };
    const MARK = '<!--MAIN-->';
    const around = sectionXml.slice(0, main.start) + MARK + sectionXml.slice(main.end);
    const head = around.indexOf('>', around.indexOf('<hs:sec')) + 1;
    let adjusted = around.slice(0, head) + adjust(around.slice(head));
    // 꼬리말에 띄어 쓴 학교 이름(○ ○ 중 학 교)
    const school = String(m.school || '').replace(/\s/g, '');
    if (school) {
      adjusted = adjusted.replace(/<hp:footer\b[\s\S]*?<\/hp:footer>/g, (f) => /^[가-힣]+학교$/.test(fragText(f).replace(/\s/g, ''))
        ? editText(f, [[/[가-힣](?:\s*[가-힣])*\s*학\s*교/, school.split('').join('  ')]]) : f);
    }
    return dropLineSeg(adjusted.replace(MARK, () => newMain));
  }

  async function buildFromTemplate(input, exam, opts = {}) {
    const u8 = toU8(input);
    const zip = await JSZip.loadAsync(u8);
    const headerText = await zip.file('Contents/header.xml').async('string');
    const secText = await zip.file('Contents/section0.xml').async('string');
    const A = analyseTemplate(secText.replace(/^\uFEFF/, ''), headerText.replace(/^\uFEFF/, ''));
    if (!A) throw tplErr('damaged');
    const ids = pickIds(A);
    const pageH = Math.round(A.page.h - A.margins.t - A.margins.b);
    ids.pageH = pageH - 1200;
    ids.page1H = ids.pageH - 20000;   // 학교 양식의 머리 표·학번 표·제목 자리
    ids.linePara = null;              // 학교 양식 header는 그대로 두고, 답안지일 때만 밑줄 서식을 덧붙인다
    pid = maxIdIn(A.S.inner) + 100;
    const doc = opts.doc || 'exam';
    const isExam = doc === 'exam';
    let headerOut = headerText;
    if (doc === 'answer') {
      const aug = addLineStyle(headerText);
      if (aug.ok) { headerOut = aug.header; ids.linePara = aug.linePara; ids.tightPara = aug.tightPara; ids.lineBF = aug.lineBF; ids.boxBF = aug.boxBF; }
    }

    const ctx = {
      images: [],
      warnings: [],
      imageName: () => {
        let n = ctx.images.length + 1;
        while (Object.prototype.hasOwnProperty.call(zip.files, `BinData/exam_img${n}.png`)) n += 1000;
        return `exam_img${n}`;
      },
      colOneXml: A.colXml ? `<hp:ctrl>${A.colXml.replace(/colCount="\d+"/, 'colCount="1"').replace(/sameGap="\d+"/, 'sameGap="0"')}</hp:ctrl>` : ''
    };

    // 답안지·채점기준표: 원본 표를 살려 채운다. 구조가 다르면 아래의 기존 방식으로
    if (!isExam) {
      const filled = fillSchoolForm(secText.replace(/^\uFEFF/, ''), exam, doc);
      if (filled) {
        const out = new JSZip();
        for (const name of Object.keys(zip.files)) {
          const f = zip.files[name];
          if (f.dir) continue;
          const data = name === 'Contents/section0.xml' ? filled : await f.async('uint8array');
          out.file(name, data, name === 'mimetype' ? { compression: 'STORE' } : {});
        }
        return out.generateAsync({ type: 'blob', mimeType: 'application/hwp+zip', compression: 'DEFLATE' });
      }
    }
    if (isExam) {
      // 원본 문항의 글자·문단 모양을 그대로 쓴다
      const st = sampleStyles(A);
      if (st.stem) { ids.bodyPara = st.stem.para; ids.boldChar = st.stem.runs[0] || ids.boldChar; ids.bodyChar = st.stem.runs[1] || ids.bodyChar; }
      if (st.part) { ids.partPara = ids.choicePara = st.part.para; ids.bodyChar = st.part.runs[0] || ids.bodyChar; }
      ids.smallChar = ids.bodyChar;
      const solid = addSolidBorder(headerOut);
      if (solid) { headerOut = solid.header; ids.tableBF = ids.cellBF = ids.headerFill = solid.id; }
      // 시험지에도 답을 쓸 수 있게 빈 줄 서식(밑줄)을 붙인다 — 원본 서식은 그대로 둠
      const aug = addLineStyle(headerOut);
      if (aug.ok) { headerOut = aug.header; ids.linePara = aug.linePara; ids.lineBF = aug.lineBF; ids.boxBF = aug.boxBF; }
    }

    let blocks = [];
    let seenHead = false, seenPoints = false, seenNotice = false, seenTitle = false;
    for (const para of A.S.paras) {
      const x = A.S.inner.slice(para.start, para.end);
      const txt = fragText(x).replace(/\s+/g, ' ').trim();
      if (RE_PRESERVE.test(x) && !RE_TBL.test(x)) {
        let keepX = /<hp:footer\b/.test(x) ? adjustFooter(x, exam, A) : x;
        if (!isExam) keepX = forceOneCol(keepX);
        blocks.push(keepX);
        continue;
      }
      if (isExam && RE_TBL.test(x) && (RE_HEAD_TBL.test(txt) || RE_POINTS_TBL.test(txt)) && !(seenHead && seenPoints)) {
        blocks.push(adjustExamFooter(adjustTables(x, exam, A), exam, A));
        seenHead = seenHead || RE_HEAD_TBL.test(txt);
        seenPoints = seenPoints || RE_POINTS_TBL.test(txt);
        continue;
      }
      if (!isExam && RE_TBL.test(x) && RE_HEAD_TBL.test(txt) && !RE_POINTS_TBL.test(txt) && !seenHead) {
        blocks.push(adjustHeadTable(x, exam, A)); seenHead = true; continue;
      }
      if (isExam) {
        if (RE_TBL.test(x) && RE_POINTS_TBL.test(txt) && !seenPoints) {
          blocks.push(adjustPointsTable(x, exam).xml); seenPoints = true; continue;
        }
        if (!RE_TBL.test(x) && RE_NOTICE.test(txt) && !seenNotice) {
          const notice = (exam.meta && exam.meta.notice) || '';
          seenNotice = true;
          if (notice) {
            let first = true;
            blocks.push(rewriteTexts(x, (t) => {
              if (!t.trim()) return null;
              if (first) { first = false; return notice; }
              return '';
            }));
          }
          continue; // 안내 문구가 비면 문단째로 뺀다
        }
        // 그 밖의 문단 = 지난 시험의 문항/정답 → 여기서 끊고 새 문항으로 갈아끼운다
        break;
      }
      // 답안지·채점기준표·분류표 양식: 머리 표·학번/이름 표·제목 줄까지 살리고 문항부터 새로 만든다
      if (RE_TBL.test(x) && /학번|성명|이름/.test(txt)) { blocks.push(x); continue; }
      if (RE_TBL.test(x)) break;
      if (/(\[서답형\s*\d+\]|^\d+\s*\.\s|1-1\s*\.|문항\s*번호|문항\s*\d+)/.test(txt)) break;
      if (/답안지|채점\s*기준|이원목적|분류표|학년도|답안\s*작성/.test(txt)) {
        if (/답안지|채점|이원목적|분류표/.test(txt)) seenTitle = true;
        blocks.push(x);
        continue;
      }
      break;
    }

    const titles = { answer: '서답형 답안지', rubric: '정답 및 채점기준표', map: '이원목적분류표' };
    if (!seenHead) blocks.push(generatedHeadTableXml(exam, ids));
    if (isExam) {
      if (!seenPoints) blocks.push(generatedPointsXml(exam, ids));
      // 글자 크기·줄간격을 원본 서식에서 읽어 문항 높이 계산에 쓰고, 문항 안 문단은 keepWithNext로 묶는다
      const bc = A.H.charPrs.get(ids.bodyChar);
      const bp = A.H.paraPrs.get(ids.bodyPara);
      ids.bodyH = bc && bc.height ? bc.height : 1000;
      ids.bodyLs = bp && bp.lineSpacing ? bp.lineSpacing : 150;
      ctx.geo = geomOf(ids.colW, ids.bodyH, ids.bodyLs, ids.bodyLs);
      const kp = addKeepParas(headerOut, [ids.bodyPara, ids.partPara, ids.choicePara, ids.centerPara, ids.linePara]);
      if (kp.ok) { headerOut = kp.header; ctx.keepMap = kp.map; }
      // 가지문제는 번호 폭만큼 내어쓰기 — 다음 줄이 번호 뒤 본문 시작 위치에 맞는다
      ctx.slotPara = ids.partPara;
      const partFontH = (() => {
        const bc2 = A.H.charPrs.get(ids.bodyChar);
        return (bc2 && bc2.height) ? bc2.height : ids.bodyH;
      })();
      const fillAp = addFillPara(headerOut, ids.bodyPara, 110);
      if (fillAp.ok) { headerOut = fillAp.header; ids.fillPara = fillAp.id; }
      const hang = addHangPara(headerOut, ids.partPara, hangOf(ids.bodyH || partFontH, '1-1.'));
      if (hang.ok) {
        headerOut = hang.header; ids.partPara = hang.id;
        ctx.slotPara = hang.leftId || ids.partPara;   // • 답안칸은 본문 시작 위치에
        ctx.hangUnit = hang.hang;
      }
      // 1쪽 첫 단에 미리 들어간 머리 표·문항배점 표만큼 자리를 빼고 시작한다
      const contentH = Math.round(A.page.h - (A.margins.t + A.margins.header) - (A.margins.b + A.margins.footer));
      let fullH = 0, leftH = 0, seenCol = false;
      blocks.forEach(b => {
        if (/<hp:colPr\b/.test(b)) { seenCol = true; return; }
        const h = estBlockHeight(b);
        if (seenCol) leftH += h; else fullH += h;
      });
      const cols = Math.max(1, A.colCount);
      // 추정한 머리 영역에 여유를 더한다(뷰어·글꼴에 따른 문단 여백 차이)
      fullH = Math.round(fullH * 1.15) + 2000;
      leftH = Math.round(leftH * 1.15) + 2000;
      const firstCaps = [];
      for (let i = 0; i < cols; i++) firstCaps.push(contentH - fullH - (i === 0 ? leftH : 0));
      ctx.planner = makePlanner({ pageH: contentH, cols, firstCaps });
      const notice = (exam.meta && exam.meta.notice) || '';
      const itemStart = blocks.length;
      blocks.push(...await buildItemParas(exam, ids, ctx, opts));
      const itemEnd = blocks.length;
      /* 단 구분선이 페이지 바닥까지 — 학교 양식도 같은 규칙(플래너 사용 높이 → 빈 줄) */
      try {
        const usage = ctx.planner.usage();
        const lf = lastFilled(usage);
        const smallH = (A.H.charPrs.get(ids.smallChar) || {}).height || ids.bodyH || 1000;
        const lh = Math.max(700, Math.round(smallH * 1.1));
        const q = fillQueueOf(usage, (pg, cl) => ctx.planner.capAt(pg, cl), lf.pg, lh, 5);
        const fillParaId = ids.fillPara || ids.bodyPara;
        blocks = padColumns(blocks, itemStart, itemEnd, q, () => p([{ t: ' ', charPr: ids.smallChar }], fillParaId, { styleId: ids.styleId }));
      } catch (e) { /* 채우기는 보조 — 실패해도 문서는 만든다 */ }
      // 원본 맨 끝의 '확인 사항' 안내는 그대로 붙인다. 정답은 학교 원본처럼 넣지 않는다(채점기준표로 따로 제출)
      const closing = A.S.paras.map(q => A.S.inner.slice(q.start, q.end)).reverse().find(x => /확인\s*사항/.test(fragText(x)) && !RE_PRESERVE.test(x));
      if (closing) blocks.push(closing);
    } else {
      if (!seenTitle) blocks.push(p([{ t: titles[doc] || '', charPr: ids.titleChar }], ids.titlePara || ids.centerPara, { styleId: ids.styleId }));
      if (doc === 'answer') {
        if (!blocks.some(b => /학번|이름|성명/.test(fragText(b)))) blocks.push(p([{ tbl: answerIdTableXml(exam, ids) }], 1));
        const pre = blocks.reduce((sum, b) => sum + estXmlHeight(b), 0);
        ids.page1H = Math.max(26000, ids.pageH - pre - 2500);
        blocks.push(...answerSheetParas(exam, ids));
      } else if (doc === 'rubric') {
        blocks.push(...rubricParas(exam, ids, opts));
      } else if (doc === 'map') {
        blocks.push(...mapParas(exam, ids, opts));
      }
    }

    const sectionXml = withColLine(dropLineSeg(A.S.head + blocks.join('') + A.S.tail));

    // 패키지: 원본의 모든 파일을 그대로, section0.xml과 (새 그림이 있으면) content.hpf만 교체
    const outZip = new JSZip();
    const names = Object.keys(zip.files);
    const mime = names.indexOf('mimetype');
    if (mime >= 0) outZip.file('mimetype', await zip.file('mimetype').async('uint8array'), { binary: true, compression: 'STORE' });
    let contentHpf = null;
    for (const name of names) {
      const f = zip.files[name];
      if (f.dir) continue;
      if (name === 'mimetype') continue;
      if (name === 'Contents/section0.xml') continue;
      if (name === 'Contents/header.xml' && headerOut !== headerText) {
        outZip.file('Contents/header.xml', headerOut);
        continue;
      }
      const data = await f.async('uint8array');
      if (name === 'Contents/content.hpf') {
        contentHpf = new TextDecoder('utf-8').decode(data);
        continue;
      }
      outZip.file(name, data, { binary: true, date: f.date });
    }
    if (contentHpf != null) {
      if (ctx.images.length) {
        const items = ctx.images.map(im => `<opf:item id="${im.name}" href="BinData/${im.name}.png" media-type="image/png" isEmbeded="1"/>`).join('');
        contentHpf = /<\/opf:manifest>/.test(contentHpf)
          ? contentHpf.replace(/<\/opf:manifest>/, `${items}</opf:manifest>`)
          : contentHpf;
        ctx.images.forEach(im => outZip.file(`BinData/${im.name}.png`, b64ToBytes(im.data), { binary: true }));
      }
      outZip.file('Contents/content.hpf', contentHpf);
    }
    outZip.file('Contents/section0.xml', sectionXml);
    const blob = await outZip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 }, mimeType: 'application/hwp+zip' });
    try { blob.warnings = ctx.warnings || []; } catch (e) { /* Blob에 못 붙으면 무시 */ }
    return blob;
  }

  async function packDefault(xml, images) {
    const zip = new JSZip();
    zip.file('mimetype', 'application/hwp+zip', { compression: 'STORE' });
    zip.file('version.xml', versionXml);
    zip.file('settings.xml', settingsXml);
    zip.file('META-INF/container.xml', containerXml);
    zip.file('META-INF/manifest.xml', manifestXml);
    zip.file('Contents/content.hpf', contentHpf(images || []));
    zip.file('Contents/header.xml', headerXml());
    zip.file('Contents/section0.xml', xml);
    (images || []).forEach(im => zip.file(`BinData/${im.name}.png`, b64ToBytes(im.data), { binary: true }));
    return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 }, mimeType: 'application/hwp+zip' });
  }

  window.HwpxTemplate = {
    inspect: inspectTemplate,
    build: buildFromTemplate,
    guides: TPL_ERROR_GUIDE,
    howto: TPL_HOWTO,
    _debug: { splitSection, analyseTemplate, scanParas, fragText, pickIds }
  };

  window.buildHwpx = async function (exam, opts = {}) {
    pid = 0;
    const sec0 = await buildSection(exam, opts);
    const blob = await packDefault(sec0.xml, sec0.images);
    try { blob.warnings = sec0.warnings || []; } catch (e) { /* ignore */ }
    try { blob.layout = sec0.layout; } catch (e) { /* ignore */ }
    return blob;
  };

  /* 결재 4종 문서 — kind: exam | answer | rubric | map
     opts.templateBytes 가 있으면 그 학교 양식 구조·스타일을 그대로 쓰고 본문만 갈아끼운다 */
  window.buildDoc = async function (kind, exam, opts = {}) {
    if (opts.templateBytes && kind !== 'map') return buildFromTemplate(opts.templateBytes, exam, Object.assign({}, opts, { doc: kind }));
    if (kind === 'exam') {
      pid = 0;
      const sec1 = await buildSection(exam, opts);
      const blob = await packDefault(sec1.xml, sec1.images);
      try { blob.warnings = sec1.warnings || []; } catch (e) { /* ignore */ }
      try { blob.layout = sec1.layout; } catch (e) { /* ignore */ }
      return blob;
    }
    const sec = buildDefaultDoc(kind, exam, opts);
    return packDefault(sec.xml, sec.images);
  };

  window.HwpxDocs = { headTableXml, mapRows, autoRowH, buildDefaultDoc };
})();
