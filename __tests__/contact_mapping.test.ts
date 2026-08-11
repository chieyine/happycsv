import { describe, expect, it } from 'vitest';
import { detectContactMapping, normalizeContactHeader } from '@/lib/contact-mapping';

describe('CSV contact field mapping', () => {
  it('normalizes human-friendly headers', () => {
    expect(normalizeContactHeader('Mobile Number')).toBe('mobilenumber');
    expect(normalizeContactHeader('Company / Organization')).toBe('companyorganization');
  });

  it('detects common contact columns without requiring a fixed CSV template', () => {
    const mapping = detectContactMapping(['Display Name', 'Mobile Number', 'Company', 'Email Address']);
    expect(mapping.fullName).toBe('Display Name');
    expect(mapping.phone).toBe('Mobile Number');
    expect(mapping.organization).toBe('Company');
    expect(mapping.email).toBe('Email Address');
  });

  it('leaves unsupported fields unmapped for manual review', () => {
    const mapping = detectContactMapping(['customer_id', 'phone_number']);
    expect(mapping.phone).toBe('phone_number');
    expect(mapping.email).toBe('');
    expect(mapping.organization).toBe('');
  });
});
