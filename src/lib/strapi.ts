// src/lib/strapi.ts
const STRAPI_URL = import.meta.env.PUBLIC_STRAPI_URL
const STRAPI_TOKEN = import.meta.env.STRAPI_API_TOKEN

export interface StrapiMeta {
  pagination?: { page: number; pageSize: number; pageCount: number; total: number }
}

export interface StrapiListResponse<T> {
  data: T[]
  meta: StrapiMeta
}

export interface StrapiSingleResponse<T> {
  data: T | null
  meta: StrapiMeta
}

export interface StrapiImage {
  id: number
  documentId: string
  url: string
  alternativeText: string | null
  width: number
  height: number
  formats: Record<string, { url: string; width: number; height: number }>
}

export interface StrapiSeo {
  metaTitle: string
  metaDescription: string
  shareImage?: StrapiImage
}

export interface Page {
  id: number
  documentId: string
  title: string
  slug: string
  blocks: PageBlock[]
  seo?: StrapiSeo
  locale: string
}

export type PageBlock =
  | { __component: 'blocks.hero'; title: string; subtitle?: string; cta?: string; ctaUrl?: string; image?: StrapiImage }
  | { __component: 'blocks.rich-text'; body: string }

export interface Post {
  id: number
  documentId: string
  title: string
  slug: string
  content: string
  excerpt?: string
  cover?: StrapiImage
  author?: Author
  categories?: Category[]
  seo?: StrapiSeo
  locale: string
  publishedAt: string
}

export interface Category {
  id: number
  documentId: string
  name: string
  slug: string
  description?: string
}

export interface Author {
  id: number
  documentId: string
  name: string
  bio?: string
  avatar?: StrapiImage
}

export interface NavItem {
  label: string
  url: string
  openInNewTab: boolean
}

export interface Navigation {
  id: number
  documentId: string
  position: 'header' | 'footer'
  items: NavItem[]
  locale: string
}

export interface Global {
  id: number
  documentId: string
  siteName: string
  logo?: StrapiImage
  favicon?: StrapiImage
  defaultSeo?: StrapiSeo
  locale: string
}

export interface Product {
  id: number
  documentId: string
  name: string
  slug: string
  description?: string
  price: number
  images?: StrapiImage[]
  variants?: ProductVariant[]
  seo?: StrapiSeo
  locale: string
}

export interface ProductVariant {
  id: number
  documentId: string
  sku: string
  size?: string
  color?: string
  stock: number
  priceOverride?: number
}

const IMG_FIELDS = ['url', 'alternativeText', 'width', 'height', 'formats']

function imgPopulate(key: string): Record<string, string> {
  return Object.fromEntries(IMG_FIELDS.map((f, i) => [`populate[${key}][fields][${i}]`, f]))
}

async function fetchAPI<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const searchParams = new URLSearchParams(params)
  const qs = searchParams.toString()
  const url = `${STRAPI_URL}/api${path}${qs ? `?${qs}` : ''}`
  try {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${STRAPI_TOKEN}` },
    })
    if (!res.ok) throw new Error(`Strapi ${res.status}: ${url}`)
    return res.json() as Promise<T>
  } catch (e) {
    console.warn(`[strapi] fetch failed: ${url} — ${(e as Error).message}`)
    return { data: null, meta: {} } as T
  }
}

export async function getPages(locale: string): Promise<Page[]> {
  const res = await fetchAPI<StrapiListResponse<Page>>('/pages', {
    locale,
    'pagination[pageSize]': '100',
    'populate[blocks][populate]': '*',
    'populate[seo][populate]': '*',
  })
  return res.data ?? []
}

export async function getPageBySlug(slug: string, locale: string): Promise<Page | null> {
  const res = await fetchAPI<StrapiListResponse<Page>>('/pages', {
    locale,
    'filters[slug][$eq]': slug,
    'populate[blocks][populate]': '*',
    'populate[seo][populate]': '*',
  })
  return (res.data ?? [])[0] ?? null
}

export async function getPosts(locale: string, page = 1, pageSize = 10): Promise<StrapiListResponse<Post>> {
  const res = await fetchAPI<StrapiListResponse<Post>>('/posts', {
    locale,
    'pagination[page]': String(page),
    'pagination[pageSize]': String(pageSize),
    ...imgPopulate('cover'),
    'populate[author][fields][0]': 'name',
    'populate[author][fields][1]': 'bio',
    'populate[categories][fields][0]': 'name',
    'populate[categories][fields][1]': 'slug',
    sort: 'publishedAt:desc',
  })
  return { data: res.data ?? [], meta: res.meta ?? {} }
}

export async function getPostBySlug(slug: string, locale: string): Promise<Post | null> {
  const res = await fetchAPI<StrapiListResponse<Post>>('/posts', {
    locale,
    'filters[slug][$eq]': slug,
    ...imgPopulate('cover'),
    'populate[author][fields][0]': 'name',
    'populate[author][fields][1]': 'bio',
    ...Object.fromEntries(IMG_FIELDS.map((f, i) => [`populate[author][populate][avatar][fields][${i}]`, f])),
    'populate[categories][fields][0]': 'name',
    'populate[categories][fields][1]': 'slug',
    'populate[seo][populate]': '*',
  })
  return (res.data ?? [])[0] ?? null
}

export async function getNavigation(position: 'header' | 'footer', locale: string): Promise<Navigation | null> {
  const res = await fetchAPI<StrapiListResponse<Navigation>>('/navigations', {
    locale,
    'filters[position][$eq]': position,
    'populate[items]': '*',
  })
  return (res.data ?? [])[0] ?? null
}

export async function getGlobal(locale: string): Promise<Global | null> {
  const res = await fetchAPI<StrapiSingleResponse<Global>>('/global', {
    locale,
    ...imgPopulate('logo'),
    ...imgPopulate('favicon'),
    'populate[defaultSeo][populate]': '*',
  })
  return res.data
}

export async function getProducts(locale: string, page = 1, pageSize = 12): Promise<StrapiListResponse<Product>> {
  const res = await fetchAPI<StrapiListResponse<Product>>('/products', {
    locale,
    'pagination[page]': String(page),
    'pagination[pageSize]': String(pageSize),
    ...imgPopulate('images'),
    sort: 'createdAt:desc',
  })
  return { data: res.data ?? [], meta: res.meta ?? {} }
}

export async function getProductBySlug(slug: string, locale: string): Promise<Product | null> {
  const res = await fetchAPI<StrapiListResponse<Product>>('/products', {
    locale,
    'filters[slug][$eq]': slug,
    ...imgPopulate('images'),
    'populate[variants]': '*',
    'populate[seo][populate]': '*',
  })
  return (res.data ?? [])[0] ?? null
}
