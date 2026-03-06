import { describe, it, expect } from 'vitest'
import { Store, Action, Theme, Locale } from '../enums'

describe('Store enum', () => {
  it('has all four store types', () => {
    expect(Store.AppStore).toBe('app-store')
    expect(Store.MacAppStore).toBe('mac-app-store')
    expect(Store.AppleTV).toBe('apple-tv')
    expect(Store.TestFlight).toBe('testflight')
  })

  it('has exactly 4 members', () => {
    const values = Object.values(Store)
    expect(values).toHaveLength(4)
  })
})

describe('Action enum', () => {
  it('has download and preorder', () => {
    expect(Action.Download).toBe('download')
    expect(Action.PreOrder).toBe('preorder')
  })
})

describe('Theme enum', () => {
  it('has black and white', () => {
    expect(Theme.Black).toBe('black')
    expect(Theme.White).toBe('white')
  })
})

describe('Locale enum', () => {
  it('has 44 locales', () => {
    const values = Object.values(Locale)
    expect(values).toHaveLength(44)
  })

  it('includes RTL locales', () => {
    expect(Locale.ArSa).toBe('ar-sa')
    expect(Locale.He).toBe('he')
  })

  it('includes CJK locales', () => {
    expect(Locale.Ja).toBe('ja')
    expect(Locale.Ko).toBe('ko')
    expect(Locale.ZhCn).toBe('zh-cn')
    expect(Locale.ZhTw).toBe('zh-tw')
  })
})
