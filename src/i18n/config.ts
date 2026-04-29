// src/i18n/config.ts
export const LOCALES = ['it', 'en'] as const
export type Locale = typeof LOCALES[number]
export const DEFAULT_LOCALE: Locale = 'it'
export const NON_DEFAULT_LOCALES = LOCALES.filter((l) => l !== DEFAULT_LOCALE) as Locale[]

export const ui: Record<Locale, Record<string, string>> = {
  it: {
    'nav.home': 'Home',
    'nav.blog': 'Blog',
    'nav.shop': 'Shop',
    'blog.readMore': 'Leggi di più',
    'blog.publishedAt': 'Pubblicato il',
    'shop.addToCart': 'Aggiungi al carrello',
    'shop.cart': 'Carrello',
    'shop.checkout': 'Checkout',
    'shop.emptyCart': 'Il carrello è vuoto',
    'shop.price': 'Prezzo',
    'shop.outOfStock': 'Esaurito',
    '404.title': 'Pagina non trovata',
    '404.back': 'Torna alla home',
  },
  en: {
    'nav.home': 'Home',
    'nav.blog': 'Blog',
    'nav.shop': 'Shop',
    'blog.readMore': 'Read more',
    'blog.publishedAt': 'Published on',
    'shop.addToCart': 'Add to cart',
    'shop.cart': 'Cart',
    'shop.checkout': 'Checkout',
    'shop.emptyCart': 'Your cart is empty',
    'shop.price': 'Price',
    'shop.outOfStock': 'Out of stock',
    '404.title': 'Page not found',
    '404.back': 'Back to home',
  },
}

export function t(locale: Locale, key: string): string {
  return ui[locale]?.[key] ?? ui[DEFAULT_LOCALE][key] ?? key
}

export function getLocalePath(locale: Locale, path = ''): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  if (locale === DEFAULT_LOCALE) return cleanPath || '/'
  return `/${locale}${cleanPath}`
}
