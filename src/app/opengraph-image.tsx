import { ImageResponse } from 'next/og';

export const alt = 'HappyCSV private browser-based data tools';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const dynamic = 'force-static';

export default function Image() {
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#10211f', color: '#ffffff', padding: '72px', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ display: 'flex', fontSize: 38, fontWeight: 700 }}>Happy<span style={{ color: '#b6ed76' }}>CSV</span></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div style={{ display: 'flex', maxWidth: 980, fontSize: 74, lineHeight: 1, letterSpacing: '-3px', fontWeight: 700 }}>Private tools for careful data work.</div>
        <div style={{ display: 'flex', fontSize: 28, color: '#c9d7d2' }}>Clean, convert, validate, merge and inspect files in your browser.</div>
      </div>
      <div style={{ display: 'flex', color: '#b6ed76', fontSize: 22 }}>Files stay on your device · No account required</div>
    </div>, size,
  );
}
