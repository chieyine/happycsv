/** Shared layout for generated share images, in the site's ledger style. */
export const OG_SIZE = { width: 1200, height: 630 };

function Mark() {
  return (
    <svg width="54" height="54" viewBox="0 0 24 24">
      <rect x="1" y="1" width="22" height="22" rx="3" fill="none" stroke="#141311" strokeWidth="2" />
      <path d="M1 8.5h22M1 15.5h22M8.5 1v22M15.5 1v22" stroke="#141311" strokeWidth="1.5" />
      <rect x="8.5" y="8.5" width="7" height="7" fill="#ff4a1c" />
    </svg>
  );
}

export function ogCard({ title, kicker, foot }: { title: string; kicker: string; foot: string }) {
  const fontSize = title.length > 80 ? 56 : title.length > 50 ? 68 : 84;
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#ffffff', color: '#141311', fontFamily: 'Arial, Helvetica, sans-serif' }}>
      <div style={{ display: 'flex', flex: 1, flexDirection: 'column', justifyContent: 'space-between', padding: '64px 72px 52px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 36, fontWeight: 700 }}><Mark />HappyCSV</div>
          <div style={{ display: 'flex', fontSize: 24, color: '#66625c' }}>{kicker}</div>
        </div>
        <div style={{ display: 'flex', maxWidth: 1040, fontSize, lineHeight: 1.02, letterSpacing: '-2px', fontWeight: 700 }}>{title}</div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', background: '#ff4a1c', color: '#170b06', padding: '26px 72px', fontSize: 26, fontWeight: 700 }}>
        <span>{foot}</span><span>happycsv.com</span>
      </div>
    </div>
  );
}
