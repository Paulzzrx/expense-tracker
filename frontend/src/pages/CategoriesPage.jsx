import { useEffect, useState } from 'react';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { createCategory, deleteCategory, getCategories, updateCategory } from '../api/categoryApi';
import { getErrorMessage } from '../utils/getErrorMessage';
import '../styles/categories.css';

const EMPTY_FORM = { name: '', color: '#6366f1' };

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  async function loadCategories() {
    try {
      setCategories(await getCategories());
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not load categories'));
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  function startEditing(category) {
    setEditingId(category.id);
    setForm({ name: category.name, color: category.color });
  }

  function cancelEditing() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      if (editingId) {
        await updateCategory(editingId, form);
        toast.success('Category updated');
      } else {
        await createCategory(form);
        toast.success('Category created');
      }
      cancelEditing();
      loadCategories();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function handleDelete(category) {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;
    try {
      await deleteCategory(category.id);
      toast.success('Category deleted');
      loadCategories();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Categories</h1>
      </div>

      <form className="card category-form" onSubmit={handleSubmit}>
        <input
          placeholder="Category name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
          maxLength={30}
        />
        <input
          type="color"
          value={form.color}
          onChange={(e) => setForm({ ...form, color: e.target.value })}
          aria-label="Category color"
        />
        <button type="submit" className="btn btn--primary">
          {editingId ? 'Save changes' : 'Add category'}
        </button>
        {editingId && (
          <button type="button" className="btn btn--secondary" onClick={cancelEditing}>
            Cancel
          </button>
        )}
      </form>

      <ul className="category-list">
        {categories.map((category) => (
          <li key={category.id} className="card category-item">
            <span className="category-item__color" style={{ backgroundColor: category.color }} />
            <div className="category-item__info">
              <strong>{category.name}</strong>
              <small>{category.expenseCount} expenses</small>
            </div>
            <button className="btn btn--icon" onClick={() => startEditing(category)} aria-label="Edit category">
              <FiEdit2 />
            </button>
            <button className="btn btn--icon btn--danger" onClick={() => handleDelete(category)} aria-label="Delete category">
              <FiTrash2 />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
