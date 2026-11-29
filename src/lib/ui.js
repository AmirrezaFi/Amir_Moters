export const inp = 'w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm'
export const btn = 'rounded-full bg-gold text-black px-6 py-2 text-sm font-semibold hover:opacity-90 disabled:opacity-40'
export const ghost = 'rounded-full border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-sm hover:border-gold hover:text-gold transition'
export const feats = (c, lang) => (c[lang === 'fa' ? 'featuresFa' : 'featuresEn'] || '').split(/[,،]/).map(x => x.trim()).filter(Boolean)
