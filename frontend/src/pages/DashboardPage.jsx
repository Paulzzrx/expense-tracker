import { useCallback, useEffect, useRef, useState } from 'react';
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
import LoadError from '../components/LoadError';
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
  const [expenses, setExpenses] = useState(null);
  const [pagination, setPagination] = useState(null);

  // 'loading' | 'ready' | 'error'
  const [summaryStatus, setSummaryStatus] = useState('loading');
  const [expensesStatus, setExpensesStatus] = useState('loading');

  // Number of the last request sent. An older response that arrives late is ignored
  const lastSummaryRequest = useRef(0);
  const lastExpensesRequest = useRef(0);

  // undefined = modal closed | null = new expense | object = editing that expense
  const [editingExpense, setEditingExpense] = useState(undefined);

  const loadSummaries = useCallback(async () => {
    const request = ++lastSummaryRequest.current;
    setSummaryStatus('loading');
    try {
      const [monthData, yearData] = await Promise.all([getMonthSummary(month), getYearSummary(month.slice(0, 4))]);
      if (request !== lastSummaryRequest.current) return;
      setMonthSummary(monthData);
      setYearSummary(yearData);
      setSummaryStatus('ready');
    } catch {
      if (request === lastSummaryRequest.current) setSummaryStatus('error');
    }
  }, [month]);

  const loadExpenses = useCallback(async () => {
    const request = ++lastExpensesRequest.current;
    setExpensesStatus('loading');
    try {
      const filters = { month, page, limit: PAGE_SIZE, categoryId: categoryId || undefined };
      const result = await getExpenses(filters);
      if (request !== lastExpensesRequest.current) return;
      setExpenses(result.data);
      setPagination(result.pagination);
      setExpensesStatus('ready');
    } catch {
      if (request === lastExpensesRequest.current) setExpensesStatus('error');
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

  // Only fade content that is already on the screen. The first load has its own placeholders
  const summaryFading = summaryStatus === 'loading' && monthSummary !== null;
  const expensesFading = expensesStatus === 'loading' && expenses !== null;

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1>Dashboard</h1>
        <MonthSelector month={month} onChange={handleMonthChange} />
      </div>

      {summaryStatus === 'error' ? (
        <div className="card summary-error">
          <LoadError message="Could not load the summary." onRetry={loadSummaries} />
        </div>
      ) : (
        <div className={summaryFading ? 'is-loading' : ''} aria-busy={summaryStatus === 'loading'}>
          <SummaryCards monthSummary={monthSummary} yearSummary={yearSummary} />

          <section className="charts">
            <CategoryPieChart data={monthSummary?.byCategory} />
            <MonthlyBarChart data={yearSummary?.byMonth} selectedMonth={month} />
          </section>
        </div>
      )}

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

        {expensesStatus === 'error' ? (
          <LoadError message="Could not load expenses." onRetry={loadExpenses} />
        ) : (
          <div className={expensesFading ? 'is-loading' : ''} aria-busy={expensesStatus === 'loading'}>
            <ExpensesTable expenses={expenses} onEdit={setEditingExpense} onDelete={handleDelete} />
            <Pagination pagination={pagination} onPageChange={setPage} />
          </div>
        )}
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
