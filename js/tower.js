// 가상 실험실: 고리 자석 탑 — 고리를 눌러 뒤집고, 탑 높이·떠 있는 층을 기록한다.
// 모델(3D 장면과 같음): 이웃한 두 고리의 윗면 극이 서로 다르면 마주 보는 면이 같은 극 → 밀어 내서 뜬다.
// 뜨는 간격은 위에 얹힌 고리가 많을수록 좁아진다(아래쪽 간격이 가장 좁다).

const RING_H = 1;            // 고리 두께 = 1칸
const GAP = 1.1;             // 위에 고리가 하나뿐일 때 뜨는 간격(칸)

function towerModel(ups) {
  const n = ups.length, y = [0];
  let floating = 0;
  for (let i = 1; i < n; i++) {
    const repel = ups[i - 1] !== ups[i];
    const load = n - i; // 이 틈 위에 얹힌 고리 수
    const gap = repel ? GAP / (1 + 0.45 * (load - 1)) : 0;
    if (repel) floating++;
    y.push(y[i - 1] + RING_H + gap);
  }
  const height = Math.round((y[n - 1] + RING_H) * 10) / 10;
  return { y, floating, height };
}
