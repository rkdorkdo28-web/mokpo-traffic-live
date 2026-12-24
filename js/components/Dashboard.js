const panel = "rounded-2xl border border-white/10 bg-white/5 p-4";
const tooltipStyle = { background: "#061229", border: "1px solid #334155", borderRadius: 10, color: "#fff", fontSize: 14 };

function Kpi({ icon, label, value, unit, hint, tone = "text-white" }) {
  return html`
    <div className=${panel}>
      <p className="flex items-center gap-2 text-sm font-semibold text-slate-300"><${Icon} name=${icon} size=${18} className="text-sky-300" />${label}</p>
      <p className=${`mt-1 text-3xl font-extrabold tabular-nums ${tone}`}>${value}<span className="ml-1 text-base font-semibold text-slate-400">${unit}</span></p>
      <p className="text-sm text-slate-400">${hint}</p>
    </div>`;
}

function Dashboard() {
  const R = window.Recharts;
  const [scenarioId, setScenarioId] = useState("am");
  const [ai, setAi] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [tick, setTick] = useState(0);
  const [roads, setRoads] = useState(null);
  const [status, setStatus] = useState("loading");
  const [layers, setLayers] = useState({ traffic: true, jam: true, parking: true, crosswalk: true });
  const [focus, setFocus] = useState(null);
  const [alerts, setAlerts] = useState(() => [0, 1, 2].map((i) => ({ ...ALERT_POOL[i], id: i, time: "방금", done: false })));
  const nextId = useRef(3);
  const [sectionRef, visible] = useInView(0.01);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId);
  const m = metrics(scenario, ai, tick);
  const base = metrics(scenario, false, tick);
  const city = citySummary(scenario);

  const addAlert = useCallback((a) => {
    const time = new Date().toLocaleTimeString("ko-KR", { hour12: false });
    setAlerts((list) => [{ ...a, id: nextId.current++, time, done: false }, ...list].slice(0, 8));
  }, []);

  useEffect(() => {
    if (!visible) return;
    loadRoads().then((r) => { setRoads(r); setStatus(r ? "ready" : "error"); });
  }, [visible]);
  useEffect(() => {
    if (!playing || !visible) return;
    const id = setInterval(() => setTick((t) => t + 1), 2500);
    return () => clearInterval(id);
  }, [playing, visible]);
  useEffect(() => {
    if (tick && tick % 3 === 0) addAlert(ALERT_POOL[(tick / 3 + 2) % ALERT_POOL.length]);
  }, [tick]);

  const roadRanking = useMemo(() => {
    return CITY_ROADS.map((name) => realRoad(name, scenario)).sort((a, b) => a.speed - b.speed).slice(0, 6);
  }, [scenarioId]);

  const open = alerts.filter((a) => !a.done);
  const risk = open.filter((a) => a.type === "위험").length;
  const toggleBtn = (on) => `cursor-pointer rounded-xl px-4 py-2.5 font-bold transition ${on ? "bg-blue-600 text-white" : "bg-white/10 text-slate-200 hover:bg-white/20"}`;

  return html`
    <section id="dashboard" ref=${sectionRef} className="anchor bg-navy-950 py-20">
      <div className="mx-auto max-w-7xl px-4">
        <${SectionHead} dark page="PAGE 5 · 통합 관제" title="AI 통합 교통관제 대시보드"
          desc="먼저 목포의 지금 교통을 실시간 화면으로 보고, 아래에서 시간대별 실제 기록과 비교합니다. AI 감지 항목은 가상입니다." />

        <${LiveTraffic} />

        <h3 className="mb-3 text-xl font-extrabold text-white">시간대별 비교 (저장한 실제 기록)</h3>

        <div className=${`${panel} mb-4 flex flex-wrap items-center gap-3`}>
          <div className="flex flex-wrap gap-2" role="group" aria-label="시간대 선택">
            ${SCENARIOS.map((s) => html`<button key=${s.id} aria-pressed=${scenarioId === s.id} onClick=${() => setScenarioId(s.id)} className=${toggleBtn(scenarioId === s.id)}>${s.label} <span className="text-sm opacity-70">${s.time}</span></button>`)}
          </div>
          <div className="flex flex-wrap gap-2 lg:ml-auto">
            <button aria-pressed=${ai} onClick=${() => setAi(!ai)} className=${`cursor-pointer rounded-xl px-4 py-2.5 font-bold ${ai ? "bg-emerald-500 text-navy-950" : "bg-white/10 text-slate-200 hover:bg-white/20"}`}>AI 적용 가정 ${ai ? "ON" : "OFF"}</button>
            <button onClick=${() => setPlaying(!playing)} className="flex cursor-pointer items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 font-bold text-slate-200 hover:bg-white/20">
              <${Icon} name=${playing ? "Pause" : "Play"} size=${18} />가상 경보 ${playing ? "일시정지" : "재생"}</button>
          </div>
        </div>

        <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-slate-300">
          <${RealBadge} /><b className="text-white">${scenario.holiday ? "2026년 9월 25일(금) 추석 당일" : "2026년 12월 22일(화)"} ${scenario.hour}시 목포</b>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <${Kpi} icon="Gauge" label="시내 도로 평균 속도" value=${city.speed} unit="km/h" hint=${ai ? `AI 적용 가정 시 ${(city.speed * AI_ASSUMPTION.speed).toFixed(1)} km/h` : `${CITY_ROADS.length}개 도로 ${city.total}개 구간 평균`} />
          <${Kpi} icon="Activity" label="느린 구간 비율" value=${city.share} unit="%" hint=${`${city.total}개 구간 중 ${city.slow}곳 서행·혼잡`} tone=${city.share >= 30 ? "text-amber-300" : "text-emerald-300"} />
          <${Kpi} icon="Car" label="차량 통과 대수" value=${realVolume(scenario).toLocaleString()} unit="대/시" hint=${`검지기 ${REAL.detectors.length}개 구간 합계`} />
          <${Kpi} icon="TriangleAlert" label="목포 교통사고" value="1,026" unit="건" hint="2025년 한 해 · 사망 12명" tone="text-red-300" />
        </div>

        <div className="mb-2 mt-5 flex flex-wrap items-center gap-3 text-sm text-slate-300"><${SimBadge} />AI 장비를 설치했을 때를 가정한 예시 숫자입니다. 목포의 실제 감지 기록이 아닙니다.</div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <${Kpi} icon="CircleParking" label="AI 감지 불법주차" value=${m.parking} unit="건" hint=${ai ? `미적용 ${base.parking}건` : "가상 감지"} />
          <${Kpi} icon="Users" label="횡단보도 보행자 감지" value=${m.pedestrians} unit="명" hint="8개 가상 지점 합계" />
          <${Kpi} icon="Accessibility" label="교통약자 감지" value=${m.vulnerable} unit="명" hint=${ai ? "신호 연장 대응 중" : "자동 연장 꺼짐"} />
          <${Kpi} icon="TimerReset" label="신호 연장 누적" value=${ai ? m.extensions : 0} unit="회" hint="오늘(가상)" />
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <div className=${`${panel} lg:col-span-2`}>
            <div className="mb-3 flex flex-wrap gap-x-4 gap-y-2 text-slate-100">
              ${[["traffic", "도로 교통상태"], ["jam", "혼잡 구간이 있는 도로 강조"], ["parking", "불법주차 구역(가상)"], ["crosswalk", "스마트 횡단보도(가상)"]].map(([k, label]) => html`
                <label key=${k} className="flex cursor-pointer items-center gap-2"><input type="checkbox" className="h-5 w-5 accent-blue-500" checked=${layers[k]} onChange=${() => setLayers({ ...layers, [k]: !layers[k] })} />${label}</label>`)}
            </div>
            <${MokpoMap} roads=${roads} status=${status} scenario=${scenario} layers=${layers} focus=${focus} />
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-300">
              ${[["#22c55e", "원활"], ["#f59e0b", "서행"], ["#ef4444", "혼잡"], ["#94a3b8", "자료 없음"], ["#7c3aed", "불법주차 감지 구역(가상)"], ["#2563eb", "스마트 횡단보도(가상)"]].map(([c, l]) => html`
                <span key=${l} className="flex items-center gap-2"><i className="h-3 w-5 rounded" style=${{ background: c }}></i>${l}</span>`)}
            </div>
            <p className="mt-2 text-sm text-slate-400">도로 형상과 이름은 OpenStreetMap 데이터입니다. 도로 색은 교통정보센터의 구간별 속도를 도로 전체로 평균한 값입니다. 국도·고속도로와, 센터 자료가 일부 구간뿐인 영산로는 색을 넣지 않았습니다. 불법주차·스마트 횡단보도 지점은 임의로 찍은 가상 위치입니다.</p>
          </div>

          <div className=${`${panel} flex flex-col`}>
            <h3 className="mb-3 flex items-center gap-2 text-lg font-extrabold text-white"><${Icon} name="Bell" />AI 경보 (가상)<span className="ml-auto text-sm font-bold text-red-300">미확인 위험 ${risk}건</span></h3>
            <ul className="max-h-[520px] space-y-2 overflow-y-auto pr-1">
              ${alerts.map((a) => html`
                <li key=${a.id} className=${`pop rounded-xl p-3 ${a.done ? "bg-white/5 opacity-55" : a.type === "위험" ? "bg-red-500/20" : "bg-white/10"}`}>
                  <p className="flex items-center gap-2 text-sm text-slate-300"><${Icon} name=${a.icon} size=${16} /><b>${a.type}</b><span className="ml-auto">${a.time}</span></p>
                  <p className="mt-1 text-[15px] leading-snug text-white">${a.text}</p>
                  <button disabled=${a.done} onClick=${() => setAlerts((l) => l.map((x) => x.id === a.id ? { ...x, done: true } : x))}
                    className="mt-2 cursor-pointer rounded-lg border border-white/30 px-3 py-1.5 text-sm font-bold text-white hover:bg-white/15 disabled:cursor-default">${a.done ? "확인됨" : "확인 처리"}</button>
                </li>`)}
            </ul>
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <div className=${panel}>
            <h3 className="mb-1 text-lg font-extrabold text-white">시간대별 교통량</h3>
            <p className="mb-2 text-sm text-slate-400">대/시 · 검지기 ${REAL.detectors.length}개 구간 합계 · 실제 자료</p>
            <${R.ResponsiveContainer} width="100%" height=${240}>
              <${R.LineChart} data=${REAL_SERIES} margin=${{ left: -4, right: 8 }}>
                <${R.CartesianGrid} stroke="#ffffff1a" vertical=${false} />
                <${R.XAxis} dataKey="hour" stroke="#94a3b8" fontSize=${13} interval=${3} />
                <${R.YAxis} stroke="#94a3b8" fontSize=${13} />
                <${R.Tooltip} contentStyle=${tooltipStyle} />
                <${R.Legend} />
                <${R.Line} dataKey="day" name="평일 12/22" stroke="#38bdf8" strokeWidth=${2} dot=${false} />
                <${R.Line} dataKey="holiday" name="추석 9/25" stroke="#f59e0b" strokeWidth=${2} dot=${false} />
              </${R.LineChart}>
            </${R.ResponsiveContainer}>
          </div>
          <div className=${panel}>
            <h3 className="mb-1 text-lg font-extrabold text-white">시간대별 시내 평균 속도</h3>
            <p className="mb-2 text-sm text-slate-400">km/h · 12/22 실제 자료${ai ? " · 점선은 7% 향상 가정" : ""}</p>
            <${R.ResponsiveContainer} width="100%" height=${240}>
              <${R.LineChart} data=${REAL_SERIES} margin=${{ left: -20, right: 8 }}>
                <${R.CartesianGrid} stroke="#ffffff1a" vertical=${false} />
                <${R.XAxis} dataKey="hour" stroke="#94a3b8" fontSize=${13} interval=${3} />
                <${R.YAxis} stroke="#94a3b8" fontSize=${13} domain=${[0, 40]} />
                <${R.Tooltip} contentStyle=${tooltipStyle} />
                <${R.Legend} />
                <${R.Line} dataKey="speed" name="실제 속도" stroke="#38bdf8" strokeWidth=${2} dot=${false} />
                ${ai && html`<${R.Line} dataKey="speedAI" name="AI 적용 가정" stroke="#34d399" strokeWidth=${2} strokeDasharray="6 4" dot=${false} />`}
              </${R.LineChart}>
            </${R.ResponsiveContainer}>
          </div>
          <div className=${panel}>
            <h3 className="mb-1 text-lg font-extrabold text-white">가장 느린 시내 도로</h3>
            <p className="mb-3 text-sm text-slate-400">${scenario.time} 실제 평균속도 · 막대는 느린 구간의 비율 · 누르면 지도가 이동합니다</p>
            <ol className="space-y-1">
              ${roadRanking.map((r) => html`
                <li key=${r.name}><button onClick=${() => setFocus({ name: r.name, at: Date.now() })} className="w-full cursor-pointer rounded-lg px-2 py-1.5 text-left text-white hover:bg-white/10">
                  <span className="flex justify-between"><b>${r.name}</b><span className="tabular-nums">${r.speed}km/h · ${r.level.label}</span></span>
                  <span className="mt-1 block h-2 rounded bg-white/10"><span className="block h-2 rounded transition-all duration-700" style=${{ width: ((r.jam + r.slow) / r.total) * 100 + "%", background: r.level.color }}></span></span>
                </button></li>`)}
            </ol>
          </div>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">출처: 목포시 교통정보센터 소통·교통량 통계(2026.12.23 조회), 교통사고는 한국도로교통공단 TAAS(2025년). 등급은 센터의 도로별 속도 기준이며, 센터의 '정체'를 여기서는 '서행'으로 적었습니다. 검지기 합계는 목포 전체 교통량이 아니며, 장비 누락으로 일부 시간은 실제보다 적을 수 있습니다.</p>
        <div className="mt-4"><${CrosswalkDemo} onLog=${(text) => addAlert({ type: "약자", icon: "Accessibility", text })} /></div>
      </div>
    </section>`;
}
