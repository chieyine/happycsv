'use client';
import Field from './Field';
import { EncodingPreview, FindReplacePreview } from './Previews';
import type { OptionsProps } from './types';
export default function TransformOptions({ tool, options, setOptions, headers, secondaryHeaders, files, batchMode, setError }: OptionsProps) {
 return <>{tool.action === 'FIND_REPLACE' && (
                <div className="grid md:grid-cols-2 gap-6">
                  <Field label={<>Find Text</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                      placeholder="Text to find..."
                      value={options.findText ?? ''} onChange={(e) => setOptions({ ...options, findText: e.target.value })}
                    />
                  </Field>
                  <Field label={<>Replace With</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                      placeholder="Replacement text..."
                      value={options.replaceText ?? ''} onChange={(e) => setOptions({ ...options, replaceText: e.target.value })}
                    />
                  </Field>
                  <div className="md:col-span-2 bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Live Preview</h4>
                    <div className="font-mono text-xs text-slate-600 whitespace-pre-wrap bg-white p-3 rounded-lg border border-slate-200">
                      <FindReplacePreview file={files[0]} findText={options.findText || ''} replaceText={options.replaceText || ''} />
                    </div>
                  </div>
                </div>
              )}
{tool.action === 'CASE_CONVERT' && (
                <Field label={<>Convert To</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                  
                  <div className="relative">
                    <select
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white appearance-none"
                      onChange={(e) => setOptions({ ...options, caseType: e.target.value })}
                      value={options.caseType || 'title'}
                    >
                      <option value="title">Title Case (e.g. John Doe)</option>
                      <option value="upper">UPPERCASE (e.g. JOHN DOE)</option>
                      <option value="lower">lowercase (e.g. john doe)</option>
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" aria-hidden="true">▼</div>
                  </div>
                </Field>
              )}
{tool.action === 'FIX_ENCODING' && (
                 <Field label={<>Source Encoding</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                  
                  <div className="relative">
                    <select
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white appearance-none"
                      onChange={(e) => setOptions({ ...options, sourceEncoding: e.target.value })}
                      value={options.sourceEncoding || 'windows-1252'}
                    >
                      <option value="windows-1252">Windows-1252 (Western European)</option>
                      <option value="iso-8859-1">ISO-8859-1 (Latin-1)</option>
                      <option value="utf-16le">UTF-16LE</option>
                      <option value="macintosh">Macintosh</option>
                      <option value="shift-jis">Shift JIS (Japanese)</option>
                      <option value="euc-kr">EUC-KR (Korean)</option>
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" aria-hidden="true">▼</div>
                  </div>
                  <div className="mt-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Preview</h4>
                    <div className="font-mono text-xs text-slate-600 whitespace-pre-wrap bg-white p-3 rounded-lg border border-slate-200">
                      <EncodingPreview file={files[0]} encoding={options.sourceEncoding || 'windows-1252'} />
                    </div>
                  </div>
                </Field>
              )}
{tool.action === 'SMART_SPLIT' && (
                <Field label={<>Select Name Column</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                  
                  <div className="relative">
                    <select
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white appearance-none"
                      onChange={(e) => setOptions({ ...options, columnToSplit: e.target.value })}
                      value={options.columnToSplit || ''}
                    >
                      <option value="" disabled>Select a column</option>
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" aria-hidden="true">▼</div>
                  </div>
                </Field>
              )}
{tool.action === 'FUZZY_DEDUPE' && (
                <div className="space-y-6">
                  <Field label={<>Column to Compare</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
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
                    <p className="text-xs text-slate-500 mt-2">
                      Values in this column will be compared for similarity
                    </p>
                  </Field>

                  <Field label={<>
                      Similarity Threshold: {Math.round((options.threshold || 0.8) * 100)}%
                    </>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <input
                      type="range"
                      min="0.5"
                      max="0.99"
                      step="0.01"
                      value={options.threshold || 0.8}
                      onChange={(e) => setOptions({ ...options, threshold: parseFloat(e.target.value) })}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                    <div className="flex justify-between text-xs text-slate-500 mt-1">
                      <span>50% (Loose)</span>
                      <span>80% (Recommended)</span>
                      <span>99% (Strict)</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-3">
                      Higher threshold = more exact matches. Lower = catches more typos but might have false positives.
                    </p>
                  </Field>
                </div>
              )}
{tool.action === 'REGEX_REPLACE' && (
                <div className="space-y-4">
                  <Field label={<>Regex Pattern</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all font-mono"
                      placeholder="e.g. \d{3}-\d{4}"
                      value={options.pattern ?? ''} onChange={(e) => setOptions({ ...options, pattern: e.target.value })}
                    />
                  </Field>
                  <Field label={<>Replacement</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                      placeholder="Replacement text..."
                      value={options.replacement ?? ''} onChange={(e) => setOptions({ ...options, replacement: e.target.value })}
                    />
                  </Field>
                  <Field label={<>Flags</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <div className="relative">
                      <select className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white appearance-none" onChange={(e) => setOptions({ ...options, flags: e.target.value })} value={options.flags || 'g'}>
                        <option value="g">Global (g) - Replace all</option>
                        <option value="gi">Global + Case Insensitive (gi)</option>
                        <option value="gm">Global + Multiline (gm)</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" aria-hidden="true">▼</div>
                    </div>
                  </Field>
                </div>
              )}
{tool.action === 'CALCULATE' && (
                <div className="space-y-4">
                  <Field label={<>New Column Name</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                      placeholder="calculated"
                      value={options.newColumnName ?? 'calculated'}
                      onChange={(e) => setOptions({ ...options, newColumnName: e.target.value })}
                    />
                  </Field>
                  <Field label={<>Formula</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all font-mono"
                      placeholder="[Price] * [Quantity]"
                      value={options.formula ?? ''} onChange={(e) => setOptions({ ...options, formula: e.target.value })}
                    />
                    <p className="text-xs text-slate-500 mt-2">Use [ColumnName] to reference columns. Supports +, −, ×, ÷, and parentheses.</p>
                  </Field>
                </div>
              )}</>;
}
