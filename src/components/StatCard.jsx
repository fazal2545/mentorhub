import "./StatCard.css";

/**
 * StatCard
 * Props:
 * - title: string
 * - value: string | number
 * - icon: ReactNode (optional)  -> example: "🎓" or <Icon />
 * - trend: "up" | "down" | "neutral" (optional)
 * - trendValue: string (optional) -> example: "+12%" / "-3%"
 * - variant: "primary" | "success" | "warning" | "danger" (optional)
 * - subtitle: string (optional)
 */
export default function StatCard({
  title,
  value,
  icon,
  trend = "neutral",
  trendValue,
  variant = "primary",
  subtitle,
}) {
  return (
    <section className={`stat-card ${variant}`} aria-label={title}>
      <header className="stat-header">
        <div className="stat-head-text">
          <p className="stat-title">{title}</p>
          {subtitle && <p className="stat-subtitle">{subtitle}</p>}
        </div>

        {icon && (
          <div className="stat-icon" aria-hidden="true">
            {icon}
          </div>
        )}
      </header>

      <div className="stat-body">
        <h2 className="stat-value">{value}</h2>

        {trendValue && (
          <span className={`stat-trend ${trend}`}>
            {trend === "up" ? "▲ " : trend === "down" ? "▼ " : "• "}
            {trendValue}
          </span>
        )}
      </div>
    </section>
  );
}
