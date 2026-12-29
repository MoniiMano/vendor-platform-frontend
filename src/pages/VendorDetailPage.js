import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { API_ENDPOINTS, deleteVendor, fetchVendorById, formatApiError } from '../api';
import ConfirmModal from '../components/ConfirmModal';
import ContentCard from '../components/ContentCard';
import {
  AlertIcon,
  ArrowLeftIcon,
  BuildingIcon,
  CheckIcon,
  CopyIcon,
  EditIcon,
  MailIcon,
  TrashIcon,
} from '../components/Icons';
import JsonDataPanel from '../components/JsonDataPanel';
import PageShell from '../components/PageShell';
import {
  formatVendorCode,
  getAvatarTone,
  getEmailDomain,
  getInitials,
} from '../utils/vendorFormat';

function VendorDetailPage() {
  const { vendorId } = useParams();
  const navigate = useNavigate();
  const [vendor, setVendor] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setError('');
      try {
        const data = await fetchVendorById(vendorId);
        if (!cancelled) {
          setVendor(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(formatApiError(err));
          setVendor(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [vendorId]);

  const handleCopyEmail = async () => {
    if (!vendor?.email) return;
    try {
      await navigator.clipboard.writeText(vendor.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // Ignore if clipboard unavailable
    }
  };

  const handleDelete = async () => {
    if (!vendor) return;
    setIsDeleting(true);
    setError('');
    try {
      await deleteVendor(vendorId);
      navigate('/vendors', { replace: true });
    } catch (err) {
      setError(formatApiError(err));
      setIsDeleting(false);
      setConfirmOpen(false);
    }
  };

  return (
    <PageShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/vendors"
          className="inline-flex items-center gap-2 rounded-xl border border-stoneLine bg-ivory px-3.5 py-2 text-sm font-semibold text-graphite hover:border-ink hover:text-ink transition-colors"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to All Records
        </Link>
        <span className="eyebrow-pill">{API_ENDPOINTS.getOne(vendorId)}</span>
      </div>

      {error && (
        <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertIcon className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <ContentCard className="lg:col-span-7 p-8 space-y-5 animate-pulse">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-2xl bg-stoneLine/70" />
              <div className="space-y-2 flex-1">
                <div className="h-6 w-1/2 rounded bg-stoneLine/80" />
                <div className="h-4 w-1/3 rounded bg-stoneLine/60" />
              </div>
            </div>
            <div className="h-32 rounded-xl bg-stoneLine/40" />
          </ContentCard>
          <ContentCard className="lg:col-span-5 h-64 animate-pulse bg-carbon/15" />
        </div>
      ) : !vendor ? (
        <ContentCard className="p-12 text-center">
          <h1 className="font-display text-2xl font-bold text-ink">Vendor record not found</h1>
          <p className="mt-2 text-sm text-graphite">
            Record #{vendorId} may have been removed or does not exist.
          </p>
          <Link to="/vendors" className="btn-primary mt-6">
            Return to Records Explorer
          </Link>
        </ContentCard>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fadeUp">
          {/* Main Dossier Card */}
          <ContentCard variant="framed" className="lg:col-span-7 overflow-hidden">
            <div className="border-b border-stoneLine bg-stoneSoft/55 p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
                <div className="flex items-start gap-4 min-w-0">
                  <div
                    className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border font-display text-2xl font-bold ${getAvatarTone(
                      vendor.company_name || vendor.name
                    )}`}
                    aria-hidden="true"
                  >
                    {getInitials(vendor.name)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="rounded-md border border-ink/20 bg-ivory px-2 py-0.5 font-mono text-xs font-semibold text-ink tabular-nums">
                        {formatVendorCode(vendor.id)}
                      </span>
                      <span className="rounded-full border border-teal/25 bg-teal-soft px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-teal">
                        ACTIVE RECORD
                      </span>
                    </div>
                    <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink tracking-tight break-words">
                      {vendor.name}
                    </h1>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-graphite">
                      <BuildingIcon className="h-4 w-4 text-muted" />
                      {vendor.company_name}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap sm:flex-col gap-2 shrink-0">
                  <Link to={`/vendors/${vendorId}/edit`} className="btn-primary py-2 px-4">
                    <EditIcon className="h-4 w-4" />
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => setConfirmOpen(true)}
                    disabled={isDeleting}
                    className="btn-danger py-2 px-4"
                  >
                    <TrashIcon className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              </div>
            </div>

            {/* Structured Field Table */}
            <div className="p-6 sm:p-8">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-muted mb-4">
                Structured Record Attributes
              </p>

              <dl className="divide-y divide-stoneLine/80 rounded-xl border border-stoneLine bg-paper/55">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-4 py-3.5">
                  <dt className="font-mono text-xs text-muted">id</dt>
                  <dd className="sm:col-span-2 font-mono text-sm font-semibold text-ink tabular-nums">
                    {vendor.id}
                    <span className="ml-2 text-xs font-normal text-muted">
                      ({formatVendorCode(vendor.id)})
                    </span>
                  </dd>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-4 py-3.5">
                  <dt className="font-mono text-xs text-muted">name</dt>
                  <dd className="sm:col-span-2 text-sm font-semibold text-ink">{vendor.name}</dd>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-4 py-3.5">
                  <dt className="font-mono text-xs text-muted">company_name</dt>
                  <dd className="sm:col-span-2 text-sm font-semibold text-ink">
                    {vendor.company_name}
                  </dd>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-4 py-3.5 items-center">
                  <dt className="font-mono text-xs text-muted">email</dt>
                  <dd className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
                    <a
                      href={`mailto:${vendor.email}`}
                      className="inline-flex items-center gap-1.5 font-mono text-sm text-teal hover:underline underline-offset-2 break-all"
                    >
                      <MailIcon className="h-3.5 w-3.5 shrink-0" />
                      {vendor.email}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1 rounded-lg border border-stoneLine bg-ivory px-2.5 py-1 font-mono text-[11px] font-medium text-graphite hover:border-ink hover:text-ink transition-colors"
                    >
                      {copiedEmail ? (
                        <>
                          <CheckIcon className="h-3 w-3 text-teal" />
                          Copied
                        </>
                      ) : (
                        <>
                          <CopyIcon className="h-3 w-3" />
                          Copy
                        </>
                      )}
                    </button>
                  </dd>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-4 py-3.5">
                  <dt className="font-mono text-xs text-muted">email_domain</dt>
                  <dd className="sm:col-span-2 font-mono text-sm text-graphite">
                    {getEmailDomain(vendor.email)}
                  </dd>
                </div>
              </dl>
            </div>
          </ContentCard>

          {/* Right JSON Inspector */}
          <div className="lg:col-span-5 space-y-4">
            <JsonDataPanel
              data={vendor}
              title={`vendor-${vendor.id}.json`}
              method="GET"
              endpoint={`/vendors/${vendor.id}`}
              downloadFilename={`vendor-${vendor.id}.json`}
              maxHeightClass="max-h-[340px]"
            />

            <ContentCard variant="tinted" className="p-5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-graphite">
                Available Actions
              </p>
              <div className="mt-3 flex flex-col gap-2 text-xs">
                <Link
                  to={`/vendors/${vendorId}/edit`}
                  className="flex items-center justify-between rounded-xl border border-stoneLine bg-ivory px-3.5 py-2.5 font-semibold text-ink hover:border-ink transition-colors"
                >
                  <span>Update vendor fields</span>
                  <span className="font-mono text-[11px] text-amber-700">PUT</span>
                </Link>
                <Link
                  to="/vendors"
                  className="flex items-center justify-between rounded-xl border border-stoneLine bg-ivory px-3.5 py-2.5 font-semibold text-ink hover:border-ink transition-colors"
                >
                  <span>Browse full records table</span>
                  <span className="font-mono text-[11px] text-teal">GET</span>
                </Link>
              </div>
            </ContentCard>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={confirmOpen}
        title={`Delete ${vendor?.name || 'vendor'}?`}
        description={
          vendor
            ? `This will permanently delete record ${formatVendorCode(vendor.id)} from the database and redirect you back to All Records.`
            : ''
        }
        confirmLabel="Yes, delete permanently"
        isBusy={isDeleting}
        onCancel={() => {
          if (!isDeleting) setConfirmOpen(false);
        }}
        onConfirm={handleDelete}
      />
    </PageShell>
  );
}

export default VendorDetailPage;
