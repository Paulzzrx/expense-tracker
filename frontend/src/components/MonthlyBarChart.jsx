import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatCurrency, formatMonth } from '../utils/format';

// data = yearSummary.byMonth -> [{ month: '2026-01', total }] (undefined while loading)
export default function MonthlyBarChart({ data, selectedMonth }) {
  const chartData = (data ?? []).map((item) => ({ ...item, label: formatMonth(item.month, 'short') }));

  return (
    <div className="card chart-card">
      <h3>By month ({selectedMonth.slice(0, 4)})</h3>

      {!data ? (
        <p className="chart-loading">Loading chart...</p>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" tickLine={false} />
            <YAxis tickLine={false} axisLine={false} width={50} />
            <Tooltip formatter={(value) => formatCurrency(value)} />
            <Bar dataKey="total" name="Total" radius={[4, 4, 0, 0]}>
              {/* The selected month gets a stronger color */}
              {chartData.map((item) => (
                <Cell key={item.month} fill={item.month === selectedMonth ? '#4f46e5' : '#c7d2fe'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
