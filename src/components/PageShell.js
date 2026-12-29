import { Link, useLocation } from 'react-router-dom';
import { BrandMark, DatabaseIcon, PlusIcon } from './Icons';

const navItems = [
  { to: '/', label: 'Overview', end: true },
  { to: '/vendors', label: 'All Records', end: false },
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
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-stoneLine/90 bg-paper/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link to="/" className="flex items-center gap-2.5 group">
              <BrandMark className="h-9 w-9 transition-transform duration-200 group-hover:-rotate-6" />
              <div className="leading-tight">
                <div className="flex items-center gap-2">
                  <span className="font-display text-base font-bold tracking-tight text-ink">
                    Vendor Hub
                  </span>
                  <span className="hidden sm:inline-flex rounded border border-stoneLine bg-ivory px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-graphite">
                    Registry
                  </span>
                </div>
                <p className="hidden md:block font-mono text-[10px] text-muted">
                  REST CRUD · FastAPI + React
                </p>
              </div>
            </Link>
          </div>

          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-1 rounded-xl border border-stoneLine bg-ivory/90 p-1"
          >
            {navItems.map((item) => {
              const active = isActive(item.to, item.end);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`rounded-lg px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold transition-all duration-150 ${
                    active
                      ? 'bg-ink text-ivory shadow-sm'
                      : 'text-graphite hover:text-ink hover:bg-stoneSoft/70'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden lg:inline-flex items-center gap-2 rounded-full border border-teal/25 bg-teal-soft px-3 py-1 font-mono text-[11px] font-medium text-teal">
              <span className="h-2 w-2 rounded-full bg-teal animate-pulseDot" />
              API LIVE
            </span>
            <Link
              to="/#register"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-signal px-3.5 py-2 text-xs font-semibold text-ivory transition-all duration-150 hover:bg-signal-hover"
            >
              <PlusIcon className="h-3.5 w-3.5" />
              Add Vendor
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        {children}
      </main>

      <footer className="mt-8 border-t border-stoneLine/90 bg-ivory/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-stoneLine bg-paper text-ink">
              <DatabaseIcon className="h-4 w-4" />
            </span>
            <div>
              <p className="font-display text-sm font-semibold text-ink">
                Vendor Hub · Structured Data Studio
              </p>
              <p className="font-mono text-[11px] text-muted">
                GET / POST / PUT / DELETE → /vendors/
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5 text-xs font-medium text-graphite">
            <Link to="/" className="hover:text-ink transition-colors">
              Overview &amp; Register
            </Link>
            <Link to="/vendors" className="hover:text-ink transition-colors">
              Records Explorer
            </Link>
            <span className="hidden md:inline font-mono text-[11px] text-muted">
              UTF-8 · JSON / CSV
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default PageShell;
