import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteVendor, fetchVendors, formatApiError } from '../api';
import ContentCard from '../components/ContentCard';
import PageHeading from '../components/PageHeading';
import PageShell from '../components/PageShell';

function VendorsListPage() {
  const [vendors, setVendors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const loadVendors = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await fetchVendors();
      setVendors(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError(formatApiError(err));
      setVendors([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadVendors();
  }, []);

  const handleDelete = async (vendor) => {
    const confirmed = window.confirm(`Remove ${vendor.name} from the list?`);
    if (!confirmed) {
      return;
    }

    setDeletingId(vendor.id);
    setError('');
    try {
      await deleteVendor(vendor.id);
      setVendors((current) => current.filter((item) => item.id !== vendor.id));
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <PageShell>
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <PageHeading
          className="mb-0"
          title="Vendors"
          description="All registered vendors in one place."
        />
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={loadVendors}
            disabled={isLoading}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            Refresh
          </button>
          <Link
            to="/"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Add vendor
          </Link>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <ContentCard className="overflow-hidden">
        {isLoading ? (
          <p className="p-10 text-center text-sm text-slate-500">Loading vendors…</p>
        ) : vendors.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">
            No vendors yet.{' '}
            <Link to="/" className="font-medium text-indigo-600 hover:text-indigo-700">
              Create the first one
            </Link>
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80">
                  <th className="px-5 py-3 text-left font-medium text-slate-600">Name</th>
                  <th className="px-5 py-3 text-left font-medium text-slate-600">Email</th>
                  <th className="px-5 py-3 text-left font-medium text-slate-600 hidden sm:table-cell">
                    Company
                  </th>
                  <th className="px-5 py-3 text-right font-medium text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vendors.map((vendor) => (
                  <tr key={vendor.id} className="hover:bg-slate-50/50">
                    <td className="px-5 py-3.5 font-medium text-slate-900">{vendor.name}</td>
                    <td className="px-5 py-3.5 text-slate-600">{vendor.email}</td>
                    <td className="px-5 py-3.5 text-slate-600 hidden sm:table-cell">
                      {vendor.company_name}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-3">
                      <Link
                        to={`/vendors/${vendor.id}`}
                        className="font-medium text-indigo-600 hover:text-indigo-800"
                      >
                        View
                      </Link>
                      <Link
                        to={`/vendors/${vendor.id}/edit`}
                        className="font-medium text-slate-600 hover:text-slate-900"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(vendor)}
                        disabled={deletingId === vendor.id}
                        className="font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
                      >
                        {deletingId === vendor.id ? '…' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ContentCard>

      {!isLoading && vendors.length > 0 && (
        <p className="mt-4 text-xs text-slate-400 text-right">{vendors.length} vendors</p>
      )}
    </PageShell>
  );
}

export default VendorsListPage;