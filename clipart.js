/* 중학 과학 필수 실험 SVG 클립아트 — 수능·모평 스타일 흑백 선화
   검은 선 한 가지(1.6~2.2) · 흰 배경 · 고딕 라벨 · 색/그라데이션/사진 없음 */
(function () {
  'use strict';
  const FONT = "'Malgun Gothic','Noto Sans CJK KR','Apple SD Gothic Neo',sans-serif";
  const K = '#111';

  const frame = (w, h, body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="${FONT}">` +
    `<rect x="0" y="0" width="${w}" height="${h}" fill="#fff"/>${body}</svg>`;

  const marker = (id) =>
    `<defs><marker id="mk-${id}" markerWidth="9" markerHeight="8" refX="8.6" refY="4" orient="auto" markerUnits="strokeWidth">` +
    `<path d="M0,0 L9,4 L0,8 Z" fill="${K}"/></marker></defs>`;

  const AR = (id) => `marker-end="url(#mk-${id})"`;

  const label = (x, y, t, size, extra) =>
    `<text x="${x}" y="${y}" font-size="${size || 11.5}" fill="${K}"${extra ? ' ' + extra : ''}>${t}</text>`;

  const hatch = (id) =>
    `<pattern id="ht-${id}" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)">` +
    `<line x1="0" y1="0" x2="0" y2="7" stroke="${K}" stroke-width="0.9"/></pattern>`;

  /* 1. 용수철저울 + 추 ------------------------------------------------ */
  function springScale() {
    const id = 'ss';
    return frame(380, 200,
      marker(id) +
      `<line x1="34" y1="20" x2="330" y2="20" stroke="${K}" stroke-width="2.4"/>` +
      `<line x1="60" y1="20" x2="60" y2="188" stroke="${K}" stroke-width="2.2"/>` +
      `<line x1="26" y1="188" x2="150" y2="188" stroke="${K}" stroke-width="2.6"/>` +
      `<line x1="192" y1="20" x2="192" y2="38" stroke="${K}" stroke-width="1.6"/>` +
      `<circle cx="192" cy="41" r="4" fill="none" stroke="${K}" stroke-width="1.4"/>` +
      `<rect x="166" y="46" width="52" height="80" rx="4" fill="#fff" stroke="${K}" stroke-width="2"/>` +
      // 눈금
      `<line x1="212" y1="56" x2="212" y2="118" stroke="${K}" stroke-width="1.1"/>` +
      [0, 1, 2, 3, 4].map(i => `<line x1="206" y1="${60 + i * 14}" x2="212" y2="${60 + i * 14}" stroke="${K}" stroke-width="1.1"/>`).join('') +
      [0, 1, 2, 3].map(i => label(214, 64 + i * 14, String(i), 7.5)).join('') +
      `<line x1="180" y1="86" x2="199" y2="86" stroke="${K}" stroke-width="2.2"/>` +
      label(178, 72, 'N', 8) +
      `<line x1="192" y1="126" x2="192" y2="140" stroke="${K}" stroke-width="1.6"/>` +
      `<path d="M186,140 L198,140 L192,148 Z" fill="${K}"/>` +
      `<line x1="192" y1="148" x2="192" y2="156" stroke="${K}" stroke-width="1.4"/>` +
      `<rect x="170" y="156" width="44" height="34" fill="#fff" stroke="${K}" stroke-width="2"/>` +
      label(192, 178, '추', 11.5, 'text-anchor="middle"') +
      `<line x1="240" y1="76" x2="300" y2="76" stroke="${K}" stroke-width="1"/>` +
      label(302, 79, '용수철저울', 11.5) +
      `<line x1="240" y1="170" x2="300" y2="170" stroke="${K}" stroke-width="1"/>` +
      label(302, 173, '추의 무게만큼', 10) +
      label(302, 185, '늘어난다', 10));
  }

  /* 2. 비커·수조 ------------------------------------------------------ */
  function beakerBath() {
    const id = 'bb';
    return frame(380, 200,
      `<defs>${hatch(id)}</defs>` +
      // 수조(큰 비커)
      `<path d="M78,52 L78,172 Q78,182 88,182 L272,182 Q282,182 282,172 L282,52" fill="none" stroke="${K}" stroke-width="2.4"/>` +
      `<line x1="72" y1="52" x2="288" y2="52" stroke="${K}" stroke-width="2.4"/>` +
      // 물
      `<path d="M80,96 L80,172 Q80,180 88,180 L272,180 Q280,180 280,172 L280,96 Z" fill="url(#ht-${id})" stroke="none"/>` +
      `<line x1="80" y1="96" x2="280" y2="96" stroke="${K}" stroke-width="1.3"/>` +
      // 작은 비커
      `<path d="M146,108 L146,156 Q146,164 154,164 L226,164 Q234,164 234,156 L234,108" fill="#fff" stroke="${K}" stroke-width="2"/>` +
      `<line x1="141" y1="108" x2="239" y2="108" stroke="${K}" stroke-width="2"/>` +
      `<path d="M148,128 L148,156 Q148,162 154,162 L226,162 Q232,162 232,156 L232,128 Z" fill="#fff" stroke="none"/>` +
      `<line x1="148" y1="128" x2="232" y2="128" stroke="${K}" stroke-width="1.1"/>` +
      // 온도계
      `<line x1="196" y1="62" x2="196" y2="128" stroke="${K}" stroke-width="2.6"/>` +
      `<circle cx="196" cy="132" r="6" fill="${K}"/>` +
      `<line x1="196" y1="70" x2="196" y2="100" stroke="${K}" stroke-width="1" stroke-dasharray="2 2"/>` +
      label(196, 42, '온도계', 10, 'text-anchor="middle"') +
      label(296, 74, '수조', 12) +
      label(92, 178, '물', 12) +
      label(166, 118, '비커', 10.5) +
      `<line x1="166" y1="121" x2="140" y2="140" stroke="${K}" stroke-width="0.9"/>` +
      label(302, 120, '중탕 가열', 11) +
      label(302, 136, '(간접 가열)', 10));
  }

  /* 3. 수평면 나무도막 + 힘 화살표 ------------------------------------ */
  function blockForce() {
    const id = 'bf';
    return frame(380, 200,
      marker(id) +
      // 수평면
      `<line x1="24" y1="150" x2="356" y2="150" stroke="${K}" stroke-width="2.4"/>` +
      Array.from({ length: 16 }, (_, i) => `<line x1="${28 + i * 21}" y1="150" x2="${18 + i * 21}" y2="162" stroke="${K}" stroke-width="1.1"/>`).join('') +
      // 나무도막
      `<rect x="146" y="100" width="86" height="50" fill="#fff" stroke="${K}" stroke-width="2.2"/>` +
      `<line x1="146" y1="112" x2="232" y2="112" stroke="${K}" stroke-width="1" stroke-dasharray="3 3"/>` +
      label(189, 132, '나무도막', 10.5, 'text-anchor="middle"') +
      // 당기는 힘
      `<line x1="236" y1="118" x2="316" y2="118" stroke="${K}" stroke-width="2.4" ${AR(id)}/>` +
      label(252, 108, '당기는 힘 20 N', 11) +
      // 마찰력
      `<line x1="142" y1="140" x2="70" y2="140" stroke="${K}" stroke-width="2.4" ${AR(id)}/>` +
      label(74, 130, '마찰력 5 N', 11) +
      label(24, 186, '수평면', 11));
  }

  /* 4. 빗면 위의 나무도막 --------------------------------------------- */
  function inclineBlock() {
    const id = 'ib';
    return frame(380, 200,
      marker(id) +
      `<polygon points="46,164 344,164 344,64" fill="#fff" stroke="${K}" stroke-width="2.2"/>` +
      `<line x1="46" y1="164" x2="344" y2="164" stroke="${K}" stroke-width="2.6"/>` +
      Array.from({ length: 14 }, (_, i) => `<line x1="${52 + i * 21}" y1="164" x2="${42 + i * 21}" y2="176" stroke="${K}" stroke-width="1"/>`).join('') +
      // 도막 (빗면에 붙임)
      `<polygon points="176,118 222,103 214,78 168,93" fill="#fff" stroke="${K}" stroke-width="2.2"/>` +
      label(258, 96, '나무도막', 10.5) +
      // 빗면과 나란한 중력 성분
      `<line x1="182" y1="100" x2="112" y2="123" stroke="${K}" stroke-width="2.4" ${AR(id)}/>` +
      label(46, 96, '빗면과 나란한', 9.8) +
      label(46, 108, '중력 성분', 9.8) +
      // 높이 표시
      `<line x1="356" y1="64" x2="356" y2="164" stroke="${K}" stroke-width="1" stroke-dasharray="4 3"/>` +
      label(362, 118, 'h', 12) +
      label(168, 158, '밑면', 10.5) +
      label(250, 146, '빗면', 10.5));
  }

  /* 5. 난로·에어컨 대류 모형 ------------------------------------------ */
  function convection() {
    const id = 'cv';
    return frame(380, 200,
      marker(id) +
      `<rect x="34" y="26" width="312" height="156" fill="#fff" stroke="${K}" stroke-width="1.8"/>` +
      // 난로
      `<rect x="54" y="146" width="62" height="26" fill="#fff" stroke="${K}" stroke-width="2"/>` +
      Array.from({ length: 3 }, (_, i) => `<path d="M${64 + i * 20},140 q5,-8 0,-16" fill="none" stroke="${K}" stroke-width="1.4"/>`).join('') +
      label(85, 164, '난로', 10.5, 'text-anchor="middle"') +
      // 에어컨
      `<rect x="252" y="38" width="76" height="22" fill="#fff" stroke="${K}" stroke-width="2"/>` +
      `<line x1="258" y1="52" x2="322" y2="52" stroke="${K}" stroke-width="1.1"/>` +
      label(290, 34, '에어컨', 10.5, 'text-anchor="middle"') +
      // 순환 화살표
      `<path d="M180,142 L180,68" fill="none" stroke="${K}" stroke-width="2.2" ${AR(id)}/>` +
      `<path d="M192,58 L246,58" fill="none" stroke="${K}" stroke-width="2.2" ${AR(id)}/>` +
      `<path d="M254,70 L254,140" fill="none" stroke="${K}" stroke-width="2.2" ${AR(id)}/>` +
      `<path d="M244,150 L192,150" fill="none" stroke="${K}" stroke-width="2.2" ${AR(id)}/>` +
      label(44, 100, '따뜻한 공기 ↑', 10) +
      label(262, 116, '차가운', 10) +
      label(262, 128, '공기 ↓', 10));
  }

  /* 6. 바이메탈 ------------------------------------------------------- */
  function bimetal() {
    const id = 'bm';
    return frame(380, 200,
      marker(id) +
      `<defs>${hatch(id)}</defs>` +
      `<rect x="34" y="44" width="16" height="128" fill="url(#ht-${id})" stroke="${K}" stroke-width="1.8"/>` +
      `<path d="M50,96 Q180,92 322,50" fill="none" stroke="${K}" stroke-width="9"/>` +
      `<path d="M50,110 Q180,106 322,64" fill="none" stroke="${K}" stroke-width="9" stroke-dasharray="0"/>` +
      `<path d="M50,96 Q180,92 322,50" fill="none" stroke="#fff" stroke-width="1.6"/>` +
      `<path d="M50,110 Q180,106 322,64" fill="none" stroke="#fff" stroke-width="1.6"/>` +
      label(250, 34, '금속 A (팽창 큼)', 10) +
      label(214, 106, '금속 B (팽창 작음)', 10) +
      // 가열
      `<path d="M120,158 q10,-12 20,0 q-10,10 -20,0 Z" fill="${K}"/>` +
      `<path d="M148,164 q8,-10 16,0 q-8,8 -16,0 Z" fill="${K}"/>` +
      label(142, 188, '가열', 11, 'text-anchor="middle"') +
      `<path d="M330,46 L356,38" fill="none" stroke="${K}" stroke-width="1.6" ${AR(id)}/>` +
      label(232, 152, '온도가 높아지면', 9.6) +
      label(232, 164, 'A 쪽으로 휘어진다', 9.6));
  }

  /* 7. 볼록렌즈 ------------------------------------------------------- */
  function convexLens() {
    const id = 'cl';
    return frame(380, 200,
      `<line x1="26" y1="112" x2="356" y2="112" stroke="${K}" stroke-width="1" stroke-dasharray="5 4"/>` +
      `<path d="M196,46 Q222,112 196,178 Q170,112 196,46 Z" fill="#fff" stroke="${K}" stroke-width="2.2"/>` +
      // 물체
      `<line x1="76" y1="112" x2="76" y2="66" stroke="${K}" stroke-width="2.6"/>` +
      `<path d="M72,70 L80,70 L76,62 Z" fill="${K}"/>` +
      label(66, 60, '물체', 10.5, 'text-anchor="middle"') +
      // 초점
      `<line x1="238" y1="106" x2="238" y2="118" stroke="${K}" stroke-width="1.6"/>` +
      label(238, 132, 'F', 11, 'text-anchor="middle"') +
      `<line x1="154" y1="106" x2="154" y2="118" stroke="${K}" stroke-width="1.6"/>` +
      label(154, 132, 'F', 11, 'text-anchor="middle"') +
      // 광선 1 (평행 → 초점)
      `<path d="M76,66 L196,66 L332,186" fill="none" stroke="${K}" stroke-width="1.4"/>` +
      // 광선 2 (렌즈 중심)
      `<path d="M76,66 L332,152" fill="none" stroke="${K}" stroke-width="1.4"/>` +
      // 상
      `<line x1="262" y1="112" x2="262" y2="154" stroke="${K}" stroke-width="2.2"/>` +
      `<path d="M258,150 L266,150 L262,158 Z" fill="${K}"/>` +
      label(280, 168, '상(거꾸로)', 10.5) +
      label(196, 190, '볼록렌즈', 10.5, 'text-anchor="middle"'));
  }

  /* 8. 프리즘 --------------------------------------------------------- */
  function prism() {
    const id = 'pr';
    return frame(380, 200,
      marker(id) +
      `<polygon points="152,54 250,54 201,152" fill="#fff" stroke="${K}" stroke-width="2.2"/>` +
      `<path d="M30,104 L150,104" stroke="${K}" stroke-width="1.8" ${AR(id)}/>` +
      label(34, 96, '흰 빛', 11) +
      `<path d="M150,104 L196,110" stroke="${K}" stroke-width="1.6"/>` +
      `<path d="M196,110 L262,132" stroke="${K}" stroke-width="1.6"/>` +
      `<path d="M196,110 L352,74" stroke="${K}" stroke-width="1.8"/>` +
      `<path d="M196,110 L352,150" stroke="${K}" stroke-width="1.8" stroke-dasharray="7 4"/>` +
      `<path d="M196,110 L352,178" stroke="${K}" stroke-width="1.8" stroke-dasharray="2 4"/>` +
      label(286, 70, '빨강(굴절 적음)', 10) +
      label(286, 158, '보라(굴절 많음)', 10) +
      label(201, 172, '프리즘', 11, 'text-anchor="middle"') +
      label(238, 96, '분산', 10));
  }

  /* 9. 직렬 회로 ------------------------------------------------------ */
  function series() {
    const id = 'sr';
    return frame(380, 200,
      `<path d="M70,60 L310,60 M70,150 L310,150 M70,60 L70,150 M310,60 L310,150" fill="none" stroke="${K}" stroke-width="2"/>` +
      // 전지
      `<line x1="70" y1="92" x2="70" y2="118" stroke="#fff" stroke-width="6"/>` +
      `<line x1="62" y1="92" x2="78" y2="92" stroke="${K}" stroke-width="2.4"/>` +
      `<line x1="66" y1="106" x2="74" y2="106" stroke="${K}" stroke-width="2.4"/>` +
      `<line x1="62" y1="118" x2="78" y2="118" stroke="${K}" stroke-width="2.4"/>` +
      label(34, 108, '전지', 11) +
      // 꼬마전구 2개
      `<circle cx="150" cy="60" r="15" fill="#fff" stroke="${K}" stroke-width="1.8"/>` +
      `<path d="M141,51 L159,69 M159,51 L141,69" stroke="${K}" stroke-width="1.4"/>` +
      `<circle cx="235" cy="60" r="15" fill="#fff" stroke="${K}" stroke-width="1.8"/>` +
      `<path d="M226,51 L244,69 M244,51 L226,69" stroke="${K}" stroke-width="1.4"/>` +
      label(150, 40, '꼬마전구 A', 10, 'text-anchor="middle"') +
      label(235, 40, '꼬마전구 B', 10, 'text-anchor="middle"') +
      `<path d="M250,80 L292,80" fill="none" stroke="${K}" stroke-width="1.3"/>` +
      label(262, 96, '전류', 9.5) +
      label(190, 176, '직렬 연결', 11.5, 'text-anchor="middle"'));
  }

  /* 10. 병렬 회로 ----------------------------------------------------- */
  function parallel() {
    const id = 'pl';
    return frame(380, 200,
      `<path d="M64,56 L120,56 M120,56 L120,148 M64,56 L64,148 M64,148 L120,148" fill="none" stroke="${K}" stroke-width="2"/>` +
      `<path d="M120,86 L300,86 M120,140 L300,140 M300,86 L300,140" fill="none" stroke="${K}" stroke-width="2"/>` +
      `<path d="M120,86 L120,140" stroke="${K}" stroke-width="0"/>` +
      // 전지
      `<line x1="64" y1="90" x2="64" y2="116" stroke="#fff" stroke-width="6"/>` +
      `<line x1="56" y1="90" x2="72" y2="90" stroke="${K}" stroke-width="2.4"/>` +
      `<line x1="60" y1="104" x2="68" y2="104" stroke="${K}" stroke-width="2.4"/>` +
      `<line x1="56" y1="116" x2="72" y2="116" stroke="${K}" stroke-width="2.4"/>` +
      label(30, 106, '전지', 10.5) +
      // 가지 2개
      `<circle cx="210" cy="86" r="14" fill="#fff" stroke="${K}" stroke-width="1.8"/>` +
      `<path d="M202,78 L218,94 M218,78 L202,94" stroke="${K}" stroke-width="1.3"/>` +
      `<circle cx="210" cy="140" r="14" fill="#fff" stroke="${K}" stroke-width="1.8"/>` +
      `<path d="M202,132 L218,148 M218,132 L202,148" stroke="${K}" stroke-width="1.3"/>` +
      label(210, 66, '꼬마전구 A', 10, 'text-anchor="middle"') +
      label(210, 176, '꼬마전구 B', 10, 'text-anchor="middle"') +
      `<circle cx="120" cy="86" r="3.4" fill="${K}"/><circle cx="120" cy="140" r="3.4" fill="${K}"/>` +
      label(234, 116, '병렬 연결', 11.5));
  }

  /* 11. 도르래 -------------------------------------------------------- */
  function pulley() {
    const id = 'pu';
    return frame(380, 200,
      marker(id) +
      `<line x1="60" y1="24" x2="320" y2="24" stroke="${K}" stroke-width="2.4"/>` +
      Array.from({ length: 12 }, (_, i) => `<line x1="${70 + i * 21}" y1="24" x2="${60 + i * 21}" y2="12" stroke="${K}" stroke-width="1"/>`).join('') +
      `<line x1="176" y1="24" x2="176" y2="44" stroke="${K}" stroke-width="1.8"/>` +
      `<circle cx="176" cy="68" r="25" fill="#fff" stroke="${K}" stroke-width="2.2"/>` +
      `<circle cx="176" cy="68" r="4" fill="${K}"/>` +
      `<path d="M155,88 L155,140 M197,88 L197,168" fill="none" stroke="${K}" stroke-width="1.8"/>` +
      `<rect x="132" y="140" width="46" height="36" fill="#fff" stroke="${K}" stroke-width="2"/>` +
      label(155, 164, '추', 11, 'text-anchor="middle"') +
      `<path d="M197,170 L197,188" stroke="${K}" stroke-width="2.4" ${AR(id)}/>` +
      label(208, 186, '당기는 힘', 10) +
      label(240, 68, '도르래', 11) +
      label(240, 82, '(고정 도르래)', 9.5));
  }

  /* 12. 속력-시간 그래프 틀 ------------------------------------------- */
  function graphAxes() {
    const id = 'gr';
    return frame(380, 200,
      marker(id) +
      `<path d="M58,168 L348,168" stroke="${K}" stroke-width="2" ${AR(id)}/>` +
      `<path d="M58,168 L58,30" stroke="${K}" stroke-width="2" ${AR(id)}/>` +
      Array.from({ length: 6 }, (_, i) => `<line x1="${58 + i * 54}" y1="168" x2="${58 + i * 54}" y2="163" stroke="${K}" stroke-width="1.2"/>`).join('') +
      Array.from({ length: 6 }, (_, i) => `<line x1="53" y1="${168 - i * 24}" x2="58" y2="${168 - i * 24}" stroke="${K}" stroke-width="1.2"/>`).join('') +
      Array.from({ length: 5 }, (_, i) => `<line x1="58" y1="${144 - i * 24}" x2="348" y2="${144 - i * 24}" stroke="${K}" stroke-width="0.6" stroke-dasharray="3 4"/>`).join('') +
      label(352, 186, '시간(s)', 11) +
      label(20, 26, '속력(m/s)', 11) +
      label(34, 172, '0', 10));
  }

  /* 13. 힘의 평형 — 수평면 위 2 kg 상자를 양쪽에서 미는 힘 --------------- */
  function forceBalance() {
    const id = 'fb';
    return frame(380, 170,
      marker(id) +
      `<line x1="20" y1="140" x2="360" y2="140" stroke="${K}" stroke-width="2.4"/>` +
      Array.from({ length: 16 }, (_, i) => `<line x1="${28 + i * 21}" y1="140" x2="${18 + i * 21}" y2="152" stroke="${K}" stroke-width="1.1"/>`).join('') +
      // 상자 — 수치 라벨은 상자 안, 화살표는 상자 바깥 경계에서 끝난다
      `<rect x="150" y="88" width="80" height="52" fill="#fff" stroke="${K}" stroke-width="2.2"/>` +
      label(190, 121, '2 kg', 12.5, 'text-anchor="middle"') +
      // A가 미는 힘 (왼쪽 → 오른쪽, 상자 왼쪽 면에서 끝)
      `<line x1="104" y1="114" x2="147" y2="114" stroke="${K}" stroke-width="2.4" ${AR(id)}/>` +
      label(42, 103, 'A : 10 N', 12) +
      // B가 미는 힘 (오른쪽 → 왼쪽, 상자 오른쪽 면에서 끝)
      `<line x1="276" y1="114" x2="233" y2="114" stroke="${K}" stroke-width="2.4" ${AR(id)}/>` +
      label(282, 103, 'B : 10 N', 12) +
      label(22, 164, '(옆에서 본 모습)', 10));
  }

  /* 14. 부력 — 공기 중 4 N, 물속 3 N -------------------------------- */
  function buoyancy() {
    const id = 'by';
    const scale = (x, reading, objTop) =>
      `<line x1="${x - 17}" y1="8" x2="${x - 17}" y2="22" stroke="${K}" stroke-width="2"/>` +
      `<rect x="${x - 34}" y="22" width="34" height="52" rx="3" fill="#fff" stroke="${K}" stroke-width="1.9"/>` +
      `<line x1="${x - 30}" y1="36" x2="${x - 4}" y2="36" stroke="${K}" stroke-width="1"/>` +
      `<line x1="${x - 30}" y1="46" x2="${x - 4}" y2="46" stroke="${K}" stroke-width="1"/>` +
      `<line x1="${x - 30}" y1="56" x2="${x - 4}" y2="56" stroke="${K}" stroke-width="1"/>` +
      `<line x1="${x - 17}" y1="74" x2="${x - 17}" y2="80" stroke="${K}" stroke-width="1.6"/>` +
      `<line x1="${x - 17}" y1="80" x2="${x - 17}" y2="${objTop}" stroke="${K}" stroke-width="1.4"/>` +
      `<text x="${x + 6}" y="52" font-size="12" fill="${K}">${reading}</text>`;
    return frame(380, 218,
      scale(84, '4 N', 104) +
      `<rect x="45" y="104" width="44" height="34" fill="#fff" stroke="${K}" stroke-width="2"/>` +
      label(67, 126, '물체', 11, 'text-anchor="middle"') +
      label(60, 168, '공기 중', 11.5, 'text-anchor="middle"') +
      // 물속
      `<path d="M212,98 L212,196 L352,196 L352,98" fill="none" stroke="${K}" stroke-width="2.2"/>` +
      `<path d="M214,120 q9,-5 18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0" fill="none" stroke="${K}" stroke-width="1.3"/>` +
      `<path d="M214,148 q9,-5 18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0" fill="none" stroke="${K}" stroke-width="0.8" stroke-dasharray="4 6"/>` +
      scale(262, '3 N', 134) +
      `<rect x="223" y="128" width="44" height="34" fill="#fff" stroke="${K}" stroke-width="2"/>` +
      label(245, 150, '물체', 11, 'text-anchor="middle"') +
      label(224, 190, '물', 11.5) +
      label(282, 214, '물속', 11.5, 'text-anchor="middle"'));
  }

  /* 15. 보일 법칙 — 주사기(끝을 막고 피스톤을 누름) ------------------ */
  function boyleSyringe() {
    const id = 'bs';
    return frame(380, 150,
      marker(id) +
      // 통
      `<rect x="88" y="44" width="162" height="60" fill="#fff" stroke="${K}" stroke-width="2.1"/>` +
      // 끝 막힌 노즐
      `<rect x="70" y="62" width="18" height="24" fill="#fff" stroke="${K}" stroke-width="1.9"/>` +
      `<rect x="56" y="70" width="14" height="8" fill="#fff" stroke="${K}" stroke-width="1.9"/>` +
      // 기체 입자
      [[112, 60], [128, 78], [142, 56], [158, 88], [168, 66], [186, 92], [200, 58], [214, 82], [232, 70], [150, 74]]
        .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="2.5" fill="${K}"/>`).join('') +
      // 피스톤
      `<rect x="248" y="56" width="12" height="36" fill="#fff" stroke="${K}" stroke-width="2"/>` +
      `<rect x="260" y="66" width="52" height="16" fill="#fff" stroke="${K}" stroke-width="1.8"/>` +
      `<rect x="312" y="46" width="10" height="56" fill="#fff" stroke="${K}" stroke-width="2"/>` +
      // 누르는 방향
      `<line x1="336" y1="74" x2="370" y2="74" stroke="${K}" stroke-width="2.4" ${AR(id)}/>` +
      label(336, 100, '누름', 11) +
      // 라벨 (도형 바깥)
      label(168, 30, '기체', 11.5, 'text-anchor="middle"') +
      `<line x1="168" y1="34" x2="168" y2="44" stroke="${K}" stroke-width="0.9"/>` +
      label(238, 130, '피스톤', 11.5) +
      `<line x1="250" y1="124" x2="254" y2="94" stroke="${K}" stroke-width="0.9"/>` +
      label(40, 108, '끝을 막음', 11, 'text-anchor="middle"'));
  }

  /* 16. 샤를 법칙 — 삼각플라스크 + 유리관 + 잉크 방울 + 따뜻한 물 ------ */
  function charlesFlask() {
    const id = 'cf';
    return frame(380, 218,
      // 수조와 따뜻한 물
      `<path d="M92,92 L92,200 L300,200 L300,92" fill="none" stroke="${K}" stroke-width="2.2"/>` +
      `<path d="M94,120 q9,-5 18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0" fill="none" stroke="${K}" stroke-width="1.3"/>` +
      `<path d="M94,150 q9,-5 18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0" fill="none" stroke="${K}" stroke-width="0.8" stroke-dasharray="4 6"/>` +
      label(97, 112, '따뜻한 물', 11.5) +
      // 삼각플라스크
      `<rect x="172" y="60" width="28" height="36" fill="#fff" stroke="${K}" stroke-width="2"/>` +
      `<path d="M172,96 L144,176 Q144,186 154,186 L218,186 Q228,186 228,176 L200,96 Z" fill="#fff" stroke="${K}" stroke-width="2.1"/>` +
      // 고무마개 + 유리관
      `<rect x="166" y="48" width="40" height="14" fill="#fff" stroke="${K}" stroke-width="1.9"/>` +
      `<path d="M186,48 L186,24 L314,24" fill="none" stroke="${K}" stroke-width="2.1"/>` +
      // 잉크 방울
      `<rect x="258" y="20" width="9" height="9" fill="${K}"/>` +
      // 라벨 (모두 도형 바깥)
      label(196, 12, '유리관', 11.5) +
      `<line x1="212" y1="14" x2="226" y2="24" stroke="${K}" stroke-width="0.9"/>` +
      label(238, 56, '잉크 방울', 11) +
      `<line x1="266" y1="50" x2="263" y2="31" stroke="${K}" stroke-width="0.9"/>` +
      label(32, 132, '플라스크', 11) +
      `<line x1="78" y1="136" x2="146" y2="156" stroke="${K}" stroke-width="0.9"/>` +
      label(310, 152, '수조', 11.5) +
      `<line x1="306" y1="156" x2="298" y2="160" stroke="${K}" stroke-width="0.9"/>`);
  }

  const LIST = [
    { id: 'spring-scale', name: '용수철저울 + 추', group: '힘', svg: springScale },
    { id: 'block-force', name: '수평면 나무도막 + 힘 화살표', group: '힘', svg: blockForce },
    { id: 'incline-block', name: '빗면 위의 나무도막', group: '힘', svg: inclineBlock },
    { id: 'beaker-bath', name: '비커 · 수조(중탕)', group: '물질·열', svg: beakerBath },
    { id: 'bimetal', name: '바이메탈', group: '열', svg: bimetal },
    { id: 'convection', name: '난로 · 에어컨 대류', group: '열', svg: convection },
    { id: 'convex-lens', name: '볼록렌즈', group: '빛', svg: convexLens },
    { id: 'prism', name: '프리즘(분산)', group: '빛', svg: prism },
    { id: 'circuit-series', name: '직렬 회로', group: '전기', svg: series },
    { id: 'circuit-parallel', name: '병렬 회로', group: '전기', svg: parallel },
    { id: 'pulley', name: '도르래', group: '힘', svg: pulley },
    { id: 'graph-axes', name: '속력-시간 그래프 틀', group: '운동', svg: graphAxes },
    { id: 'force-balance', name: '힘의 평형 (2 kg 상자·양쪽 힘)', group: '힘', svg: forceBalance },
    { id: 'buoyancy', name: '부력 (공기 중·물속 용수철저울)', group: '힘', svg: buoyancy },
    { id: 'boyle-syringe', name: '보일 법칙 (주사기·피스톤)', group: '기체', svg: boyleSyringe },
    { id: 'charles-flask', name: '샤를 법칙 (삼각플라스크·유리관·잉크 방울)', group: '기체', svg: charlesFlask }
  ].map(c => ({ id: c.id, name: c.name, group: c.group, svg: c.svg() }));

  /* 발문 문장으로 맞는 클립아트를 찾는다 — 지문에 나온 실험 기구와 그림을 맞추는 데 쓴다 */
  const MATCH = [
    { id: 'charles-flask', re: /삼각\s*플라스크|잉크\s*방울|샤를|유리관/ },
    { id: 'boyle-syringe', re: /주사기|피스톤|보일|기체의\s*압력과\s*부피/ },
    { id: 'buoyancy', re: /부력|물속|물에\s*(담|넣|잠)|용수철\s*저울/ },
    { id: 'force-balance', re: /힘의\s*평형|양쪽에서|미는\s*힘|당기는\s*힘|알짜힘/ },
    { id: 'incline-block', re: /빗면/ },
    { id: 'convex-lens', re: /볼록\s*렌즈/ },
    { id: 'prism', re: /프리즘|분산/ },
    { id: 'circuit-series', re: /직렬/ },
    { id: 'circuit-parallel', re: /병렬/ },
    { id: 'pulley', re: /도르래/ },
    { id: 'bimetal', re: /바이메탈/ },
    { id: 'convection', re: /대류|난로|에어컨/ }
  ];
  window.matchClipart = function (text) {
    const s = String(text || '');
    const hit = MATCH.find(m => m.re.test(s));
    return hit ? LIST.find(c => c.id === hit.id) || null : null;
  };

  window.SVG_CLIPARTS = LIST;
  window.getClipart = (id) => LIST.find(c => c.id === id) || null;
})();
