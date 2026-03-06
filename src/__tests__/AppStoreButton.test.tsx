import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AppStoreButton } from '../AppStoreButton'
import { Store, Action, Theme, Locale } from '../enums'

describe('AppStoreButton', () => {
  beforeEach(() => {
    // Default: desktop user agent (non-Apple)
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
    it('renders an img with correct alt text for App Store', () => {
      render(<AppStoreButton store={Store.AppStore} />)
      const img = screen.getByAltText('Download on App Store')
      expect(img).toBeInTheDocument()
      expect(img.tagName).toBe('IMG')
    })

    it('renders pre-order alt text when action is PreOrder', () => {
      render(<AppStoreButton store={Store.AppStore} action={Action.PreOrder} />)
      expect(screen.getByAltText('Pre-order on App Store')).toBeInTheDocument()
    })

    it('renders Mac App Store badge', () => {
      render(<AppStoreButton store={Store.MacAppStore} />)
      expect(screen.getByAltText('Download on Mac App Store')).toBeInTheDocument()
    })

    it('renders Apple TV badge', () => {
      render(<AppStoreButton store={Store.AppleTV} />)
      expect(screen.getByAltText('Download on Apple TV')).toBeInTheDocument()
    })

    it('renders TestFlight badge', () => {
      render(<AppStoreButton store={Store.TestFlight} />)
      expect(screen.getByAltText('Download on TestFlight')).toBeInTheDocument()
    })

    it('uses CDN URL for App Store badges', () => {
      render(<AppStoreButton store={Store.AppStore} locale={Locale.FrFr} theme={Theme.White} />)
      const img = screen.getByRole('img')
      expect(img.getAttribute('src')).toContain('tools.applemediaservices.com')
      expect(img.getAttribute('src')).toContain('fr-fr')
      expect(img.getAttribute('src')).toContain('white')
    })

    it('uses pre-order slug when action is PreOrder', () => {
      render(<AppStoreButton store={Store.AppStore} action={Action.PreOrder} />)
      const img = screen.getByRole('img')
      expect(img.getAttribute('src')).toContain('pre-order-on')
    })

    it('uses data URI for TestFlight badges', () => {
      render(<AppStoreButton store={Store.TestFlight} />)
      const img = screen.getByRole('img')
      expect(img.getAttribute('src')).toMatch(/^data:image\/svg\+xml,/)
    })
  })

  describe('TestFlight SVG', () => {
    it('contains TestFlight text', () => {
      render(<AppStoreButton store={Store.TestFlight} />)
      const src = screen.getByRole('img').getAttribute('src')!
      const svg = decodeURIComponent(src.replace('data:image/svg+xml,', ''))
      expect(svg).toContain('TestFlight')
      expect(svg).toContain('Download on')
    })

    it('uses black theme colors', () => {
      render(<AppStoreButton store={Store.TestFlight} theme={Theme.Black} />)
      const src = screen.getByRole('img').getAttribute('src')!
      const svg = decodeURIComponent(src.replace('data:image/svg+xml,', ''))
      expect(svg).toContain('fill="#000"')
      expect(svg).toContain('fill="#fff"')
    })

    it('uses white theme colors', () => {
      render(<AppStoreButton store={Store.TestFlight} theme={Theme.White} />)
      const src = screen.getByRole('img').getAttribute('src')!
      const svg = decodeURIComponent(src.replace('data:image/svg+xml,', ''))
      expect(svg).toContain('fill="#fff"')
      expect(svg).toContain('stroke="#000"')
    })

    it('uses localized download text for French', () => {
      render(<AppStoreButton store={Store.TestFlight} locale={Locale.FrFr} />)
      const src = screen.getByRole('img').getAttribute('src')!
      const svg = decodeURIComponent(src.replace('data:image/svg+xml,', ''))
      expect(svg).toContain('Télécharger sur')
    })

    it('uses localized download text for Japanese', () => {
      render(<AppStoreButton store={Store.TestFlight} locale={Locale.Ja} />)
      const src = screen.getByRole('img').getAttribute('src')!
      const svg = decodeURIComponent(src.replace('data:image/svg+xml,', ''))
      expect(svg).toContain('ダウンロード')
    })

    it('applies RTL direction for Arabic', () => {
      render(<AppStoreButton store={Store.TestFlight} locale={Locale.ArSa} />)
      const src = screen.getByRole('img').getAttribute('src')!
      const svg = decodeURIComponent(src.replace('data:image/svg+xml,', ''))
      expect(svg).toContain('direction="rtl"')
      expect(svg).toContain('text-anchor="end"')
    })

    it('does not apply RTL for non-RTL locales', () => {
      render(<AppStoreButton store={Store.TestFlight} locale={Locale.EnUs} />)
      const src = screen.getByRole('img').getAttribute('src')!
      const svg = decodeURIComponent(src.replace('data:image/svg+xml,', ''))
      expect(svg).not.toContain('direction="rtl"')
    })

    it('falls back to English for unknown locale', () => {
      render(<AppStoreButton store={Store.TestFlight} locale={'xx-xx' as Locale} />)
      const src = screen.getByRole('img').getAttribute('src')!
      const svg = decodeURIComponent(src.replace('data:image/svg+xml,', ''))
      expect(svg).toContain('Download on')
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
      const img = screen.getByRole('img')
      expect(img).toHaveAttribute('height', '40')
    })

    it('respects custom height', () => {
      render(<AppStoreButton store={Store.AppStore} height={60} />)
      const img = screen.getByRole('img')
      expect(img).toHaveAttribute('height', '60')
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
      // Should render badge img, not QR
      expect(screen.getByRole('img')).toHaveAttribute('alt', 'Download on App Store')
    })

    it('shows QR code on non-Apple device when showQrCode is true', async () => {
      render(<AppStoreButton store={Store.AppStore} url="https://example.com" showQrCode />)
      // After useEffect, should show QR SVG (wrapped in a link)
      // QR is rendered via dangerouslySetInnerHTML, not as <img>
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
        // Should still render badge, not QR
        expect(screen.getByRole('img')).toHaveAttribute('alt', 'Download on App Store')
      })
    })

    it('shows badge on iPad even when showQrCode is true', async () => {
      Object.defineProperty(navigator, 'userAgent', {
        value: 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)',
        configurable: true,
      })

      render(<AppStoreButton store={Store.AppStore} url="https://example.com" showQrCode />)

      await vi.waitFor(() => {
        expect(screen.getByRole('img')).toHaveAttribute('alt', 'Download on App Store')
      })
    })

    it('does not show QR when url is missing', () => {
      render(<AppStoreButton store={Store.AppStore} showQrCode />)
      expect(screen.getByRole('img')).toHaveAttribute('alt', 'Download on App Store')
    })
  })
})
