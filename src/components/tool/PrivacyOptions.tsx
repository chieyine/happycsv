'use client';
import Field from './Field';
import type { OptionsProps } from './types';
export default function PrivacyOptions({ tool, options, setOptions, headers }: OptionsProps) {
 return <>{(tool.action === 'ANONYMIZE' || tool.action === 'HASH_DATA') && (
                <div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-slate-700">
                      Select Columns
                      {(!options.columns || options.columns.length === 0) && (
                        <span className="text-red-700 text-xs ml-2">(At least one column required)</span>
                      )}
                    </p>
                    {headers.length > 0 && (
                      <div className="flex items-center gap-2 text-xs font-semibold">
                        <button type="button" onClick={() => setOptions({ ...options, columns: [...headers] })} className="text-emerald-700 hover:underline">Select all</button>
                        <span className="text-slate-300">·</span>
                        <button type="button" onClick={() => setOptions({ ...options, columns: [] })} className="text-slate-500 hover:underline">Clear</button>
                      </div>
                    )}
                  </div>
                  <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-xl p-3 bg-white scrollbar-thin">
                    {headers.length === 0 ? (
                      <p className="p-2 text-sm text-slate-500">Reading column headers from the uploaded file…</p>
                    ) : headers.map(h => (
                      <label key={h} className="flex items-center p-3 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors">
                        <input
                          type="checkbox"
                          className="w-5 h-5 mr-3 rounded text-emerald-500 focus:ring-emerald-500 border-slate-300"
                          checked={(options.columns || []).includes(h)}
                          onChange={(e) => {
                            const current = options.columns || [];
                            if (e.target.checked) setOptions({ ...options, columns: [...current, h] });
                            else setOptions({ ...options, columns: current.filter((c: string) => c !== h) });
                          }}
                        />
                        <span className="text-slate-700 font-medium">{h}</span>
                      </label>
                    ))}
                  </div>
                  {(!options.columns || options.columns.length === 0) && (
                    <p className="text-sm text-red-700 mt-2">Please select at least one column to proceed.</p>
                  )}
                  {tool.action === 'HASH_DATA' && (
                    <Field className="mt-6" label={<>Algorithm</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                      
                      <div className="relative">
                        <select
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white appearance-none"
                          onChange={(e) => setOptions({ ...options, algo: e.target.value })}
                          value={options.algo || 'SHA-256'}
                        >
                          <option value="SHA-256">SHA-256 (Recommended)</option>
                          <option value="SHA-1">SHA-1</option>
                          <option value="SHA-384">SHA-384</option>
                          <option value="SHA-512">SHA-512</option>
                        </select>
                         <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" aria-hidden="true">▼</div>
                      </div>
                    </Field>
                  )}
                </div>
              )}
{(tool.action === 'ENCRYPT' || tool.action === 'DECRYPT') && (
                <Field label={<>Password</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                  
                  <input
                    type="password"
                    autoComplete="off"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                    placeholder={tool.action === 'ENCRYPT' ? 'Enter a strong password (8+ characters)...' : 'Enter the encryption password...'}
                    value={options.password ?? ''} onChange={(e) => setOptions({ ...options, password: e.target.value })}
                  />
                  <p className="text-xs text-slate-500 mt-2">
                    {tool.action === 'ENCRYPT'
                      ? '⚠️ Remember this password! It cannot be recovered.'
                      : 'Enter the password that was used when encrypting this file.'}
                  </p>
                </Field>
              )}</>;
}
