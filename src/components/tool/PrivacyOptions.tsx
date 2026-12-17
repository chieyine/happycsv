'use client';
import Field from './Field';
import type { OptionsProps } from './types';
export default function PrivacyOptions({ tool, options, setOptions, headers }: OptionsProps) {
 return <>{(tool.action === 'ANONYMIZE' || tool.action === 'HASH_DATA') && (
                <div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-ink">
                      Select columns
                      {(!options.columns || options.columns.length === 0) && (
                        <span className="text-red-700 text-xs ml-2">(At least one column required)</span>
                      )}
                    </p>
                    {headers.length > 0 && (
                      <div className="flex items-center gap-3 text-sm font-medium">
                        <button type="button" onClick={() => setOptions({ ...options, columns: [...headers] })} className="text-accent hover:underline">Select all</button>
                        <span className="text-muted" aria-hidden="true">·</span>
                        <button type="button" onClick={() => setOptions({ ...options, columns: [] })} className="text-muted hover:text-ink hover:underline">Clear</button>
                      </div>
                    )}
                  </div>
                  <div className="opt-list">
                    {headers.length === 0 ? (
                      <p className="p-3.5 text-sm text-muted">Reading column headers from the uploaded file…</p>
                    ) : headers.map(h => (
                      <label key={h} className="opt-list-row">
                        <input
                          type="checkbox"
                          className="opt-box !mt-0"
                          checked={(options.columns || []).includes(h)}
                          onChange={(e) => {
                            const current = options.columns || [];
                            if (e.target.checked) setOptions({ ...options, columns: [...current, h] });
                            else setOptions({ ...options, columns: current.filter((c: string) => c !== h) });
                          }}
                        />
                        <span className="min-w-0 truncate">{h}</span>
                      </label>
                    ))}
                  </div>
                  {(!options.columns || options.columns.length === 0) && (
                    <p className="text-sm text-red-700 mt-2">Please select at least one column to proceed.</p>
                  )}
                  {tool.action === 'HASH_DATA' && (
                    <Field className="mt-6" label={<>Algorithm</>} labelClassName="opt-label">
                      
                      <div className="relative">
                        <select
                          className="opt-input"
                          onChange={(e) => setOptions({ ...options, algo: e.target.value })}
                          value={options.algo || 'SHA-256'}
                        >
                          <option value="SHA-256">SHA-256 (Recommended)</option>
                          <option value="SHA-1">SHA-1</option>
                          <option value="SHA-384">SHA-384</option>
                          <option value="SHA-512">SHA-512</option>
                        </select>
                      </div>
                    </Field>
                  )}
                </div>
              )}
{(tool.action === 'ENCRYPT' || tool.action === 'DECRYPT') && (
                <Field label={<>Password</>} labelClassName="opt-label">
                  
                  <input
                    type="password"
                    autoComplete="off"
                    className="opt-input"
                    placeholder={tool.action === 'ENCRYPT' ? 'Enter a strong password (8+ characters)...' : 'Enter the encryption password...'}
                    value={options.password ?? ''} onChange={(e) => setOptions({ ...options, password: e.target.value })}
                  />
                  <p className="opt-help">
                    {tool.action === 'ENCRYPT'
                      ? '⚠️ Remember this password! It cannot be recovered.'
                      : 'Enter the password that was used when encrypting this file.'}
                  </p>
                </Field>
              )}</>;
}
