import styles from "./Admin.module.css";

/** Accessible SVG bar chart of bookings per day (single series). */
export default function BookingsChart({ series }) {
  const width = 720;
  const height = 220;
  const pad = { top: 16, right: 8, bottom: 28, left: 32 };
  const max = Math.max(1, ...series.map((s) => s.count));
  const niceMax = max <= 4 ? max : Math.ceil(max / 2) * 2;
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const band = innerW / series.length;
  const barW = Math.max(4, band * 0.62);
  const total = series.reduce((n, s) => n + s.count, 0);
  const labelIdx = [0, Math.floor(series.length / 2), series.length - 1];
  const fmt = (d) => {
    const [, m, day] = d.split("-");
    return `${Number(day)} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(m) - 1]}`;
  };

  return (
    <figure style={{ margin: 0 }}>
      <svg viewBox={`0 0 ${width} ${height}`} className={styles.chart} role="img" aria-label={`Bookings per day over the last ${series.length} days: ${total} in total, peak ${max} in one day.`}>
        {(niceMax >= 2 ? [0, 0.5, 1] : [0, 1]).map((t) => {
          const y = pad.top + innerH * (1 - t);
          return (
            <g key={t}>
              <line x1={pad.left} x2={width - pad.right} y1={y} y2={y} stroke="#eef1f5" strokeWidth="1" />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#6b7280">
                {Math.round(niceMax * t)}
              </text>
            </g>
          );
        })}
        {series.map((s, i) => {
          const h = (s.count / niceMax) * innerH;
          const x = pad.left + i * band + (band - barW) / 2;
          return (
            <rect key={s.day} x={x} y={pad.top + innerH - h} width={barW} height={Math.max(h, s.count ? 2 : 0)} rx="3" fill="#3b82f6">
              <title>{`${fmt(s.day)}: ${s.count} booking${s.count === 1 ? "" : "s"}`}</title>
            </rect>
          );
        })}
        {labelIdx.map((i) => (
          <text key={i} x={pad.left + i * band + band / 2} y={height - 8} textAnchor={i === 0 ? "start" : i === series.length - 1 ? "end" : "middle"} fontSize="11" fill="#6b7280">
            {fmt(series[i].day)}
          </text>
        ))}
      </svg>
      <figcaption className="sr-only">
        <table>
          <caption>Bookings per day</caption>
          <tbody>
            {series.map((s) => (
              <tr key={s.day}>
                <th scope="row">{s.day}</th>
                <td>{s.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figcaption>
    </figure>
  );
}
