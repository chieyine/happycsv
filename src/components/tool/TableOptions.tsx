'use client';
import dynamic from 'next/dynamic';
import Field from './Field';
import type { OptionsProps } from './types';

// Drag-and-drop column ordering is only needed for a few tools, so it loads on demand.
const ColumnReorder = dynamic(() => import('../ColumnReorder'), {
  loading: () => <div className="h-32 animate-pulse rounded-lg bg-sunk" aria-hidden="true" />,
});

export default function TableOptions({ tool, options, setOptions, headers, secondaryHeaders, files, batchMode, setError }: OptionsProps) {
 return <>{tool.action === 'MERGE' && (
                <label className="opt-check">
                  <input
                    type="checkbox"
                    checked={Boolean(options.includeBom)}
                    onChange={(e) => setOptions({ ...options, includeBom: e.target.checked })}
                    className="opt-box"
                  />
                  <span className="min-w-0 text-sm text-ink">
                    <span className="block font-semibold text-ink">Add UTF-8 BOM for Windows Excel</span>
                    <span className="mt-0.5 block text-[13px] leading-5 text-muted">Recommended when opening the merged CSV directly in Windows Excel with international characters.</span>
                  </span>
                </label>
              )}
{tool.action === 'SPLIT_ROWS' && (
                <Field label={<>Rows per file</>} labelClassName="opt-label">
                  
                  <input
                    type="number"
                    min="1"
                    max="1000000"
                    className="opt-input"
                    placeholder="1000"
                    value={options.rowsPerFile ?? 1000}
                    onChange={(e) => {
                      const value = parseInt(e.target.value);
                      setOptions({ ...options, rowsPerFile: Number.isNaN(value) ? undefined : value });
                      if (isNaN(value) || value < 1 || value > 1000000) {
                        setError('Rows per file must be between 1 and 1,000,000');
                        return;
                      }
                      setError(null);
                      setOptions({ ...options, rowsPerFile: value });
                    }}
                  />
                  <p className="opt-help">Enter a number between 1 and 1,000,000</p>
                </Field>
              )}
{tool.action === 'SPLIT_COLUMN' && (
                <Field label={<>Split by column</>} labelClassName="opt-label">
                  
                  <div className="relative">
                    <select
                      className="opt-input"
                      onChange={(e) => setOptions({ ...options, column: e.target.value })}
                      value={options.column || ''}
                    >
                      <option value="" disabled>Select a column</option>
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>
                </Field>
              )}
{tool.action === 'JOIN' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <Field label={<>First file column</>} labelClassName="opt-label">
                      
                      <select className="opt-input" value={options.leftColumn || headers[0] || ''} onChange={(e) => setOptions({ ...options, leftColumn: e.target.value })}>
                        {headers.map((header) => <option key={header} value={header}>{header}</option>)}
                      </select>
                    </Field>
                    <Field label={<>Second file column</>} labelClassName="opt-label">
                      
                      <select className="opt-input" value={options.rightColumn || secondaryHeaders[0] || ''} onChange={(e) => setOptions({ ...options, rightColumn: e.target.value })}>
                        {(secondaryHeaders.length ? secondaryHeaders : headers).map((header) => <option key={header} value={header}>{header}</option>)}
                      </select>
                      <p className="opt-help">The second file&apos;s headers are loaded when both files are selected.</p>
                    </Field>
                  </div>
                  <Field label={<>Join type</>} labelClassName="opt-label">
                    
                    <select className="opt-input" value={options.joinType || 'left'} onChange={(e) => setOptions({ ...options, joinType: e.target.value })}>
                      <option value="left">Left join: keep every row from file 1</option>
                      <option value="inner">Inner join: only matching rows</option>
                      <option value="right">Right join: keep every row from file 2</option>
                      <option value="full">Full join: keep all rows</option>
                      <option value="anti">Unmatched from file 1</option>
                    </select>
                  </Field>
                </div>
              )}
{tool.action === 'CSV_UNIQUE_VALUES' && (
                <Field label={<>Column</>} labelClassName="opt-label">
                  
                  <select className="opt-input" value={options.column || headers[0] || ''} onChange={(e) => setOptions({ ...options, column: e.target.value })}>
                    {headers.map((header) => <option key={header} value={header}>{header}</option>)}
                  </select>
                  <p className="opt-help">Empty values are skipped and the remaining values are sorted for easy reuse.</p>
                </Field>
              )}
{tool.action === 'COLUMN_MANAGER' && (
                <div className="space-y-6">
                  <fieldset>
                    <legend className="opt-label">Select columns to keep</legend>
                    <div className="opt-list">
                      {headers.map(h => (
                        <label key={h} className="opt-list-row">
                          <input
                            type="checkbox"
                            className="opt-box !mt-0"
                            checked={(options.columnsToKeep || headers).includes(h)}
                            onChange={(e) => {
                              const current = options.columnsToKeep || headers;
                              if (e.target.checked) {
                                if (!current.includes(h)) setOptions({ ...options, columnsToKeep: [...current, h] });
                              } else {
                                setOptions({ ...options, columnsToKeep: current.filter((c: string) => c !== h) });
                              }
                            }}
                          />
                          <span className="min-w-0 truncate">{h}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <ColumnReorder columns={options.newColumnOrder || headers} onReorder={(newColumnOrder) => setOptions({ ...options, newColumnOrder })} />
                  {(options.columnsToKeep || headers).length > 0 && (
                    <fieldset>
                      <legend className="opt-label">Rename columns (optional)</legend>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {(options.columnsToKeep || headers).map((h) => (
                          <Field key={`rename-${h}`} label={<>{h}</>} labelClassName="opt-label-sm">
                            <input
                              type="text"
                              className="opt-input opt-input-sm"
                              placeholder={h}
                              value={options.columnRenames?.[h] ?? ''}
                              onChange={(e) => {
                                const nextRenames = { ...(options.columnRenames || {}) };
                                if (e.target.value) nextRenames[h] = e.target.value;
                                else delete nextRenames[h];
                                setOptions({ ...options, columnRenames: nextRenames });
                              }}
                            />
                          </Field>
                        ))}
                      </div>
                    </fieldset>
                  )}
                </div>
              )}
{tool.action === 'ADD_ROW_NUMBERS' && (
                <Field label={<>Row number column name</>} labelClassName="opt-label">
                  <input
                    type="text"
                    className="opt-input"
                    placeholder="row_number"
                    value={options.columnName ?? 'row_number'}
                    onChange={(e) => setOptions({ ...options, columnName: e.target.value })}
                  />
                </Field>
              )}
{tool.action === 'UNPIVOT' && (
                <fieldset>
                  <legend className="opt-label">ID columns (keep fixed)</legend>
                  <div className="opt-list">
                    {headers.map((h) => {
                      const activeIds = options.idColumns && options.idColumns.length > 0 ? options.idColumns : (headers[0] ? [headers[0]] : []);
                      return (
                        <label key={h} className="opt-list-row">
                          <input
                            type="checkbox"
                            className="opt-box !mt-0"
                            checked={activeIds.includes(h)}
                            onChange={(e) => {
                              const next = e.target.checked
                                ? (activeIds.includes(h) ? activeIds : [...activeIds, h])
                                : activeIds.filter((c) => c !== h);
                              setOptions({ ...options, idColumns: next });
                            }}
                          />
                          <span className="min-w-0 truncate">{h}</span>
                        </label>
                      );
                    })}
                  </div>
                  <p className="opt-help">All unselected columns will be unpivoted into “variable” and “value” columns.</p>
                </fieldset>
              )}
{tool.action === 'SORT' && (
                <div className="space-y-4">
                  <Field label={<>Sort by column</>} labelClassName="opt-label">
                    
                    <div className="relative">
                      <select
                        className="opt-input"
                        onChange={(e) => setOptions({ ...options, column: e.target.value })}
                        value={options.column || headers[0] || ''}
                      >
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                    </div>
                  </Field>
                  <div>
                    <p className="opt-label">Sort order</p>
                    <div className="flex gap-4">
                      <label className={`opt-choice flex-1 ${options.order !== 'desc' ? 'is-on' : ''}`}>
                        <input type="radio" name="sortOrder" checked={options.order !== 'desc'} onChange={() => setOptions({ ...options, order: 'asc' })} className="opt-radio" />
                        <span className="font-medium">Ascending (A→Z, 1→9)</span>
                      </label>
                      <label className={`opt-choice flex-1 ${options.order === 'desc' ? 'is-on' : ''}`}>
                        <input type="radio" name="sortOrder" checked={options.order === 'desc'} onChange={() => setOptions({ ...options, order: 'desc' })} className="opt-radio" />
                        <span className="font-medium">Descending (Z→A, 9→1)</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}
{tool.action === 'FILTER' && (
                <div className="space-y-4">
                  <Field label={<>Filter column</>} labelClassName="opt-label">
                    
                    <div className="relative">
                      <select
                        className="opt-input"
                        onChange={(e) => setOptions({ ...options, column: e.target.value })}
                        value={options.column || headers[0] || ''}
                      >
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                    </div>
                  </Field>
                  <Field label={<>Condition</>} labelClassName="opt-label">
                    
                    <div className="relative">
                      <select
                        className="opt-input"
                        onChange={(e) => setOptions({ ...options, operator: e.target.value })}
                        value={options.operator || 'contains'}
                      >
                        <option value="contains">Contains</option>
                        <option value="equals">Equals</option>
                        <option value="starts">Starts with</option>
                        <option value="ends">Ends with</option>
                        <option value="gt">Greater than</option>
                        <option value="lt">Less than</option>
                        <option value="empty">Is empty</option>
                        <option value="notempty">Is not empty</option>
                      </select>
                    </div>
                  </Field>
                  {options.operator !== 'empty' && options.operator !== 'notempty' && (
                    <Field label={<>Value</>} labelClassName="opt-label">
                      
                      <input
                        type="text"
                        className="opt-input"
                        placeholder="Filter value..."
                        value={options.value ?? ''} onChange={(e) => setOptions({ ...options, value: e.target.value })}
                      />
                    </Field>
                  )}
                </div>
              )}
{tool.action === 'SAMPLE' && (
                <Field label={<>Number of rows to sample</>} labelClassName="opt-label">
                  
                  <input
                    type="number"
                    min="1"
                    max="100000"
                    className="opt-input"
                    placeholder="100"
                    value={options.sampleSize ?? ''}
                    onChange={(e) => {
                      const val = e.target.value === '' ? undefined : parseInt(e.target.value, 10);
                      setOptions({ ...options, sampleSize: Number.isNaN(val) ? undefined : val });
                    }}
                  />
                  <p className="opt-help">Randomly selects this many rows from your data</p>
                </Field>
              )}
{tool.action === 'HEAD_TAIL' && (
                <div className="space-y-4">
                  <div>
                    <p className="opt-label">Mode</p>
                    <div className="flex gap-4">
                      <label className={`opt-choice flex-1 ${options.mode !== 'tail' ? 'is-on' : ''}`}>
                        <input type="radio" name="headTail" checked={options.mode !== 'tail'} onChange={() => setOptions({ ...options, mode: 'head' })} className="opt-radio" />
                        <span className="font-medium">First N rows (Head)</span>
                      </label>
                      <label className={`opt-choice flex-1 ${options.mode === 'tail' ? 'is-on' : ''}`}>
                        <input type="radio" name="headTail" checked={options.mode === 'tail'} onChange={() => setOptions({ ...options, mode: 'tail' })} className="opt-radio" />
                        <span className="font-medium">Last N rows (Tail)</span>
                      </label>
                    </div>
                  </div>
                  <Field label={<>Number of rows</>} labelClassName="opt-label">
                    
                    <input
                      type="number"
                      min="1"
                      className="opt-input"
                      placeholder="10"
                      value={options.count ?? ''}
                      onChange={(e) => {
                        const val = e.target.value === '' ? undefined : parseInt(e.target.value, 10);
                        setOptions({ ...options, count: Number.isNaN(val) ? undefined : val });
                      }}
                    />
                  </Field>
                </div>
              )}
{tool.action === 'PIVOT' && (
                <div className="space-y-4">
                  <Field label={<>Row field (group by)</>} labelClassName="opt-label">
                    
                    <div className="relative">
                      <select className="opt-input" onChange={(e) => setOptions({ ...options, rowField: e.target.value })} value={options.rowField || ''}>
                        <option value="">Select column...</option>
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                    </div>
                  </Field>
                  <Field label={<>Column field (spread)</>} labelClassName="opt-label">
                    
                    <div className="relative">
                      <select className="opt-input" onChange={(e) => setOptions({ ...options, columnField: e.target.value })} value={options.columnField || ''}>
                        <option value="">Select column...</option>
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                    </div>
                  </Field>
                  <Field label={<>Value field (aggregate)</>} labelClassName="opt-label">
                    
                    <div className="relative">
                      <select className="opt-input" onChange={(e) => setOptions({ ...options, valueField: e.target.value })} value={options.valueField || ''}>
                        <option value="">Select column...</option>
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                    </div>
                  </Field>
                  <Field label={<>Aggregation function</>} labelClassName="opt-label">
                    
                    <div className="relative">
                      <select className="opt-input" onChange={(e) => setOptions({ ...options, aggregation: e.target.value })} value={options.aggregation || 'sum'}>
                        <option value="sum">Sum</option>
                        <option value="avg">Average</option>
                        <option value="count">Count</option>
                        <option value="min">Minimum</option>
                        <option value="max">Maximum</option>
                      </select>
                    </div>
                  </Field>
                </div>
              )}
{tool.action === 'MOCK_DATA' && (
                <div className="space-y-4">
                  <div className="mb-4">
                    <p className="opt-note">This tool creates data from scratch, so there is nothing to upload. Choose your settings and press Process.</p>
                  </div>
                  <Field label={<>Number of rows</>} labelClassName="opt-label">
                    
                    <input type="number" min="1" max="10000" className="opt-input" placeholder="100" value={options.rows ?? ''} onChange={(e) => { const val = e.target.value === '' ? undefined : parseInt(e.target.value, 10); setOptions({ ...options, rows: Number.isNaN(val) ? undefined : val }); }} />
                    <p className="opt-help">Maximum 10,000 rows</p>
                  </Field>
                </div>
              )}</>;
}
