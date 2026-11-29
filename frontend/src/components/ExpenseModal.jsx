import { useState } from 'react';
import { toast } from 'react-toastify';
import { createExpense, updateExpense } from '../api/expenseApi';
import { getErrorMessage } from '../utils/getErrorMessage';
import '../styles/modal.css';

// expense = null -> create mode | expense = object -> edit mode
export default function ExpenseModal({ expense, categories, defaultDate, onClose, onSaved }) {
  const isEditing = Boolean(expense);

  const [form, setForm] = useState({
    amount: expense?.amount ?? '',
    description: expense?.description ?? '',
    date: expense?.date ?? defaultDate,
    categoryId: expense?.categoryId ?? categories[0]?.id ?? '',
  });
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);

    // Inputs give us strings, the API expects numbers
    const payload = { ...form, amount: Number(form.amount), categoryId: Number(form.categoryId) };

    try {
      if (isEditing) {
        await updateExpense(expense.id, payload);
        toast.success('Expense updated');
      } else {
        await createExpense(payload);
        toast.success('Expense added');
      }
      onSaved();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      {/* stopPropagation: clicks inside the modal should not close it */}
      <div className="modal" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
        <h2>{isEditing ? 'Edit expense' : 'Add expense'}</h2>

        <form onSubmit={handleSubmit} className="form">
          <label>
            Description
            <input name="description" value={form.description} onChange={handleChange} required maxLength={120} />
          </label>

          <div className="form__row">
            <label>
              Amount
              <input name="amount" type="number" step="0.01" min="0.01" value={form.amount} onChange={handleChange} required />
            </label>
            <label>
              Date
              <input name="date" type="date" value={form.date} onChange={handleChange} required />
            </label>
          </div>

          <label>
            Category
            <select name="categoryId" value={form.categoryId} onChange={handleChange} required>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <div className="modal__actions">
            <button type="button" className="btn btn--secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
