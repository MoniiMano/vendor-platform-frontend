import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  API_ENDPOINTS,
  fetchVendorById,
  formatApiError,
  toVendorBody,
  updateVendor,
} from '../api';
import ContentCard from '../components/ContentCard';
import { AlertIcon, ArrowLeftIcon } from '../components/Icons';
import JsonDataPanel from '../components/JsonDataPanel';
import PageHeading from '../components/PageHeading';
import PageShell from '../components/PageShell';
import VendorForm from '../components/VendorForm';
import { formatVendorCode } from '../utils/vendorFormat';

function VendorEditPage() {
  const { vendorId } = useParams();
  const navigate = useNavigate();

  const [original, setOriginal] = useState(null);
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
          setOriginal(vendor);
          setName(vendor.name || '');
          setEmail(vendor.email || '');
          setCompanyName(vendor.company_name || '');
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

  const draftPayload = useMemo(
    () => toVendorBody({ name, email, companyName }),
    [name, email, companyName]
  );

  const changedFields = useMemo(() => {
    if (!original) return [];
    const diffs = [];
    if (name !== (original.name || '')) diffs.push('name');
    if (email !== (original.email || '')) diffs.push('email');
    if (companyName !== (original.company_name || '')) diffs.push('company_name');
    return diffs;
  }, [original, name, email, companyName]);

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
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/vendors/${vendorId}`}
          className="inline-flex items-center gap-2 rounded-xl border border-stoneLine bg-ivory px-3.5 py-2 text-sm font-semibold text-graphite hover:border-ink hover:text-ink transition-colors"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to Dossier
        </Link>
        <span className="eyebrow-pill">{API_ENDPOINTS.update(vendorId)}</span>
      </div>

      <PageHeading
        title={`Edit ${formatVendorCode(vendorId)}`}
        description="Modify any attribute below and preview the exact PUT request payload before saving."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fadeUp">
        <ContentCard variant="framed" className="lg:col-span-7 p-6 sm:p-8">
          {isLoading ? (
            <div className="space-y-4 animate-pulse py-4">
              <div className="h-11 rounded-xl bg-stoneLine/60" />
              <div className="h-11 rounded-xl bg-stoneLine/60" />
              <div className="h-11 rounded-xl bg-stoneLine/60" />
              <div className="h-11 rounded-xl bg-stoneLine/80" />
            </div>
          ) : (
            <>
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
                isLoading={isSaving}
                submitLabel="Save record changes"
                hintText={
                  changedFields.length > 0
                    ? `Pending changes: ${changedFields.join(', ')}`
                    : 'No unsaved changes yet'
                }
              />
            </>
          )}
        </ContentCard>

        <div className="lg:col-span-5 space-y-4">
          <JsonDataPanel
            data={draftPayload}
            title="put-payload.json"
            method="PUT"
            endpoint={`/vendors/${vendorId}`}
            maxHeightClass="max-h-[260px]"
          />

          <ContentCard variant="tinted" className="p-5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-graphite">
                Change Tracker
              </p>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[10.5px] font-semibold ${
                  changedFields.length > 0
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-teal-soft text-teal'
                }`}
              >
                {changedFields.length > 0 ? `${changedFields.length} modified` : 'synced'}
              </span>
            </div>
            <p className="text-xs text-graphite leading-relaxed">
              {changedFields.length > 0
                ? `Updated field(s): ${changedFields.join(', ')}. Saving will replace the record and return you to its dossier.`
                : 'Fields currently match the latest record stored in PostgreSQL.'}
            </p>
          </ContentCard>
        </div>
      </div>
    </PageShell>
  );
}

export default VendorEditPage;
