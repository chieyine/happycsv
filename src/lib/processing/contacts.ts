import { normalizeContactHeader, VCARD_ALIASES } from '@/lib/contact-mapping';
import { safeUnparse } from '@/lib/export-safety';
import { flattenJson } from '@/lib/json-flatten';
import type { Row } from '@/lib/tools/types';
import { calendarDate, foldContentLine } from './calendar';
import { parseIcs, parseVCard } from './contact-imports';
import type { ProcessingContext } from './context';
import { assertRows } from './limits';
import { escapeIcs, escapeVCard, toIcsDate } from './shared';
import { isoDate, isoTimestamp, strictNumber } from './values';

export async function processContacts(context: ProcessingContext): Promise<boolean> {
  const { action, files, options, parseFile, readAsText, emit } = context;
  if (action === 'CSV_TO_VCF') {
      const { data, headers } = await parseFile(files[0]);
      const contactMapping = (options?.contactMapping || {}) as Record<string, unknown>;
      const findColumn = (field: string): string | undefined => {
        if (Object.prototype.hasOwnProperty.call(contactMapping, field)) {
          const explicit = String(contactMapping[field] || '');
          return explicit && headers.includes(explicit) ? explicit : undefined;
        }
        const wanted = VCARD_ALIASES[field as keyof typeof VCARD_ALIASES] || [];
        return headers.find((header) => wanted.includes(normalizeContactHeader(header)));
      };
      const read = (row: Row, field: string): string => {
        const column = findColumn(field);
        return column ? String(row[column] ?? '').trim() : '';
      };
      const splitValues = (value: string) => value.split(/[;,|]/).map((part) => part.trim()).filter(Boolean);
      const version = options?.vcardVersion === '4.0' ? '4.0' : '3.0';
      const phoneType = ['CELL', 'WORK', 'HOME', 'VOICE'].includes(String(options?.phoneType || '').toUpperCase()) ? String(options.phoneType).toUpperCase() : 'CELL';
      const cards = data.map((row, index) => {
        const first = read(row, 'firstName');
        const last = read(row, 'lastName');
        const name = read(row, 'fullName') || `${first} ${last}`.trim() || `Contact ${index + 1}`;
        const address = [read(row, 'street'), read(row, 'city'), read(row, 'region'), read(row, 'postalCode'), read(row, 'country')];
        const lines = ['BEGIN:VCARD', `VERSION:${version}`, `FN:${escapeVCard(name)}`, `N:${escapeVCard(last)};${escapeVCard(first)};;;`];
        splitValues(read(row, 'email')).forEach((email) => lines.push(`EMAIL:${escapeVCard(email)}`));
        splitValues(read(row, 'phone')).forEach((phone) => lines.push(`TEL;TYPE=${version === '4.0' ? phoneType.toLowerCase() : phoneType}:${escapeVCard(phone)}`));
        const organization = read(row, 'organization'); if (organization) lines.push(`ORG:${escapeVCard(organization)}`);
        const title = read(row, 'title'); if (title) lines.push(`TITLE:${escapeVCard(title)}`);
        if (address.some(Boolean)) lines.push(`ADR;TYPE=HOME:;;${address.map(escapeVCard).join(';')}`);
        const note = read(row, 'note'); if (note) lines.push(`NOTE:${escapeVCard(note)}`);
        lines.push('END:VCARD');
        return lines.map(foldContentLine).join('\r\n');
      }).join('\r\n');
      emit({ status: 'DONE', blob: new Blob([`${cards}\r\n`], { type: 'text/vcard' }), fileName: 'contacts.vcf', message: `${data.length} contact(s) exported using vCard ${version}.` });

    return true;
  }

  if (action === 'VCF_TO_CSV') {
      const rows = parseVCard(await readAsText(files[0]));
      if (rows.length === 0) throw new Error('The vCard file contains no readable contacts.');
      const headers = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
      emit({ status: 'DONE', blob: new Blob([safeUnparse(rows, { columns: headers })], { type: 'text/csv' }), fileName: 'contacts.csv' });

    return true;
  }

  if (action === 'CSV_TO_GEOJSON') {
      const { data } = await parseFile(files[0]);
      const keys = Object.keys(data[0] || {});
      const normalize = (key: string) => key.toLowerCase().replace(/[^a-z]/g, '');
      const latColumn = String(options?.latitudeColumn || keys.find((key) => ['lat', 'latitude', 'y'].includes(normalize(key))) || '');
      const lonColumn = String(options?.longitudeColumn || keys.find((key) => ['lon', 'lng', 'longitude', 'x'].includes(normalize(key))) || '');
      if (!latColumn || !lonColumn) throw new Error('Could not detect latitude and longitude columns.');
      const features = data.map((row) => {
        const lat = String(row[latColumn] ?? '').trim(); const lon = String(row[lonColumn] ?? '').trim();
        if (!lat || !lon) return null;
        const latitude = strictNumber(lat); const longitude = strictNumber(lon);
        if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return null;
        return { type: 'Feature', geometry: { type: 'Point', coordinates: [longitude, latitude] }, properties: Object.fromEntries(Object.entries(row).filter(([key]) => key !== latColumn && key !== lonColumn)) };
      }).filter(Boolean);
      if (features.length === 0) throw new Error('No rows contained valid latitude and longitude coordinates.');
      emit({ status: 'DONE', blob: new Blob([JSON.stringify({ type: 'FeatureCollection', features }, null, 2)], { type: 'application/geo+json' }), fileName: 'data.geojson', message: `${features.length} point features created. ${data.length - features.length} row(s) with missing or invalid coordinates skipped.` });

    return true;
  }

  if (action === 'GEOJSON_TO_CSV') {
    const parsed = JSON.parse(await readAsText(files[0]));
    const features: unknown[] = parsed?.type === 'FeatureCollection' && Array.isArray(parsed.features) ? parsed.features : parsed?.type === 'Feature' ? [parsed] : [];
    if (!features.length) throw new Error('The GeoJSON file contains no features.');
    const rows: Row[] = features.map((value) => {
      if (!value || typeof value !== 'object' || !('type' in value) || value.type !== 'Feature') throw new Error('Each GeoJSON entry must be a Feature.');
      const feature = value as Record<string, unknown>;
      const geometry = feature.geometry as { type?: string; coordinates?: unknown[] } | null;
      if (geometry !== null && (!geometry || typeof geometry.type !== 'string')) throw new Error('A feature has invalid geometry.');
      if (feature.properties !== null && (typeof feature.properties !== 'object' || Array.isArray(feature.properties))) throw new Error('Feature properties must be an object or null.');
      const properties = flattenJson(feature.properties || {}, 'property');
      const point = geometry?.type === 'Point' && Array.isArray(geometry.coordinates) ? geometry.coordinates : null;
      return { feature_json: JSON.stringify(feature), geometry_type: geometry?.type || '', geometry_json: JSON.stringify(geometry), feature_id: feature.id ?? '', longitude: point?.[0] ?? '', latitude: point?.[1] ?? '', ...properties };
    });
    assertRows(rows);
    emit({ status: 'DONE', blob: new Blob([safeUnparse(rows)], { type: 'text/csv' }), fileName: 'data.csv', message: 'Geometry and original features are retained as JSON; properties use the property. prefix.' });
    return true;
  }

  if (action === 'CSV_TO_ICS') {
      const { data } = await parseFile(files[0]);
      const keys = Object.keys(data[0] || []);
      const findColumn = (names: string[]) => keys.find((key) => names.includes(key.toLowerCase().replace(/[^a-z]/g, '')));
      const summaryColumn = String(options?.summaryColumn || findColumn(['summary', 'subject', 'title', 'event']) || keys[0] || '');
      const startColumn = String(options?.startColumn || findColumn(['start', 'startdate', 'startdatetime', 'date']) || '');
      const endColumn = String(options?.endColumn || findColumn(['end', 'enddate', 'enddatetime']) || '');
      if (!startColumn) throw new Error('Choose or provide a start/date column for calendar events.');
      const invalidStart = data.findIndex((row) => !isoDate(row[startColumn]) && !isoTimestamp(row[startColumn]));
      if (invalidStart >= 0) throw new Error(`Invalid or empty event start date on CSV row ${invalidStart + 2}.`);
      const invalidEnd = endColumn ? data.findIndex((row) => String(row[endColumn] ?? '').trim() !== '' && !isoDate(row[endColumn]) && !isoTimestamp(row[endColumn])) : -1;
      if (invalidEnd >= 0) throw new Error(`Invalid event end date on CSV row ${invalidEnd + 2}.`);
      const mixedRange = endColumn ? data.findIndex(row => String(row[endColumn] ?? '').trim() !== '' && Boolean(isoDate(String(row[startColumn]))) !== Boolean(isoDate(String(row[endColumn])))) : -1;
      if (mixedRange >= 0) throw new Error('Event start and end must both be all-day dates or both be timestamps.');
      const reversedRange = endColumn ? data.findIndex((row) => String(row[endColumn] ?? '').trim() !== '' && Date.parse(String(row[endColumn])) < Date.parse(String(row[startColumn]))) : -1;
      if (reversedRange >= 0) throw new Error(`Event end date is before its start date on CSV row ${reversedRange + 2}.`);
      const events = data.map((row, index) => ['BEGIN:VEVENT', `UID:${index + 1}-${Date.now()}@happycsv.com`, `DTSTAMP:${toIcsDate(new Date().toISOString())}`, calendarDate('DTSTART', row[startColumn]), endColumn && row[endColumn] && !(isoDate(row[endColumn]) && String(row[endColumn]).trim() === String(row[startColumn]).trim()) ? calendarDate('DTEND', row[endColumn]) : '', `SUMMARY:${escapeIcs(row[summaryColumn] || `Event ${index + 1}`)}`, options?.descriptionColumn && row[options.descriptionColumn] ? `DESCRIPTION:${escapeIcs(row[options.descriptionColumn])}` : '', options?.locationColumn && row[options.locationColumn] ? `LOCATION:${escapeIcs(row[options.locationColumn])}` : '', 'END:VEVENT'].filter(Boolean).map(foldContentLine).join('\r\n')).join('\r\n');
      emit({ status: 'DONE', blob: new Blob([`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//HappyCSV//Calendar Export//EN\r\n${events}\r\nEND:VCALENDAR\r\n`], { type: 'text/calendar' }), fileName: 'events.ics' });

    return true;
  }

  if (action === 'ICS_TO_CSV') {
      const rows = parseIcs(await readAsText(files[0]));
      if (rows.length === 0) throw new Error('The calendar file contains no readable events.');
      const headers = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
      emit({ status: 'DONE', blob: new Blob([safeUnparse(rows, { columns: headers })], { type: 'text/csv' }), fileName: 'events.csv' });

    return true;
  }
  return false;
}
