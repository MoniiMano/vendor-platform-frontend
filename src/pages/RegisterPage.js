import { useState } from 'react';
import { Link } from 'react-router-dom';
import { createVendor, formatApiError } from '../api';
import ContentCard from '../components/ContentCard';
import PageHeading from '../components/PageHeading';
import PageShell from '../components/PageShell';
import VendorForm from '../components/VendorForm';

function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [registeredVendor, setRegisteredVendor] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    setError('');
    setRegisteredVendor(null);

    try {
      const vendor = await createVendor({ name, email, companyName });
      setRegisteredVendor(vendor);
      setName('');
      setEmail('');
      setCompanyName('');
    } catch (err) {
      console.error('Error:', err);
      setError(formatApiError(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PageShell>
      <PageHeading
        align="center"
        title="Register a vendor"
        description="Add name, email, and company. You can view or edit them anytime from the vendor list."
      />

      <ContentCard className="p-6 md:p-8 max-w-md mx-auto">
        {registeredVendor && (
          <div className="mb-6 rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">
            <p className="font-medium">Vendor created</p>
            <p className="mt-1 text-emerald-700/90">
              <Link
                to={`/vendors/${registeredVendor.id}`}
                className="font-medium text-emerald-900 underline underline-offset-2"
              >
                Open {registeredVendor.name}
              </Link>
            </p>
          </div>
        )}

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
          isLoading={isLoading}
          submitLabel="Create vendor"
        />
      </ContentCard>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already registered?{' '}
        <Link to="/vendors" className="font-medium text-indigo-600 hover:text-indigo-700">
          Browse vendors
        </Link>
      </p>
    </PageShell>
  );
}

export default RegisterPage;