import { useState } from 'react';
import { CheckIcon, CopyIcon, DownloadIcon } from './Icons';
import { downloadTextFile } from '../utils/vendorFormat';

function renderHighlightedLine(line, idx) {
  // Match key-value pairs in pretty-printed JSON safely without dangerouslySetInnerHTML
  const keyValueMatch = line.match(/^(\s*)"([^"]+)":\s*(.*)$/);
  if (keyValueMatch) {
    const [, indent, key, rest] = keyValueMatch;
    const trailingComma = rest.endsWith(',') ? ',' : '';
    const value = trailingComma ? rest.slice(0, -1) : rest;

    let valueClass = 'text-[#F6F1E6]';
    if (value.startsWith('"')) valueClass = 'text-[#7DD3B6]';
    else if (/^-?\d+(\.\d+)?$/.test(value)) valueClass = 'text-[#F6B26B]';
    else if (value === 'true' || value === 'false' || value === 'null') {
      valueClass = 'text-[#F28466]';
    }

    return (
      <div key={idx} className="flex leading-relaxed hover:bg-white/[0.04] rounded px-1 -mx-1">
        <span className="w-8 shrink-0 select-none pr-3 text-right text-[#5F5D57] tabular-nums">
          {idx + 1}
        </span>
        <span className="whitespace-pre">
          {indent}
          <span className="text-[#E6C07B]">&quot;{key}&quot;</span>
          <span className="text-[#8E8B82]">: </span>
          <span className={valueClass}>{value}</span>
          <span className="text-[#8E8B82]">{trailingComma}</span>
        </span>
      </div>
    );
  }

  return (
    <div key={idx} className="flex leading-relaxed hover:bg-white/[0.04] rounded px-1 -mx-1">
      <span className="w-8 shrink-0 select-none pr-3 text-right text-[#5F5D57] tabular-nums">
        {idx + 1}
      </span>
      <span className="whitespace-pre text-[#9B978E]">{line}</span>
    </div>
  );
}

function JsonDataPanel({
  data,
  title = 'response.json',
  method = 'GET',
  endpoint = '/vendors/',
  maxHeightClass = 'max-h-[460px]',
  downloadFilename,
  className = '',
  showFooter = true,
}) {
  const [copied, setCopied] = useState(false);
  const jsonText = JSON.stringify(data, null, 2);
  const lines = jsonText.split('\n');
  const bytes = new Blob([jsonText]).size;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const handleDownload = () => {
    downloadTextFile(downloadFilename || title, jsonText, 'application/json');
  };

  const methodStyles = {
    GET: 'bg-teal/25 text-[#7DD3B6] border-teal/40',
    POST: 'bg-signal/25 text-[#FFA082] border-signal/40',
    PUT: 'bg-amber-500/20 text-[#F6C46B] border-amber-500/35',
    DELETE: 'bg-red-500/20 text-red-300 border-red-500/35',
  };

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-[#2D2C29] bg-carbon text-[#ECE7DC] shadow-card ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#1D1D1B] px-4 py-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#E05D44]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#E5B54D]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#4BAE8B]/80" />
          </div>
          <span
            className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider ${
              methodStyles[method] || methodStyles.GET
            }`}
          >
            {method}
          </span>
          <span className="truncate font-mono text-xs text-[#C7C1B5]">{endpoint}</span>
        </div>

        <div className="flex items-center gap-1.5">
          {downloadFilename && (
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-[#D8D3C7] transition hover:bg-white/10 hover:text-white"
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              .json
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-[#D8D3C7] transition hover:bg-white/10 hover:text-white"
          >
            {copied ? (
              <>
                <CheckIcon className="h-3.5 w-3.5 text-[#7DD3B6]" />
                Copied
              </>
            ) : (
              <>
                <CopyIcon className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>

      <div className={`data-scroll overflow-auto p-4 font-mono text-[12.5px] ${maxHeightClass}`}>
        {lines.map((line, idx) => renderHighlightedLine(line, idx))}
      </div>

      {showFooter && (
        <div className="flex items-center justify-between border-t border-white/10 bg-[#1B1B19] px-4 py-1.5 font-mono text-[11px] text-[#8E8B82]">
          <span>{title} · UTF-8 JSON</span>
          <span className="tabular-nums">
            {lines.length} lines · {bytes} B
          </span>
        </div>
      )}
    </div>
  );
}

export default JsonDataPanel;
