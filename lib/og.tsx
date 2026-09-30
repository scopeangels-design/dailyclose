import { ImageResponse } from 'next/og';

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = 'image/png';

interface OgCardProps {
  eyebrow: string;
  title: string;
  // Large value line, e.g. a price or a time
  value?: string;
  // Percent change shown next to the value, e.g. -0.39
  changePct?: number | null;
  lines?: string[];
}

/** Shared 1200x630 social preview card in the site's dark style. */
export function renderOgCard({ eyebrow, title, value, changePct, lines = [] }: OgCardProps) {
  const changeColor = changePct == null ? '#a3a3a3' : changePct > 0.1 ? '#4ade80' : changePct < -0.1 ? '#f87171' : '#a3a3a3';
  const changeText = changePct == null ? null : `${changePct > 0 ? '+' : ''}${changePct.toFixed(2)}%`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #0a0a0a 0%, #111827 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 28, letterSpacing: 4, color: '#60a5fa', fontWeight: 700 }}>
            {eyebrow.toUpperCase()}
          </div>
          <div style={{ display: 'flex', marginTop: 20, fontSize: value ? 60 : 76, fontWeight: 700, lineHeight: 1.1 }}>
            {title}
          </div>
          {value && (
            <div style={{ display: 'flex', alignItems: 'baseline', marginTop: 28 }}>
              <div style={{ display: 'flex', fontSize: 104, fontWeight: 700 }}>{value}</div>
              {changeText && (
                <div style={{ display: 'flex', marginLeft: 32, fontSize: 48, fontWeight: 700, color: changeColor }}>
                  {changeText}
                </div>
              )}
            </div>
          )}
          {lines.map((line) => (
            <div key={line} style={{ display: 'flex', marginTop: 16, fontSize: 34, color: '#d4d4d4' }}>
              {line}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 30 }}>
          <div style={{ display: 'flex', fontWeight: 700 }}>
            <span style={{ color: '#60a5fa' }}>Daily</span>
            <span>Close</span>
          </div>
          <div style={{ display: 'flex', color: '#a3a3a3' }}>dailyclose.com</div>
        </div>
      </div>
    ),
    OG_SIZE
  );
}
