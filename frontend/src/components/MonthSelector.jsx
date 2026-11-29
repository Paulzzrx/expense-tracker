import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { formatMonth, shiftMonth } from '../utils/format';

export default function MonthSelector({ month, onChange }) {
  return (
    <div className="month-selector">
      <button className="btn btn--icon" onClick={() => onChange(shiftMonth(month, -1))} aria-label="Previous month">
        <FiChevronLeft />
      </button>
      <span className="month-selector__label">{formatMonth(month)}</span>
      <button className="btn btn--icon" onClick={() => onChange(shiftMonth(month, 1))} aria-label="Next month">
        <FiChevronRight />
      </button>
    </div>
  );
}
