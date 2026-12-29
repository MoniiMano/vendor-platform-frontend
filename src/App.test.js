import { render, screen } from '@testing-library/react';
import JsonDataPanel from './components/JsonDataPanel';
import { buildCsv, computeVendorMetrics, formatVendorCode } from './utils/vendorFormat';

jest.mock(
  'react-router-dom',
  () => ({
    Link: ({ to, children, ...props }) => (
      <a href={to} {...props}>
        {children}
      </a>
    ),
    useLocation: () => ({ pathname: '/' }),
  }),
  { virtual: true }
);

const PageShell = require('./components/PageShell').default;

test('renders Vendor Hub navigation links', () => {
  render(
    <PageShell>
      <div>Content</div>
    </PageShell>
  );

  expect(screen.getByText('Vendor Hub')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Overview' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'All Records' })).toBeInTheDocument();
});

test('renders formatted JSON data panel', () => {
  render(
    <JsonDataPanel
      data={[{ id: 7, name: 'Ada Lovelace', email: 'ada@analytical.org', company_name: 'Engine Co' }]}
      title="test.json"
      method="GET"
      endpoint="/vendors/"
    />
  );

  expect(screen.getByText('GET')).toBeInTheDocument();
  expect(screen.getByText('/vendors/')).toBeInTheDocument();
  expect(screen.getByText(/"Ada Lovelace"/)).toBeInTheDocument();
});

test('vendor format helpers compute codes, metrics, and CSV', () => {
  const sample = [
    { id: 1, name: 'Jane Vendor', email: 'jane@acme.com', company_name: 'Acme Inc' },
    { id: 12, name: 'John Buyer', email: 'john@acme.com', company_name: 'Acme Inc' },
    { id: 15, name: 'Sam Supply', email: 'sam@north.io', company_name: 'North Co' },
  ];

  expect(formatVendorCode(1)).toBe('VND-0001');
  expect(formatVendorCode(12)).toBe('VND-0012');
  expect(computeVendorMetrics(sample)).toEqual({
    total: 3,
    companies: 2,
    domains: 2,
    latestId: 15,
  });
  expect(buildCsv(sample)).toContain('1,VND-0001,Jane Vendor,jane@acme.com,Acme Inc');
});
