/* 내장 샘플: 중1 과학 「힘의 작용」 — 서답형 4세트 + 객관식 5문항, 100점 */
(function () {
  const svgHead = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="'Noto Sans CJK KR','Malgun Gothic',sans-serif">`;
  const arrowDef = (id) => `<defs><marker id="${id}" markerWidth="9" markerHeight="8" refX="8.5" refY="4" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L9,4 L0,8 Z" fill="#111"/></marker></defs>`;

  /* 그림 글자 크기 — 인쇄하면 약 9pt(본문 10pt와 어울림). viewBox 380 기준 18~19를 쓴다 */
  const forceArrows = svgHead(380, 152) + arrowDef('fa') +
    `<line x1="20" y1="116" x2="360" y2="116" stroke="#111" stroke-width="2"/>
     <rect x="150" y="58" width="80" height="52" fill="#fff" stroke="#111" stroke-width="2"/>
     <text x="190" y="92" font-size="18" text-anchor="middle">상자</text>
     <line x1="56" y1="86" x2="142" y2="86" stroke="#111" stroke-width="2.4" marker-end="url(#fa)"/>
     <text x="56" y="66" font-size="18">A: 30 N</text>
     <line x1="324" y1="86" x2="238" y2="86" stroke="#111" stroke-width="2.4" marker-end="url(#fa)"/>
     <text x="248" y="66" font-size="18">B: 30 N</text>
     <text x="20" y="144" font-size="16" fill="#444">(위에서 본 모습)</text>
     ` + '</svg>';

  function spring(cx, len, label, mass) {
    let pts = [];
    const top = 26, amp = 12, coils = 7, span = len;
    pts.push(`${cx},${top}`);
    for (let i = 0; i < coils; i++) {
      const y = top + (span / coils) * (i + 0.25);
      const y2 = top + (span / coils) * (i + 0.75);
      pts.push(`${cx + amp},${y}`, `${cx - amp},${y2}`);
    }
    pts.push(`${cx},${top + span}`);
    return `<polyline points="${pts.join(' ')}" fill="none" stroke="#111" stroke-width="1.8"/>
      <line x1="${cx - 30}" y1="${top}" x2="${cx + 30}" y2="${top}" stroke="#111" stroke-width="2"/>
      <rect x="${cx - 26}" y="${top + span + 6}" width="52" height="30" fill="#eef1f7" stroke="#111" stroke-width="1.6"/>
      <text x="${cx}" y="${top + span + 28}" font-size="17" text-anchor="middle">${mass}</text>
      <text x="${cx}" y="${top + span + 58}" font-size="17" text-anchor="middle">${label}</text>`;
  }

  const springSetup = svgHead(380, 240) +
    spring(70, 52, '2 cm', '100 g') +
    spring(190, 88, '4 cm', '200 g') +
    spring(310, 124, '6 cm', '300 g') +
    `<text x="20" y="234" font-size="16" fill="#444">추의 질량에 따른 용수철의 늘어난 길이</text>` +
    '</svg>';

  const dialogue = svgHead(380, 232) +
    `<g>
      <rect x="6" y="6" width="182" height="104" rx="10" fill="#fff" stroke="#111" stroke-width="1.3"/>
      <circle cx="28" cy="28" r="12" fill="#eef2fb" stroke="#111" stroke-width="1.1"/><text x="28" y="34" font-size="15" text-anchor="middle">A</text>
      <text x="48" y="34" font-size="17">힘을 받으면 늘</text><text x="48" y="60" font-size="17">빨라진다?</text>
      <rect x="192" y="6" width="182" height="104" rx="10" fill="#fff" stroke="#111" stroke-width="1.3"/>
      <circle cx="214" cy="28" r="12" fill="#eef2fb" stroke="#111" stroke-width="1.1"/><text x="214" y="34" font-size="15" text-anchor="middle">B</text>
      <text x="234" y="34" font-size="17">알짜힘이 0이면</text><text x="234" y="60" font-size="17">반드시 정지?</text>
      <rect x="6" y="120" width="182" height="104" rx="10" fill="#fff" stroke="#111" stroke-width="1.3"/>
      <circle cx="28" cy="142" r="12" fill="#eef2fb" stroke="#111" stroke-width="1.1"/><text x="28" y="148" font-size="15" text-anchor="middle">C</text>
      <text x="48" y="148" font-size="17">반대 방향 힘이면</text><text x="48" y="174" font-size="17">속력이 줄어든다</text>
      <rect x="192" y="120" width="182" height="104" rx="10" fill="#fff" stroke="#111" stroke-width="1.3"/>
      <circle cx="214" cy="142" r="12" fill="#eef2fb" stroke="#111" stroke-width="1.1"/><text x="214" y="148" font-size="15" text-anchor="middle">D</text>
      <text x="234" y="148" font-size="17">수직 방향 힘이면</text><text x="234" y="174" font-size="17">속력은 그대로</text>
    </g></svg>`;

  const incline = svgHead(380, 180) + arrowDef('inc') +
    `<polygon points="30,138 340,138 340,48" fill="#f7f8fb" stroke="#111" stroke-width="2"/>
     <line x1="30" y1="138" x2="30" y2="152" stroke="#111" stroke-width="1"/>
     <text x="90" y="172" font-size="18">길이 3 m</text>
     <line x1="352" y1="48" x2="352" y2="138" stroke="#111" stroke-width="1"/>
     <line x1="340" y1="48" x2="360" y2="48" stroke="#111" stroke-width="1"/>
     <line x1="340" y1="138" x2="360" y2="138" stroke="#111" stroke-width="1"/>
     <text x="236" y="38" font-size="18">높이 1 m</text>
     <g transform="translate(196,94) rotate(-15.5)">
       <rect x="-22" y="-17" width="44" height="34" fill="#fff" stroke="#111" stroke-width="2"/>
     </g>
     <line x1="162" y1="112" x2="200" y2="82" stroke="#111" stroke-width="2.2" marker-end="url(#inc)"/>
     <text x="136" y="128" font-size="18">F</text>` +
    '</svg>';

  window.SAMPLE_EXAM = {
    meta: {
      school: "주례여자중학교", year: "2026", grade: 1, semester: 2, examName: "중간고사",
      subject: "과학", subjectCode: "06", examDate: "2026년 (10)월 (14)일(수) (3)교시", footerGrade: 1,
      notice: "문항에 따른 답은 답안지의 해당란에 바르게 기입하시오."
    },
    config: {
      standards: ["9과05-01", "9과05-02", "9과05-03", "9과05-04"],
      blocks: [
        { type: "essay", count: 4, pointsEach: 15, subs: 3 },
        { type: "choice", count: 5, pointsEach: 8, subs: 0 }
      ]
    },
    items: [
      {
        no: 1, type: "essay", points: 15, standard: "9과05-01", difficulty: "중",
        intent: "힘을 화살표로 표현하는 방법과 힘의 평형 조건을 일상 상황에 적용하여 설명할 수 있는지 평가한다.",
        stem: "그림과 같이 수평한 바닥에 놓인 상자를 학생 A는 오른쪽으로 30 N, 학생 B는 왼쪽으로 30 N의 힘으로 밀고 있다. 상자는 움직이지 않았다.",
        diagram: forceArrows,
        parts: [
          {
            label: "1-1", points: 4, question: "힘을 화살표로 나타낼 때, 화살표의 길이와 방향은 각각 무엇을 나타내는지 쓰시오.",
            answer: "화살표의 길이는 힘의 크기를, 화살표의 방향은 힘의 방향을 나타낸다.",
            rubric: "• 화살표의 길이가 힘의 크기임을 씀 (+2점)\n• 화살표의 방향이 힘의 방향임을 씀 (+2점)\n소계 4점\n※ 과학적 오개념이나 틀린 내용이 있으면 -1점(최소 0점)",
            blanks: ["화살표의 길이", "화살표의 방향"], blankLines: 2,
            acceptedAnswers: ["길이: 힘의 크기 / 방향: 힘의 방향", "길이는 크기, 방향은 방향"],
            deductionRules: "한 항목만 쓰면 2점, 두 항목 모두 틀리면 0점"
          },
          {
            label: "1-2", points: 5, question: "상자가 움직이지 않는 까닭을 힘의 평형과 관련지어 서술하시오.",
            answer: "A와 B가 미는 힘의 크기가 같고 방향이 반대이며 같은 작용선 위에 있어 두 힘의 알짜힘이 0이므로 힘의 평형을 이루기 때문이다.",
            rubric: "• 두 힘의 크기가 같음을 씀 (+2점)\n• 두 힘의 방향이 반대임을 씀 (+1점)\n• 같은 작용선 위라 알짜힘이 0(힘의 평형)임을 씀 (+2점)\n소계 5점\n※ 과학적 오개념이나 틀린 내용이 있으면 -1점(최소 0점)",
            blanks: ["그 까닭은"], blankLines: 5,
            acceptedAnswers: ["두 힘의 크기가 같고 방향이 반대라 알짜힘이 0이므로", "힘의 평형을 이루므로"],
            deductionRules: "크기·방향·알짜힘 0 중 두 가지만 서술하면 3점, 한 가지만이면 2점"
          },
          {
            label: "1-3", points: 6, question: "B가 미는 힘의 크기만 20 N으로 줄어들 때, 상자에 작용하는 알짜힘의 크기와 방향을 쓰시오. (A는 30 N)",
            answer: "크기 10 N, 방향은 오른쪽(A가 미는 방향)",
            rubric: "• 알짜힘의 크기 10 N을 씀 (+2점)\n• 방향을 오른쪽(A가 미는 방향)으로 씀 (+2점)\n• 30 N - 20 N = 10 N 풀이를 씀 (+2점)\n소계 6점\n※ 과학적 오개념이나 틀린 내용이 있으면 -1점(최소 0점)",
            blanks: ["힘의 크기 (N)", "방향", "풀이과정"], blankLines: 6,
            acceptedAnswers: ["10 N, 오른쪽", "10 N, A가 미는 방향"],
            deductionRules: "단위(N)를 쓰지 않으면 1점 감점, 방향을 쓰지 않으면 2점 감점"
          }
        ],
        wrongNote: "힘의 화살표에서 '시작점=작용점'과 '길이=크기'를 혼동하는 답이 많다. 알짜힘 계산 시 방향이 반대인 힘의 부호를 놓치는 경우도 있다."
      },
      {
        no: 2, type: "essay", points: 15, standard: "9과05-02", difficulty: "중",
        intent: "용수철의 탄성력과 추에 작용하는 중력을 실험 자료로 해석할 수 있는지 평가한다.",
        stem: "그림과 같이 용수철에 추를 매달아 용수철이 늘어난 길이를 측정하였다. 표는 그 결과이다.",
        diagram: springSetup,
        table: { header: ["추의 질량(g)", "100", "200", "300"], rows: [["늘어난 길이(cm)", "2", "4", "6"]] },
        parts: [
          {
            label: "2-1", points: 6, question: "용수철이 많이 늘어날수록 탄성력의 크기가 커지는 까닭을 용수철의 모양 변화와 관련지어 서술하시오.",
            answer: "용수철의 모양이 원래 모양에서 많이 변할수록 원래 모양으로 돌아가려는 힘(탄성력)이 커지기 때문이다.",
            rubric: "• 용수철의 모양이 변한 정도를 씀 (+2점)\n• 많이 변할수록 탄성력이 큼을 씀 (+2점)\n• 원래 모양으로 돌아가려는 힘임을 씀 (+2점)\n소계 6점\n※ 과학적 오개념이나 틀린 내용이 있으면 -1점(최소 0점)",
            blanks: ["그 까닭은"], blankLines: 5,
            acceptedAnswers: ["모양이 많이 변할수록 원래 모양으로 돌아가려는 힘이 커지기 때문"],
            deductionRules: "'늘어난다'만 쓰고 탄성력과 연결하지 못하면 2점"
          },
          {
            label: "2-2", points: 5, question: "표에서 추의 질량과 용수철이 늘어난 길이 사이의 관계를 서술하시오.",
            answer: "추의 질량이 2배, 3배가 되면 늘어난 길이도 2배, 3배가 된다. 즉, 늘어난 길이는 추의 질량에 정비례한다.",
            rubric: "• 표의 수치를 근거로 2배·3배 규칙을 씀 (+2점)\n• 늘어난 길이가 질량에 정비례함을 씀 (+3점)\n소계 5점\n※ 과학적 오개념이나 틀린 내용이 있으면 -1점(최소 0점)",
            blanks: ["관계"], blankLines: 4,
            acceptedAnswers: ["늘어난 길이는 추의 질량에 정비례한다", "질량이 2배, 3배가 되면 길이도 2배, 3배"],
            deductionRules: "표의 수치를 근거로 들지 않으면 1점 감점"
          },
          {
            label: "2-3", points: 4, question: "질량 200 g인 추에 작용하는 중력의 크기를 구하시오. (단, 1 kg에 작용하는 중력의 크기는 10 N이다.)",
            answer: "2 N",
            rubric: "• 200 g = 0.2 kg으로 바꿈 (+1점)\n• 0.2 × 10 = 2 N 식을 씀 (+2점)\n• 답에 단위 N을 붙여 씀 (+1점)\n소계 4점\n※ 과학적 오개념이나 틀린 내용이 있으면 -1점(최소 0점)",
            blanks: ["풀이과정"], blankLines: 4,
            acceptedAnswers: ["200 g = 0.2 kg → 0.2 × 10 = 2 N", "2 N"],
            deductionRules: "단위(N)가 없으면 1점 감점, 200 N으로 쓰면 0점"
          }
        ],
        wrongNote: "질량 200 g을 그대로 200 N으로 쓰는 등 질량과 무게(중력)를 구분하지 못하는 경우가 많다."
      },
      {
        no: 3, type: "essay", points: 15, standard: "9과05-03", difficulty: "상",
        intent: "알짜힘과 물체의 운동 상태 변화에 대한 학생들의 오개념을 판별하고 과학적으로 설명할 수 있는지 평가한다.",
        stem: "다음은 힘을 받는 물체의 운동에 대해 학생 A~D가 나눈 대화이다.",
        diagram: dialogue,
        parts: [
          {
            label: "3-1", points: 6, question: "대화에서 옳게 말한 학생 두 명을 고르고, 그렇게 판단한 까닭을 서술하시오.",
            answer: "C, D — 운동 방향과 반대 방향으로 힘을 받으면 속력이 줄어들 수 있고, 힘의 방향이 운동 방향과 수직이면 속력은 변하지 않기 때문이다.",
            rubric: "• 옳게 말한 학생 두 명(C, D)을 씀 (+2점)\n• 반대 방향 힘은 속력을 줄인다고 씀 (+2점)\n• 수직 방향 힘은 속력을 바꾸지 않는다고 씀 (+2점)\n소계 6점\n※ 과학적 오개념이나 틀린 내용이 있으면 -1점(최소 0점)",
            blanks: ["옳게 말한 학생", "그 까닭은"], blankLines: 5,
            acceptedAnswers: ["C, D / 반대 방향 힘은 속력을 줄이고, 수직 방향 힘은 속력을 바꾸지 않으므로"],
            deductionRules: "학생을 고르고 근거가 없으면 3점, 근거만 맞으면 2점"
          },
          {
            label: "3-2", points: 5, question: "A의 주장이 옳지 않은 까닭을 알짜힘과 운동 상태 변화를 관련지어 서술하시오.",
            answer: "알짜힘이 운동 방향과 반대 방향이면 물체의 속력이 줄어들 수 있으므로, 힘을 받는다고 해서 항상 빨라지는 것은 아니다.",
            rubric: "• 알짜힘이 운동 방향과 반대임을 씀 (+2점)\n• 속력이 줄어드는 까닭으로 연결함 (+2점)\n• 늘 빨라지는 것은 아님을 씀 (+1점)\n소계 5점\n※ 과학적 오개념이나 틀린 내용이 있으면 -1점(최소 0점)",
            blanks: ["그 까닭은"], blankLines: 5,
            acceptedAnswers: ["운동 방향과 반대인 알짜힘을 받으면 속력이 줄어들기 때문"],
            deductionRules: "알짜힘과 속력 변화를 연결하지 못하면 3점"
          },
          {
            label: "3-3", points: 4, question: "등속 직선 운동을 하는 물체에 작용하는 알짜힘의 크기를 쓰고, 그 까닭을 서술하시오.",
            answer: "0이다. 등속 직선 운동은 운동 상태가 변하지 않는 경우이므로 물체에 작용하는 힘들이 서로 평형을 이루고 있기 때문이다.",
            rubric: "• 알짜힘이 0임을 씀 (+1점)\n• 등속 직선 운동은 운동 상태가 변하지 않음을 씀 (+2점)\n• 힘들이 평형을 이룬다고 씀 (+1점)\n소계 4점\n※ 과학적 오개념이나 틀린 내용이 있으면 -1점(최소 0점)",
            blanks: ["알짜힘의 크기 (N)", "그 까닭은"], blankLines: 5,
            acceptedAnswers: ["0 / 운동 상태가 변하지 않아 힘들이 평형을 이루므로"],
            deductionRules: "0만 쓰면 2점, 까닭을 함께 쓰면 만점"
          }
        ],
        wrongNote: "B의 주장(알짜힘 0 → 반드시 정지)을 옳다고 고르는 답이 많다. 등속 직선 운동도 알짜힘이 0인 상태임을 다시 확인해야 한다."
      },
      {
        no: 4, type: "essay", points: 15, standard: "9과05-04", difficulty: "중",
        intent: "빗면과 마찰력 등 생활 속에서 힘의 특징을 이용한 사례를 힘의 원리로 설명할 수 있는지 평가한다.",
        stem: "그림과 같이 무거운 짐을 높이 1 m까지 올리기 위해 길이 3 m인 빗면을 이용하여 밀어 올렸다. (단, 빗면에서의 마찰력은 무시한다.)",
        diagram: incline,
        parts: [
          {
            label: "4-1", points: 5, question: "빗면을 이용하면 같은 높이까지 올릴 때 드는 힘과 이동 거리는 각각 어떻게 되는지 쓰시오.",
            answer: "드는 힘은 작아지고, 이동 거리는 길어진다.",
            rubric: "• 드는 힘이 작아짐을 씀 (+2점)\n• 이동 거리가 길어짐을 씀 (+2점)\n• 두 항목을 함께 서술함 (+1점)\n소계 5점\n※ 과학적 오개념이나 틀린 내용이 있으면 -1점(최소 0점)",
            blanks: ["드는 힘", "이동 거리"], blankLines: 2,
            acceptedAnswers: ["힘은 작아지고 이동 거리는 길어진다"],
            deductionRules: "한 항목만 쓰면 2점"
          },
          {
            label: "4-2", points: 6, question: "빗면의 길이가 더 길어지면 짐을 밀어 올리는 데 필요한 힘은 어떻게 변하는지 그 까닭과 함께 서술하시오.",
            answer: "필요한 힘은 더 작아진다. 같은 높이를 올라가는 동안 이동 거리가 길어지므로 한 번에 드는 힘은 줄어들기 때문이다.",
            rubric: "• 필요한 힘이 더 작아짐을 씀 (+2점)\n• 이동 거리가 길어짐을 씀 (+2점)\n• 같은 일을 나누어 하기 때문임을 씀 (+2점)\n소계 6점\n※ 과학적 오개념이나 틀린 내용이 있으면 -1점(최소 0점)",
            blanks: ["힘의 변화", "그 까닭은"], blankLines: 5,
            acceptedAnswers: ["힘은 더 작아진다 / 이동 거리가 길어지기 때문"],
            deductionRules: "힘의 변화만 쓰면 3점"
          },
          {
            label: "4-3", points: 4, question: "일상생활에서 마찰력을 줄여 힘을 이롭게 이용한 예를 한 가지 들고, 그 까닭을 서술하시오.",
            answer: "예: 무거운 상자를 옮길 때 바닥에 깔판을 깔거나 바퀴를 단다. 마찰력을 줄여 적은 힘으로 물체를 움직일 수 있기 때문이다.",
            rubric: "• 마찰력을 줄인 구체적 예를 씀 (+2점)\n• 적은 힘으로 움직일 수 있음을 씀 (+2점)\n소계 4점\n※ 과학적 오개념이나 틀린 내용이 있으면 -1점(최소 0점)",
            blanks: ["예", "그 까닭은"], blankLines: 5,
            acceptedAnswers: ["바퀴·깔판·기름 등을 예로 들고 마찰력이 줄어 적은 힘으로 움직일 수 있다고 서술"],
            deductionRules: "예만 쓰면 2점, 까닭이 틀리면 1점"
          }
        ],
        wrongNote: "빗면에서 '힘도 줄고 거리도 줄어든다'고 쓰는 오개념이 많다. 일의 원리(힘×이동 거리)를 함께 지도할 필요가 있다."
      },
      {
        no: 5, type: "choice", points: 8, standard: "9과05-01", difficulty: "하",
        intent: "힘을 화살표로 나타낼 때 화살표의 길이가 의미하는 것을 알고 있는지 평가한다.",
        stem: "힘을 화살표로 나타낼 때, 화살표의 길이가 나타내는 것은?",
        choices: ["힘의 방향", "힘의 크기", "힘의 작용점", "힘의 종류", "힘을 받는 시간"],
        answer: 2,
        explanation: "화살표의 길이는 힘의 크기, 화살표의 방향은 힘의 방향, 화살표의 시작점은 힘의 작용점을 나타낸다.",
        wrongNote: "작용점(시작점)과 길이(크기)를 혼동한 답 ③이 많다."
      },
      {
        no: 6, type: "choice", points: 8, standard: "9과05-02", difficulty: "중",
        intent: "질량과 무게(중력)의 차이를 이해하고 있는지 평가한다.",
        stem: "질량과 무게에 대한 설명으로 옳은 것은?",
        choices: [
          "질량은 장소에 따라 달라지고 무게는 달라지지 않는다.",
          "질량의 단위는 N, 무게의 단위는 kg이다.",
          "같은 물체의 무게는 어디에서나 같다.",
          "무게는 물체의 고유한 양으로 물질의 양을 나타낸다.",
          "달에서 물체의 무게는 지구에서보다 작지만 질량은 같다."
        ],
        answer: 5,
        explanation: "질량은 물질의 양으로 장소에 따라 변하지 않고, 무게는 물체에 작용하는 중력의 크기로 중력이 약한 달에서 작아진다.",
        wrongNote: "질량과 무게의 단위를 바꿔 기억한 답 ②, '무게는 어디서나 같다'고 생각한 답 ③이 많다."
      },
      {
        no: 7, type: "choice", points: 8, standard: "9과05-03", difficulty: "중",
        intent: "알짜힘이 0인 운동 상태를 판별할 수 있는지 평가한다.",
        stem: "다음 중 물체에 작용하는 알짜힘이 0인 경우는?",
        choices: [
          "일정한 속력으로 직선 운동하는 자동차",
          "자유 낙하하는 공",
          "정지 상태에서 출발하는 버스",
          "일정한 속력으로 곡선 도로를 달리는 자전거",
          "속력이 점점 줄어드는 기차"
        ],
        answer: 1,
        explanation: "등속 직선 운동은 속력과 운동 방향이 모두 변하지 않으므로 알짜힘이 0이다. 나머지는 속력이나 방향이 변하므로 알짜힘이 0이 아니다.",
        wrongNote: "'움직이면 알짜힘이 0이 아니다'라고 생각해 ⑤를 고르는 경우가 있다."
      },
      {
        no: 8, type: "choice", points: 8, standard: "9과05-02", difficulty: "중",
        intent: "마찰력이 물체의 운동 상태에 미치는 영향을 알짜힘으로 판단할 수 있는지 평가한다.",
        stem: "수평한 바닥에서 수레가 오른쪽으로 운동하고 있다. 수레에 오른쪽으로 20 N의 힘을 가했더니 마찰력이 20 N 작용하였다. 수레의 운동 상태는?",
        choices: [
          "곧바로 정지한다.",
          "오른쪽으로 점점 빨라진다.",
          "등속 직선 운동을 계속한다.",
          "왼쪽으로 움직이기 시작한다.",
          "운동 방향이 바뀐다."
        ],
        answer: 3,
        explanation: "오른쪽 20 N과 마찰력 20 N의 방향이 반대이고 크기가 같아 알짜힘이 0이므로, 수레는 등속 직선 운동을 계속한다.",
        wrongNote: "마찰력이 있다는 것만 보고 '속력이 줄어 멈춘다'고 고르는 답 ①이 많다."
      },
      {
        no: 9, type: "choice", points: 8, standard: "9과05-04", difficulty: "하",
        intent: "생활 속에서 마찰력을 이롭게 이용한 사례를 구분할 수 있는지 평가한다.",
        stem: "다음 중 마찰력을 이롭게 이용한 사례는?",
        choices: [
          "기계의 맞닿은 부분에 기름을 친다.",
          "얼음판 위를 미끄러지듯 스케이트를 탄다.",
          "에어쿠션 배의 바닥에서 공기를 뿜어 낸다.",
          "자동차 타이어의 표면에 무늬를 새긴다.",
          "자전거 바퀴에 베어링을 단다."
        ],
        answer: 4,
        explanation: "타이어 무늬는 표면을 거칠게 하여 마찰력을 크게 해 미끄러지지 않도록 한 예이다. 나머지는 모두 마찰력을 줄인 사례이다.",
        wrongNote: "마찰력을 '줄이는 것'만 이로운 것으로 생각하는 경우가 있다."
      }
    ]
  };
})();
