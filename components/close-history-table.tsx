import type { CloseRow } from '@/lib/close-history';
import { formatAssetValue, formatChangePct } from '@/lib/format';

type Period = 'day' | 'week' | 'month' | 'quarter' | 'year';

const COLUMN_LABELS: Record<Period, string> = {
  day: 'UTC day',
  week: 'Week ending (Sun)',
  month: 'Month',
  quarter: 'Quarter',
  year: 'Year',
};

function formatPeriod(date: string, period: Period): string {
  const d = new Date(`${date}T00:00:00Z`);
  const fmt = (options: Intl.DateTimeFormatOptions) => d.toLocaleDateString('en-US', { timeZone: 'UTC', ...options });
  switch (period) {
    case 'day':
      return fmt({ weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    case 'week':
      return fmt({ month: 'short', day: 'numeric', year: 'numeric' });
    case 'month':
      return fmt({ month: 'long', year: 'numeric' });
    case 'quarter':
      return `Q${Math.floor(d.getUTCMonth() / 3) + 1} ${d.getUTCFullYear()}`;
    case 'year':
      return String(d.getUTCFullYear());
  }
}

interface CloseHistoryTableProps {
  id: string;
  title: string;
  description?: string;
  rows: CloseRow[];
  period: Period;
}

export function CloseHistoryTable({ id, title, description, rows, period }: CloseHistoryTableProps) {
  if (rows.length === 0) return null;

  return (
    <section id={id} className="border-t border-neutral-800 pt-6">
      <h2 className="text-2xl font-bold text-white mb-2">{title}</h2>
      {description && <p className="text-neutral-400 leading-relaxed mb-4">{description}</p>}
      <div className="overflow-hidden rounded-lg border border-neutral-800">
        <table className="w-full text-sm">
          <thead className="bg-neutral-900 text-neutral-400">
            <tr>
              <th scope="col" className="px-3 py-2 text-left font-medium">{COLUMN_LABELS[period]}</th>
              <th scope="col" className="px-3 py-2 text-right font-medium">Close</th>
              <th scope="col" className="px-3 py-2 text-right font-medium">Change</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.date} className="border-t border-neutral-800">
                <td className="px-3 py-2 text-neutral-300">{formatPeriod(row.date, period)}</td>
                <td className="px-3 py-2 text-right font-mono tabular-nums text-white">{formatAssetValue(row.close)}</td>
                <td
                  className={`px-3 py-2 text-right font-mono tabular-nums ${
                    row.changePct === null ? 'text-neutral-500' : row.changePct >= 0 ? 'text-green-400' : 'text-red-400'
                  }`}
                >
                  {formatChangePct(row.changePct)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-neutral-500">
        Closes are Coinbase USD daily candles at the 00:00 UTC boundary. Other exchanges can differ slightly.
      </p>
    </section>
  );
}
