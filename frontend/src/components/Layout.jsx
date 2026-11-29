import { NavLink, Outlet } from 'react-router-dom';
import { FiGrid, FiLogOut, FiTag } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import '../styles/layout.css';

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="layout">
      <header className="navbar">
        <div className="navbar__brand">
          <span className="navbar__logo">$</span>
          Expense Tracker
        </div>

        <nav className="navbar__links">
          <NavLink to="/" end>
            <FiGrid /> Dashboard
          </NavLink>
          <NavLink to="/categories">
            <FiTag /> Categories
          </NavLink>
        </nav>

        <div className="navbar__user">
          <span>Hi, {user.name.split(' ')[0]}</span>
          <button className="btn btn--ghost" onClick={logout} title="Log out">
            <FiLogOut />
          </button>
        </div>
      </header>

      <main className="layout__content">
        <Outlet />
      </main>
    </div>
  );
}
