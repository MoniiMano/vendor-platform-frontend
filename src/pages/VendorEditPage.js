import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { fetchVendorById, formatApiError, updateVendor } from '../api';
import ContentCard from '../components/ContentCard';
import PageHeading from '../components/PageHeading';
import PageShell from '../components/PageShell';
import VendorForm from '../components/VendorForm';

function VendorEditPage() {
  const { vendorId } = useParams();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setError('');
      try {
        const vendor = await fetchVendorById(vendorId);
        if (!cancelled) {
          setName(vendor.name);
          setEmail(vendor.email);
          setCompanyName(vendor.company_name);
        }
      } catch (err) {
        if (!cancelled) {
          setError(formatApiError(err));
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

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setError('');
    try {
      await updateVendor(vendorId, { name, email, companyName });
      navigate(`/vendors/${vendorId}`, { replace: true });
    } catch (err) {
      setError(formatApiError(err));
      setIsSaving(false);
    }
  };

  return (
    <PageShell>
      <Link
        to={`/vendors/${vendorId}`}
        className="inline-flex items-center text-sm font-medium text-slate-600 hover:text-slate-900 mb-6"
      >
        ← Back to vendor
      </Link>

      <PageHeading title="Edit vendor" description="Update the details below and save." />

      <ContentCard className="p-6 md:p-8 max-w-md">
        {isLoading ? (
          <p className="text-sm text-slate-500 py-4">Loading…</p>
        ) : (
          <>
            {error && (
              <div className="mb-6 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {error}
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
              isLoading={isSaving}
              submitLabel="Save changes"
            />
          </>
        )}
      </ContentCard>
    </PageShell>
  );
}

export default VendorEditPage;