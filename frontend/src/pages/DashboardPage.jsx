import { useCallback, useEffect, useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { getCategories } from '../api/categoryApi';
import { deleteExpense, getExpenses } from '../api/expenseApi';
import { getMonthSummary, getYearSummary } from '../api/summaryApi';
import MonthSelector from '../components/MonthSelector';
import SummaryCards from '../components/SummaryCards';
import CategoryPieChart from '../components/CategoryPieChart';
import MonthlyBarChart from '../components/MonthlyBarChart';
import ExpensesTable from '../components/ExpensesTable';
import ExpenseModal from '../components/ExpenseModal';
import Pagination from '../components/Pagination';
import { currentMonth, today } from '../utils/format';
import { getErrorMessage } from '../utils/getErrorMessage';
import '../styles/dashboard.css';

const PAGE_SIZE = 8;

export default function DashboardPage() {
  const [month, setMonth] = useState(currentMonth());
  const [categoryId, setCategoryId] = useState('');
  const [page, setPage] = useState(1);

  const [categories, setCategories] = useState([]);
  const [monthSummary, setMonthSummary] = useState(null);
  const [yearSummary, setYearSummary] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [pagination, setPagination] = useState(null);

  // undefined = modal closed | null = new expense | object = editing that expense
  const [editingExpense, setEditingExpense] = useState(undefined);

  const loadSummaries = useCallback(async () => {
    try {
      const [monthData, yearData] = await Promise.all([getMonthSummary(month), getYearSummary(month.slice(0, 4))]);
      setMonthSummary(monthData);
      setYearSummary(yearData);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not load the summary'));
    }
  }, [month]);

  const loadExpenses = useCallback(async () => {
    try {
      const filters = { month, page, limit: PAGE_SIZE, categoryId: categoryId || undefined };
      const result = await getExpenses(filters);
      setExpenses(result.data);
      setPagination(result.pagination);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not load expenses'));
    }
  }, [month, page, categoryId]);

  useEffect(() => {
    getCategories().then(setCategories).catch(() => toast.error('Could not load categories'));
  }, []);

  useEffect(() => {
    loadSummaries();
  }, [loadSummaries]);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  function handleMonthChange(newMonth) {
    setMonth(newMonth);
    setPage(1);
  }

  function handleCategoryFilter(event) {
    setCategoryId(event.target.value);
    setPage(1);
  }

  function handleSaved() {
    setEditingExpense(undefined);
    loadExpenses();
    loadSummaries();
  }

  async function handleDelete(expense) {
    if (!window.confirm(`Delete "${expense.description}"?`)) return;
    try {
      await deleteExpense(expense.id);
      toast.success('Expense deleted');
      // If we removed the last item of the page, go back one page
      if (expenses.length === 1 && page > 1) setPage(page - 1);
      else loadExpenses();
      loadSummaries();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1>Dashboard</h1>
        <MonthSelector month={month} onChange={handleMonthChange} />
      </div>

      <SummaryCards monthSummary={monthSummary} yearSummary={yearSummary} />

      <section className="charts">
        <CategoryPieChart data={monthSummary?.byCategory ?? []} />
        <MonthlyBarChart data={yearSummary?.byMonth ?? []} selectedMonth={month} />
      </section>

      <section className="card">
        <div className="section-header">
          <h3>Expenses</h3>
          <div className="section-header__actions">
            <select value={categoryId} onChange={handleCategoryFilter} aria-label="Filter by category">
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <button className="btn btn--primary" onClick={() => setEditingExpense(null)} disabled={!categories.length}>
              <FiPlus /> Add expense
            </button>
          </div>
        </div>

        <ExpensesTable expenses={expenses} onEdit={setEditingExpense} onDelete={handleDelete} />
        <Pagination pagination={pagination} onPageChange={setPage} />
      </section>

      {editingExpense !== undefined && (
        <ExpenseModal
          expense={editingExpense}
          categories={categories}
          defaultDate={month === currentMonth() ? today() : `${month}-01`}
          onClose={() => setEditingExpense(undefined)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
