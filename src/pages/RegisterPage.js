import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  API_ENDPOINTS,
  createVendor,
  fetchVendors,
  formatApiError,
  toVendorBody,
} from '../api';
import ContentCard from '../components/ContentCard';
import {
  AlertIcon,
  ArrowRightIcon,
  BracesIcon,
  CheckIcon,
  DatabaseIcon,
  PlusIcon,
  TableIcon,
} from '../components/Icons';
import JsonDataPanel from '../components/JsonDataPanel';
import PageShell from '../components/PageShell';
import VendorForm from '../components/VendorForm';
import {
  computeVendorMetrics,
  formatVendorCode,
  getAvatarTone,
  getInitials,
} from '../utils/vendorFormat';

const OPERATIONS = [
  { method: 'POST', path: '/vendors/', note: 'Create new record', badge: 'bg-signal-soft text-signal border-signal/25' },
  { method: 'GET', path: '/vendors/', note: 'Stream all records', badge: 'bg-teal-soft text-teal border-teal/25' },
  { method: 'GET', path: '/vendors/{id}', note: 'Inspect single dossier', badge: 'bg-teal-soft text-teal border-teal/25' },
  { method: 'PUT', path: '/vendors/{id}', note: 'Update fields', badge: 'bg-amber-50 text-amber-800 border-amber-200' },
  { method: 'DELETE', path: '/vendors/{id}', note: 'Remove record', badge: 'bg-red-50 text-red-700 border-red-200' },
];

