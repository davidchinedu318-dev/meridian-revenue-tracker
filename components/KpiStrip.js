import { IconArrowUp, IconArrowDown } from './Icons';

function Delta({ delta, unit, goodWhenUp, label }) {
  if (delta === null || delta === undefined || Number.isNaN(delta)) {
    return <span className="delta is-flat">No earlier data to compare</span>;
  }
  const rounded = Math.round(delta * 10) / 10;
  if (rounded === 0) {
    return <span className="delta is-flat">No change {label}</span>;
  }
  const up = rounded > 0;
  const good = up === goodWhenUp;
  return (
    <span className={`delta ${good ? 'is-good' : 'is-bad'}`}>
      {up ? <IconArrowUp width={13} height={13} /> : <IconArrowDown width={13} height={13} />}
      {Math.abs(rounded).toFixed(1)}
      {unit} {label}
    </span>
  );
}

export default function KpiStrip({ items, compareLabel }) {
  return (
    <section className="kpi-strip" aria-label="Key figures">
      {items.map((item) => (
        <div className="kpi" key={item.label}>
          <span className="kpi-label">{item.label}</span>
          <span className="kpi-value">{item.value}</span>
          <Delta
            delta={item.delta}
            unit={item.unit}
            goodWhenUp={item.goodWhenUp}
            label={compareLabel}
          />
        </div>
      ))}
    </section>
  );
}
