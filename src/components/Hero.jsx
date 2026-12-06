import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Pagination, A11y } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/pagination'
export default function Hero({ slides, title, sub, cta }) {
  const sw = useRef(null), progressCircle = useRef(null), progressContent = useRef(null), n = slides.length
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const onAutoplayTimeLeft = (s, time, progress) => {
    progressCircle.current?.style.setProperty('--progress', 1 - progress)
    if (progressContent.current) progressContent.current.textContent = `${Math.ceil(time / 1000)}s`
  }
  const btn = 'absolute top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-gold hover:text-black text-white text-2xl grid place-items-center transition '
  return (
    <section aria-roledescription="carousel" aria-label={title} className="relative overflow-hidden bg-gradient-to-b from-black to-zinc-900 text-white h-[440px] sm:h-[520px] lg:h-[600px] grid place-items-center">
      {n > 0 && (
        <Swiper key={n} dir="ltr" className="absolute! inset-0 h-full!" modules={[Autoplay, Pagination, A11y]} onSwiper={s => (sw.current = s)}
          spaceBetween={0} loop={n > 1} speed={700} pagination={{ clickable: true }} onAutoplayTimeLeft={onAutoplayTimeLeft}
          autoplay={reduce ? false : { delay: 4000, pauseOnMouseEnter: true, disableOnInteraction: false }}>
          {slides.map((src, k) => (
            <SwiperSlide key={src}>
              <div className="relative h-full w-full">
                <img src={src} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover blur-2xl scale-110 opacity-70" />
                <img src={src} alt="" loading={k === 0 ? 'eager' : 'lazy'} onError={e => (e.currentTarget.style.display = 'none')} className="relative block h-full w-full object-contain object-center" />
              </div>
            </SwiperSlide>
          ))}
          <div className="autoplay-progress" slot="container-end">
            <svg viewBox="0 0 48 48" ref={progressCircle}><circle cx="24" cy="24" r="20"></circle></svg>
            <span ref={progressContent}></span>
          </div>
        </Swiper>
      )}
      <div className="absolute inset-0 z-[1] bg-gradient-to-t from-black/80 via-black/40 to-black/60 pointer-events-none" />
      <div className="relative z-[2] text-center px-4 py-20 pointer-events-none">
        <h1 className="text-4xl md:text-6xl font-extrabold drop-shadow">{title}</h1>
        <p className="mt-4 text-zinc-200">{sub}</p>
        <Link to="/cars" className="inline-block mt-8 rounded-full bg-gold text-black px-8 py-3 font-semibold hover:opacity-90 pointer-events-auto">{cta}</Link>
      </div>
      {n > 1 && <>
        <button aria-label="Move right" className={btn + 'right-3'} onClick={() => sw.current?.slideNext()}>‹</button>
        <button aria-label="Move left" className={btn + 'left-3'} onClick={() => sw.current?.slidePrev()}>›</button>
      </>}
    </section>
  )
}