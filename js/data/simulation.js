/* 시간대 선택. 교통량·속도는 real.js 의 실제 자료, load 는 가상 항목(불법주차·보행자 감지)에만 사용 */
const SCENARIOS = [
  { id: "normal", label: "평일 낮", time: "12/22 11시", hour: 11, load: 0.75 },
  { id: "am", label: "출근", time: "12/22 08시", hour: 8, load: 1.15 },
  { id: "pm", label: "퇴근", time: "12/22 18시", hour: 18, load: 1.25 },
  { id: "holiday", label: "추석 당일", time: "9/25 11시", hour: 11, holiday: true, load: 1.45 },
];
/* "AI 적용 가정" 시 보정값: 제안 목표 범위의 중간 수준으로 설정한 가정 */
const AI_ASSUMPTION = { speed: 1.07, parking: 0.6 };

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 1000) / 1000;
}
const jitter = (seed, tick, amp) => Math.sin(tick * 0.9 + seed * 20) * amp;

/* 가상 지표: 목포에 공개된 실측 자료가 없어 임의로 만든 값 */
function metrics(scenario, ai, tick) {
  const wobble = (s, a) => jitter(s, tick, a);
  let parking = 18 * scenario.load + wobble(0.7, 2);
  if (ai) parking *= AI_ASSUMPTION.parking;
  return {
    parking: Math.round(parking),
    pedestrians: Math.max(0, Math.round(14 * scenario.load + wobble(0.2, 4))),
    vulnerable: Math.max(0, Math.round(3 + wobble(0.4, 1.6))),
    extensions: 11 + Math.floor(tick / 4),
  };
}
const ALERT_POOL = [
  { type: "위험", icon: "TriangleAlert", text: "우회전 차량-보행자 경로 겹침 예상 → LED·음성 경고" },
  { type: "주차", icon: "CircleParking", text: "횡단보도 인접 정차 감지 → 인근 주차장 안내" },
  { type: "약자", icon: "Accessibility", text: "휠체어 이용자 감지 → 보행 신호 6초 연장" },
  { type: "정체", icon: "Car", text: "대기행렬 증가 → 녹색 시간 조정 제안" },
  { type: "약자", icon: "PersonStanding", text: "느린 보행자 감지 → 보행 신호 4초 연장" },
  { type: "긴급", icon: "Siren", text: "긴급차량 접근 → 우선 신호 준비" },
  { type: "주차", icon: "CircleParking", text: "소방도로 주변 주차 감지 → 담당자 확인 요청" },
];
