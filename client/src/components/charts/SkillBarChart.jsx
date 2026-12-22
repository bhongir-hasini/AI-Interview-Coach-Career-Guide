import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';

export const SkillBarChart = ({ data = [] }) => {
  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-xs">
        No skill breakdown data available yet.
      </div>
    );
  }

  const getBarColor = (score) => {
    if (score >= 75) return '#10b981'; // emerald
    if (score >= 50) return '#f59e0b'; // amber
    return '#f43f5e'; // rose
  };

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 5, right: 20, left: 40, bottom: 5 }}
        >
          <XAxis type="number" domain={[0, 100]} stroke="#64748b" fontSize={11} />
          <YAxis
            type="category"
            dataKey="skill"
            stroke="#94a3b8"
            fontSize={11}
            tickLine={false}
            width={100}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const item = payload[0].payload;
                return (
                  <div className="p-2.5 rounded-xl bg-dark-900 border border-slate-700 text-xs space-y-1">
                    <p className="font-semibold text-slate-200">{item.skill}</p>
                    <p className="text-brand-blue font-bold">
                      Competency: {item.score}/100
                    </p>
                    {item.status && (
                      <p className="text-slate-400 text-[10px]">Status: {item.status}</p>
                    )}
                  </div>
                );
              }
              return null;
            }}
          />
          <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={16}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getBarColor(entry.score)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
