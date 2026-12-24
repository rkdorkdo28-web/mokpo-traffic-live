/* 실시간: 목포시 교통정보센터의 화면을 그대로 넣는다.
   센터가 외부 페이지의 자료 직접 읽기(CORS)를 허용하지 않아 숫자만 가져올 수는 없다. */
const LIVE_VIEWS = [
  { id: "traffic1", label: "도로 소통", icon: "Car" },
  { id: "traffic4", label: "돌발 상황", icon: "TriangleAlert" },
  { id: "parking", label: "주차장", icon: "CircleParking" },
];

function LiveTraffic() {
  const [view, setView] = useState(LIVE_VIEWS[0]);
  const [stamp, setStamp] = useState(() => new Date());
  const [ref, near] = useInView(0.01);
  /* 센터 화면은 폭이 좁으면 지도 대신 목록만 나온다. PC 에서는 1440px 로 띄워 칸에 맞게 줄인다 */
  const boxRef = useRef(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const fit = () => { const w = boxRef.current.clientWidth; setScale(w >= 700 ? w / 1440 : 1); };
    const ro = new ResizeObserver(fit);
    ro.observe(boxRef.current);
    return () => ro.disconnect();
  }, []);
  const size = `${100 / scale}%`;
  const url = `https://its.mokpo.go.kr/its/${view.id}.view`;
  const open = (v) => { setView(v); setStamp(new Date()); };
  return html`
    <div ref=${ref} className="mb-8 rounded-2xl border border-emerald-400/50 bg-white/5 p-4">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <h3 className="flex items-center gap-2 text-xl font-extrabold text-white"><i className="h-3 w-3 rounded-full bg-emerald-400"></i>지금 목포 교통 (실시간)</h3>
        <div className="flex flex-wrap gap-2 lg:ml-auto" role="group" aria-label="실시간 화면 선택">
          ${LIVE_VIEWS.map((v) => html`<button key=${v.id} aria-pressed=${view.id === v.id} onClick=${() => open(v)}
            className=${`flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 font-bold ${view.id === v.id ? "bg-emerald-500 text-navy-950" : "bg-white/10 text-slate-200 hover:bg-white/20"}`}><${Icon} name=${v.icon} size=${18} />${v.label}</button>`)}
          <button onClick=${() => open(view)} className="flex cursor-pointer items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 font-bold text-slate-200 hover:bg-white/20"><${Icon} name="RefreshCw" size=${18} />새로고침</button>
        </div>
      </div>
      <div ref=${boxRef} className="overflow-hidden rounded-xl bg-white" style=${{ height: "min(680px, 80vh)" }}>
        ${near && html`<iframe key=${view.id + stamp.getTime()} src=${url} title=${`목포시 교통정보센터 실시간 ${view.label}`} className="border-0" style=${{ width: size, height: size, maxWidth: "none", transform: `scale(${scale})`, transformOrigin: "0 0" }}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>`}
      </div>
      <p className="mt-3 text-sm leading-relaxed text-slate-300">목포시 교통정보센터의 화면을 그대로 보여 줍니다. ${stamp.toLocaleTimeString("ko-KR", { hour: "numeric", minute: "2-digit" })}에 열었고, 도로 소통 지도는 센터에서 1분마다 새로 고칩니다. 화면이 비어 있으면 <${SourceLink} href=${url} className="text-sky-300">센터에서 직접 보기</${SourceLink}></p>
    </div>`;
}