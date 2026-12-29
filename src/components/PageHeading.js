function PageHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className = '',
}) {
  const alignClass = align === 'center' ? 'text-center items-center' : 'text-left items-start';

  return (
    <header className={`mb-6 flex flex-col ${alignClass} ${className}`}>
      {eyebrow && <span className="eyebrow-pill mb-3">{eyebrow}</span>}
      <h1 className="font-display text-3xl md:text-4xl font-bold text-ink tracking-tight leading-[1.1]">
        {title}
      </h1>
      {description && (
        <p className="mt-2.5 max-w-2xl text-sm md:text-[15px] text-graphite leading-relaxed">
          {description}
        </p>
      )}
    </header>
  );
}

export default PageHeading;
