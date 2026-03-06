import { describe, it, expect } from 'vitest'
import * as pkg from '../index'

describe('package exports', () => {
  it('exports AppStoreButton component', () => {
    expect(pkg.AppStoreButton).toBeDefined()
    expect(typeof pkg.AppStoreButton).toBe('function')
  })

  it('exports Store enum', () => {
    expect(pkg.Store).toBeDefined()
    expect(pkg.Store.AppStore).toBe('app-store')
  })

  it('exports Action enum', () => {
    expect(pkg.Action).toBeDefined()
    expect(pkg.Action.Download).toBe('download')
  })

  it('exports Theme enum', () => {
    expect(pkg.Theme).toBeDefined()
    expect(pkg.Theme.Black).toBe('black')
  })

  it('exports Locale enum', () => {
    expect(pkg.Locale).toBeDefined()
    expect(pkg.Locale.EnUs).toBe('en-us')
  })

  it('does not export internal functions', () => {
    const exportedKeys = Object.keys(pkg)
    expect(exportedKeys).toEqual(
      expect.arrayContaining(['AppStoreButton', 'Store', 'Action', 'Theme', 'Locale'])
    )
    expect(exportedKeys).not.toContain('generateTestFlightSvg')
    expect(exportedKeys).not.toContain('getCdnBadgeUrl')
    expect(exportedKeys).not.toContain('useIsAppleDevice')
    expect(exportedKeys).not.toContain('useQrSvg')
  })
})