function RegisterPage() {
  const location = useLocation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [registeredVendor, setRegisteredVendor] = useState(null);

  const [liveVendors, setLiveVendors] = useState([]);
  const [isFeedLoading, setIsFeedLoading] = useState(true);
  const [feedError, setFeedError] = useState(false);
  const [heroMode, setHeroMode] = useState('ledger');

  useEffect(() => {
    let cancelled = false;
    const loadFeed = async () => {
      setIsFeedLoading(true);
      setFeedError(false);
      try {
        const data = await fetchVendors();
        if (!cancelled) {
          setLiveVendors(Array.isArray(data) ? data : []);
        }
      } catch {
        if (!cancelled) {
          setFeedError(true);
        }
      } finally {
        if (!cancelled) {
          setIsFeedLoading(false);
        }
      }
    };
    loadFeed();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (location.hash === '#register') {
      const target = document.getElementById('register');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [location.hash]);

  const metrics = useMemo(() => computeVendorMetrics(liveVendors), [liveVendors]);
  const previewRecords = useMemo(() => liveVendors.slice(0, 4), [liveVendors]);

  const livePayload = useMemo(
    () =>
      toVendorBody({
        name: name || 'Jane Vendor',
        email: email || 'jane@acme.com',
        companyName: companyName || 'Acme Supply Inc.',
      }),
    [name, email, companyName]
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    setError('');
    setRegisteredVendor(null);

    try {
      const vendor = await createVendor({ name, email, companyName });
      setRegisteredVendor(vendor);
      setLiveVendors((prev) => [vendor, ...prev]);
      setFeedError(false);
      setName('');
      setEmail('');
      setCompanyName('');
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const scrollToRegister = () => {
    const el = document.getElementById('register');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <PageShell>
      {/* HERO SECTION */}
      <section className="relative mb-14 md:mb-16 animate-fadeUp">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left editorial intro */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5 mb-5">
              <span className="eyebrow-pill">
                <span className="h-2 w-2 rounded-full bg-signal" />
                Live Vendor Registry
              </span>
              <span className="font-mono text-[11px] text-muted">
                Schema v1 · PostgreSQL + FastAPI
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl xl:text-[58px] font-bold tracking-[-0.03em] text-ink leading-[1.04]">
              Every vendor record,{' '}
              <span className="relative inline-block">
                <span className="relative z-10 text-signal">structured</span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 left-0 right-0 h-3 -z-0 bg-signal/15 rounded-sm"
                />
              </span>{' '}
              like real data.
            </h1>

            <p className="mt-5 max-w-xl text-[15px] sm:text-base text-graphite leading-relaxed">
              Vendor Hub transforms everyday supplier onboarding into a crisp, inspectable
              data studio. Switch effortlessly between relational tables, dossier cards,
              and live JSON payloads — all synced directly to your REST API.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/vendors" className="btn-primary py-3 px-6">
                <span>Explore All Records</span>
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={scrollToRegister}
                className="btn-secondary py-3 px-5"
              >
                <PlusIcon className="h-4 w-4 text-signal" />
                <span>Register a Vendor</span>
              </button>
            </div>

            {/* Live telemetry strip */}
            <div className="mt-9 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-stoneLine bg-ivory/90 px-3.5 py-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Records
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-ink tabular-nums">
                  {isFeedLoading ? '—' : feedError ? '!' : metrics.total}
                </p>
              </div>
              <div className="rounded-xl border border-stoneLine bg-ivory/90 px-3.5 py-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Companies
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-ink tabular-nums">
                  {isFeedLoading ? '—' : feedError ? '—' : metrics.companies}
                </p>
              </div>
              <div className="rounded-xl border border-stoneLine bg-ivory/90 px-3.5 py-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Domains
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-ink tabular-nums">
                  {isFeedLoading ? '—' : feedError ? '—' : metrics.domains}
                </p>
              </div>
              <div className="rounded-xl border border-teal/25 bg-teal-soft/75 px-3.5 py-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-teal">
                  Latest ID
                </p>
                <p className="mt-1 font-mono text-lg font-semibold text-teal tabular-nums leading-8">
                  {isFeedLoading
                    ? '···'
                    : metrics.latestId
                      ? formatVendorCode(metrics.latestId)
                      : 'EMPTY'}
                </p>
              </div>
            </div>
          </div>

          {/* Right interactive live data preview */}
          <div className="lg:col-span-5 relative">
            <div
              aria-hidden="true"
              className="hidden sm:block absolute -inset-2 translate-x-2 translate-y-2 rounded-3xl border border-ink/15 bg-stoneSoft/70"
            />
            <div className="relative rounded-2xl border border-ink bg-ivory shadow-offset overflow-hidden">
              <div className="flex items-center justify-between gap-2 border-b border-stoneLine bg-stoneSoft/50 px-4 py-3">
                <div className="flex items-center gap-2 min-w-0">
                  <DatabaseIcon className="h-4 w-4 text-ink shrink-0" />
                  <span className="truncate font-mono text-xs font-medium text-ink">
                    {API_ENDPOINTS.list}
                  </span>
                </div>
                <div className="inline-flex items-center rounded-lg border border-stoneLine bg-ivory p-0.5">
                  <button
                    type="button"
                    onClick={() => setHeroMode('ledger')}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition ${
                      heroMode === 'ledger'
                        ? 'bg-ink text-ivory'
                        : 'text-graphite hover:text-ink'
                    }`}
                  >
                    <TableIcon className="h-3 w-3" />
                    Rows
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroMode('json')}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition ${
                      heroMode === 'json'
                        ? 'bg-ink text-ivory'
                        : 'text-graphite hover:text-ink'
                    }`}
                  >
                    <BracesIcon className="h-3 w-3" />
                    JSON
                  </button>
                </div>
              </div>

              {heroMode === 'json' ? (
                <div className="p-3 bg-stoneSoft/30">
                  <JsonDataPanel
                    data={
                      previewRecords.length > 0
                        ? previewRecords
                        : [
                            {
                              id: 1,
                              name: 'Jane Vendor',
                              email: 'jane@acme.com',
                              company_name: 'Acme Supply Inc.',
                            },
                          ]
                    }
                    title={previewRecords.length > 0 ? 'live-sample.json' : 'schema-sample.json'}
                    method="GET"
                    endpoint="/vendors/"
                    maxHeightClass="max-h-[290px]"
                  />
                </div>
              ) : (
                <div className="p-4">
                  {isFeedLoading ? (
                    <div className="space-y-3 py-4">
                      {[1, 2, 3].map((row) => (
                        <div
                          key={row}
                          className="flex items-center gap-3 rounded-xl border border-stoneLine/70 bg-paper/60 p-3 animate-pulse"
                        >
                          <div className="h-9 w-9 rounded-lg bg-stoneLine/70" />
                          <div className="flex-1 space-y-2">
                            <div className="h-3 w-1/2 rounded bg-stoneLine/80" />
                            <div className="h-2.5 w-3/4 rounded bg-stoneLine/60" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : feedError ? (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                      <p className="font-semibold flex items-center gap-1.5">
                        <AlertIcon className="h-4 w-4 shrink-0" />
                        Live preview temporarily unreachable
                      </p>
                      <p className="mt-1 text-amber-800/90">
                        You can still register a vendor below or retry from the All Records view.
                      </p>
                    </div>
                  ) : previewRecords.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-stoneLine bg-paper/70 px-4 py-10 text-center">
                      <p className="font-display text-sm font-semibold text-ink">
                        No records in the ledger yet
                      </p>
                      <p className="mt-1 text-xs text-graphite">
                        Submit the form below to mint your first vendor record.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-stoneLine/70">
                      {previewRecords.map((vendor) => (
                        <Link
                          key={vendor.id}
                          to={`/vendors/${vendor.id}`}
                          className="group flex items-center gap-3 py-3 first:pt-1 last:pb-1 transition-colors hover:bg-paper/70 -mx-2 px-2 rounded-xl"
                        >
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border font-display text-xs font-bold ${getAvatarTone(
                              vendor.company_name || vendor.name
                            )}`}
                          >
                            {getInitials(vendor.name)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="truncate font-semibold text-sm text-ink group-hover:text-signal transition-colors">
                                {vendor.name}
                              </span>
                              <span className="shrink-0 font-mono text-[10px] text-muted tabular-nums">
                                {formatVendorCode(vendor.id)}
                              </span>
                            </div>
                            <p className="truncate text-xs text-graphite">
                              {vendor.company_name} · {vendor.email}
                            </p>
                          </div>
                          <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 text-muted opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-signal" />
                        </Link>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 pt-3 border-t border-stoneLine/80 flex items-center justify-between text-xs">
                    <span className="font-mono text-[11px] text-muted">
                      {liveVendors.length > 0
                        ? `Showing ${previewRecords.length} of ${liveVendors.length} records`
                        : 'Awaiting live entries'}
                    </span>
                    <Link
                      to="/vendors"
                      className="inline-flex items-center gap-1 font-semibold text-ink hover:text-signal transition-colors"
                    >
                      Open full ledger
                      <ArrowRightIcon className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* REGISTRATION STUDIO + LIVE PAYLOAD INSPECTOR */}
      <section id="register" className="scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span className="eyebrow-pill mb-2.5">Intake Studio</span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink tracking-tight">
              Register a new vendor record
            </h2>
            <p className="mt-1.5 text-sm text-graphite">
              Watch your exact API payload assemble in real time before writing to the database.
            </p>
          </div>
          <Link
            to="/vendors"
            className="text-sm font-semibold text-graphite hover:text-ink inline-flex items-center gap-1.5 shrink-0"
          >
            Browse existing records
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Form card */}
          <ContentCard variant="framed" className="lg:col-span-7 p-6 sm:p-8">
            {registeredVendor && (
              <div className="mb-6 rounded-xl border border-teal/30 bg-teal-soft p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal text-ivory">
                    <CheckIcon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-sm font-bold text-ink">
                        Record committed
                      </p>
                      <span className="rounded bg-ivory px-2 py-0.5 font-mono text-[11px] font-semibold text-teal border border-teal/20">
                        {formatVendorCode(registeredVendor.id)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-graphite">
                      <strong className="text-ink">{registeredVendor.name}</strong> from{' '}
                      {registeredVendor.company_name} is now live in the registry.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold">
                      <Link
                        to={`/vendors/${registeredVendor.id}`}
                        className="text-teal underline underline-offset-2 hover:text-ink"
                      >
                        Open vendor dossier →
                      </Link>
                      <Link
                        to="/vendors"
                        className="text-graphite hover:text-ink"
                      >
                        View all records
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <AlertIcon className="h-4 w-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <VendorForm
              name={name}
              email={email}
              companyName={companyName}
              onNameChange={setName}
              onEmailChange={setEmail}
              onCompanyNameChange={setCompanyName}
              onSubmit={handleSubmit}
              isLoading={isLoading}
              submitLabel="Create vendor record"
              hintText="Maps companyName → company_name before POST /vendors/"
            />
          </ContentCard>

          {/* Right live payload + API map */}
          <div className="lg:col-span-5 space-y-5">
            <JsonDataPanel
              data={livePayload}
              title="request-body.json"
              method="POST"
              endpoint="/vendors/"
              maxHeightClass="max-h-[240px]"
            />

            <ContentCard variant="tinted" className="p-5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-graphite mb-3">
                REST Resource Map
              </p>
              <ul className="space-y-2">
                {OPERATIONS.map((op) => (
                  <li
                    key={`${op.method}-${op.path}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-stoneLine/80 bg-ivory/85 px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-14 text-center rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${op.badge}`}
                      >
                        {op.method}
                      </span>
                      <span className="truncate font-mono text-[11.5px] text-ink">
                        {op.path}
                      </span>
                    </div>
                    <span className="shrink-0 text-[11px] text-muted hidden sm:inline">
                      {op.note}
                    </span>
                  </li>
                ))}
              </ul>
            </ContentCard>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

export default RegisterPage;
