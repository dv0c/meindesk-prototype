import * as Slider from "@radix-ui/react-slider"
import { useEffect, useState } from "react"
import Cropper from "react-easy-crop"
import { Modal, Button } from "@wordpress/components"
import {
  RotateCcw,
  RotateCw,
  FlipHorizontal2,
  FlipVertical2,
  Download,
  Crop,
  SlidersHorizontal,
  FileImage,
} from "lucide-react"
import "@fontsource-variable/inter"
import "./studio.css"
const defaults = {
  rotation: 0,
  x: 1,
  y: 1,
  zoom: 1,
  position: { x: 0, y: 0 },
  ratio: "original",
  custom: 1,
  width: 0,
  format: "webp",
  quality: 84,
  brightness: 100,
  contrast: 100,
  saturation: 100,
}
const size = (n) => (n < 1024 ? n + " B" : (n / 1024).toFixed(1) + " KB")
function encode(img, area, options, width, height, filter) {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) throw Error("Canvas unavailable")
  if (options.format === "jpeg") {
    ctx.fillStyle = "#fff"
    ctx.fillRect(0, 0, width, height)
  }
  const rotated = options.rotation % 180 !== 0
  ctx.imageSmoothingQuality = "high"
  ctx.scale(width / area.width, height / area.height)
  ctx.translate(
    (rotated ? img.height : img.width) / 2 - area.x,
    (rotated ? img.width : img.height) / 2 - area.y,
  )
  ctx.scale(options.x, options.y)
  ctx.rotate((options.rotation * Math.PI) / 180)
  ctx.filter = filter
  ctx.drawImage(img, -img.width / 2, -img.height / 2)
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob?.type === "image/" + options.format
          ? resolve(blob)
          : reject(Error("This format or size is unsupported. Try a smaller PNG or JPEG.")),
      "image/" + options.format,
      options.quality / 100,
    ),
  )
}
function Choices({ title, options, value, choose }) {
  return (
    <div className="studio-choices" role="group" aria-label={title}>
      {options.map(([id, label]) => (
        <button
          type="button"
          key={id}
          data-choice={id}
          aria-pressed={String(value) === String(id)}
          onClick={() => choose(String(id))}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
function Dimension({ label, value, change }) {
  const [draft, setDraft] = useState(null)
  return (
    <div>
      <span>{label}</span>
      <div className="pixel-field">
        <input
          aria-label={label}
          inputMode="numeric"
          value={draft ?? value}
          onFocus={(e) => e.target.select()}
          onBlur={() => setDraft(null)}
          onChange={(e) => {
            const next = e.target.value.replace(/[^0-9]/g, "").slice(0, 5)
            setDraft(next)
            if (Number(next)) change(Number(next))
          }}
        />
        <span>px</span>
      </div>
    </div>
  )
}
export function Studio({ url, close, apply, replace }) {
  const [confirm, ask] = useState(false)
  const [image, load] = useState(null),
    [area, setArea] = useState(null),
    [o, set] = useState(defaults)
  const [error, warn] = useState(""),
    [result, render] = useState(null),
    [busy, saving] = useState(false)
  const update = (patch) => {
    set((prev) => ({ ...prev, ...patch }))
    warn("")
  }
  useEffect(() => {
    let active = true,
      src
    const abort = new AbortController()
    ;(async () => {
      try {
        const response = await fetch(url, { signal: abort.signal, cache: "no-cache" })
        if (!response.ok) throw Error()
        const blob = await response.blob()
        if (!active) return
        const img = new Image()
        img.src = src = URL.createObjectURL(blob)
        await img.decode()
        if (active) load({ img, bytes: blob.size, version: response.headers.get("etag") })
      } catch {
        if (active)
          warn("Cannot edit this image. Upload the original file to your media library first.")
      }
    })()
    return () => {
      active = false
      abort.abort()
      if (src) URL.revokeObjectURL(src)
    }
  }, [url])
  const rotated = o.rotation % 180 !== 0
  const aspect =
    o.ratio === "original"
      ? image
        ? rotated
          ? image.img.height / image.img.width
          : image.img.width / image.img.height
        : 1
      : o.ratio === "custom"
        ? o.custom
        : Number(o.ratio)
  const width = o.width || area?.width || 0,
    height = Math.max(1, Math.round(width / aspect))
  const valid = width > 0 && width <= 8192 && height <= 8192 && width * height <= 24000000
  const filter =
    "brightness(" +
    o.brightness +
    "%) contrast(" +
    o.contrast +
    "%) saturate(" +
    o.saturation +
    "%)"
  useEffect(() => {
    if (!image || !area || !valid) return
    let active = true,
      src
    const timer = setTimeout(async () => {
      try {
        const blob = await encode(image.img, area, o, width, height, filter)
        if (active) {
          src = URL.createObjectURL(blob)
          render({ blob, src, o, area })
        }
      } catch (e) {
        if (active) warn(e.message)
      }
    }, 240)
    return () => {
      clearTimeout(timer)
      active = false
      if (src) URL.revokeObjectURL(src)
    }
  }, [image, area, o, valid])
  const ready = result && result.o === o && area === result.area && valid
  const name = "image-" + width + "x" + height + "." + (o.format === "jpeg" ? "jpg" : o.format)
  async function save(overwrite = false) {
    saving(true)
    try {
      const file = new File([result.blob], name, { type: result.blob.type })
      if (overwrite) await replace(file, image.version)
      else await apply(file)
      close()
    } catch (e) {
      warn(e.message)
      ask(false)
      saving(false)
    }
  }
  const slider = (key, label, min, max, step = 1) => (
    <div className="studio-control">
      <div>
        {label}
        <output>
          {Number(o[key].toFixed(2))}
          {key === "zoom" || key === "custom" ? "×" : "%"}
        </output>
      </div>
      <Slider.Root
        className="studio-slider"
        disabled={busy || confirm}
        min={min}
        max={max}
        step={step}
        value={[o[key]]}
        onValueChange={([v]) => update({ [key]: v })}
      >
        <Slider.Track className="studio-track">
          <Slider.Range className="studio-fill" />
        </Slider.Track>
        <Slider.Thumb aria-label={label} className="studio-thumb" />
      </Slider.Root>
    </div>
  )
  return (
    <Modal
      title={
        <>
          <Crop aria-hidden="true" /> Image Studio
        </>
      }
      className="image-studio"
      onRequestClose={() => {
        if (!busy) close()
      }}
      isDismissible={!busy}
      shouldCloseOnClickOutside={false}
    >
      <div className="studio-grid" inert={confirm || busy}>
        <div className="studio-stage">
          <div className="studio-photo" title="Drag to reposition. Scroll or pinch to zoom.">
            {image ? (
              <Cropper
                image={image.img.src}
                aspect={aspect}
                rotation={o.rotation}
                crop={o.position}
                zoom={o.zoom}
                maxZoom={6}
                onCropChange={(position) => set((prev) => ({ ...prev, position }))}
                onZoomChange={(zoom) => update({ zoom })}
                onCropComplete={(_, pixels) => setArea(pixels)}
                transform={`translate(${o.position.x}px,${o.position.y}px) scale(${o.x * o.zoom},${o.y * o.zoom}) rotate(${o.rotation}deg)`}
                style={{
                  // Keep both axes in bounds when the cropper swaps width and height.
                  containerStyle: rotated
                    ? {
                        containerType: "size",
                        width: "100cqmin",
                        height: "100cqmin",
                        margin: "auto",
                      }
                    : { containerType: "size" },
                  mediaStyle: {
                    filter,
                    // Fit small originals to the workspace without scaling the exported pixels.
                    width: `min(100cqw, ${(100 * image.img.width) / image.img.height}cqh)`,
                    height: "auto",
                  },
                }}
              />
            ) : (
              !error && "Loading image…"
            )}
          </div>
          <div className="studio-actions" role="group" aria-label="Transform image">
            {[-90, 90].map((turn) => (
              <Button
                key={turn}
                disabled={busy}
                onClick={() =>
                  update({
                    rotation: (o.rotation + turn + 360) % 360,
                    position: { x: 0, y: 0 },
                    width: 0,
                  })
                }
              >
                {turn < 0 ? <RotateCcw /> : <RotateCw />}
                {turn < 0 ? "Rotate left" : "Rotate right"}
              </Button>
            ))}
            <Button disabled={busy} isPressed={o.x < 0} onClick={() => update({ x: -o.x })}>
              <FlipHorizontal2 /> Flip horizontal
            </Button>
            <Button disabled={busy} isPressed={o.y < 0} onClick={() => update({ y: -o.y })}>
              <FlipVertical2 /> Flip vertical
            </Button>
          </div>
          <div role="status" className="studio-info">
            {error ||
              (!valid && area
                ? "Limit each side to 8192 px and the total to 24 megapixels."
                : image && ready
                  ? image.img.width +
                    " × " +
                    image.img.height +
                    " · " +
                    size(image.bytes) +
                    " → " +
                    width +
                    " × " +
                    height +
                    " · " +
                    size(result.blob.size) +
                    " · Still image" +
                    (!apply ? " · Download only in preview" : "")
                  : "")}
          </div>
        </div>
        <fieldset disabled={busy}>
          <strong>
            <Crop /> Crop & resize
          </strong>
          <Choices
            title="Aspect ratio"
            options={[
              ["original", "Original"],
              [1, "1:1"],
              [4 / 3, "4:3"],
              [3 / 2, "3:2"],
              [16 / 9, "16:9"],
              [4 / 5, "4:5"],
              [9 / 16, "9:16"],
              ["custom", "Custom"],
            ]}
            value={o.ratio}
            choose={(ratio) => update({ ratio, width: 0 })}
          />
          {o.ratio === "custom" && slider("custom", "Width / height", 0.15, 5, 0.01)}
          {slider("zoom", "Zoom", 1, 6, 0.01)}
          <div className="studio-size">
            <Dimension label="Width" value={width} change={(width) => update({ width })} />
            <Dimension
              label="Height"
              value={height}
              change={(v) => update({ width: Math.max(1, Math.round(v * aspect)) })}
            />
          </div>
          <strong>
            <SlidersHorizontal /> Adjustments
          </strong>
          {slider("brightness", "Brightness", 0, 200)}
          {slider("contrast", "Contrast", 0, 200)}
          {slider("saturation", "Saturation", 0, 200)}
          <strong>
            <FileImage /> Export
          </strong>
          <Choices
            title="Format"
            options={[
              ["webp", "WebP"],
              ["jpeg", "JPEG"],
              ["png", "PNG"],
            ]}
            value={o.format}
            choose={(format) => update({ format })}
          />
          {o.format === "jpeg" && <small>Transparency becomes white.</small>}
          {o.format !== "png" && slider("quality", "Quality", 1, 100)}
        </fieldset>
      </div>
      {confirm && (
        <div className="studio-confirm" role="alertdialog" aria-label="Replace original">
          <strong>Replace the original everywhere?</strong>
          <p>
            Every use of this image, including published pages, will update at the same URL. This
            cannot be undone.
          </p>
          <Button autoFocus disabled={busy} onClick={() => ask(false)}>
            Go back
          </Button>
          <Button
            isDestructive
            variant="primary"
            className="confirm-replace"
            disabled={!ready || busy}
            onClick={() => save(true)}
          >
            {busy ? "Replacing…" : "Replace everywhere"}
          </Button>
        </div>
      )}
      <div className="studio-actions studio-footer" inert={confirm}>
        <Button
          disabled={busy}
          onClick={() => {
            set(defaults)
            warn("")
          }}
        >
          Reset
        </Button>
        <a
          href={ready ? result.src : undefined}
          aria-disabled={!ready}
          download={ready ? name : undefined}
        >
          <Download /> Download
        </a>
        <Button disabled={busy} onClick={close}>
          Cancel
        </Button>
        {replace && image?.version && (
          <Button
            className="replace-original"
            variant="secondary"
            disabled={!ready || busy}
            onClick={() => ask(true)}
          >
            Replace original
          </Button>
        )}
        <Button variant="primary" disabled={!ready || busy || !apply} onClick={() => save()}>
          {busy ? "Saving…" : "Save as copy"}
        </Button>
      </div>
    </Modal>
  )
}
