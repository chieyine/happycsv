/**
 * The home page's picture: a small spreadsheet mid-cleanup, drawn in HTML so it is
 * crisp, themeable and readable by screen readers as a plain table.
 */
const COLUMNS = ['A', 'B', 'C'];
const HEAD = ['name', 'email', 'signed_up'];

type Row = { cells: string[]; dupe?: boolean; fixed?: Record<number, string> };

const ROWS: Row[] = [
  { cells: ['Ada Okafor', 'ada@example.com', '2025-03-14'] },
  { cells: ['Liam Chen', 'liam@example.com', '14/03/2025'], fixed: { 2: '2025-03-14' } },
  { cells: ['Ada Okafor', 'ada@example.com', '2025-03-14'], dupe: true },
  { cells: ['  Sofia Reyes', 'sofia@example.com', '2025-04-02'], fixed: { 0: 'Sofia Reyes' } },
  { cells: ['Noah Brandt', 'noah@example.com', 'Apr 9 2025'], fixed: { 2: '2025-04-09' } },
  { cells: ['Liam Chen', 'liam@example.com', '14/03/2025'], dupe: true },
  { cells: ['Mei Tanaka', 'mei@example.com', '2025-05-21'] },
];

export default function SheetFigure() {
  return (
    <figure className="relative">
      <div className="overflow-hidden rounded-xl border border-ink/80 bg-card mr-1.5 shadow-[5px_5px_0_rgb(var(--c-ink))] dark:shadow-[5px_5px_0_rgb(var(--c-accent)/0.55)] sm:mr-2 sm:shadow-[8px_8px_0_rgb(var(--c-ink))] sm:dark:shadow-[8px_8px_0_rgb(var(--c-accent)/0.55)]">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-sunk px-4 py-2.5">
          <span className="truncate font-mono text-[13px] text-ink">customers.csv</span>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-[13px] font-semibold text-ink">
            <span className="h-2 w-2 rounded-full bg-signal" aria-hidden="true" /> Cleaning
          </span>
        </div>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Example spreadsheet, scrolls sideways">
          <table className="w-full min-w-[26rem] border-collapse text-left text-[13px] sm:text-sm">
            <caption className="sr-only">Example customer list with two duplicate rows, a stray space and two inconsistent dates being fixed.</caption>
            <thead>
              <tr className="bg-sunk text-[12px] text-muted">
                <th scope="col" className="w-9 border-b border-r border-line py-1 text-center font-normal"><span className="sr-only">Row</span></th>
                {COLUMNS.map((c) => <th key={c} scope="col" className="border-b border-r border-line px-3 py-1 text-center font-normal last:border-r-0" aria-hidden="true">{c}</th>)}
              </tr>
              <tr>
                <td className="border-b border-r border-line bg-sunk text-center text-[12px] text-muted">1</td>
                {HEAD.map((h) => <th key={h} scope="col" className="border-b border-r border-line px-3 py-2 font-mono text-[12px] font-semibold text-ink last:border-r-0">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row, index) => (
                <tr key={index} className={row.dupe ? 'bg-vermilion-50 text-muted' : undefined}>
                  <td className="border-b border-r border-line bg-sunk text-center text-[12px] text-muted">{index + 2}</td>
                  {row.cells.map((cell, cellIndex) => {
                    const fixed = row.fixed?.[cellIndex];
                    return (
                      <td key={cellIndex} className={`relative whitespace-nowrap border-b border-r border-line px-3 py-2 last:border-r-0 ${row.dupe ? 'line-through decoration-signal decoration-2' : ''}`}>
                        {fixed ? (
                          <span className="flex items-baseline gap-2">
                            <span className="text-muted line-through decoration-muted/60">{cell.trim() === cell ? cell : `·${cell.trim()}`}</span>
                            <span className="font-semibold text-ink">{fixed}</span>
                          </span>
                        ) : cell}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-ink/80 bg-ink px-4 py-3 text-[13px] text-paper">
          <span><strong className="font-semibold">7 rows → 5</strong> · 2 duplicates removed · 3 cells tidied</span>
          <span className="text-paper/70">0 bytes uploaded</span>
        </div>
      </div>
      <figcaption className="mt-5 text-[13px] text-muted">Example data. This is what cleaning a customer list looks like.</figcaption>
    </figure>
  );
}
