"use client"

/* Resort property map: a thumbnail card under the gallery that opens the full
   map in a full-screen viewer. Click or tap the map to zoom; drag to pan with a
   mouse, scroll or swipe on touch. */

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react"

import s from "./florida.module.css"

const FULL_SRC = "/florida/resort-map.webp"
const FULL_WIDTH = 3000
const THUMB_SRC = "/florida/resort-map-thumb.webp"
const TITLE = "Fort Lauderdale Marriott Harbor Beach resort map"

function ExpandIcon({ size = 18 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
    </svg>
  )
}

export function ResortMap() {
  const [open, setOpen] = useState(false)

  return (
    <div className={s.mapCard}>
      <div className={s.mapText}>
        <span className={s.eyebrow}>Resort Map</span>
        <h3 className={s.mapTitle}>Courts, Pool And Beach, All On One Property</h3>
        <p className={s.mapBody}>
          The pickleball courts sit at the south end of the resort. The lagoon pool, spa, beach bars and four paths
          down to the sand are all on the same grounds, so there&apos;s no driving between court time and beach time.
        </p>
        <button type="button" className={s.mapBtn} onClick={() => setOpen(true)}>
          <ExpandIcon />
          View Full Map
        </button>
      </div>

      <button type="button" className={s.mapThumb} onClick={() => setOpen(true)} aria-label="Open the full resort map">
        <img src={THUMB_SRC} alt="Resort map showing the pickleball courts, pools, spa, restaurants and beach" loading="lazy" width={1400} height={888} />
        <span className={s.mapPin} aria-hidden="true">
          <span className={s.mapPinTag}>Your courts</span>
        </span>
        <span className={s.mapExpand} aria-hidden="true">
          <ExpandIcon size={16} />
          Expand map
        </span>
      </button>

      {open && <MapViewer onClose={() => setOpen(false)} />}
    </div>
  )
}

function MapViewer({ onClose }: { onClose: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const [zoomed, setZoomed] = useState(false)
  const [zoomWidth, setZoomWidth] = useState(FULL_WIDTH)
  // Point (0–1 of the image) to keep under the cursor, and where it was on screen.
  const anchor = useRef<{ fx: number; fy: number; cx: number; cy: number } | null>(null)
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null)

  const zoomAt = useCallback(
    (clientX?: number, clientY?: number) => {
      const img = imgRef.current
      const stage = stageRef.current
      if (!img || !stage) return
      if (zoomed) {
        anchor.current = null
        setZoomed(false)
        return
      }
      const r = img.getBoundingClientRect()
      const sr = stage.getBoundingClientRect()
      const cx = clientX ?? sr.left + sr.width / 2
      const cy = clientY ?? sr.top + sr.height / 2
      anchor.current = {
        fx: Math.min(1, Math.max(0, (cx - r.left) / r.width)),
        fy: Math.min(1, Math.max(0, (cy - r.top) / r.height)),
        cx: cx - sr.left,
        cy: cy - sr.top,
      }
      // About 2.5x the fitted size, at least 1400px so labels read on phones, never past the source.
      setZoomWidth(Math.round(Math.min(FULL_WIDTH, Math.max(r.width * 2.5, 1400))))
      setZoomed(true)
    },
    [zoomed],
  )

  // After zooming in, scroll so the clicked point stays under the cursor.
  useLayoutEffect(() => {
    const stage = stageRef.current
    const img = imgRef.current
    const a = anchor.current
    if (!zoomed || !stage || !img || !a) return
    const left = img.offsetLeft + a.fx * img.offsetWidth - a.cx
    const top = img.offsetTop + a.fy * img.offsetHeight - a.cy
    stage.scrollTo({ left, top })
  }, [zoomed, zoomWidth])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        onClose()
      } else if (e.key === "Tab") {
        const root = rootRef.current
        if (!root) return
        const items = Array.from(root.querySelectorAll("button"))
        if (!items.length) return
        const first = items[0]
        const last = items[items.length - 1]
        const active = document.activeElement
        if (e.shiftKey && (active === first || !root.contains(active))) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && (active === last || !root.contains(active))) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener("keydown", onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const opener = document.activeElement as HTMLElement | null
    const t = setTimeout(() => closeRef.current?.focus(), 0)
    return () => {
      document.removeEventListener("keydown", onKey)
      clearTimeout(t)
      document.body.style.overflow = prevOverflow
      if (opener && document.contains(opener)) setTimeout(() => opener.focus(), 0)
    }
  }, [onClose])

  // Mouse: drag to pan when zoomed; a click without movement toggles zoom.
  // Touch and pen scroll natively, and a tap arrives as a click.
  const onPointerDown = (e: PointerEvent<HTMLImageElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return
    const stage = stageRef.current
    if (!stage) return
    drag.current = { x: e.clientX, y: e.clientY, left: stage.scrollLeft, top: stage.scrollTop, moved: false }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: PointerEvent<HTMLImageElement>) => {
    const d = drag.current
    const stage = stageRef.current
    if (!d || !stage) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (!d.moved && Math.hypot(dx, dy) > 5) d.moved = true
    if (d.moved && zoomed) stage.scrollTo({ left: d.left - dx, top: d.top - dy })
  }
  const onPointerUp = () => {
    // Leave drag.current set until the click handler has read it.
    setTimeout(() => {
      drag.current = null
    }, 0)
  }

  return (
    <div
      ref={rootRef}
      className={s.mapOverlay}
      role="dialog"
      aria-modal="true"
      aria-label={TITLE}
    >
      <div className={s.mapBar}>
        <span className={s.mapBarTitle}>Resort Map</span>
        <span className={s.mapHint}>{zoomed ? "Drag or scroll to look around" : "Click or tap the map to zoom in"}</span>
        <div className={s.mapTools}>
          <button
            type="button"
            className={s.mapTool}
            onClick={() => zoomAt()}
            aria-label={zoomed ? "Zoom out" : "Zoom in"}
          >
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5M8 11h6" />
              {!zoomed && <path d="M11 8v6" />}
            </svg>
          </button>
          <button ref={closeRef} type="button" className={s.mapTool} onClick={onClose} aria-label="Close map">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
      <div
        ref={stageRef}
        className={`${s.mapStage} ${zoomed ? s.mapStageZoomed : ""}`}
        onClick={(e) => {
          if (e.target === e.currentTarget && !zoomed) onClose()
        }}
      >
        <img
          ref={imgRef}
          src={FULL_SRC}
          alt="Full resort map of the Fort Lauderdale Marriott Harbor Beach Resort & Spa, from the pickleball and tennis courts at the south end to the ballrooms at the north end, with the pools, spa, restaurants and beach access along the ocean"
          width={FULL_WIDTH}
          height={2336}
          draggable={false}
          className={s.mapFull}
          style={zoomed ? { width: zoomWidth } : undefined}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClick={(e) => {
            if (drag.current?.moved) return
            zoomAt(e.clientX, e.clientY)
          }}
        />
      </div>
    </div>
  )
}
