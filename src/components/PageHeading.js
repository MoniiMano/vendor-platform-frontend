function PageHeading({ title, description, align = 'left', className = '' }) {
  const alignClass = align === 'center' ? 'text-center' : 'text-left';

  return (
    <header className={`mb-6 ${alignClass} ${className}`}>
      <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">{title}</h1>
      {description && (
        <p className="mt-1 text-sm text-slate-500 leading-relaxed">{description}</p>
      )}
    </header>
  );
}

export default PageHeading;