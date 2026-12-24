"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import siteVisit from "@/public/images/hero-site-visit.jpg";
import teamWave from "@/public/images/hero-team-wave.jpg";
import teamLoader from "@/public/images/hero-team-loader.jpg";
import { clamp01, prefersReducedMotion, useScrollFrame } from "@/lib/scroll";

type Slide =
  | {
      kind: "image";
      src: StaticImageData;
      alt: string;
      /** Crop and zoom classes. */
      crop: string;
      /** Shown only from 641px up. */
      wideOnly?: boolean;
      /** Width hint for the browser, when it differs from PHOTO_SIZES. */
      sizes?: string;
    }
  | { kind: "video"; src: string; label: string };

/*
 * The photos, then the loader clip, then back to the first photo.
 *
 * Each crop keeps the KAIROS print on a vest whole and clear of the headline
 * panel at every width from 360px to 1920px. On phones the panel crosses the
 * middle of the coin; from 641px it covers the coin's left side.
 */
const SLIDES: Slide[] = [
  {
    kind: "image",
    src: siteVisit,
    alt: "A Kairos team member and two others looking over land being cleared",
    // From 641px, show the photo's left side: the whole name clears the panel and more of the cleared land shows.
    crop: "sm:object-[8%_50%]",
  },
  {
    kind: "image",
    src: teamWave,
    alt: "A smiling Kairos team member in a high-visibility vest giving a peace sign on site",
    crop: "object-[4%_50%]",
    // On phones the panel would sit across either his face or the name on his vest, so phones skip this photo.
    wideOnly: true,
  },
  {
    kind: "image",
    src: teamLoader,
    alt: "Kairos team members in high-visibility vests watching a wheel loader on site",
    // On phones, zoom in a little so the name on the right-hand vest sits above the panel.
    crop: "max-sm:object-[64%_50%] max-sm:origin-[100%_120%] max-sm:scale-[1.2]",
    // PHOTO_SIZES with the phone width times the 1.2 zoom.
    sizes: "(max-width: 640px) 198vw, min(86vw, 1374px)",
  },
  {
    kind: "video",
    src: "/images/hero-loader.mp4",
    label: "A wheel loader on cleared red earth, seen from a drone",
  },
];

/**
 * How wide each photo is drawn, so the browser loads a file sharp enough for the
 * name on the vests. A photo fills the frame's height (106% of the coin), so a
 * 3:2 photo is 1.59 times as wide as the coin: 104vw on phones, min(54vw, 864px)
 * from 641px.
 */
const PHOTO_SIZES = "(max-width: 640px) 165vw, min(86vw, 1374px)";

/** How long each photo stays before the next one fades in. The clip plays to its end (4 seconds). */
const PHOTO_MS = 4000;
/** How long the clip may take to start before that round goes on without it. */
const CLIP_WAIT_MS = 5000;
const VIDEO_INDEX = SLIDES.findIndex((s) => s.kind === "video");
const WIDE = "(min-width: 641px)";

function isShown(i: number) {
  const slide = SLIDES[i];
  return !(slide.kind === "image" && slide.wideOnly) || window.matchMedia(WIDE).matches;
}

/** The next slide after i that this screen shows. */
function nextShown(i: number) {
  let next = (i + 1) % SLIDES.length;
  while (!isShown(next)) next = (next + 1) % SLIDES.length;
  return next;
}

type NavigatorWithConnection = Navigator & { connection?: { saveData?: boolean } };

/**
 * The hero slideshow inside the gold coin: it changes on its own, with no
 * buttons on show. Tapping or clicking the picture pauses it or plays it
 * again; for keyboard and screen reader users that tap area is a real button
 * (WCAG 2.2.2). It pauses itself off screen, starts paused with reduced
 * motion or Data Saver, and without JavaScript the first photo stays. A
 * photo's time starts once it has loaded, and a photo still loading keeps the
 * one before it on screen. The clip downloads after the page has loaded. Its
 * turn starts it playing behind the photo and fades to it once it moves
 * (iPhones load video only when asked to play), and if it does not start in
 * time that round goes on without it. The whole frame drifts up 5.5% over the
 * first 800px.
 */
