import { ArrowRightIcon, BuildingIcon, MailIcon } from './Icons';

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
  hintText,
}) {
  const nameValid = name.trim().length >= 3;
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const companyValid = companyName.trim().length > 0;

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="name" className="text-xs font-semibold uppercase tracking-[0.1em] text-graphite">
            Full Name
          </label>
          <span
            className={`font-mono text-[11px] ${
              nameValid ? 'text-teal' : 'text-muted'
            }`}
          >
            {nameValid ? '✓ valid' : 'min 3 chars'}
          </span>
        </div>
        <input
          type="text"
          id="name"
          placeholder="e.g. Jane Vendor"
          className="input-field"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          required
          minLength={3}
        />
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="email" className="text-xs font-semibold uppercase tracking-[0.1em] text-graphite">
            Work Email
          </label>
          <span
            className={`font-mono text-[11px] ${
              emailValid ? 'text-teal' : 'text-muted'
            }`}
          >
            {emailValid ? '✓ unique key' : 'email format'}
          </span>
        </div>
        <div className="relative">
          <MailIcon className="pointer-events-none absolute left-3.5 top-1/2 mt-0.5 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="email"
            id="email"
            placeholder="jane@acme.com"
            className="input-field pl-10"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            required
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="companyName"
            className="text-xs font-semibold uppercase tracking-[0.1em] text-graphite"
          >
            Company Name
          </label>
          <span
            className={`font-mono text-[11px] ${
              companyValid ? 'text-teal' : 'text-muted'
            }`}
          >
            {companyValid ? '✓ ready' : 'required'}
          </span>
        </div>
        <div className="relative">
          <BuildingIcon className="pointer-events-none absolute left-3.5 top-1/2 mt-0.5 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            id="companyName"
            placeholder="Acme Supply Inc."
            className="input-field pl-10"
            value={companyName}
            onChange={(e) => onCompanyNameChange(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="pt-1">
        <button type="submit" disabled={isLoading} className="btn-signal w-full py-3">
          <span>{isLoading ? 'Syncing record…' : submitLabel}</span>
          {!isLoading && <ArrowRightIcon className="h-4 w-4" />}
        </button>
        {hintText && (
          <p className="mt-2.5 text-center font-mono text-[11px] text-muted">{hintText}</p>
        )}
      </div>
    </form>
  );
}

export default VendorForm;
