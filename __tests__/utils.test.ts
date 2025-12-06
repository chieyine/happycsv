import { describe, it, expect } from 'vitest';
import { formatBytes, cn } from '@/lib/utils';

describe('Utils', () => {
  describe('formatBytes', () => {
    it('should format bytes correctly', () => {
      expect(formatBytes(0)).toBe('0 Bytes');
      expect(formatBytes(1024)).toBe('1 KB');
      expect(formatBytes(1048576)).toBe('1 MB');
      expect(formatBytes(1073741824)).toBe('1 GB');
      expect(formatBytes(1099511627776)).toBe('1 TB');
    });

    it('should handle decimal values', () => {
      expect(formatBytes(1536)).toBe('1.5 KB');
      expect(formatBytes(2621440)).toBe('2.5 MB');
      expect(formatBytes(1572864)).toBe('1.5 MB');
    });

    it('should handle custom decimal places', () => {
      expect(formatBytes(1536, 0)).toBe('2 KB');
      // Note: toFixed removes trailing zeros, so 1.5 is correct
      expect(formatBytes(1536, 3)).toBe('1.5 KB');
    });

    it('should handle edge cases', () => {
      expect(formatBytes(1)).toBe('1 Bytes');
      expect(formatBytes(1023)).toBe('1023 Bytes');
      expect(formatBytes(1025)).toBe('1 KB');
    });

    it('should handle negative decimals gracefully', () => {
      expect(formatBytes(1024, -1)).toBe('1 KB');
    });

    it('should handle very large numbers', () => {
      // Test with largest supported size (TB range)
      const largeNumber = 1099511627776; // 1 TB in bytes
      const result = formatBytes(largeNumber);
      // The function calculates index, which for 1TB might be 4 (TB) or could overflow
      expect(result).toMatch(/\d+(\.\d+)?\s(TB|GB)/);
      
      // Test with a large but safe number (100 GB)
      const safeLarge = 107374182400; // 100 GB
      const result2 = formatBytes(safeLarge);
      expect(result2).toContain('GB');
    });
  });

  describe('cn (className utility)', () => {
    it('should merge class names correctly', () => {
      expect(cn('foo', 'bar')).toBe('foo bar');
      expect(cn('foo', false && 'bar', 'baz')).toBe('foo baz');
    });

    it('should handle conditional classes', () => {
      const isActive = true;
      expect(cn('base', isActive && 'active')).toBe('base active');
      expect(cn('base', !isActive && 'active')).toBe('base');
    });

    it('should merge Tailwind classes correctly', () => {
      expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4');
      expect(cn('bg-red-500', 'bg-blue-500')).toBe('bg-blue-500');
    });

    it('should handle arrays and objects', () => {
      expect(cn(['foo', 'bar'])).toBe('foo bar');
      expect(cn({ foo: true, bar: false })).toBe('foo');
    });

    it('should handle empty inputs', () => {
      expect(cn()).toBe('');
      expect(cn('', null, undefined)).toBe('');
    });
  });
});