export function HeroSlideshow() {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  // Which photos have loaded: a photo's time starts only once it shows, and the
  // slideshow waits on the next photo rather than fading to an empty coin.
  const [loaded, setLoaded] = useState<readonly boolean[]>(() => SLIDES.map(() => false));
  const markLoaded = (i: number) => setLoaded((l) => (l[i] ? l : l.map((v, j) => v || j === i)));
  const remaining = useRef(PHOTO_MS);
  const shownIndex = useRef(0);
  const clipAllowed = useRef(true);

  const running = ready && !paused && onScreen;

  useScrollFrame(({ still }) => {
    const frame = frameRef.current;
    const box = frame?.closest(".hbox");
    if (!frame || !box) return;
    const p = still ? 0 : clamp01(-box.getBoundingClientRect().top / 800);
    frame.style.transform = `translateY(${-5.5 * p}%)`;
  });

  // Start-up: decide whether to move on its own, watch whether the hero is on
  // screen and the window's width, and fetch the clip once the page has loaded.
  useEffect(() => {
    const video = videoRef.current;
    const frame = frameRef.current;
    if (!video || !frame) return;
    video.muted = true; // Browsers only autoplay muted video; set the property, not just the attribute.

    // The first photo gets its full time after the hero's fade-in has finished.
    const fadeIn = frame.getAnimations().find((a) => (a as CSSAnimation).animationName === "develop");
    const fadeEnd = Number(fadeIn?.effect?.getComputedTiming().endTime ?? 0);
    const fadeLeft = fadeIn ? Math.max(0, fadeEnd - Number(fadeIn.currentTime ?? fadeEnd)) : 0;
    remaining.current = PHOTO_MS + fadeLeft;

    const saveData = (navigator as NavigatorWithConnection).connection?.saveData === true;
    clipAllowed.current = !saveData;
    // A clip that failed to load is left out from then on, rather than waited for each round.
    const source = video.querySelector("source");
    const onClipError = () => {
      clipAllowed.current = false;
    };
    source?.addEventListener("error", onClipError);
    const still = prefersReducedMotion() || saveData;
    const id = requestAnimationFrame(() => {
      setPaused(still);
      setReady(true);
    });

    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(frame);

    // A photo that only wide screens show moves on when the window narrows.
    const wide = window.matchMedia(WIDE);
    const onWidth = () => setIndex((i) => (isShown(i) ? i : nextShown(i)));
    wide.addEventListener("change", onWidth);

    let idle: number | undefined;
    const fetchClip = () => {
      const load = () => {
        video.preload = "auto";
        video.load();
      };
      if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(load, { timeout: 3000 });
      else load(); // Safari has no requestIdleCallback.
    };
    if (!saveData) {
      if (document.readyState === "complete") fetchClip();
      else window.addEventListener("load", fetchClip, { once: true });
    }

    return () => {
      cancelAnimationFrame(id);
      observer.disconnect();
      wide.removeEventListener("change", onWidth);
      source?.removeEventListener("error", onClipError);
      window.removeEventListener("load", fetchClip);
      if (idle !== undefined) window.cancelIdleCallback(idle);
    };
  }, []);

  // The clock: a photo waits out its time (keeping what is left across a
  // pause); the clip plays from the start and moves on when it ends.
  useEffect(() => {
    const video = videoRef.current;
    if (!running || !video) return;
    const isNewSlide = shownIndex.current !== index;
    shownIndex.current = index;

    if (SLIDES[index].kind === "image") {
      if (isNewSlide) remaining.current = PHOTO_MS;
      if (!loaded[index]) return; // runs again when it has loaded
      const startedAt = performance.now();
      // "starting": the clip has been asked to play and this photo still shows.
      let clip: "not yet" | "starting" | "settled" = "not yet";
      let giveUp: number | undefined;
      const source = video.querySelector("source");
      const stopClip = () => {
        clip = "settled";
        window.clearTimeout(giveUp);
        source?.removeEventListener("error", skipClip);
      };
      const showClip = () => {
        if (clip !== "starting") return;
        stopClip();
        setIndex(VIDEO_INDEX);
      };
      function skipClip() {
        if (clip !== "starting") return;
        stopClip();
        video?.pause();
        setIndex(nextShown(VIDEO_INDEX));
      }
      const timer = window.setTimeout(() => {
        const next = nextShown(index);
        if (next !== VIDEO_INDEX || !clipAllowed.current) {
          const photo = next === VIDEO_INDEX ? nextShown(next) : next;
          // A photo still loading keeps this one up; this effect runs again when it has loaded.
          if (loaded[photo]) setIndex(photo);
          return;
        }
        clip = "starting";
        source?.addEventListener("error", skipClip);
        giveUp = window.setTimeout(skipClip, CLIP_WAIT_MS);
        video.currentTime = 0;
        video.play().then(showClip, skipClip);
      }, remaining.current);
      return () => {
        window.clearTimeout(timer);
        if (clip === "starting") {
          // Paused or off screen while the clip was starting: try again on resume.
          stopClip();
          video.pause();
        }
        remaining.current = Math.max(0, remaining.current - (performance.now() - startedAt));
      };
    }

    // The clip is already playing when its turn begins; after a pause it carries on.
    const onEnded = () => setIndex(nextShown(index));
    video.addEventListener("ended", onEnded);
    if (video.paused) video.play().catch(onEnded);
    return () => {
      video.removeEventListener("ended", onEnded);
      video.pause();
    };
  }, [index, running, loaded]);

  return (
    <>
      <div ref={frameRef} className="develop relative h-[106%] w-full">
        {SLIDES.map((slide, i) => {
          const active = i === index;
          const fade = `absolute inset-0 transition-opacity duration-[900ms] ease-in-out ${active ? "opacity-100" : "opacity-0"}`;
          return slide.kind === "image" ? (
            <Image
              key={i}
              src={slide.src}
              alt={slide.alt}
              aria-hidden={active ? undefined : true}
              fill
              className={`object-cover ${slide.crop} ${slide.wideOnly ? "max-sm:hidden" : ""} ${fade}`}
              sizes={slide.sizes ?? PHOTO_SIZES}
              preload={i === 0}
              fetchPriority={i === 0 ? "high" : "low"}
              onLoad={() => markLoaded(i)}
              // A photo that fails to load must not stop the slideshow.
              onError={() => markLoaded(i)}
            />
          ) : (
            <div key={i} role="img" aria-label={slide.label} aria-hidden={active ? undefined : true} className={fade}>
              <video
                ref={videoRef}
                className="block h-full w-full object-cover"
                muted
                playsInline
                preload="none"
                disablePictureInPicture
                disableRemotePlayback
                aria-hidden="true"
                tabIndex={-1}
              >
                <source src={slide.src} type="video/mp4" />
              </video>
            </div>
          );
        })}
      </div>
      {ready && (
        // No icon: the whole picture is the control.
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Play the slideshow" : "Pause the slideshow"}
          className="absolute inset-0 cursor-pointer rounded-full border-0 bg-transparent p-0 focus-visible:shadow-[inset_0_0_0_6px_#022276] focus-visible:outline-[3px] focus-visible:outline-offset-[-9px] focus-visible:outline-white"
        />
      )}
    </>
  );
}
