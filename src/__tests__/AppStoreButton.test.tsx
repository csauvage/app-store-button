import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AppStoreButton } from '../AppStoreButton'
import { Store, Action, Theme, Locale } from '../enums'

/** Helper: get the inline SVG markup from the badge span. */
function getBadgeSvg(): string {
  const el = screen.getByRole('img')
  return el.innerHTML
}

describe('AppStoreButton', () => {
  beforeEach(() => {
    Object.defineProperty(navigator, 'userAgent', {
      value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      configurable: true,
    })
    Object.defineProperty(navigator, 'platform', {
      value: 'Win32',
      configurable: true,
    })
    Object.defineProperty(navigator, 'maxTouchPoints', {
      value: 0,
      configurable: true,
    })
  })

  describe('badge rendering', () => {
    it('renders an inline SVG with correct aria-label for App Store', () => {
      render(<AppStoreButton store={Store.AppStore} />)
      const badge = screen.getByRole('img')
      expect(badge).toBeInTheDocument()
      expect(badge).toHaveAttribute('aria-label', 'Download on App Store')
    })

    it('renders pre-order aria-label when action is PreOrder', () => {
      render(<AppStoreButton store={Store.AppStore} action={Action.PreOrder} />)
      expect(screen.getByRole('img')).toHaveAttribute('aria-label', 'Pre-order on App Store')
    })

    it('renders Mac App Store badge', () => {
      render(<AppStoreButton store={Store.MacAppStore} />)
      expect(screen.getByRole('img')).toHaveAttribute('aria-label', 'Download on Mac App Store')
    })

    it('renders Apple TV badge', () => {
      render(<AppStoreButton store={Store.AppleTV} />)
      expect(screen.getByRole('img')).toHaveAttribute('aria-label', 'Download on Apple TV')
    })

    it('renders TestFlight badge', () => {
      render(<AppStoreButton store={Store.TestFlight} />)
      expect(screen.getByRole('img')).toHaveAttribute('aria-label', 'Download on TestFlight')
    })

    it('renders pure SVG inline (no <img> tag)', () => {
      render(<AppStoreButton store={Store.AppStore} />)
      const badge = screen.getByRole('img')
      expect(badge.tagName).toBe('SPAN')
      expect(badge.innerHTML).toContain('<svg')
      expect(badge.querySelector('img')).toBeNull()
    })

    it('contains Apple logo paths', () => {
      render(<AppStoreButton store={Store.AppStore} />)
      const svg = getBadgeSvg()
      // Apple logo path starts with M24.76...
      expect(svg).toContain('M24.7693844')
    })

    it('contains localized text paths for different locales', () => {
      const { unmount } = render(<AppStoreButton store={Store.AppStore} locale={Locale.FrFr} />)
      const frSvg = getBadgeSvg()
      unmount()

      render(<AppStoreButton store={Store.AppStore} locale={Locale.EnUs} />)
      const enSvg = getBadgeSvg()

      // Different locales should produce different SVGs
      expect(frSvg).not.toBe(enSvg)
    })

    it('uses black theme colors', () => {
      render(<AppStoreButton store={Store.AppStore} theme={Theme.Black} />)
      const svg = getBadgeSvg()
      expect(svg).toContain('fill="#000"')
      expect(svg).toContain('fill="#fff"')
      expect(svg).toContain('stroke="#A6A6A6"')
    })

    it('uses white theme colors', () => {
      render(<AppStoreButton store={Store.AppStore} theme={Theme.White} />)
      const svg = getBadgeSvg()
      expect(svg).toContain('fill="#fff"')
      expect(svg).toContain('stroke="#000"')
    })

    it('falls back to en-us for unknown locale', () => {
      render(<AppStoreButton store={Store.AppStore} locale={'xx-xx' as Locale} />)
      // Should still render (falls back to en-us path data)
      expect(screen.getByRole('img')).toBeInTheDocument()
    })
  })

  describe('TestFlight SVG', () => {
    it('contains TestFlight text', () => {
      render(<AppStoreButton store={Store.TestFlight} />)
      const svg = getBadgeSvg()
      expect(svg).toContain('TestFlight')
      expect(svg).toContain('Download on')
    })

    it('contains the TestFlight logo image', () => {
      render(<AppStoreButton store={Store.TestFlight} />)
      const svg = getBadgeSvg()
      expect(svg).toContain('<image')
      expect(svg).toContain('data:image/png;base64')
    })

    it('uses localized download text for French', () => {
      render(<AppStoreButton store={Store.TestFlight} locale={Locale.FrFr} />)
      const svg = getBadgeSvg()
      expect(svg).toContain('Télécharger sur')
    })

    it('uses localized download text for Japanese', () => {
      render(<AppStoreButton store={Store.TestFlight} locale={Locale.Ja} />)
      const svg = getBadgeSvg()
      expect(svg).toContain('ダウンロード')
    })

    it('applies RTL direction for Arabic', () => {
      render(<AppStoreButton store={Store.TestFlight} locale={Locale.ArSa} />)
      const svg = getBadgeSvg()
      expect(svg).toContain('direction="rtl"')
      expect(svg).toContain('text-anchor="end"')
    })

    it('does not apply RTL for non-RTL locales', () => {
      render(<AppStoreButton store={Store.TestFlight} locale={Locale.EnUs} />)
      const svg = getBadgeSvg()
      expect(svg).not.toContain('direction="rtl"')
    })
  })

  describe('RTL badge rendering', () => {
    it('shifts Apple logo for RTL locales', () => {
      render(<AppStoreButton store={Store.AppStore} locale={Locale.ArSa} />)
      const svg = getBadgeSvg()
      // RTL badges use a <g transform="translate(...)"> for the logo
      expect(svg).toContain('translate(')
    })

    it('does not shift Apple logo for LTR locales', () => {
      render(<AppStoreButton store={Store.AppStore} locale={Locale.EnUs} />)
      const svg = getBadgeSvg()
      expect(svg).not.toContain('translate(')
    })
  })

  describe('linking', () => {
    it('wraps badge in an anchor when url is provided', () => {
      render(<AppStoreButton store={Store.AppStore} url="https://example.com" />)
      const link = screen.getByRole('link')
      expect(link).toHaveAttribute('href', 'https://example.com')
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    })

    it('does not wrap badge in anchor when no url', () => {
      render(<AppStoreButton store={Store.AppStore} />)
      expect(screen.queryByRole('link')).not.toBeInTheDocument()
    })
  })

  describe('height prop', () => {
    it('uses default height of 40', () => {
      render(<AppStoreButton store={Store.AppStore} />)
      const badge = screen.getByRole('img')
      expect(badge.style.height).toBe('40px')
    })

    it('respects custom height', () => {
      render(<AppStoreButton store={Store.AppStore} height={60} />)
      const badge = screen.getByRole('img')
      expect(badge.style.height).toBe('60px')
    })
  })

  describe('className prop', () => {
    it('applies className to wrapper', () => {
      const { container } = render(<AppStoreButton store={Store.AppStore} className="my-badge" />)
      expect(container.firstElementChild).toHaveClass('my-badge')
    })
  })

  describe('QR code / device detection', () => {
    it('does not show QR by default', () => {
      render(<AppStoreButton store={Store.AppStore} url="https://example.com" />)
      expect(screen.getByRole('img')).toHaveAttribute('aria-label', 'Download on App Store')
    })

    it('shows QR code on non-Apple device when showQrCode is true', async () => {
      render(<AppStoreButton store={Store.AppStore} url="https://example.com" showQrCode />)
      await vi.waitFor(() => {
        const link = screen.getByRole('link')
        expect(link).toHaveAttribute('href', 'https://example.com')
        const svgEl = link.querySelector('svg')
        expect(svgEl).toBeTruthy()
      })
    })

    it('shows badge on iPhone even when showQrCode is true', async () => {
      Object.defineProperty(navigator, 'userAgent', {
        value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
        configurable: true,
      })

      render(<AppStoreButton store={Store.AppStore} url="https://example.com" showQrCode />)

      await vi.waitFor(() => {
        expect(screen.getByRole('img')).toHaveAttribute('aria-label', 'Download on App Store')
      })
    })

    it('shows badge on iPad even when showQrCode is true', async () => {
      Object.defineProperty(navigator, 'userAgent', {
        value: 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)',
        configurable: true,
      })

      render(<AppStoreButton store={Store.AppStore} url="https://example.com" showQrCode />)

      await vi.waitFor(() => {
        expect(screen.getByRole('img')).toHaveAttribute('aria-label', 'Download on App Store')
      })
    })

    it('does not show QR when url is missing', () => {
      render(<AppStoreButton store={Store.AppStore} showQrCode />)
      expect(screen.getByRole('img')).toHaveAttribute('aria-label', 'Download on App Store')
    })
  })

  describe('all store/action combinations', () => {
    const stores = [Store.AppStore, Store.MacAppStore, Store.AppleTV]
    const actions = [Action.Download, Action.PreOrder]

    for (const s of stores) {
      for (const a of actions) {
        it(`renders ${a} ${s} badge`, () => {
          render(<AppStoreButton store={s} action={a} />)
          const badge = screen.getByRole('img')
          expect(badge.innerHTML).toContain('<svg')
        })
      }
    }
  })
})
