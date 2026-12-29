import { NavLink, Link } from "react-router-dom";

const item = ({ isActive }) =>
  `rounded-lg px-3 py-2.5 font-semibold ${isActive ? "bg-peach text-rust-dark" : "text-soft hover:text-rust-dark"}`;

export default function Header() {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-line bg-paper">
      <div className="wrap flex items-center justify-between gap-2 py-2">
        <Link to="/" className="font-display text-2xl font-bold text-rust-dark">
          NextStep
        </Link>
        <nav aria-label="Main" className="flex text-[.95rem] sm:gap-1 sm:text-base">
          <NavLink to="/plan" className={item}>
            <span className="sm:hidden">Checklist</span>
            <span className="hidden sm:inline">Moving checklist</span>
          </NavLink>
          <NavLink to="/schemes" className={item}>
            <span className="sm:hidden">Schemes</span>
            <span className="hidden sm:inline">Government schemes</span>
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
