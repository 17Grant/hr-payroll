export function LedgerStat({
  label,
  value,
  isCurrency = false,
  tone = 'default',
}: {
  label: string;
  value: string | number;
  isCurrency?: boolean;
  tone?: 'default' | 'alert';
}) {
  const numberColor = isCurrency ? '#8A6D1F' : tone === 'alert' ? '#A23B2E' : '#1B2621';

  return (
    <div className="bg-white border border-[#D7DDD3] rounded-sm p-5 flex flex-col gap-1.5">
      <span className="text-[#5C6B60] text-xs uppercase tracking-wide font-sans">{label}</span>
      <span
        className={isCurrency ? 'font-mono text-2xl tabular-nums' : 'font-serif text-3xl font-semibold'}
        style={{ color: numberColor }}
      >
        {isCurrency && typeof value === 'number' ? `GHS ${value.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : value}
      </span>
    </div>
  );
}
