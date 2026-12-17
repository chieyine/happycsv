'use client';
import ColumnReorder from '../ColumnReorder';
import Field from './Field';
import type { OptionsProps } from './types';
export default function TableOptions({ tool, options, setOptions, headers, secondaryHeaders, files, batchMode, setError }: OptionsProps) {
 return <>{tool.action === 'MERGE' && (
                <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(options.includeBom)}
                    onChange={(e) => setOptions({ ...options, includeBom: e.target.checked })}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-sm text-slate-700">
                    <span className="font-semibold text-slate-800 block">Add UTF-8 BOM for Windows Excel</span>
                    <span className="text-xs text-slate-500">Recommended when opening the merged CSV directly in Windows Excel with international characters.</span>
                  </span>
                </label>
              )}
{tool.action === 'SPLIT_ROWS' && (
                <Field label={<>Rows per file</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                  
                  <input
                    type="number"
                    min="1"
                    max="1000000"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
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
                  <p className="text-xs text-slate-500 mt-2">Enter a number between 1 and 1,000,000</p>
                </Field>
              )}
{tool.action === 'SPLIT_COLUMN' && (
                <Field label={<>Split by Column</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                  
                  <div className="relative">
                    <select
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white appearance-none"
                      onChange={(e) => setOptions({ ...options, column: e.target.value })}
                      value={options.column || ''}
                    >
                      <option value="" disabled>Select a column</option>
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" aria-hidden="true">▼</div>
                  </div>
                </Field>
              )}
{tool.action === 'JOIN' && (
                <div className="space-y-5">
                  <div className="grid gap-5 md:grid-cols-2">
                    <Field label={<>First file column</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                      
                      <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500" value={options.leftColumn || headers[0] || ''} onChange={(e) => setOptions({ ...options, leftColumn: e.target.value })}>
                        {headers.map((header) => <option key={header} value={header}>{header}</option>)}
                      </select>
                    </Field>
                    <Field label={<>Second file column</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                      
                      <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500" value={options.rightColumn || secondaryHeaders[0] || ''} onChange={(e) => setOptions({ ...options, rightColumn: e.target.value })}>
                        {(secondaryHeaders.length ? secondaryHeaders : headers).map((header) => <option key={header} value={header}>{header}</option>)}
                      </select>
                      <p className="mt-2 text-xs text-slate-500">The second file&apos;s headers are loaded when both files are selected.</p>
                    </Field>
                  </div>
                  <Field label={<>Join type</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500" value={options.joinType || 'left'} onChange={(e) => setOptions({ ...options, joinType: e.target.value })}>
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
                <Field label={<>Column</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                  
                  <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-emerald-500" value={options.column || headers[0] || ''} onChange={(e) => setOptions({ ...options, column: e.target.value })}>
                    {headers.map((header) => <option key={header} value={header}>{header}</option>)}
                  </select>
                  <p className="mt-2 text-xs text-slate-500">Empty values are skipped and the remaining values are sorted for easy reuse.</p>
                </Field>
              )}
{tool.action === 'COLUMN_MANAGER' && (
                <div className="space-y-6">
                  <fieldset>
                    <legend className="mb-2 block text-sm font-bold text-slate-700">Select Columns to Keep</legend>
                    <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-xl p-3 bg-white scrollbar-thin">
                      {headers.map(h => (
                        <label key={h} className="flex items-center p-3 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors">
                          <input
                            type="checkbox"
                            className="w-5 h-5 mr-3 rounded text-emerald-500 focus:ring-emerald-500 border-slate-300"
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
                          <span className="text-slate-700 font-medium">{h}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <ColumnReorder columns={options.newColumnOrder || headers} onReorder={(newColumnOrder) => setOptions({ ...options, newColumnOrder })} />
                  {(options.columnsToKeep || headers).length > 0 && (
                    <fieldset>
                      <legend className="mb-2 block text-sm font-bold text-slate-700">Rename Columns (Optional)</legend>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {(options.columnsToKeep || headers).map((h) => (
                          <Field key={`rename-${h}`} label={<>{h}</>} labelClassName="mb-1 block text-xs font-semibold text-slate-500">
                            <input
                              type="text"
                              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500"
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
                <Field label={<>Row number column name</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                  <input
                    type="text"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                    placeholder="row_number"
                    value={options.columnName ?? 'row_number'}
                    onChange={(e) => setOptions({ ...options, columnName: e.target.value })}
                  />
                </Field>
              )}
{tool.action === 'UNPIVOT' && (
                <fieldset>
                  <legend className="mb-2 block text-sm font-bold text-slate-700">ID columns (keep fixed)</legend>
                  <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-xl p-3 bg-white scrollbar-thin">
                    {headers.map((h) => {
                      const activeIds = options.idColumns && options.idColumns.length > 0 ? options.idColumns : (headers[0] ? [headers[0]] : []);
                      return (
                        <label key={h} className="flex items-center p-3 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors">
                          <input
                            type="checkbox"
                            className="w-5 h-5 mr-3 rounded text-emerald-500 focus:ring-emerald-500 border-slate-300"
                            checked={activeIds.includes(h)}
                            onChange={(e) => {
                              const next = e.target.checked
                                ? (activeIds.includes(h) ? activeIds : [...activeIds, h])
                                : activeIds.filter((c) => c !== h);
                              setOptions({ ...options, idColumns: next });
                            }}
                          />
                          <span className="text-slate-700 font-medium">{h}</span>
                        </label>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-xs text-slate-500">All unselected columns will be unpivoted into “variable” and “value” columns.</p>
                </fieldset>
              )}
{tool.action === 'SORT' && (
                <div className="space-y-4">
                  <Field label={<>Sort by Column</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <div className="relative">
                      <select
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white appearance-none"
                        onChange={(e) => setOptions({ ...options, column: e.target.value })}
                        value={options.column || headers[0] || ''}
                      >
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" aria-hidden="true">▼</div>
                    </div>
                  </Field>
                  <div>
                    <p className="block text-sm font-bold text-slate-700 mb-2">Sort Order</p>
                    <div className="flex gap-4">
                      <label className={`flex-1 flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-emerald-300 ${options.order !== 'desc' ? 'border-emerald-500 bg-emerald-50/30' : 'border-slate-200'}`}>
                        <input type="radio" name="sortOrder" checked={options.order !== 'desc'} onChange={() => setOptions({ ...options, order: 'asc' })} className="mr-3 text-emerald-500" />
                        <span className="font-medium">Ascending (A→Z, 1→9)</span>
                      </label>
                      <label className={`flex-1 flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-emerald-300 ${options.order === 'desc' ? 'border-emerald-500 bg-emerald-50/30' : 'border-slate-200'}`}>
                        <input type="radio" name="sortOrder" checked={options.order === 'desc'} onChange={() => setOptions({ ...options, order: 'desc' })} className="mr-3 text-emerald-500" />
                        <span className="font-medium">Descending (Z→A, 9→1)</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}
{tool.action === 'FILTER' && (
                <div className="space-y-4">
                  <Field label={<>Filter Column</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <div className="relative">
                      <select
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white appearance-none"
                        onChange={(e) => setOptions({ ...options, column: e.target.value })}
                        value={options.column || headers[0] || ''}
                      >
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" aria-hidden="true">▼</div>
                    </div>
                  </Field>
                  <Field label={<>Condition</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <div className="relative">
                      <select
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white appearance-none"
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
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" aria-hidden="true">▼</div>
                    </div>
                  </Field>
                  {options.operator !== 'empty' && options.operator !== 'notempty' && (
                    <Field label={<>Value</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                      
                      <input
                        type="text"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                        placeholder="Filter value..."
                        value={options.value ?? ''} onChange={(e) => setOptions({ ...options, value: e.target.value })}
                      />
                    </Field>
                  )}
                </div>
              )}
{tool.action === 'SAMPLE' && (
                <Field label={<>Number of Rows to Sample</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                  
                  <input
                    type="number"
                    min="1"
                    max="100000"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                    placeholder="100"
                    value={options.sampleSize ?? ''}
                    onChange={(e) => {
                      const val = e.target.value === '' ? undefined : parseInt(e.target.value, 10);
                      setOptions({ ...options, sampleSize: Number.isNaN(val) ? undefined : val });
                    }}
                  />
                  <p className="text-xs text-slate-500 mt-2">Randomly selects this many rows from your data</p>
                </Field>
              )}
{tool.action === 'HEAD_TAIL' && (
                <div className="space-y-4">
                  <div>
                    <p className="block text-sm font-bold text-slate-700 mb-2">Mode</p>
                    <div className="flex gap-4">
                      <label className={`flex-1 flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-emerald-300 ${options.mode !== 'tail' ? 'border-emerald-500 bg-emerald-50/30' : 'border-slate-200'}`}>
                        <input type="radio" name="headTail" checked={options.mode !== 'tail'} onChange={() => setOptions({ ...options, mode: 'head' })} className="mr-3 text-emerald-500" />
                        <span className="font-medium">First N rows (Head)</span>
                      </label>
                      <label className={`flex-1 flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-emerald-300 ${options.mode === 'tail' ? 'border-emerald-500 bg-emerald-50/30' : 'border-slate-200'}`}>
                        <input type="radio" name="headTail" checked={options.mode === 'tail'} onChange={() => setOptions({ ...options, mode: 'tail' })} className="mr-3 text-emerald-500" />
                        <span className="font-medium">Last N rows (Tail)</span>
                      </label>
                    </div>
                  </div>
                  <Field label={<>Number of Rows</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <input
                      type="number"
                      min="1"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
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
                  <Field label={<>Row Field (Group By)</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <div className="relative">
                      <select className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white appearance-none" onChange={(e) => setOptions({ ...options, rowField: e.target.value })} value={options.rowField || ''}>
                        <option value="">Select column...</option>
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" aria-hidden="true">▼</div>
                    </div>
                  </Field>
                  <Field label={<>Column Field (Spread)</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <div className="relative">
                      <select className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white appearance-none" onChange={(e) => setOptions({ ...options, columnField: e.target.value })} value={options.columnField || ''}>
                        <option value="">Select column...</option>
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" aria-hidden="true">▼</div>
                    </div>
                  </Field>
                  <Field label={<>Value Field (Aggregate)</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <div className="relative">
                      <select className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white appearance-none" onChange={(e) => setOptions({ ...options, valueField: e.target.value })} value={options.valueField || ''}>
                        <option value="">Select column...</option>
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" aria-hidden="true">▼</div>
                    </div>
                  </Field>
                  <Field label={<>Aggregation Function</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <div className="relative">
                      <select className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white appearance-none" onChange={(e) => setOptions({ ...options, aggregation: e.target.value })} value={options.aggregation || 'sum'}>
                        <option value="sum">Sum</option>
                        <option value="avg">Average</option>
                        <option value="count">Count</option>
                        <option value="min">Minimum</option>
                        <option value="max">Maximum</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" aria-hidden="true">▼</div>
                    </div>
                  </Field>
                </div>
              )}
{tool.action === 'MOCK_DATA' && (
                <div className="space-y-4">
                  <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 mb-4">
                    <p className="text-blue-700 text-sm">📝 This tool generates data without needing an upload. Configure below and click Process.</p>
                  </div>
                  <Field label={<>Number of Rows</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <input type="number" min="1" max="10000" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none" placeholder="100" value={options.rows ?? ''} onChange={(e) => { const val = e.target.value === '' ? undefined : parseInt(e.target.value, 10); setOptions({ ...options, rows: Number.isNaN(val) ? undefined : val }); }} />
                    <p className="text-xs text-slate-500 mt-2">Maximum 10,000 rows</p>
                  </Field>
                </div>
              )}</>;
}
