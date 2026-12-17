'use client';
import Field from './Field';
import { EncodingPreview, FindReplacePreview } from './Previews';
import type { OptionsProps } from './types';
export default function TransformOptions({ tool, options, setOptions, headers, secondaryHeaders, files, batchMode, setError }: OptionsProps) {
 return <>{tool.action === 'FIND_REPLACE' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Field label={<>Find text</>} labelClassName="opt-label">
                    
                    <input
                      type="text"
                      className="opt-input"
                      placeholder="Text to find..."
                      value={options.findText ?? ''} onChange={(e) => setOptions({ ...options, findText: e.target.value })}
                    />
                  </Field>
                  <Field label={<>Replace with</>} labelClassName="opt-label">
                    
                    <input
                      type="text"
                      className="opt-input"
                      placeholder="Replacement text..."
                      value={options.replaceText ?? ''} onChange={(e) => setOptions({ ...options, replaceText: e.target.value })}
                    />
                  </Field>
                  <div className="md:col-span-2 opt-panel">
                    <h4 className="opt-panel-title">Live preview</h4>
                    <div className="opt-code">
                      <FindReplacePreview file={files[0]} findText={options.findText || ''} replaceText={options.replaceText || ''} />
                    </div>
                  </div>
                </div>
              )}
{tool.action === 'CASE_CONVERT' && (
                <Field label={<>Convert to</>} labelClassName="opt-label">
                  
                  <div className="relative">
                    <select
                      className="opt-input"
                      onChange={(e) => setOptions({ ...options, caseType: e.target.value })}
                      value={options.caseType || 'title'}
                    >
                      <option value="title">Title Case (e.g. John Doe)</option>
                      <option value="upper">UPPERCASE (e.g. JOHN DOE)</option>
                      <option value="lower">lowercase (e.g. john doe)</option>
                    </select>
                  </div>
                </Field>
              )}
{tool.action === 'FIX_ENCODING' && (
                 <Field label={<>Source encoding</>} labelClassName="opt-label">
                  
                  <div className="relative">
                    <select
                      className="opt-input"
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
                  </div>
                  <div className="mt-4 opt-panel">
                    <h4 className="opt-panel-title">Preview</h4>
                    <div className="opt-code">
                      <EncodingPreview file={files[0]} encoding={options.sourceEncoding || 'windows-1252'} />
                    </div>
                  </div>
                </Field>
              )}
{tool.action === 'SMART_SPLIT' && (
                <Field label={<>Select name column</>} labelClassName="opt-label">
                  
                  <div className="relative">
                    <select
                      className="opt-input"
                      onChange={(e) => setOptions({ ...options, columnToSplit: e.target.value })}
                      value={options.columnToSplit || ''}
                    >
                      <option value="" disabled>Select a column</option>
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>
                </Field>
              )}
{tool.action === 'FUZZY_DEDUPE' && (
                <div className="space-y-6">
                  <Field label={<>Column to compare</>} labelClassName="opt-label">
                    
                    <div className="relative">
                      <select
                        className="opt-input"
                        onChange={(e) => setOptions({ ...options, column: e.target.value })}
                        value={options.column || headers[0] || ''}
                      >
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                    </div>
                    <p className="opt-help">
                      Values in this column will be compared for similarity
                    </p>
                  </Field>

                  <Field label={<>
                      Similarity Threshold: {Math.round((options.threshold || 0.8) * 100)}%
                    </>} labelClassName="opt-label">
                    
                    <input
                      type="range"
                      min="0.5"
                      max="0.99"
                      step="0.01"
                      value={options.threshold || 0.8}
                      onChange={(e) => setOptions({ ...options, threshold: parseFloat(e.target.value) })}
                      className="w-full cursor-pointer"
                    />
                    <div className="mt-1 flex justify-between text-[13px] text-muted">
                      <span>50% (Loose)</span>
                      <span>80% (Recommended)</span>
                      <span>99% (Strict)</span>
                    </div>
                    <p className="opt-help">
                      Higher threshold = more exact matches. Lower = catches more typos but might have false positives.
                    </p>
                  </Field>
                </div>
              )}
{tool.action === 'REGEX_REPLACE' && (
                <div className="space-y-4">
                  <Field label={<>Regex pattern</>} labelClassName="opt-label">
                    
                    <input
                      type="text"
                      className="opt-input font-mono"
                      placeholder="e.g. \d{3}-\d{4}"
                      value={options.pattern ?? ''} onChange={(e) => setOptions({ ...options, pattern: e.target.value })}
                    />
                  </Field>
                  <Field label={<>Replacement</>} labelClassName="opt-label">
                    
                    <input
                      type="text"
                      className="opt-input"
                      placeholder="Replacement text..."
                      value={options.replacement ?? ''} onChange={(e) => setOptions({ ...options, replacement: e.target.value })}
                    />
                  </Field>
                  <Field label={<>Flags</>} labelClassName="opt-label">
                    
                    <div className="relative">
                      <select className="opt-input" onChange={(e) => setOptions({ ...options, flags: e.target.value })} value={options.flags || 'g'}>
                        <option value="g">Global (g) - Replace all</option>
                        <option value="gi">Global + Case Insensitive (gi)</option>
                        <option value="gm">Global + Multiline (gm)</option>
                      </select>
                    </div>
                  </Field>
                </div>
              )}
{tool.action === 'CALCULATE' && (
                <div className="space-y-4">
                  <Field label={<>New column name</>} labelClassName="opt-label">
                    
                    <input
                      type="text"
                      className="opt-input"
                      placeholder="calculated"
                      value={options.newColumnName ?? 'calculated'}
                      onChange={(e) => setOptions({ ...options, newColumnName: e.target.value })}
                    />
                  </Field>
                  <Field label={<>Formula</>} labelClassName="opt-label">
                    
                    <input
                      type="text"
                      className="opt-input font-mono"
                      placeholder="[Price] * [Quantity]"
                      value={options.formula ?? ''} onChange={(e) => setOptions({ ...options, formula: e.target.value })}
                    />
                    <p className="opt-help">Use [ColumnName] to reference columns. Supports +, −, ×, ÷, and parentheses.</p>
                  </Field>
                </div>
              )}</>;
}
