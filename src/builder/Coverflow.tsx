"use client"

import Lightbox from "yet-another-react-lightbox"
import "yet-another-react-lightbox/styles.css"
import { useState, useLayoutEffect, useRef, type ReactNode } from "react"
import Swiper from "swiper"
import { Navigation, Pagination, EffectCoverflow, A11y } from "swiper/modules"

export function Coverflow({ slides }: { slides: { id: string; content: ReactNode }[] }) {
  const box = useRef<HTMLDivElement>(null)
  const count = slides.length
  const [index, open] = useState<number | null>(null)
  const [images, setImages] = useState<{ src: string; alt: string }[]>([])
  function enlarge(i: number) {
    const el = box.current
    if (!el || el.closest(".md-edit")) return
    setImages(
      Array.from(el.querySelectorAll<HTMLImageElement>(".swiper-slide img"), (img) => ({
        src: img.currentSrc || img.src,
        alt: img.alt,
      })),
    )
    open(i)
  }
  useLayoutEffect(() => {
    const root = box.current
    if (!root) return
    const carousel = new Swiper(root, {
      modules: [Navigation, Pagination, EffectCoverflow, A11y],
      grabCursor: count > 1,
      centeredSlides: count > 2,
      slidesPerView: count > 2 ? "auto" : count,
      effect: count > 2 ? "coverflow" : "slide",
      spaceBetween: 20,
      watchOverflow: true,
      preventClicks: false,
      preventClicksPropagation: false,
      observer: true,
      observeParents: true,
      navigation:
        count > 2
          ? {
              addIcons: false,
              nextEl: root.querySelector<HTMLElement>(".swiper-button-next"),
              prevEl: root.querySelector<HTMLElement>(".swiper-button-prev"),
            }
          : false,
      pagination:
        count > 1
          ? { el: root.querySelector<HTMLElement>(".swiper-pagination"), clickable: true }
          : false,
      a11y: {
        prevSlideMessage: "Previous image",
        nextSlideMessage: "Next image",
        paginationBulletMessage: "Go to image {{index}}",
      },
    })
    return () => carousel.destroy(true, true)
  }, [count])
  return (
    <>
      <div ref={box} className="swiper swiper-container">
        <div className="swiper-wrapper">
          {slides.map(({ id, content }, i) => (
            <div
              className="swiper-slide"
              key={id}
              role="button"
              tabIndex={0}
              aria-label={String(i + 1)}
              onClick={() => enlarge(i)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault()
                  enlarge(i)
                }
              }}
            >
              {content}
            </div>
          ))}
        </div>
        {count > 2 && (
          <>
            <div className="swiper-button-prev" />
            <div className="swiper-button-next" />
          </>
        )}
        {count > 1 && <div className="swiper-pagination" />}
      </div>
      <Lightbox open={index !== null} close={() => open(null)} index={index ?? 0} slides={images} />
    </>
  )
}
