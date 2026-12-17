"use client"

import Image from "next/image"

interface WorkShotProps {
  src: string
  alt: string
  className?: string
  heightClassName?: string
  priority?: boolean
}

/** Full-bleed project screenshot — no browser chrome. */
export function WorkShot({
  src,
  alt,
  className = "",
  heightClassName = "h-48 sm:h-56",
  priority = false,
}: WorkShotProps) {
  return (
    <div
      className={`studio-work-shot studio-shot-frame bg-[#E8E6DF] ${heightClassName} ${className}`}
    >
      <Image
        src={src}
        alt={alt}
        width={1440}
        height={900}
        className="w-full"
        unoptimized
        priority={priority}
      />
    </div>
  )
}
