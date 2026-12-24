/* 우리 팀의 핵심 제안: 건널목 스포트라이트. 체험 화면은 이미 공개한 서비스를 그대로 넣는다 */
const SPOTLIGHT_URL = "https://rkdorkdo28-web.github.io/crosswalk-spotlight/";
const SPOTLIGHT_INTRO = SPOTLIGHT_URL + "intro/";

const SPOTLIGHT_ANSWERS = [
  { icon: "PersonStanding", who: "느린 걸음", see: "초록불 안에 다 건너지 못할 것 같으면", act: "보행 시간을 늘리고, 건널목 바닥을 불빛으로 비춥니다." },
  { icon: "Baby", who: "뛰어든 아이", see: "우회전 차 앞으로 갑자기 나오면", act: "차에 먼저 경고하고, 아이에게는 '잠깐, 차를 보세요'라고 알립니다." },
  { icon: "TriangleAlert", who: "신호위반 차", see: "빨간불에 멈추지 않을 것 같으면", act: "보행자의 출발을 늦추고 모든 차를 세웁니다." },
];
const SPOTLIGHT_RESULTS = [
  { label: "불이 끝났을 때 길에 남은 보행자", off: 15, on: 4 },
  { label: "우회전 차와 위험했던 순간", off: 77, on: 21 },
];

/* PC 에서만 넣는다. 휴대폰에서는 화면 안에 또 스크롤이 생겨서 새 화면으로 연다 */
function SpotlightDemo() {
  const [ref, near] = useInView(0.01);
  const boxRef = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const ro = new ResizeObserver(() => setWidth(boxRef.current.clientWidth));
    ro.observe(boxRef.current);
    return () => ro.disconnect();
  }, []);
  const scale = width / 1280;
  return html`
    <div ref=${ref}>
      <div ref=${boxRef} className="overflow-hidden rounded-2xl border border-white/15 bg-navy-900 max-md:hidden" style=${{ height: 860 * scale || 600 }}>
        ${near && width > 0 && html`<iframe src=${SPOTLIGHT_URL} title="건널목 스포트라이트 체험 화면" className="border-0"
          style=${{ width: 1280, height: 860, maxWidth: "none", transform: `scale(${scale})`, transformOrigin: "0 0" }}></iframe>`}
      </div>
    </div>`;
}

function Spotlight() {
  return html`
    <section id="spotlight" className="anchor bg-navy-950 py-20 text-white">
      <div className="mx-auto max-w-7xl px-4">
        <${SectionHead} dark page="PAGE 3 · 우리 팀의 제안" title="건널목 스포트라이트"
          desc="느린 걸음을 기다려 주는 교차로 AI입니다. 신호 시간만 늘리지 않고, 걷는 사람과 우회전 차와 신호위반 차를 함께 살핍니다." />

        <div className="mb-10 grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl bg-white/5 p-6">
            <p className="font-bold text-sky-300">왜 필요한가요?</p>
            <p className="mt-2 text-lg leading-relaxed">2025년 목포의 보행자 사망은 6명으로, 교통사고 사망 12명의 절반입니다. 죽교동에서는 보행 신호에 건너던 70대가 우회전 버스에 치여 숨졌습니다.</p>
          </div>
          <div className="rounded-3xl bg-white/5 p-6">
            <p className="font-bold text-sky-300">초록불은 충분할까요?</p>
            <p className="mt-2 text-lg leading-relaxed">24m 건널목의 초록불은 31초입니다. 1초에 0.7m를 걷는 어르신은 불이 끝날 때 약 2.3m가 남습니다.</p>
            <p className="mt-2 text-sm text-slate-300">"7초 + 1m당 1초"로 계산한 가상 건널목의 예시입니다.</p>
          </div>
        </div>

        <h3 className="mb-4 text-2xl font-extrabold">위험이 다르면 대답도 다릅니다</h3>
        <ul className="mb-10 grid gap-4 md:grid-cols-3">
          ${SPOTLIGHT_ANSWERS.map((a) => html`
            <li key=${a.who} className="rounded-3xl border border-white/15 p-6">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sky-400 text-navy-950"><${Icon} name=${a.icon} size=${26} /></span>
              <p className="mt-4 text-xl font-extrabold">${a.who}</p>
              <p className="mt-1 text-slate-300">${a.see}</p>
              <p className="mt-3 text-lg font-bold leading-relaxed text-sky-200">${a.act}</p>
            </li>`)}
        </ul>

        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h3 className="text-2xl font-extrabold">직접 눌러 보세요</h3>
          <${SimBadge} />
        </div>
        <p className="mb-4 text-slate-300">상황을 고르고 AI를 켜고 끄며 비교할 수 있습니다. 화면 안에서 아래로 내리면 AI의 판단도 볼 수 있습니다. 실제 신호등과 연결하지 않은 모의 시연입니다.</p>
        <${SpotlightDemo} />
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <a href=${SPOTLIGHT_URL} target="_blank" rel="noopener" className="flex items-center justify-center gap-2 rounded-xl bg-sky-400 px-6 py-4 text-lg font-extrabold text-navy-950 hover:bg-sky-300">큰 화면으로 체험하기<${Icon} name="ExternalLink" /></a>
          <a href=${SPOTLIGHT_INTRO} target="_blank" rel="noopener" className="flex items-center justify-center gap-2 rounded-xl border border-white/40 px-6 py-4 text-lg font-bold hover:bg-white/10"><${Icon} name="Presentation" />발표 화면 보기</a>
        </div>

        <h3 className="mb-4 mt-12 text-2xl font-extrabold">조건을 바꿔 100번 모의 실행한 결과</h3>
        <div className="grid gap-4 md:grid-cols-2">
          ${SPOTLIGHT_RESULTS.map((r) => html`
            <div key=${r.label} className="rounded-3xl bg-white/5 p-6">
              <p className="font-bold">${r.label}</p>
              ${[["AI 끄기", r.off, "bg-slate-400"], ["AI 켜기", r.on, "bg-sky-400"]].map(([name, n, color]) => html`
                <div key=${name} className="mt-3 flex items-center gap-3">
                  <span className="w-16 shrink-0 text-sm text-slate-300">${name}</span>
                  <span className="h-5 flex-1"><i className=${`block h-full rounded ${color}`} style=${{ width: n + "%" }}></i></span>
                  <b className="w-14 shrink-0 text-right text-xl tabular-nums">${n}번</b>
                </div>`)}
            </div>`)}
        </div>
        <p className="mt-4 leading-relaxed text-slate-300">매번 위험한 상황이 생긴다고 가정한 계산이며, 실제 사고가 줄었다는 뜻은 아닙니다. 막아야 할 신호위반 38번 중 5번은 놓쳤습니다.</p>
        <p className="mt-3 flex items-start gap-2 text-lg font-bold"><${Icon} name="ShieldCheck" size=${24} className="mt-0.5 text-emerald-400" />AI는 빨간불이나 보행 시간을 늘리기만 하고, 고장 나면 원래 신호로 돌아갑니다.</p>
      </div>
    </section>`;
}
