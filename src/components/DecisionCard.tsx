export interface DecisionCardProps {
  num: string;
  title: string;
  problem: string;
  trap?: string;
  solution: string;
  tradeoff: string;
  tradeoffLabel?: string;
}

export function DecisionCard({
  num,
  title,
  problem,
  trap,
  solution,
  tradeoff,
  tradeoffLabel = "取舍代价",
}: DecisionCardProps) {
  return (
    <article className="border-t-[1.5px] border-ink-title pt-4 flex flex-col gap-3">
      <div className="flex items-baseline gap-3 pb-2.5 border-b border-rule-soft">
        <span className="text-[14px] font-bold text-ink-muted tabular-nums shrink-0">
          {num}
        </span>
        <h3 className="text-[17px] font-bold text-ink-title leading-snug">
          {title}
        </h3>
      </div>

      <dl className="flex flex-col gap-2.5 text-[15px] leading-[1.55]">
        <div className="grid grid-cols-[72px_1fr] gap-3">
          <dt className="text-[13px] font-bold text-ink-muted pt-0.5">核心难点</dt>
          <dd className="text-ink-body">{problem}</dd>
        </div>

        {trap && (
          <div className="grid grid-cols-[72px_1fr] gap-3">
            <dt className="text-[13px] font-bold text-ink-muted pt-0.5">常规误区</dt>
            <dd className="text-ink-body">{trap}</dd>
          </div>
        )}

        <div className="grid grid-cols-[72px_1fr] gap-3">
          <dt className="text-[13px] font-bold text-ink-title pt-0.5">破局解法</dt>
          <dd className="font-bold text-accent">{solution}</dd>
        </div>

        <div className="grid grid-cols-[72px_1fr] gap-3">
          <dt className="text-[13px] font-bold text-ink-muted pt-0.5">
            {tradeoffLabel}
          </dt>
          <dd className="text-ink-body">{tradeoff}</dd>
        </div>
      </dl>
    </article>
  );
}
