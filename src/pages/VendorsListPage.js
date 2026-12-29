import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { API_ENDPOINTS, deleteVendor, fetchVendors, formatApiError } from '../api';
import ConfirmModal from '../components/ConfirmModal';
import ContentCard from '../components/ContentCard';
import {
  AlertIcon,
  BracesIcon,
  BuildingIcon,
  DownloadIcon,
  EditIcon,
  EyeIcon,
  GridIcon,
  MailIcon,
  PlusIcon,
  RefreshIcon,
  SearchIcon,
  SortIcon,
  TableIcon,
  TrashIcon,
} from '../components/Icons';
import JsonDataPanel from '../components/JsonDataPanel';
import PageHeading from '../components/PageHeading';
import PageShell from '../components/PageShell';
import {
  buildCsv,
  computeVendorMetrics,
  downloadTextFile,
  formatVendorCode,
  getAvatarTone,
  getEmailDomain,
  getInitials,
} from '../utils/vendorFormat';

function VendorsListPage() {
  const [vendors, setVendors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const [query, setQuery] = useState('');
  const [companyFilter, setCompanyFilter] = useState('ALL');
  const [sortKey, setSortKey] = useState('id-desc');
  const [viewMode, setViewMode] = useState('table');
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const loadVendors = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await fetchVendors();
      setVendors(Array.isArray(data) ? data : []);
      setLastSyncedAt(new Date());
    } catch (err) {
      setError(formatApiError(err));
      setVendors([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadVendors();
  }, []);

  const metrics = useMemo(() => computeVendorMetrics(vendors), [vendors]);

  const companies = useMemo(() => {
    const map = new Map();
    vendors.forEach((v) => {
      if (v?.company_name) {
        const key = v.company_name.trim().toLowerCase();
        if (!map.has(key)) map.set(key, v.company_name.trim());
      }
    });
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [vendors]);

  const filteredVendors = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = vendors.filter((v) => {
      if (companyFilter !== 'ALL') {
        if ((v.company_name || '').trim().toLowerCase() !== companyFilter.toLowerCase()) {
          return false;
        }
      }
      if (!q) return true;
      const code = formatVendorCode(v.id).toLowerCase();
      return (
        String(v.id ?? '').includes(q) ||
        code.includes(q) ||
        (v.name || '').toLowerCase().includes(q) ||
        (v.email || '').toLowerCase().includes(q) ||
        (v.company_name || '').toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      switch (sortKey) {
        case 'id-asc':
          return (Number(a.id) || 0) - (Number(b.id) || 0);
        case 'name-asc':
          return (a.name || '').localeCompare(b.name || '');
        case 'name-desc':
          return (b.name || '').localeCompare(a.name || '');
        case 'company-asc':
          return (a.company_name || '').localeCompare(b.company_name || '');
        case 'email-asc':
          return (a.email || '').localeCompare(b.email || '');
        case 'id-desc':
        default:
          return (Number(b.id) || 0) - (Number(a.id) || 0);
      }
    });

    return sorted;
  }, [vendors, query, companyFilter, sortKey]);

  const toggleColumnSort = (field) => {
    if (field === 'id') {
      setSortKey((prev) => (prev === 'id-desc' ? 'id-asc' : 'id-desc'));
    } else if (field === 'name') {
      setSortKey((prev) => (prev === 'name-asc' ? 'name-desc' : 'name-asc'));
    } else if (field === 'company') {
      setSortKey('company-asc');
    } else if (field === 'email') {
      setSortKey('email-asc');
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeletingId(pendingDelete.id);
    setError('');
    try {
      await deleteVendor(pendingDelete.id);
      setVendors((current) => current.filter((item) => item.id !== pendingDelete.id));
      setPendingDelete(null);
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportCsv = () => {
    const csv = buildCsv(filteredVendors);
    downloadTextFile('vendor-records.csv', csv, 'text/csv;charset=utf-8');
  };

  const hasActiveFilters = query.trim() !== '' || companyFilter !== 'ALL';

  const clearFilters = () => {
    setQuery('');
    setCompanyFilter('ALL');
  };

  return (
    <PageShell>
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-7 animate-fadeUp">
        <PageHeading
          className="mb-0"
          eyebrow={`${API_ENDPOINTS.list} · Data Explorer`}
          title="Vendor Records"
          description="Structured view of every registered vendor record. Filter, sort, inspect dossiers, export CSV, or switch straight into raw JSON."
        />

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={loadVendors}
            disabled={isLoading}
            className="btn-secondary"
          >
            <RefreshIcon className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredVendors.length === 0}
            className="btn-secondary"
          >
            <DownloadIcon className="h-4 w-4" />
            Export CSV
          </button>
          <Link to="/#register" className="btn-signal">
            <PlusIcon className="h-4 w-4" />
            Add Vendor
          </Link>
        </div>
      </div>

      {/* Telemetry Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
        <ContentCard className="p-4">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted">
            Total Records
          </p>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <span className="font-display text-3xl font-bold text-ink tabular-nums">
              {isLoading ? '—' : metrics.total}
            </span>
            <span className="font-mono text-[11px] text-teal bg-teal-soft px-2 py-0.5 rounded-full">
              DB rows
            </span>
          </div>
        </ContentCard>

        <ContentCard className="p-4">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted">
            Companies
          </p>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <span className="font-display text-3xl font-bold text-ink tabular-nums">
              {isLoading ? '—' : metrics.companies}
            </span>
            <span className="font-mono text-[11px] text-graphite bg-stoneSoft px-2 py-0.5 rounded-full">
              unique
            </span>
          </div>
        </ContentCard>

        <ContentCard className="p-4">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted">
            Email Domains
          </p>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <span className="font-display text-3xl font-bold text-ink tabular-nums">
              {isLoading ? '—' : metrics.domains}
            </span>
            <span className="font-mono text-[11px] text-graphite bg-stoneSoft px-2 py-0.5 rounded-full">
              verified
            </span>
          </div>
        </ContentCard>

        <ContentCard className="p-4">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted">
            Showing Now
          </p>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <span className="font-display text-3xl font-bold text-signal tabular-nums">
              {isLoading ? '—' : filteredVendors.length}
            </span>
            <span className="font-mono text-[11px] text-muted truncate">
              {lastSyncedAt
                ? lastSyncedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : 'syncing'}
            </span>
          </div>
        </ContentCard>
      </div>

      {/* Error banner */}
      {error && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <div className="flex items-center gap-2.5">
            <AlertIcon className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={loadVendors}
            className="text-xs font-semibold underline underline-offset-2 hover:text-red-900"
          >
            Try again
          </button>
        </div>
      )}

      {/* Control Toolbar */}
      <ContentCard variant="framed" className="p-3.5 sm:p-4 mb-5">
        <div className="flex flex-col xl:flex-row xl:items-center gap-3">
          {/* Search input */}
          <div className="relative flex-1 min-w-0">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by ID (VND-0001), name, email, or company…"
              aria-label="Search vendor records"
              className="w-full rounded-xl border border-stoneLine bg-paper/70 pl-10 pr-4 py-2.5 text-sm text-ink placeholder:text-muted/80 focus:border-ink focus:bg-white focus:outline-none focus:ring-4 focus:ring-signal/15"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Company Filter */}
            <label className="relative inline-flex items-center">
              <BuildingIcon className="pointer-events-none absolute left-3 h-4 w-4 text-muted" />
              <select
                value={companyFilter}
                onChange={(e) => setCompanyFilter(e.target.value)}
                aria-label="Filter by company"
                className="rounded-xl border border-stoneLine bg-paper/70 pl-9 pr-8 py-2.5 text-sm font-medium text-ink focus:border-ink focus:bg-white focus:outline-none"
              >
                <option value="ALL">All companies ({companies.length})</option>
                {companies.map((company) => (
                  <option key={company} value={company}>
                    {company}
                  </option>
                ))}
              </select>
            </label>

            {/* Sort select */}
            <label className="relative inline-flex items-center">
              <SortIcon className="pointer-events-none absolute left-3 h-4 w-4 text-muted" />
              <select
                value={sortKey}
                onChange={(e) => setSortKey(e.target.value)}
                aria-label="Sort records"
                className="rounded-xl border border-stoneLine bg-paper/70 pl-9 pr-8 py-2.5 text-sm font-medium text-ink focus:border-ink focus:bg-white focus:outline-none"
              >
                <option value="id-desc">Newest ID</option>
                <option value="id-asc">Oldest ID</option>
                <option value="name-asc">Name (A → Z)</option>
                <option value="name-desc">Name (Z → A)</option>
                <option value="company-asc">Company (A → Z)</option>
                <option value="email-asc">Email (A → Z)</option>
              </select>
            </label>

            {/* Format View Switcher */}
            <div
              role="tablist"
              aria-label="Data view format"
              className="inline-flex items-center rounded-xl border border-ink/20 bg-stoneSoft/80 p-1"
            >
              {[
                { id: 'table', label: 'Table', Icon: TableIcon },
                { id: 'cards', label: 'Cards', Icon: GridIcon },
                { id: 'json', label: 'JSON', Icon: BracesIcon },
              ].map(({ id, label, Icon }) => {
                const active = viewMode === id;
                return (
                  <button
                    key={id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setViewMode(id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                      active
                        ? 'bg-ink text-ivory shadow-sm'
                        : 'text-graphite hover:text-ink'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="mt-3 pt-3 border-t border-stoneLine/80 flex flex-wrap items-center justify-between gap-2 text-xs">
            <p className="font-mono text-graphite">
              Filtered result: <strong className="text-ink">{filteredVendors.length}</strong> of{' '}
              {vendors.length} records
              {companyFilter !== 'ALL' && (
                <span className="ml-2 rounded bg-signal-soft px-2 py-0.5 text-signal">
                  company=&quot;{companyFilter}&quot;
                </span>
              )}
              {query.trim() && (
                <span className="ml-2 rounded bg-stoneSoft px-2 py-0.5 text-ink">
                  q=&quot;{query.trim()}&quot;
                </span>
              )}
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="font-semibold text-signal hover:text-signal-hover"
            >
              Clear filters
            </button>
          </div>
        )}
      </ContentCard>

      {/* Main Data Surface */}
      {isLoading ? (
        <ContentCard className="p-6 space-y-3">
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              className="flex items-center gap-4 rounded-xl border border-stoneLine/60 bg-paper/60 p-3.5 animate-pulse"
            >
              <div className="h-4 w-16 rounded bg-stoneLine/80" />
              <div className="h-9 w-9 rounded-lg bg-stoneLine/70" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-1/3 rounded bg-stoneLine/80" />
                <div className="h-3 w-1/2 rounded bg-stoneLine/50" />
              </div>
              <div className="h-6 w-24 rounded-full bg-stoneLine/70 hidden sm:block" />
            </div>
          ))}
        </ContentCard>
      ) : vendors.length === 0 ? (
        <ContentCard className="p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-stoneLine bg-paper text-ink">
            <BuildingIcon className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-ink">
            Your vendor ledger is empty
          </h2>
          <p className="mt-1.5 text-sm text-graphite max-w-md mx-auto">
            Add your first supplier record to populate the table, dossier cards, and live JSON feed.
          </p>
          <div className="mt-6">
            <Link to="/#register" className="btn-signal">
              <PlusIcon className="h-4 w-4" />
              Create first vendor
            </Link>
          </div>
        </ContentCard>
      ) : filteredVendors.length === 0 ? (
        <ContentCard className="p-12 text-center">
          <h2 className="font-display text-lg font-bold text-ink">
            No records match your current filter
          </h2>
          <p className="mt-1 text-sm text-graphite">
            Try clearing the search query or selecting a different company.
          </p>
          <button type="button" onClick={clearFilters} className="btn-secondary mt-5">
            Reset filters
          </button>
        </ContentCard>
      ) : viewMode === 'json' ? (
        <JsonDataPanel
          data={filteredVendors}
          title="vendor-records.json"
          method="GET"
          endpoint={`/vendors/?count=${filteredVendors.length}`}
          downloadFilename="vendor-records.json"
          maxHeightClass="max-h-[580px]"
        />
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredVendors.map((vendor) => (
            <ContentCard
              key={vendor.id}
              className="group p-5 flex flex-col justify-between transition-all duration-150 hover:border-ink hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border font-display text-sm font-bold ${getAvatarTone(
                        vendor.company_name || vendor.name
                      )}`}
                    >
                      {getInitials(vendor.name)}
                    </div>
                    <div className="min-w-0">
                      <Link
                        to={`/vendors/${vendor.id}`}
                        className="block truncate font-display text-base font-bold text-ink group-hover:text-signal transition-colors"
                      >
                        {vendor.name}
                      </Link>
                      <span className="font-mono text-[11px] text-muted tabular-nums">
                        {formatVendorCode(vendor.id)}
                      </span>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-teal/25 bg-teal-soft px-2 py-0.5 font-mono text-[10px] font-semibold text-teal">
                    #{vendor.id}
                  </span>
                </div>

                <dl className="mt-4 space-y-2.5 rounded-xl border border-stoneLine/70 bg-paper/70 p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-mono text-[10.5px] uppercase tracking-wider text-muted flex items-center gap-1.5">
                      <BuildingIcon className="h-3.5 w-3.5" />
                      Company
                    </dt>
                    <dd className="truncate font-semibold text-ink">{vendor.company_name}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-mono text-[10.5px] uppercase tracking-wider text-muted flex items-center gap-1.5">
                      <MailIcon className="h-3.5 w-3.5" />
                      Email
                    </dt>
                    <dd className="truncate font-mono text-[11.5px] text-graphite">
                      {vendor.email}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-mono text-[10.5px] uppercase tracking-wider text-muted">
                      Domain
                    </dt>
                    <dd className="font-mono text-[11px] text-teal">{getEmailDomain(vendor.email)}</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-4 pt-3 border-t border-stoneLine/80 flex items-center justify-between gap-2">
                <Link
                  to={`/vendors/${vendor.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink hover:text-signal transition-colors"
                >
                  <EyeIcon className="h-3.5 w-3.5" />
                  Inspect dossier
                </Link>
                <div className="flex items-center gap-1">
                  <Link
                    to={`/vendors/${vendor.id}/edit`}
                    aria-label={`Edit ${vendor.name}`}
                    className="rounded-lg p-1.5 text-graphite hover:bg-stoneSoft hover:text-ink transition-colors"
                  >
                    <EditIcon className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(vendor)}
                    disabled={deletingId === vendor.id}
                    aria-label={`Delete ${vendor.name}`}
                    className="rounded-lg p-1.5 text-graphite hover:bg-red-50 hover:text-red-600 transition-colors disabled:opacity-50"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </ContentCard>
          ))}
        </div>
      ) : (
        <ContentCard className="overflow-hidden">
          <div className="table-scroll overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-stoneLine bg-stoneSoft/65 font-mono text-[11px] uppercase tracking-[0.1em] text-graphite">
                  <th className="py-3.5 pl-5 pr-3 text-left font-semibold w-12">#</th>
                  <th className="px-3 py-3.5 text-left font-semibold whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleColumnSort('id')}
                      className="inline-flex items-center gap-1 hover:text-ink"
                    >
                      Record ID
                      <SortIcon className="h-3 w-3 opacity-70" />
                    </button>
                  </th>
                  <th className="px-4 py-3.5 text-left font-semibold">
                    <button
                      type="button"
                      onClick={() => toggleColumnSort('name')}
                      className="inline-flex items-center gap-1 hover:text-ink"
                    >
                      Vendor Name
                      <SortIcon className="h-3 w-3 opacity-70" />
                    </button>
                  </th>
                  <th className="px-4 py-3.5 text-left font-semibold hidden md:table-cell">
                    <button
                      type="button"
                      onClick={() => toggleColumnSort('company')}
                      className="inline-flex items-center gap-1 hover:text-ink"
                    >
                      Company
                      <SortIcon className="h-3 w-3 opacity-70" />
                    </button>
                  </th>
                  <th className="px-4 py-3.5 text-left font-semibold hidden sm:table-cell">
                    <button
                      type="button"
                      onClick={() => toggleColumnSort('email')}
                      className="inline-flex items-center gap-1 hover:text-ink"
                    >
                      Email Address
                      <SortIcon className="h-3 w-3 opacity-70" />
                    </button>
                  </th>
                  <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stoneLine/75">
                {filteredVendors.map((vendor, index) => (
                  <tr
                    key={vendor.id}
                    className="group transition-colors hover:bg-paper/80"
                  >
                    <td className="py-3.5 pl-5 pr-3 font-mono text-xs text-muted tabular-nums">
                      {String(index + 1).padStart(2, '0')}
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <span className="inline-flex items-center rounded-md border border-stoneLine bg-paper px-2 py-0.5 font-mono text-[11.5px] font-medium text-ink tabular-nums">
                        {formatVendorCode(vendor.id)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <Link
                        to={`/vendors/${vendor.id}`}
                        className="flex items-center gap-3 min-w-0"
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border font-display text-xs font-bold ${getAvatarTone(
                            vendor.company_name || vendor.name
                          )}`}
                        >
                          {getInitials(vendor.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink group-hover:text-signal transition-colors">
                            {vendor.name}
                          </p>
                          <p className="truncate text-xs text-muted md:hidden">
                            {vendor.company_name}
                          </p>
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 hidden md:table-cell">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-stoneLine bg-ivory px-2.5 py-1 text-xs font-medium text-ink">
                        <BuildingIcon className="h-3 w-3 text-muted" />
                        {vendor.company_name}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 hidden sm:table-cell">
                      <div className="flex items-center gap-2 min-w-0">
                        <a
                          href={`mailto:${vendor.email}`}
                          className="truncate font-mono text-[12.5px] text-graphite hover:text-ink hover:underline underline-offset-2"
                        >
                          {vendor.email}
                        </a>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          to={`/vendors/${vendor.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-stoneLine bg-ivory px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-ink hover:bg-stoneSoft/70 transition-colors"
                        >
                          <EyeIcon className="h-3.5 w-3.5" />
                          <span className="hidden lg:inline">View</span>
                        </Link>
                        <Link
                          to={`/vendors/${vendor.id}/edit`}
                          className="inline-flex items-center gap-1 rounded-lg border border-stoneLine bg-ivory px-2.5 py-1.5 text-xs font-semibold text-graphite hover:border-ink hover:text-ink transition-colors"
                        >
                          <EditIcon className="h-3.5 w-3.5" />
                          <span className="hidden lg:inline">Edit</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(vendor)}
                          disabled={deletingId === vendor.id}
                          aria-label={`Delete ${vendor.name}`}
                          className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50/80 px-2 py-1.5 text-red-600 hover:bg-red-600 hover:border-red-600 hover:text-white transition-colors disabled:opacity-50"
                        >
                          <TrashIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stoneLine bg-stoneSoft/45 px-5 py-2.5 font-mono text-[11px] text-graphite">
            <span>
              Schema: id · name · email · company_name
            </span>
            <span className="tabular-nums">
              Showing {filteredVendors.length} of {vendors.length} records
            </span>
          </div>
        </ContentCard>
      )}

      <ConfirmModal
        isOpen={Boolean(pendingDelete)}
        title={`Remove ${pendingDelete?.name || 'vendor'}?`}
        description={
          pendingDelete
            ? `Record ${formatVendorCode(pendingDelete.id)} (${pendingDelete.company_name}) will be permanently deleted via DELETE /vendors/${pendingDelete.id}.`
            : ''
        }
        confirmLabel="Yes, delete record"
        isBusy={deletingId === pendingDelete?.id}
        onCancel={() => {
          if (!deletingId) setPendingDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </PageShell>
  );
}

export default VendorsListPage;
