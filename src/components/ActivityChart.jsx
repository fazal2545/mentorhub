import React from 'react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';

const ActivityChart = ({ activities }) => {
    // Process activities to group by time (last 7 data points or similar)
    // For a "Live" effect, we'll take the last 24 hours grouped by hour or similar.
    // Using simplified mock-grouping logic for now based on actual activity timestamps.

    const processData = () => {
        const dataMap = {};
        const now = new Date();

        // Last 7 hours
        for (let i = 6; i >= 0; i--) {
            const d = new Date(now.getTime() - i * 60 * 60 * 1000);
            const label = d.getHours() + ":00";
            dataMap[label] = { time: label, registrations: 0, logins: 0 };
        }

        activities.forEach(act => {
            const actDate = new Date(act.timestamp || act.createdAt);
            const label = actDate.getHours() + ":00";
            if (dataMap[label]) {
                if (act.type === 'registration') dataMap[label].registrations++;
                if (act.type === 'login') dataMap[label].logins++;
            }
        });

        return Object.values(dataMap);
    };

    const data = processData();

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="custom-chart-tooltip">
                    <p className="tooltip-label">{label}</p>
                    <p className="tooltip-val reg">✨ Registrations: {payload[0].value}</p>
                    <p className="tooltip-val log">🔐 Logins: {payload[1].value}</p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="activity-chart-container">
            <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={data}>
                    <defs>
                        <linearGradient id="colorReg" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorLog" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                    <XAxis
                        dataKey="time"
                        stroke="#94a3b8"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        stroke="#94a3b8"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                        type="monotone"
                        dataKey="registrations"
                        stroke="#10b981"
                        fillOpacity={1}
                        fill="url(#colorReg)"
                        strokeWidth={3}
                        dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }}
                        activeDot={{ r: 6 }}
                    />
                    <Area
                        type="monotone"
                        dataKey="logins"
                        stroke="#3b82f6"
                        fillOpacity={1}
                        fill="url(#colorLog)"
                        strokeWidth={3}
                        dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }}
                        activeDot={{ r: 6 }}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
};

export default ActivityChart;
