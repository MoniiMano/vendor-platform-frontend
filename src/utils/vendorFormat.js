export function formatVendorCode(id) {
  if (id === undefined || id === null || id === '') return 'VND-0000';
  return `VND-${String(id).padStart(4, '0')}`;
}

export function getInitials(name) {
  if (!name || typeof name !== 'string') return '?';
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function getEmailDomain(email) {
  if (!email || !email.includes('@')) return '—';
  return email.split('@')[1].toLowerCase();
}

export function getAvatarTone(seed = '') {
  const tones = [
    'bg-[#FBEAE4] text-[#B83919] border-[#F0C8BA]',
    'bg-[#E3F1EE] text-[#0E5A50] border-[#B8DDD5]',
    'bg-[#EFECE3] text-[#35322C] border-[#D4CEC0]',
    'bg-[#FDF3DC] text-[#8F5F0D] border-[#ECD5A1]',
    'bg-[#E7EEF5] text-[#1E466E] border-[#C1D3E5]',
  ];
  let hash = 0;
  const str = String(seed);
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) % tones.length;
  }
  return tones[Math.abs(hash) % tones.length];
}

export function computeVendorMetrics(vendors = []) {
  const companies = new Set();
  const domains = new Set();
  let maxId = 0;

  vendors.forEach((v) => {
    if (v?.company_name) companies.add(v.company_name.trim().toLowerCase());
    if (v?.email && v.email.includes('@')) {
      domains.add(v.email.split('@')[1].trim().toLowerCase());
    }
    if (typeof v?.id === 'number' && v.id > maxId) {
      maxId = v.id;
    }
  });

  return {
    total: vendors.length,
    companies: companies.size,
    domains: domains.size,
    latestId: maxId || null,
  };
}

export function buildCsv(vendors = []) {
  const escape = (val) => {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const header = ['id', 'record_code', 'name', 'email', 'company_name'];
  const rows = vendors.map((v) =>
    [v.id, formatVendorCode(v.id), v.name, v.email, v.company_name].map(escape).join(',')
  );
  return [header.join(','), ...rows].join('\n');
}

export function downloadTextFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
