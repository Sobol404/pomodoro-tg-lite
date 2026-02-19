import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { FilterPeriod, TaskTimeData, DayData } from '../hooks/useAnalytics';
import { haptic } from '../lib/telegram';

interface Props {
  filter: FilterPeriod;
  onFilterChange: (f: FilterPeriod) => void;
  totalFocusSeconds: number;
  focusChange: number;
  sessionCount: number;
  prevSessionCount: number;
  taskTimeData: TaskTimeData[];
  heatmapData: DayData[];
}

function fmtDur(s: number) { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h > 0 ? `${h}h ${m}m` : `${m}m`; }

const FILTERS: FilterPeriod[] = ['day', 'week', 'month'];
const FL: Record<FilterPeriod, string> = { day: 'Day', week: 'Week', month: 'Month' };

const Heatmap: React.FC<{ data: DayData[] }> = ({ data }) => {
  const mx = useMemo(() => Math.max(...data.map((d) => d.totalSeconds), 1), [data]);
  const weeks = useMemo(() => {
    const r: DayData[][] = []; let w: DayData[] = [];
    const fd = new Date(data[0]?.date || Date.now());
    const pad = fd.getDay() === 0 ? 6 : fd.getDay() - 1;
    for (let i = 0; i < pad; i++) w.push({ date: '', totalSeconds: 0, sessions: 0 });
    data.forEach((d) => { w.push(d); if (w.length === 7) { r.push(w); w = []; } });
    if (w.length) r.push(w);
    return r;
  }, [data]);

  const gc = (s: number) => {
    if (!s) return 'rgba(255,255,255,0.04)';
    const i = Math.min(s / mx, 1);
    if (i < 0.25) return 'rgba(99,102,241,0.2)';
    if (i < 0.5) return 'rgba(99,102,241,0.4)';
    if (i < 0.75) return 'rgba(99,102,241,0.6)';
    return 'rgba(99,102,241,0.85)';
  };

  return (
    <div className="heatmap">
      <div className="hm-labels">{'M_W_F__'.split('').map((l, i) => <span key={i} className="hm-lbl">{l === '_' ? '' : l}</span>)}</div>
      <div className="hm-grid">
        {weeks.map((wk, wi) => (
          <div key={wi} className="hm-col">{wk.map((d, di) => (
            <div key={di} className="hm-cell" style={{ background: d.date ? gc(d.totalSeconds) : 'transparent' }} title={d.date ? `${d.date}: ${fmtDur(d.totalSeconds)}` : ''} />
          ))}</div>
        ))}
      </div>
    </div>
  );
};

const CTip: React.FC<any> = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return <div className="chart-tip"><div className="tip-name">{d.taskName}</div><div className="tip-val">{fmtDur(d.totalSeconds)}</div><div className="tip-sub">{d.sessions} sessions</div></div>;
};

const Analytics: React.FC<Props> = ({ filter, onFilterChange, totalFocusSeconds, focusChange, sessionCount, prevSessionCount, taskTimeData, heatmapData }) => {
  const sc = useMemo(() => {
    if (!prevSessionCount) return sessionCount > 0 ? 100 : 0;
    return Math.round(((sessionCount - prevSessionCount) / prevSessionCount) * 100);
  }, [sessionCount, prevSessionCount]);

  const barData = useMemo(() => taskTimeData.map((t) => ({ ...t, minutes: Math.round(t.totalSeconds / 60) })), [taskTimeData]);

  return (
    <div className="analytics">
      <div className="section-header"><h2 className="section-title">Analytics</h2></div>

      <div className="filter-bar">
        {FILTERS.map((f) => (
          <button key={f} className={`filter-pill ${filter === f ? 'active' : ''}`} onClick={() => { haptic(); onFilterChange(f); }}>{FL[f]}</button>
        ))}
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-val">{fmtDur(totalFocusSeconds)}</div>
          <div className="stat-lbl">Focus Time</div>
          <div className={`stat-chg ${focusChange >= 0 ? 'up' : 'dn'}`}>{focusChange >= 0 ? '↑' : '↓'} {Math.abs(focusChange)}%</div>
        </div>
        <div className="stat-card">
          <div className="stat-val">{sessionCount}</div>
          <div className="stat-lbl">Sessions</div>
          <div className={`stat-chg ${sc >= 0 ? 'up' : 'dn'}`}>{sc >= 0 ? '↑' : '↓'} {Math.abs(sc)}%</div>
        </div>
        <div className="stat-card">
          <div className="stat-val">{sessionCount > 0 ? fmtDur(Math.round(totalFocusSeconds / sessionCount)) : '0m'}</div>
          <div className="stat-lbl">Avg Session</div>
        </div>
      </div>

      {barData.length > 0 && (
        <div className="card chart-wrap">
          <h3 className="chart-title">Time by Task</h3>
          <ResponsiveContainer width="100%" height={Math.max(180, barData.length * 48)}>
            <BarChart data={barData} layout="vertical" margin={{ left: 0, right: 16, top: 4, bottom: 4 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="taskName" width={90} tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CTip />} cursor={false} />
              <Bar dataKey="minutes" radius={[0, 6, 6, 0]} maxBarSize={26}>
                {barData.map((e, i) => <Cell key={i} fill={e.taskColor} fillOpacity={0.8} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="card chart-wrap">
        <h3 className="chart-title">Activity (90 Days)</h3>
        <Heatmap data={heatmapData} />
      </div>

      {taskTimeData.length === 0 && (
        <div className="empty" style={{ marginTop: 16 }}>
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5"><path d="M18 20V10M12 20V4M6 20v-6" /></svg>
          <p>No data yet</p>
          <p className="sub">Complete a session to see analytics</p>
        </div>
      )}
    </div>
  );
};

export default Analytics;
