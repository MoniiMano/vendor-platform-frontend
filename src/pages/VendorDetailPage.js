import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteVendor, fetchVendorById, formatApiError } from '../api';
import ContentCard from '../components/ContentCard';
import PageShell from '../components/PageShell';

function initials(name) {
  if (!name) {
    return '?';
  }
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function VendorDetailPage() {
  const { vendorId } = useParams();
  const navigate = useNavigate();
  const [vendor, setVendor] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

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

  const handleDelete = async () => {
    if (!vendor) {
      return;
    }
    const confirmed = window.confirm(`Delete ${vendor.name}? This cannot be undone.`);
    if (!confirmed) {
      return;
    }

    setIsDeleting(true);
    setError('');
    try {
      await deleteVendor(vendorId);
      navigate('/vendors', { replace: true });
    } catch (err) {
      setError(formatApiError(err));
      setIsDeleting(false);
    }
  };

  return (
    <PageShell>
      <Link
        to="/vendors"
        className="inline-flex items-center text-sm font-medium text-slate-600 hover:text-slate-900 mb-6"
      >
        ← All vendors
      </Link>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <ContentCard className="p-6 md:p-8">
        {isLoading ? (
          <p className="text-center text-sm text-slate-500 py-8">Loading…</p>
        ) : !vendor ? (
          <p className="text-center text-sm text-slate-500 py-8">Vendor not found.</p>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row sm:items-start gap-5 pb-6 border-b border-slate-100">
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-lg font-semibold text-indigo-700"
                aria-hidden
              >
                {initials(vendor.name)}
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-xl font-semibold text-slate-900 truncate">{vendor.name}</h1>
                <p className="mt-0.5 text-sm text-slate-500">{vendor.company_name}</p>
                <p className="mt-2 text-sm text-slate-600">{vendor.email}</p>
              </div>
              <div className="flex flex-wrap gap-2 sm:flex-col sm:items-stretch">
                <Link
                  to={`/vendors/${vendorId}/edit`}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-center text-sm font-medium text-slate-800 hover:bg-slate-50"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 disabled:opacity-60"
                >
                  {isDeleting ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Vendor ID
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-900">{vendor.id}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Company
                </dt>
                <dd className="mt-1 text-sm text-slate-900">{vendor.company_name}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Email
                </dt>
                <dd className="mt-1 text-sm text-slate-900 break-all">{vendor.email}</dd>
              </div>
            </dl>
          </>
        )}
      </ContentCard>
    </PageShell>
  );
}

export default VendorDetailPage;