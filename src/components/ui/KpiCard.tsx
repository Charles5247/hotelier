interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: string;
  change?: string;
  changeType?: "up" | "down" | "neutral";
  color?: string;
}

export default function KpiCard({
  title,
  value,
  subtitle,
  icon,
  change,
  changeType = "neutral",
  color = "amber",
}: KpiCardProps) {
  const colorClassMap = {
    amber: "bg-accent",
    blue: "bg-sky-400",
    green: "bg-secondary",
    purple: "bg-violet-400",
  } as const;

  const progressClass =
    colorClassMap[color as keyof typeof colorClassMap] || "bg-accent";

  return (
    <div className="bg-primary rounded-[1.5rem] border border-[rgba(255,186,0,0.1)] p-5 flex flex-col gap-3 shadow-card">
      <div className="flex items-center justify-between">
        <span className="text-text-soft text-sm font-medium">{title}</span>
        {icon && <span className="text-2xl">{icon}</span>}
      </div>
      <div className="flex items-end justify-between gap-2">
        <div>
          <div className="text-2xl font-bold text-surface">{value}</div>
          {subtitle && (
            <div className="text-text-muted text-xs mt-1">{subtitle}</div>
          )}
        </div>
        {change && (
          <span
            className={`text-xs font-semibold px-2 py-1 rounded-full ${
              changeType === "up"
                ? "bg-green-500/20 text-green-400"
                : changeType === "down"
                  ? "bg-red-500/20 text-red-400"
                  : "bg-secondary/20 text-secondary-light"
            }`}
          >
            {changeType === "up" ? "↑" : changeType === "down" ? "↓" : "•"}{" "}
            {change}
          </span>
        )}
      </div>
      <div className="h-1 rounded-full bg-[rgba(255,255,255,0.08)]">
        <div className={`h-1 rounded-full w-2/3 ${progressClass}`} />
      </div>
    </div>
  );
}
