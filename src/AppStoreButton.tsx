import React, { useMemo, useState, useEffect } from 'react'
import QRCode from 'qrcode'
import { Store, Action, Theme, Locale } from './enums'
import {
  APPLE_LOGO_PATHS,
  BADGE_PATH_DATA,
  DOWNLOAD_BADGE_PATH_DATA,
  DOWNLOAD_MAC_APP_STORE_BADGE_PATH_DATA,
  DOWNLOAD_APPLE_TV_BADGE_PATH_DATA,
  PREORDER_MAC_APP_STORE_BADGE_PATH_DATA,
  PREORDER_APPLE_TV_BADGE_PATH_DATA,
  TESTFLIGHT_LOGO_DATA_URI,
  type BadgePathData,
} from './badge-data'

export interface AppStoreButtonProps {
  /** Which store badge to render. */
  store: Store
  /** Download or pre-order. Ignored when store is TestFlight. */
  action?: Action
  /** Badge color theme. */
  theme?: Theme
  /** Badge language / locale. */
  locale?: Locale
  /** Link URL — the badge becomes a clickable anchor when set. */
  url?: string
  /**
   * Show a QR code instead of the badge on non-Apple devices.
   * On iPhone/iPad the clickable badge is always shown.
   * Requires `url` to be set.
   */
  showQrCode?: boolean
  /** Badge height in pixels (width scales proportionally). Default: 40. */
  height?: number
  /** QR code size in pixels (square). Default: 120. */
  qrSize?: number
  /** Additional CSS class name on the wrapper element. */
  className?: string
}

/* ── Badge SVG generation (path data) ────────────────────────── */

/** Path data lookup keyed by `{action}-{store}`. */
const BADGE_PATH_MAPS: Record<string, Record<string, BadgePathData>> = {
  [`${Action.PreOrder}-${Store.AppStore}`]: BADGE_PATH_DATA,
  [`${Action.Download}-${Store.AppStore}`]: DOWNLOAD_BADGE_PATH_DATA,
  [`${Action.PreOrder}-${Store.MacAppStore}`]: PREORDER_MAC_APP_STORE_BADGE_PATH_DATA,
  [`${Action.Download}-${Store.MacAppStore}`]: DOWNLOAD_MAC_APP_STORE_BADGE_PATH_DATA,
  [`${Action.PreOrder}-${Store.AppleTV}`]: PREORDER_APPLE_TV_BADGE_PATH_DATA,
  [`${Action.Download}-${Store.AppleTV}`]: DOWNLOAD_APPLE_TV_BADGE_PATH_DATA,
}

function generateBadgeSvg(locale: Locale, theme: Theme, action: Action, store: Store): string | null {
  const pathMap = BADGE_PATH_MAPS[`${action}-${store}`]
  if (!pathMap) return null
  const data = pathMap[locale] ?? pathMap['en-us']
  if (!data) return null

  const { width, height: h, isRTL, appleLogoX, paths } = data
  const height = h ?? 41

  const strokeColor = theme === Theme.Black ? '#A6A6A6' : '#000'
  const fillColor = theme === Theme.Black ? '#000' : '#fff'
  const pathColor = theme === Theme.Black ? '#fff' : '#000'

  const BASE_LOGO_X = 24.7693844
  const logoOffset = isRTL && appleLogoX != null ? appleLogoX - BASE_LOGO_X : 0
  const logoTransform = logoOffset !== 0 ? `translate(${logoOffset}, 0)` : ''

  const logoPaths = APPLE_LOGO_PATHS.map(
    (d) => `<path fill="${pathColor}" d="${d}"/>`
  ).join('')

  const textPaths = paths.map(
    (p) => `<path fill="${p.fill ?? pathColor}" d="${p.d}"/>`
  ).join('')

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">`,
    `<rect x="0.5" y="0.5" rx="6.5" ry="6.5" width="${width - 1}" height="${height - 1}" fill="${fillColor}" stroke="${strokeColor}"/>`,
    logoTransform
      ? `<g transform="${logoTransform}">${logoPaths}</g>`
      : logoPaths,
    textPaths,
    `</svg>`,
  ].join('')
}

/* ── TestFlight SVG generation ────────────────────────────────── */

const TESTFLIGHT_LINE1: Record<string, string> = {
  'az': 'Yüklə',
  'id': 'Unduh di',
  'ms': 'Muat turun di',
  'ca': 'Descarrega a',
  'cs': 'Stáhnout na',
  'da': 'Hent på',
  'de-de': 'Laden im',
  'et': 'Laadi alla',
  'en-us': 'Download on',
  'es-es': 'Descargar en',
  'es-mx': 'Descargar en',
  'fr-fr': 'Télécharger sur',
  'fr-ca': 'Télécharger dans',
  'hr': 'Preuzmi na',
  'it-it': 'Scarica su',
  'lv': 'Lejupielādēt',
  'lt': 'Atsisiųsti iš',
  'hu': 'Töltsd le a',
  'mt': 'Niżżel fuq',
  'nl-nl': 'Download op',
  'no': 'Last ned på',
  'pl': 'Pobierz z',
  'pt-pt': 'Transferir no',
  'pt-br': 'Baixar no',
  'ro': 'Descarcă pe',
  'sk': 'Stiahnuť na',
  'sl': 'Prenesite na',
  'fi': 'Lataa',
  'sv': 'Ladda ner på',
  'tl': 'I-download sa',
  'vi': 'Tải về trên',
  'tr': 'İndir',
  'el': 'Κατεβάστε στο',
  'bg': 'Изтегли от',
  'ru': 'Загрузите в',
  'uk': 'Завантажте у',
  'hi': 'डाउनलोड करें',
  'he': 'הורד ב-',
  'ar-sa': 'حمّل من',
  'th': 'ดาวน์โหลดบน',
  'ko': '다운로드:',
  'ja': 'ダウンロード',
  'zh-cn': '下载于',
  'zh-tw': '下載於',
}

