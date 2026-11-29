import { createContext, useContext, useEffect, useState } from 'react'
import extra from './extra.js'
import { useQuery } from '@tanstack/react-query'
import { api } from './api.js'
const dict = {
  fa: { home:'خانه', cars:'خودروها', login:'ورود', brands:'برندها', featured:'خودروهای ویژه', all:'همه',
    heroTitle:'نمایشگاه خودروهای لوکس', heroSub:'بهترین خودروهای دنیا، در انتظار شما', browse:'مشاهده خودروها',
    filters:'فیلتر', clear:'پاک کردن', type:'نوع', price:'حداکثر قیمت', inStock:'فقط موجود', sort:'مرتب‌سازی',
    newest:'جدیدترین', cheap:'ارزان‌ترین', pricey:'گران‌ترین', loadMore:'نمایش بیشتر', loading:'در حال بارگذاری...',
    sedan:'سدان', suv:'شاسی‌بلند', coupe:'کوپه', soldOut:'ناموجود', details:'مشخصات', notFound:'صفحه پیدا نشد', empty:'خودرویی یافت نشد',
    engine:'موتور', hp:'قدرت', gearbox:'گیربکس', fuel:'مصرف', auto:'اتوماتیک', footer:'همه حقوق محفوظ است.', retry:'تلاش دوباره', error:'خطا در دریافت اطلاعات' },
  en: { home:'Home', cars:'Cars', login:'Login', brands:'Brands', featured:'Featured Cars', all:'All',
    heroTitle:'Luxury Car Showroom', heroSub:'The world’s finest cars, waiting for you', browse:'Browse Cars',
    filters:'Filters', clear:'Clear all', type:'Type', price:'Max price', inStock:'In stock only', sort:'Sort by',
    newest:'Newest', cheap:'Price: low to high', pricey:'Price: high to low', loadMore:'Load more', loading:'Loading...',
    sedan:'Sedan', suv:'SUV', coupe:'Coupe', soldOut:'Sold out', details:'Specifications', notFound:'Page not found', empty:'No cars found',
    engine:'Engine', hp:'Power', gearbox:'Gearbox', fuel:'Consumption', auto:'Automatic', footer:'All rights reserved.', retry:'Retry', error:'Failed to load data' }
}
const Ctx = createContext()
export function PrefsProvider({ children }) {
  const [lang, setLang] = useState(localStorage.getItem('lang') || 'fa')
  const [dark, setDark] = useState(localStorage.getItem('theme') !== 'light')
  const { data: st } = useQuery({ queryKey: ['settings'], queryFn: () => api.get('/settings').then(r => r.data) })
  useEffect(() => { document.documentElement.style.setProperty('--color-gold', st?.accent || '#c9a24b') }, [st?.accent])
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr'
    localStorage.setItem('lang', lang)
  }, [lang])
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])
  const t = k => st?.labels?.[lang]?.[k] || (dict[lang][k] ?? extra[lang][k] ?? k)
  const fmt = n => '$' + Number(n).toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-US')
  return <Ctx.Provider value={{ lang, setLang, dark, setDark, t, fmt }}>{children}</Ctx.Provider>
}
export const usePrefs = () => useContext(Ctx)

export const defaults = { fa: { ...dict.fa, ...extra.fa }, en: { ...dict.en, ...extra.en } }
