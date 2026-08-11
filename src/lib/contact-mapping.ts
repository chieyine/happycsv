export const VCARD_FIELDS = [
  ['fullName', 'Full name'],
  ['firstName', 'First name'],
  ['lastName', 'Last name'],
  ['email', 'Email'],
  ['phone', 'Phone / mobile'],
  ['organization', 'Company / organization'],
  ['title', 'Job title'],
  ['street', 'Street address'],
  ['city', 'City'],
  ['region', 'State / region'],
  ['postalCode', 'Postal / ZIP code'],
  ['country', 'Country'],
  ['note', 'Notes'],
] as const;

export type VCardField = typeof VCARD_FIELDS[number][0];
export type VCardMapping = Partial<Record<VCardField, string>>;

export const VCARD_ALIASES: Record<VCardField, readonly string[]> = {
  fullName: ['name', 'fullname', 'displayname', 'contactname'],
  firstName: ['firstname', 'givenname', 'first'],
  lastName: ['lastname', 'familyname', 'last', 'surname'],
  email: ['email', 'emailaddress', 'email1', 'primaryemail'],
  phone: ['phone', 'phonenumber', 'mobile', 'mobilenumber', 'cell', 'cellphone', 'telephone', 'tel'],
  organization: ['organization', 'organisation', 'company', 'companyname', 'org', 'employer'],
  title: ['title', 'jobtitle', 'role', 'position'],
  street: ['street', 'streetaddress', 'address', 'address1', 'line1'],
  city: ['city', 'town'],
  region: ['state', 'province', 'region', 'county'],
  postalCode: ['postalcode', 'postcode', 'zipcode', 'zip'],
  country: ['country', 'countryname'],
  note: ['note', 'notes', 'comment', 'comments', 'memo'],
};

export const normalizeContactHeader = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]/g, '');

export const findHeaderByAliases = (columns: string[], aliases: string[]): string => columns.find((column) => aliases.includes(normalizeContactHeader(column))) || '';

export const detectContactMapping = (columns: string[]): VCardMapping => Object.fromEntries(
  VCARD_FIELDS.map(([field]) => [field, findHeaderByAliases(columns, [...VCARD_ALIASES[field]])])
) as VCardMapping;
