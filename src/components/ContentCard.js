function ContentCard({ children, className = '', variant = 'default' }) {
  const variants = {
    default: 'bg-ivory border border-stoneLine shadow-card',
    framed: 'bg-ivory border border-ink shadow-offset',
    tinted: 'bg-stoneSoft/70 border border-stoneLine',
  };

  return (
    <div className={`rounded-2xl ${variants[variant] || variants.default} ${className}`}>
      {children}
    </div>
  );
}

export default ContentCard;
