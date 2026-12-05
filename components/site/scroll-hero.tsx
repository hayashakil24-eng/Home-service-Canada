"use client"

import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react"
import { useEffect, useRef } from "react"

import { SitePhoto } from "@/components/site/site-photo"
import { useReducedMotion } from "@/hooks/use-reduced-motion"

/**
 * Scroll-driven hero (like the reference video): a tall section with a sticky screen inside.
 * As you scroll, the video plays forward (scroll back = it rewinds), the intro text fades out,
 * and a statement fades in. Full width, edge to edge (no rounded card).
 *
 * Works the same on phones, tablets and desktops. "Reduce motion": a normal still hero, no scrubbing.
 * No video yet: the photo (or placeholder) slowly zooms instead.
 */
export function ScrollHero({
  video,
  poster,
  intro,
  statement,
}: {
  video: string | null
  poster: string | null
  /** Heading, text, search bar: shown first, fades out on scroll. */
  intro: React.ReactNode
  /** Short line shown after the "clean wipe", e.g. "Professional care, visible results." */
  statement: React.ReactNode
}) {
  const reduce = useReducedMotion()
  const still = !!reduce
  const sectionRef = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  })

  // Timeline (0 = top of hero, 1 = hero about to leave)
  const introOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0])
  const introY = useTransform(scrollYProgress, [0, 0.12], [0, -40])
  const shadeOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0])
  const statementOpacity = useTransform(
    scrollYProgress,
    [0.7, 0.8, 0.95, 1],
    [0, 1, 1, 0.6]
  )
  const statementY = useTransform(scrollYProgress, [0.7, 0.8], [30, 0])
  const photoZoom = useTransform(scrollYProgress, [0, 1], [1, 1.12])

  // Scrub the video: scroll position → video time. requestAnimationFrame keeps it to one seek per frame.
  const frame = useRef(0)
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const v = videoRef.current
    if (!v || still || !v.duration) return
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      const t = Math.min(Math.max((p - 0.05) / 0.75, 0), 1) // plays between 5% and 80% of the scroll
      v.currentTime = t * (v.duration - 0.05)
    })
  })
  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  // Load the whole video into memory first. Streaming it in pieces makes scrubbing freeze/jump
  // on the live site (each seek waits for the network). Poster shows until it's ready.
  useEffect(() => {
    const v = videoRef.current
    if (!v || !video) return
    let url = ""
    let cancelled = false
    fetch(video)
      .then((r) => r.blob())
      .then((blob) => {
        if (cancelled) return
        url = URL.createObjectURL(blob)
        v.src = url
        // iPhone Safari only shows frames after the video has "played" once: a quick muted play + pause unlocks seeking.
        v.play()
          .then(() => {
            v.pause()
            v.currentTime = 0
          })
          .catch(() => {})
      })
      .catch(() => {
        v.src = video
      }) // fallback: normal streaming
    return () => {
      cancelled = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [video])

  const scrub = !!video && !reduce

  return (
    <section
      ref={sectionRef}
      className={still ? "relative" : "relative h-[280vh]"}
    >
      <div
        className={
          still
            ? "min-h-[calc(100svh-4rem)]"
            : "sticky top-16 h-[calc(100svh-4rem)]"
        }
      >
        <div className="relative isolate flex h-full min-h-[inherit] overflow-hidden bg-sky">
          {/* Media layer */}
          {scrub ? (
            <video
              ref={videoRef}
              className="absolute inset-0 -z-10 size-full object-cover object-[64%_center] lg:object-center"
              poster={poster ?? undefined}
              muted
              playsInline
              aria-hidden
            />
          ) : null}
          <motion.div
            style={still ? undefined : { scale: photoZoom }}
            className={scrub ? "hidden" : "absolute inset-0 -z-20"}
          >
            <SitePhoto
              src={poster}
              alt="A HomeHelp pro at work in a bright home"
              priority
              bare
              className="size-full rounded-none"
            />
          </motion.div>

          {/* Soft light shade behind the intro text (left side), fades with it */}
          <motion.div
            aria-hidden
            style={still ? undefined : { opacity: shadeOpacity }}
            className="absolute inset-0 -z-10 bg-background/70 lg:bg-transparent dark:bg-background/80 lg:dark:bg-transparent lg:bg-gradient-to-r lg:from-background/70 lg:from-0% lg:via-background/25 lg:via-35% lg:to-transparent lg:to-60% lg:dark:from-background/90 lg:dark:via-background/60 lg:dark:via-40% lg:dark:to-65%"
          />

          {/* Intro */}
          <motion.div
            style={still ? undefined : { opacity: introOpacity, y: introY }}
            className="relative flex w-full items-center"
          >
            {intro}
          </motion.div>

          {/* Statement after the wipe */}
          {!still && (
            <motion.div
              style={{ opacity: statementOpacity, y: statementY }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center px-5"
            >
              <p className="rounded-3xl bg-background/45 px-6 py-4 text-center text-3xl sm:px-8 sm:py-5 sm:text-4xl leading-tight font-light tracking-tight text-foreground backdrop-blur-sm lg:text-5xl">
                {statement}
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  )
}
