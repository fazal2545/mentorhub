import "../styles/kpi-card.css";

const KPICard = ({
  title = "Total Sales",
  value = "0",
  subtitle = "vs last month",
  icon = "📊",
  trend = 0, // number like 12.4 or -3.1
  color = "#60a5fa", // sets --kpi-color
}) => {
  const isPositive = Number(trend) >= 0;
  const trendText = `${isPositive ? "+" : ""}${trend}%`;
  const trendIcon = isPositive ? "▲" : "▼";

  return (
    <div className="kpi-card" style={{ "--kpi-color": color }}>
      <div className="kpi-glow" />

      <div className="kpi-header">
        <div className="kpi-icon-wrapper">
          <span className="kpi-icon" aria-hidden="true">
            {icon}
          </span>
        </div>

        <div className={`kpi-trend ${isPositive ? "positive" : "negative"}`}>
          <span aria-hidden="true">{trendIcon}</span>
          <span>{trendText}</span>
        </div>
      </div>

      <div className="kpi-body">
        <p className="kpi-title">{title}</p>
        <h3 className="kpi-value">{value}</h3>
        {subtitle ? <p className="kpi-subtitle">{subtitle}</p> : null}
      </div>
    </div>
  );
};

export default KPICard;
