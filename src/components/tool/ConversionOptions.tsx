'use client';
import { detectContactMapping, findHeaderByAliases, VCARD_FIELDS, type VCardMapping } from '@/lib/contact-mapping';
import Field from './Field';
import { ContactPreview, MappingPreview } from './Previews';
import type { OptionsProps } from './types';
export default function ConversionOptions({ tool, options, setOptions, headers, secondaryHeaders, files, batchMode, setError }: OptionsProps) {
 return <>
 {tool.action === 'SQL_TO_CSV' && (
   <Field label="SQL dialect" labelClassName="block text-sm font-bold text-slate-700 mb-2">
     <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500" value={options.dialect || 'ansi'} onChange={event => setOptions({ ...options, dialect: event.target.value })}>
       <option value="ansi">Standard SQL (ANSI)</option>
       <option value="mysql">MySQL backslash escapes</option>
       <option value="sqlite">SQLite</option>
       <option value="postgres">PostgreSQL</option>
     </select>
   </Field>
 )}{tool.action === 'EXCEL_TO_CSV' && (
                <div className="space-y-6">
                  <Field label={<>
                      Select Sheet
                    </>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <div className="relative">
                      <select
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white appearance-none"
                        onChange={(e) => setOptions({ ...options, selectedSheet: e.target.value })}
                        value={options.selectedSheet || ''}
                      >
                        <option value="">First sheet in each workbook</option>
                        {(options.sheetNames || []).map((name: string) => (
                          <option key={name} value={name}>{name}</option>
                        ))}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" aria-hidden="true">▼</div>
                    </div>
                    <p className="text-xs text-slate-500 mt-2">
                      {(options.sheetNames || []).length} sheet(s) found in this workbook
                    </p>
                  </Field>

                  <div>
                    <p className="block text-sm font-bold text-slate-700 mb-3">
                      Conversion Mode
                    </p>
                    <div className="space-y-3">
                      <label className={`flex items-start p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-emerald-300 hover:bg-emerald-50/30 ${options.mode === 'single' ? 'border-emerald-500 bg-emerald-50/30' : 'border-slate-200'}`}>
                        <input
                          type="radio"
                          name="excelMode"
                          value="single"
                          checked={options.mode === 'single'}
                          onChange={(e) => setOptions({ ...options, mode: 'single' })}
                          className="mt-0.5 mr-3 text-emerald-500 focus:ring-emerald-500"
                        />
                        <div className="flex-1">
                          <div className="font-semibold text-slate-800">Convert Selected Sheet Only</div>
                          <div className="text-sm text-slate-500 mt-1">Export only the sheet selected above as a CSV file</div>
                        </div>
                      </label>

                      <label className={`flex items-start p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-emerald-300 hover:bg-emerald-50/30 ${options.mode === 'all' ? 'border-emerald-500 bg-emerald-50/30' : 'border-slate-200'}`}>
                        <input
                          type="radio"
                          name="excelMode"
                          value="all"
                          checked={options.mode === 'all'}
                          onChange={(e) => setOptions({ ...options, mode: 'all' })}
                          className="mt-0.5 mr-3 text-emerald-500 focus:ring-emerald-500"
                        />
                        <div className="flex-1">
                          <div className="font-semibold text-slate-800">Convert All Sheets (ZIP)</div>
                          <div className="text-sm text-slate-500 mt-1">Export each sheet as a separate CSV file, packaged in a ZIP</div>
                        </div>
                      </label>

                      <label className={`flex items-start p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-emerald-300 hover:bg-emerald-50/30 ${options.mode === 'merge' ? 'border-emerald-500 bg-emerald-50/30' : 'border-slate-200'}`}>
                        <input
                          type="radio"
                          name="excelMode"
                          value="merge"
                          checked={options.mode === 'merge'}
                          onChange={(e) => setOptions({ ...options, mode: 'merge' })}
                          className="mt-0.5 mr-3 text-emerald-500 focus:ring-emerald-500"
                        />
                        <div className="flex-1">
                          <div className="font-semibold text-slate-800">Merge All Sheets</div>
                          <div className="text-sm text-slate-500 mt-1">Combine all sheets into a single CSV file (adds _SHEET column)</div>
                        </div>
                      </label>
                    </div>
                  </div>

                  <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(options.includeBom)}
                      onChange={(e) => setOptions({ ...options, includeBom: e.target.checked })}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="text-sm text-slate-700">
                      <span className="font-semibold text-slate-800 block">Add UTF-8 BOM for Windows Excel</span>
                      <span className="text-xs text-slate-500">Recommended if you will double-click the CSV in Windows Excel and have accented, Chinese, or symbol characters.</span>
                    </span>
                  </label>
                </div>
              )}
{tool.action === 'CSV_TO_EXCEL' && (
                <div className="space-y-5">
                  <div className="grid gap-5 md:grid-cols-2">
                    <Field label={<>CSV source encoding</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                      <select
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500"
                        value={options.sourceEncoding || 'utf-8'}
                        onChange={(e) => setOptions({ ...options, sourceEncoding: e.target.value })}
                      >
                        <option value="utf-8">UTF-8 (Default)</option>
                        <option value="gb18030">GB18030 / GBK (Chinese)</option>
                        <option value="windows-1252">Windows-1252 (Western European)</option>
                        <option value="iso-8859-1">ISO-8859-1 (Latin-1)</option>
                        <option value="shift-jis">Shift JIS (Japanese)</option>
                        <option value="euc-kr">EUC-KR (Korean)</option>
                        <option value="utf-16le">UTF-16LE</option>
                      </select>
                    </Field>
                    <Field label={<>Worksheet name</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                      <input
                        type="text"
                        maxLength={31}
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500"
                        placeholder="Sheet1"
                        value={options.sheetName ?? 'Sheet1'}
                        onChange={(e) => setOptions({ ...options, sheetName: e.target.value })}
                      />
                    </Field>
                  </div>
                  <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={options.autoFitColumns !== false}
                      onChange={(e) => setOptions({ ...options, autoFitColumns: e.target.checked })}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="text-sm text-slate-700">
                      <span className="font-semibold text-slate-800 block">Auto-fit column widths</span>
                      <span className="text-xs text-slate-500">Sizes columns to fit your headers and cell values so Excel opens without clipped text.</span>
                    </span>
                  </label>
                </div>
              )}
{tool.action === 'JSON_TO_CSV' && (
                <Field label={<>Arrays inside JSON</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                  
                  <select
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white appearance-none"
                    value={options.arrayHandling || 'stringify'}
                    onChange={(e) => setOptions({ ...options, arrayHandling: e.target.value })}
                  >
                    <option value="stringify">Keep as JSON text in one cell</option>
                    <option value="explode">Explode into one row per item</option>
                    <option value="first">Keep only the first item</option>
                  </select>
                  <p className="text-xs text-slate-500 mt-2">
                    Explode duplicates the parent row for each array element and adds an “_index” column.
                  </p>
                </Field>
              )}
{tool.action === 'CSV_TO_SQL' && (
                <div className="space-y-4">
                  <Field label={<>Table Name</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                      placeholder="e.g. users"
                      value={options.tableName ?? 'my_table'}
                      onChange={(e) => setOptions({ ...options, tableName: e.target.value })}
                    />
                  </Field>
                  <Field label={<>SQL dialect</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-emerald-500" value={options.dialect || 'ansi'} onChange={(e) => setOptions({ ...options, dialect: e.target.value })}>
                      <option value="ansi">ANSI / PostgreSQL-style</option>
                      <option value="postgres">PostgreSQL</option>
                      <option value="mysql">MySQL</option>
                      <option value="sqlite">SQLite</option>
                    </select>
                  </Field>
                </div>
              )}
{tool.action === 'CSV_TO_GEOJSON' && (
                <div className="grid gap-5 md:grid-cols-2">
                  <Field label={<>Latitude column</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500" value={options.latitudeColumn || ''} onChange={(e) => setOptions({ ...options, latitudeColumn: e.target.value })}>
                      <option value="">Auto-detect</option>{headers.map((header) => <option key={header} value={header}>{header}</option>)}
                    </select>
                  </Field>
                  <Field label={<>Longitude column</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500" value={options.longitudeColumn || ''} onChange={(e) => setOptions({ ...options, longitudeColumn: e.target.value })}>
                      <option value="">Auto-detect</option>{headers.map((header) => <option key={header} value={header}>{header}</option>)}
                    </select>
                  </Field>
                  {files[0] && (
                    <div className="md:col-span-2">
                      <MappingPreview file={files[0]} fields={[{ label: 'Latitude', column: options.latitudeColumn || findHeaderByAliases(headers, ['lat', 'latitude', 'y']) }, { label: 'Longitude', column: options.longitudeColumn || findHeaderByAliases(headers, ['lon', 'lng', 'longitude', 'x']) }]} />
                    </div>
                  )}
                </div>
              )}
{tool.action === 'CSV_TO_VCF' && (
                <div className="space-y-5">
                  <div className="grid gap-5 md:grid-cols-2">
                    <Field label={<>vCard version</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                      
                      <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-indigo-500 focus:ring-indigo-500" value={options.vcardVersion || '3.0'} onChange={(e) => setOptions({ ...options, vcardVersion: e.target.value })}>
                        <option value="3.0">vCard 3.0: widest device support</option>
                        <option value="4.0">vCard 4.0: modern standard</option>
                      </select>
                    </Field>
                    <Field label={<>Phone type</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                      
                      <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-indigo-500 focus:ring-indigo-500" value={options.phoneType || 'CELL'} onChange={(e) => setOptions({ ...options, phoneType: e.target.value })}>
                        <option value="CELL">Mobile / cell</option>
                        <option value="WORK">Work</option>
                        <option value="HOME">Home</option>
                        <option value="VOICE">Voice / other</option>
                      </select>
                    </Field>
                  </div>
                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div><p className="block text-sm font-bold text-slate-700">Map your CSV columns</p><p className="mt-1 text-xs text-slate-500">We detected likely fields. Confirm or change them before exporting contacts.</p></div>
                      <button type="button" className="text-xs font-semibold text-indigo-700 hover:underline" onClick={() => setOptions({ ...options, contactMapping: detectContactMapping(headers) })}>Reset automatic mapping</button>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                      {VCARD_FIELDS.map(([field, label]) => (
                        <Field key={field} label={<>{label}</>} labelClassName="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                          
                          <select className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-indigo-500" value={options.contactMapping?.[field] ?? detectContactMapping(headers)[field] ?? ''} onChange={(e) => setOptions({ ...options, contactMapping: { ...(options.contactMapping || detectContactMapping(headers)), [field]: e.target.value } })}>
                            <option value="">Not mapped</option>
                            {headers.map((header) => <option key={header} value={header}>{header}</option>)}
                          </select>
                        </Field>
                      ))}
                    </div>
                  </div>
                  {files[0] && <ContactPreview file={files[0]} mapping={(options.contactMapping || detectContactMapping(headers)) as VCardMapping} version={options.vcardVersion || '3.0'} phoneType={options.phoneType || 'CELL'} />}
                </div>
              )}
{tool.action === 'CSV_TO_ICS' && (
                <div className="grid gap-5 md:grid-cols-2">
                  {([
                    ['summaryColumn', 'Event title', 'summary'],
                    ['startColumn', 'Start/date column', 'start'],
                    ['endColumn', 'End column (optional)', 'end'],
                    ['descriptionColumn', 'Description (optional)', 'description'],
                    ['locationColumn', 'Location (optional)', 'location'],
                  ] as const).map(([key, label, placeholder]) => (
                    <Field key={key} label={<>{label}</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                      
                      <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500" value={options[key] || ''} onChange={(e) => setOptions({ ...options, [key]: e.target.value })}>
                        <option value="">Auto-detect {placeholder}</option>{headers.map((header) => <option key={header} value={header}>{header}</option>)}
                      </select>
                    </Field>
                  ))}
                  {files[0] && (
                    <div className="md:col-span-2">
                      <MappingPreview file={files[0]} fields={[{ label: 'Title', column: options.summaryColumn || findHeaderByAliases(headers, ['summary', 'subject', 'title', 'event']) || headers[0] || '' }, { label: 'Start', column: options.startColumn || findHeaderByAliases(headers, ['start', 'startdate', 'startdatetime', 'date']) || '' }, { label: 'End', column: options.endColumn || findHeaderByAliases(headers, ['end', 'enddate', 'enddatetime']) }, { label: 'Location', column: options.locationColumn || findHeaderByAliases(headers, ['location', 'venue', 'place']) }]} />
                    </div>
                  )}
                </div>
              )}
{tool.action === 'CSV_TO_SQLITE' && (
                <Field label={<>SQLite table name</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                  
                  <input type="text" value={options.tableName ?? 'data'} className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500" onChange={(e) => setOptions({ ...options, tableName: e.target.value })} />
                  <p className="mt-2 text-xs text-slate-500">The download is a safe SQLite schema and INSERT script that you can run with sqlite3 or import into a local database.</p>
                </Field>
              )}
{tool.action === 'CSV_REDELIMITER' && (
                <div className="grid gap-5 md:grid-cols-2">
                  <Field label={<>Input delimiter</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-emerald-500" value={options.inputDelimiter || 'auto'} onChange={(e) => setOptions({ ...options, inputDelimiter: e.target.value })}>
                      <option value="auto">Auto-detect</option>
                      <option value=",">Comma (,)</option>
                      <option value={"\t"}>Tab</option>
                      <option value=";">Semicolon (;)</option>
                      <option value="|">Pipe (|)</option>
                    </select>
                  </Field>
                  <Field label={<>Output delimiter</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-emerald-500" value={options.outputDelimiter || ','} onChange={(e) => setOptions({ ...options, outputDelimiter: e.target.value })}>
                      <option value=",">Comma (,)</option>
                      <option value={"\t"}>Tab</option>
                      <option value=";">Semicolon (;)</option>
                      <option value="|">Pipe (|)</option>
                    </select>
                  </Field>
                </div>
              )}
{(tool.action === 'SQL_CREATE_TABLE' || tool.action === 'SQL_UPDATE' || tool.action === 'SQL_DELETE') && (
                <div className="space-y-4">
                  <Field label={<>Table Name</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                      placeholder="my_table"
                      value={options.tableName ?? 'my_table'}
                      onChange={(e) => setOptions({ ...options, tableName: e.target.value })}
                    />
                  </Field>
                  <Field label={<>SQL dialect</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-emerald-500" value={options.dialect || 'ansi'} onChange={(e) => setOptions({ ...options, dialect: e.target.value })}>
                      <option value="ansi">ANSI / PostgreSQL-style</option>
                      <option value="postgres">PostgreSQL</option>
                      <option value="mysql">MySQL</option>
                      <option value="sqlite">SQLite</option>
                    </select>
                  </Field>
                  {(tool.action === 'SQL_UPDATE' || tool.action === 'SQL_DELETE') && (
                    <Field label={<>Key Column (for WHERE clause)</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                      
                      <div className="relative">
                        <select className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white appearance-none" onChange={(e) => setOptions({ ...options, keyColumn: e.target.value })} value={options.keyColumn || headers[0] || ''}>
                          {headers.map(h => <option key={h} value={h}>{h}</option>)}
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" aria-hidden="true">▼</div>
                      </div>
                    </Field>
                  )}
                </div>
              )}
{tool.action === 'UNIX_TIMESTAMP' && (
                <div className="space-y-4">
                  <Field label={<>Column</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <div className="relative">
                      <select className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white appearance-none" onChange={(e) => setOptions({ ...options, column: e.target.value })} value={options.column || headers[0] || ''}>
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" aria-hidden="true">▼</div>
                    </div>
                  </Field>
                  <div>
                    <p className="block text-sm font-bold text-slate-700 mb-2">Direction</p>
                    <div className="flex gap-4">
                      <label className={`flex-1 flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-emerald-300 ${options.direction !== 'to_unix' ? 'border-emerald-500 bg-emerald-50/30' : 'border-slate-200'}`}>
                        <input type="radio" name="tsDir" checked={options.direction !== 'to_unix'} onChange={() => setOptions({ ...options, direction: 'from_unix' })} className="mr-3 text-emerald-500" />
                        <span className="font-medium">Unix → Date</span>
                      </label>
                      <label className={`flex-1 flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-emerald-300 ${options.direction === 'to_unix' ? 'border-emerald-500 bg-emerald-50/30' : 'border-slate-200'}`}>
                        <input type="radio" name="tsDir" checked={options.direction === 'to_unix'} onChange={() => setOptions({ ...options, direction: 'to_unix' })} className="mr-3 text-emerald-500" />
                        <span className="font-medium">Date → Unix</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}
{(tool.action === 'FREQUENCY' || tool.action === 'OUTLIERS' || tool.action === 'SLUGIFY' || tool.action === 'NUMBER_FORMAT') && (
                <div className="space-y-4">
                  <Field label={<>Select Column</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    <div className="relative">
                      <select className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white appearance-none" onChange={(e) => setOptions({ ...options, column: e.target.value })} value={options.column || headers[0] || ''}>
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" aria-hidden="true">▼</div>
                    </div>
                  </Field>
                  {tool.action === 'OUTLIERS' && (
                    <Field label={<>Detection method</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                      <div className="relative">
                        <select className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white appearance-none" onChange={(e) => setOptions({ ...options, method: e.target.value })} value={options.method || 'iqr'}>
                          <option value="iqr">IQR (1.5× interquartile range)</option>
                          <option value="zscore">Z-score (|z| &gt; 3)</option>
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" aria-hidden="true">▼</div>
                      </div>
                    </Field>
                  )}
                  {tool.action === 'NUMBER_FORMAT' && (
                    <div className="grid grid-cols-2 gap-4">
                      <Field label={<>Locale</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                        <select className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white" onChange={(e) => setOptions({ ...options, locale: e.target.value })} value={options.locale || 'en-US'}>
                          <option value="en-US">English (US — 1,234.56)</option>
                          <option value="en-GB">English (UK — 1,234.56)</option>
                          <option value="de-DE">German (DE — 1.234,56)</option>
                          <option value="fr-FR">French (FR — 1 234,56)</option>
                          <option value="es-ES">Spanish (ES — 1.234,56)</option>
                          <option value="ja-JP">Japanese (JP — 1,234.56)</option>
                        </select>
                      </Field>
                      <Field label={<>Decimal places</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                        <input
                          type="number"
                          min="0"
                          max="20"
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none"
                          value={options.decimals ?? ''}
                          onChange={(e) => {
                            const val = e.target.value === '' ? undefined : parseInt(e.target.value, 10);
                            setOptions({ ...options, decimals: Number.isNaN(val) ? undefined : val });
                          }}
                        />
                      </Field>
                    </div>
                  )}
                </div>
              )}
{tool.action === 'CURRENCY_CONVERT' && (
                <div className="space-y-4">
                  <Field label={<>Amount Column</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <div className="relative">
                      <select className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white appearance-none" onChange={(e) => setOptions({ ...options, column: e.target.value })} value={options.column || headers[0] || ''}>
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" aria-hidden="true">▼</div>
                    </div>
                  </Field>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label={<>From Currency</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                      
                      <input type="text" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none" placeholder="USD" value={options.fromCurrency ?? 'USD'} onChange={(e) => setOptions({ ...options, fromCurrency: e.target.value })} />
                    </Field>
                    <Field label={<>To Currency</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                      
                      <input type="text" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none" placeholder="EUR" value={options.toCurrency ?? 'EUR'} onChange={(e) => setOptions({ ...options, toCurrency: e.target.value })} />
                    </Field>
                  </div>
                  <Field label={<>Exchange Rate</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <input type="number" step="0.0001" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none" placeholder="0.85" value={options.rate ?? ''} onChange={(e) => { const parsed = parseFloat(e.target.value); setOptions({ ...options, rate: Number.isFinite(parsed) ? parsed : undefined }); }} />
                    <p className="text-xs text-slate-500 mt-2">Enter the rate (e.g., 0.85 means 1 USD = 0.85 EUR)</p>
                  </Field>
                </div>
              )}
{tool.action === 'UNIT_CONVERT' && (
                <div className="space-y-4">
                  <Field label={<>Value Column</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <div className="relative">
                      <select className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white appearance-none" onChange={(e) => setOptions({ ...options, column: e.target.value })} value={options.column || headers[0] || ''}>
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" aria-hidden="true">▼</div>
                    </div>
                  </Field>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label={<>From Unit</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                      
                      <input type="text" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none" placeholder="km" value={options.fromUnit ?? 'km'} onChange={(e) => setOptions({ ...options, fromUnit: e.target.value })} />
                    </Field>
                    <Field label={<>To Unit</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                      
                      <input type="text" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none" placeholder="miles" value={options.toUnit ?? 'miles'} onChange={(e) => setOptions({ ...options, toUnit: e.target.value })} />
                    </Field>
                  </div>
                  <Field label={<>Conversion Factor</>} labelClassName="block text-sm font-bold text-slate-700 mb-2">
                    
                    <input type="number" step="0.000001" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none" placeholder="0.621371" value={options.factor ?? ''} onChange={(e) => { const parsed = parseFloat(e.target.value); setOptions({ ...options, factor: Number.isFinite(parsed) ? parsed : undefined }); }} />
                    <p className="text-xs text-slate-500 mt-2">Multiply by this factor (e.g., 0.621371 for km→miles)</p>
                  </Field>
                </div>
              )}</>;
}
