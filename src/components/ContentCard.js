function ContentCard({ children, className = '' }) {
  return (
    <div
      className={`bg-white rounded-xl border border-slate-200/90 shadow-sm ${className}`}
    >
      {children}
    </div>
  );
}

export default ContentCard;