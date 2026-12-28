import { Link, useLocation } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Home', end: true },
  { to: '/vendors', label: 'Vendors', end: false },
];

function PageShell({ children }) {
  const location = useLocation();

  const isActive = (to, end) => {
    if (end) {
      return location.pathname === to;
    }
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-5 h-14 flex items-center justify-between">
          <Link to="/" className="text-base font-semibold text-slate-900 tracking-tight">
            Vendor Hub
          </Link>
          <nav className="flex items-center gap-6">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`text-sm font-medium transition-colors ${
                  isActive(item.to, item.end)
                    ? 'text-indigo-600'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-5 py-8 md:py-10">{children}</main>
    </div>
  );
}

export default PageShell;