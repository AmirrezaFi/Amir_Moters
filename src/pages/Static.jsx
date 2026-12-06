import { useSite } from '../lib/site.js'
import { seo } from '../lib/seo.js'
const Page = (title, key, fb) => function P() {
  const { txt } = useSite()
  seo(`${txt(key, title)} | FARSI MOTORS`, txt(key, fb).slice(0, 150))
  return (
    <article className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="text-3xl font-bold mb-4">{txt(key + 'Title', title)}</h1>
      <p className="leading-8 whitespace-pre-line text-zinc-600 dark:text-zinc-300">{txt(key, fb)}</p>
    </article>
  )
}
export const About = Page('about', 'about', 'aboutText')
export const Contact = Page('contact', 'contact', 'contactText')
export const Faq = Page('faq', 'faq', 'faqText')
