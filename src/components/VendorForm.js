const inputClass =
  'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

function VendorForm({
  name,
  email,
  companyName,
  onNameChange,
  onEmailChange,
  onCompanyNameChange,
  onSubmit,
  isLoading,
  submitLabel,
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-slate-700">
          Name
        </label>
        <input
          type="text"
          id="name"
          placeholder="Full name"
          className={inputClass}
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          required
          minLength={3}
        />
      </div>
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-slate-700">
          Email
        </label>
        <input
          type="email"
          id="email"
          placeholder="you@company.com"
          className={inputClass}
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          required
        />
      </div>
      <div>
        <label htmlFor="companyName" className="block text-sm font-medium text-slate-700">
          Company
        </label>
        <input
          type="text"
          id="companyName"
          placeholder="Company name"
          className={inputClass}
          value={companyName}
          onChange={(e) => onCompanyNameChange(e.target.value)}
          required
        />
      </div>
      <button
        type="submit"
        disabled={isLoading}
        className="w-full rounded-lg bg-indigo-600 py-2.5 px-4 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-60"
      >
        {isLoading ? 'Please wait…' : submitLabel}
      </button>
    </form>
  );
}

export default VendorForm;