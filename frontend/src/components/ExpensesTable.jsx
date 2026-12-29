import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import { formatCurrency, formatDate } from '../utils/format';

export default function ExpensesTable({ expenses, onEdit, onDelete }) {
  // null = the first load has not finished yet
  if (!expenses) return <p className="page-loading">Loading expenses...</p>;

  if (expenses.length === 0) {
    return <p className="empty-state">No expenses found. Click "Add expense" to create one.</p>;
  }

  return (
    <div className="table-wrapper">
      <table className="table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Description</th>
            <th>Category</th>
            <th className="text-right">Amount</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => (
            <tr key={expense.id}>
              <td>{formatDate(expense.date)}</td>
              <td>{expense.description}</td>
              <td>
                <span className="badge" style={{ backgroundColor: `${expense.categoryColor}22`, color: expense.categoryColor }}>
                  {expense.categoryName}
                </span>
              </td>
              <td className="text-right amount">{formatCurrency(expense.amount)}</td>
              <td className="text-right">
                <button className="btn btn--icon" onClick={() => onEdit(expense)} aria-label="Edit expense">
                  <FiEdit2 />
                </button>
                <button className="btn btn--icon btn--danger" onClick={() => onDelete(expense)} aria-label="Delete expense">
                  <FiTrash2 />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
