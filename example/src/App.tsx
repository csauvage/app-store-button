import { useState } from 'react'
import {
  AppStoreButton,
  Store,
  Action,
  Theme,
  Locale,
} from '@csauvage/app-store-button'

const ONYRIA_URL = 'https://apps.apple.com/app/onyria-reve-image-generation/id6757936750'
const ONYRIA_TESTFLIGHT = 'https://testflight.apple.com/join/onyria'

const STORES = [
  { value: Store.AppStore, label: 'App Store' },
  { value: Store.MacAppStore, label: 'Mac App Store' },
  { value: Store.AppleTV, label: 'Apple TV' },
  { value: Store.TestFlight, label: 'TestFlight' },
]

const LOCALES = [
  { value: Locale.EnUs, label: 'English' },
  { value: Locale.FrFr, label: 'Francais' },
  { value: Locale.DeDe, label: 'Deutsch' },
  { value: Locale.EsEs, label: 'Espanol' },
  { value: Locale.ItIt, label: 'Italiano' },
  { value: Locale.Ja, label: 'Japanese' },
  { value: Locale.Ko, label: 'Korean' },
  { value: Locale.ZhCn, label: 'Chinese (Simplified)' },
  { value: Locale.ArSa, label: 'Arabic' },
  { value: Locale.PtBr, label: 'Portuguese (BR)' },
  { value: Locale.Ru, label: 'Russian' },
  { value: Locale.Tr, label: 'Turkish' },
]

export function App() {
  const [store, setStore] = useState<Store>(Store.AppStore)
  const [action, setAction] = useState<Action>(Action.Download)
  const [theme, setTheme] = useState<Theme>(Theme.Black)
  const [locale, setLocale] = useState<Locale>(Locale.EnUs)
  const [showQrCode, setShowQrCode] = useState(true)

  const url = store === Store.TestFlight ? ONYRIA_TESTFLIGHT : ONYRIA_URL

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '48px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: 48 }}>
        <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>
          @csauvage/app-store-button
        </h1>
        <p style={{ color: '#888', fontSize: 16 }}>
          Example with{' '}
          <a href={ONYRIA_URL} target="_blank" rel="noopener noreferrer" style={{ color: '#a855f7' }}>
            Onyria
          </a>
          {' '}&mdash; an AI-powered dream journal &amp; image generation app.
        </p>
      </div>

      {/* Controls */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: 16,
        marginBottom: 48,
        padding: 24,
        background: '#141414',
        borderRadius: 12,
        border: '1px solid #222',
      }}>
        {/* Store */}
        <div>
          <label style={labelStyle}>Store</label>
          <select
            value={store}
            onChange={(e) => setStore(e.target.value as Store)}
            style={selectStyle}
          >
            {STORES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        {/* Action */}
        <div>
          <label style={labelStyle}>Action</label>
          <select
            value={action}
            onChange={(e) => setAction(e.target.value as Action)}
            style={selectStyle}
            disabled={store === Store.TestFlight}
          >
            <option value={Action.Download}>Download</option>
            <option value={Action.PreOrder}>Pre-Order</option>
          </select>
        </div>

        {/* Theme */}
        <div>
          <label style={labelStyle}>Theme</label>
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value as Theme)}
            style={selectStyle}
          >
            <option value={Theme.Black}>Black</option>
            <option value={Theme.White}>White</option>
          </select>
        </div>

        {/* Locale */}
        <div>
          <label style={labelStyle}>Locale</label>
          <select
            value={locale}
            onChange={(e) => setLocale(e.target.value as Locale)}
            style={selectStyle}
          >
            {LOCALES.map((l) => (
              <option key={l.value} value={l.value}>{l.label}</option>
            ))}
          </select>
        </div>

        {/* QR Code toggle */}
        <div style={{ display: 'flex', alignItems: 'end', gap: 8, paddingBottom: 2 }}>
          <input
            type="checkbox"
            id="qr"
            checked={showQrCode}
            onChange={(e) => setShowQrCode(e.target.checked)}
            style={{ width: 16, height: 16, accentColor: '#a855f7' }}
          />
          <label htmlFor="qr" style={{ color: '#ccc', fontSize: 14, cursor: 'pointer' }}>
            QR on desktop
          </label>
        </div>
      </div>

      {/* Preview */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 24,
        padding: 48,
        background: theme === Theme.Black ? '#1a1a1a' : '#f5f5f5',
        borderRadius: 12,
        border: '1px solid #222',
        transition: 'background 0.2s',
      }}>
        <AppStoreButton
          store={store}
          action={action}
          theme={theme}
          locale={locale}
          url={url}
          showQrCode={showQrCode}
          height={54}
          qrSize={150}
        />

        <p style={{ color: '#666', fontSize: 13, textAlign: 'center' }}>
          {showQrCode
            ? 'On iPhone/iPad you\'ll see the badge. On desktop/Android you\'ll see a QR code.'
            : 'Badge is always shown regardless of device.'}
        </p>
      </div>

      {/* Code */}
      <div style={{ marginTop: 48 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>Code</h2>
        <pre style={{
          background: '#141414',
          border: '1px solid #222',
          borderRadius: 8,
          padding: 20,
          overflow: 'auto',
          fontSize: 13,
          lineHeight: 1.6,
          color: '#e0e0e0',
        }}>
{`import { AppStoreButton, Store${store !== Store.TestFlight ? ', Action' : ''}, Theme, Locale } from '@csauvage/app-store-button'

<AppStoreButton
  store={Store.${storeEnumKey(store)}}${store !== Store.TestFlight ? `\n  action={Action.${action === Action.Download ? 'Download' : 'PreOrder'}}` : ''}
  theme={Theme.${theme === Theme.Black ? 'Black' : 'White'}}
  locale={Locale.${localeEnumKey(locale)}}
  url="${url}"${showQrCode ? '\n  showQrCode' : ''}
  height={54}
/>`}
        </pre>
      </div>
    </div>
  )
}

function storeEnumKey(store: Store): string {
  const map: Record<Store, string> = {
    [Store.AppStore]: 'AppStore',
    [Store.MacAppStore]: 'MacAppStore',
    [Store.AppleTV]: 'AppleTV',
    [Store.TestFlight]: 'TestFlight',
  }
  return map[store]
}

function localeEnumKey(locale: Locale): string {
  const map: Record<string, string> = {
    'en-us': 'EnUs', 'fr-fr': 'FrFr', 'de-de': 'DeDe', 'es-es': 'EsEs',
    'it-it': 'ItIt', 'ja': 'Ja', 'ko': 'Ko', 'zh-cn': 'ZhCn',
    'ar-sa': 'ArSa', 'pt-br': 'PtBr', 'ru': 'Ru', 'tr': 'Tr',
  }
  return map[locale] ?? 'EnUs'
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 12,
  fontWeight: 500,
  color: '#888',
  marginBottom: 6,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
}

const selectStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 12px',
  background: '#0a0a0a',
  border: '1px solid #333',
  borderRadius: 6,
  color: '#fafafa',
  fontSize: 14,
  cursor: 'pointer',
}
