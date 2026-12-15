"use client"

import Image from "next/image"

interface BrowserFrameProps {
  url: string
  src: string
  fullSrc?: string
  alt: string
  className?: string
  frameClassName?: string
  heightClassName?: string
}

export function BrowserFrame({
  url,
  src,
  fullSrc,
  alt,
  className = "",
  frameClassName = "",
  heightClassName = "h-48 sm:h-56",
}: BrowserFrameProps) {
  return (
    <div
      className={`overflow-hidden rounded-[10px] border border-[#DFDDD5] bg-white shadow-[0_1px_0_rgba(18,18,17,0.04)] ${className}`}
    >
      <div className="flex items-center gap-2 border-b border-[#ECEAE3] bg-[#F6F5F1] px-3 py-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#E8A0A0]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#E6D08A]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#A8D4A4]" />
        </div>
        <div className="min-w-0 flex-1 truncate rounded-[5px] border border-[#E5E3DC] bg-white px-2.5 py-1 text-[10.5px] studio-mono text-[#6B6860]">
          {url}
        </div>
      </div>
      <div className={`studio-shot-frame ${heightClassName} ${frameClassName}`}>
        <Image
          src={fullSrc || src}
          alt={alt}
          width={1440}
          height={2200}
          className="w-full"
          unoptimized
        />
      </div>
    </div>
  )
}
