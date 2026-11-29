import { FiCalendar, FiDollarSign, FiList, FiTrendingUp } from 'react-icons/fi';
import { formatCurrency } from '../utils/format';

export default function SummaryCards({ monthSummary, yearSummary }) {
  // byCategory comes sorted by total, so the first one is the biggest
  const topCategory = monthSummary?.byCategory[0];

  const cards = [
    { label: 'Spent this month', value: formatCurrency(monthSummary?.total ?? 0), icon: <FiDollarSign /> },
    { label: 'Expenses this month', value: monthSummary?.count ?? 0, icon: <FiList /> },
    { label: 'Top category', value: topCategory ? topCategory.name : '-', icon: <FiTrendingUp /> },
    {
      label: `Spent in ${yearSummary?.year ?? ''}`,
      value: formatCurrency(yearSummary?.total ?? 0),
      icon: <FiCalendar />,
    },
  ];

  return (
    <section className="summary-cards">
      {cards.map((card) => (
        <div className="card summary-card" key={card.label}>
          <div className="summary-card__icon">{card.icon}</div>
          <div>
            <p className="summary-card__label">{card.label}</p>
            <p className="summary-card__value">{card.value}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