const RTL_LOCALES = new Set<string>([Locale.ArSa, Locale.He])
const INVERTED_LAYOUT_LOCALES = new Set<string>([Locale.Ja, Locale.Ko, Locale.ZhCn, Locale.ZhTw, Locale.Th, Locale.Hi])

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function generateTestFlightSvg(locale: Locale, theme: Theme): string {
  const width = 120
  const height = 40
  const isRTL = RTL_LOCALES.has(locale)
  const isInverted = INVERTED_LAYOUT_LOCALES.has(locale)

  const strokeColor = theme === Theme.Black ? '#A6A6A6' : '#000'
  const fillColor = theme === Theme.Black ? '#000' : '#fff'
  const textColor = theme === Theme.Black ? '#fff' : '#000'

  const downloadText = TESTFLIGHT_LINE1[locale] ?? TESTFLIGHT_LINE1['en-us']
  const brandText = 'TestFlight'

  const topLine = isInverted ? brandText : downloadText
  const bottomLine = isInverted ? downloadText : brandText

  const logoSize = 22
  const logoY = (height - logoSize) / 2
  const logoPad = 8
  const logoX = isRTL ? width - logoPad - logoSize : logoPad
  const textAnchor = isRTL ? 'end' : 'start'
  const textX = isRTL ? logoX - 6 : logoX + logoSize + 6
  const dir = isRTL ? ' direction="rtl" unicode-bidi="bidi-override"' : ''
  const font = '&quot;SF Pro Display&quot;, &quot;SF Pro Text&quot;, -apple-system, system-ui, &quot;Segoe UI&quot;, sans-serif'

  const topSize = isInverted ? '12' : '7.5'
  const topWeight = isInverted ? ' font-weight="600"' : ''
  const bottomSize = isInverted ? '7.5' : '12'
  const bottomWeight = isInverted ? '' : ' font-weight="600"'
  const topY = isInverted ? 17 : 16
  const bottomY = isInverted ? 29 : 28

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">`,
    `<rect x="0.5" y="0.5" rx="6.5" ry="6.5" width="${width - 1}" height="${height - 1}" fill="${fillColor}" stroke="${strokeColor}"/>`,
    `<image href="${TESTFLIGHT_LOGO_DATA_URI}" x="${logoX}" y="${logoY}" width="${logoSize}" height="${logoSize}"/>`,
    `<text x="${textX}" y="${topY}" fill="${textColor}" font-family="${font}" font-size="${topSize}" text-anchor="${textAnchor}"${topWeight}${dir}>${escapeXml(topLine)}</text>`,
    `<text x="${textX}" y="${bottomY}" fill="${textColor}" font-family="${font}" font-size="${bottomSize}" text-anchor="${textAnchor}"${bottomWeight}${dir}>${escapeXml(bottomLine)}</text>`,
    `</svg>`,
  ].join('')
}

/* ── Device detection ────────────────────────────────────────── */

function useIsAppleDevice(): boolean | null {
  const [isApple, setIsApple] = useState<boolean | null>(null)

  useEffect(() => {
    if (typeof navigator === 'undefined') return
    const ua = navigator.userAgent
    setIsApple(/iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))
  }, [])

  return isApple
}

/* ── QR Code generation ──────────────────────────────────────── */

function useQrSvg(url: string | undefined, size: number, enabled: boolean): string | null {
  const [svg, setSvg] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled || !url) {
      setSvg(null)
      return
    }
    QRCode.toString(url, {
      type: 'svg',
      width: size,
      margin: 1,
      color: { dark: '#000', light: '#fff' },
    }).then(setSvg).catch(() => setSvg(null))
  }, [url, size, enabled])

  return svg
}

/* ── Component ────────────────────────────────────────────────── */

const STORE_DISPLAY_NAMES: Record<Store, string> = {
  [Store.AppStore]: 'App Store',
  [Store.MacAppStore]: 'Mac App Store',
  [Store.AppleTV]: 'Apple TV',
  [Store.TestFlight]: 'TestFlight',
}

export function AppStoreButton({
  store,
  action = Action.Download,
  theme = Theme.Black,
  locale = Locale.EnUs,
  url,
  showQrCode = false,
  height = 40,
  qrSize = 120,
  className,
}: AppStoreButtonProps) {
  const isApple = useIsAppleDevice()
  const shouldShowQr = showQrCode && !!url && isApple === false

  const badgeSvg = useMemo(() => {
    if (store === Store.TestFlight) {
      return generateTestFlightSvg(locale, theme)
    }
    return generateBadgeSvg(locale, theme, action, store)
  }, [store, action, theme, locale])

  const qrSvg = useQrSvg(url, qrSize, shouldShowQr)

  const alt = `${action === Action.Download ? 'Download on' : 'Pre-order on'} ${STORE_DISPLAY_NAMES[store]}`

  // QR mode: show QR code linking to the URL
  if (shouldShowQr && qrSvg) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        style={{ display: 'inline-block' }}
      >
        <span
          dangerouslySetInnerHTML={{ __html: qrSvg }}
          style={{ display: 'inline-block', width: qrSize, height: qrSize }}
        />
      </a>
    )
  }

  // Badge mode: render SVG inline
  const badge = badgeSvg ? (
    <span
      role="img"
      aria-label={alt}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
      style={{ display: 'inline-block', height, width: 'auto' }}
    />
  ) : null

  if (!badge) return null

  return (
    <span className={className} style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      {url ? (
        <a href={url} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block' }}>
          {badge}
        </a>
      ) : (
        badge
      )}
    </span>
  )
}
