import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency } from '../utils/format';

// data = monthSummary.byCategory -> [{ name, color, total }] (undefined while loading)
export default function CategoryPieChart({ data }) {
  return (
    <div className="card chart-card">
      <h3>By category</h3>

      {!data ? (
        <p className="chart-loading">Loading chart...</p>
      ) : data.length === 0 ? (
        <p className="empty-state">No expenses in this month.</p>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie data={data} dataKey="total" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
              {data.map((item) => (
                <Cell key={item.categoryId} fill={item.color} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => formatCurrency(value)} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
