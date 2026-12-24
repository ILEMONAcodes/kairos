"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { EstatePhoto } from "@/lib/estate-pages";
import { prefersReducedMotion } from "@/lib/scroll";

/** How long each photo stays before the next one swipes in. */
const PHOTO_MS = 4000;
/** A sideways finger movement longer than this, and longer than it is tall, is a swipe. */
const SWIPE_PX = 40;

type Shown = { index: number; from: number; dir: 1 | -1 };

/**
 * The estate card's photos. They swipe from right to left on their own,
 * starting with the first, and a sideways swipe on a touch screen moves them
 * by hand. A tap still opens the card's link; a swipe does not. They hold
 * still while the card is hovered or has keyboard focus, while the card is off
 * screen, and with reduced motion; after a swipe they stop moving on their own.
 * A photo still loading keeps the one before it on screen.
 */
export function EstateCardPhotos({ photos, sizes }: { photos: readonly EstatePhoto[]; sizes: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState<Shown>({ index: 0, from: -1, dir: 1 });
  const [loaded, setLoaded] = useState<readonly boolean[]>(() => photos.map(() => false));
  const [auto, setAuto] = useState(false);
  const [held, setHeld] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const due = useRef(false);
  const count = photos.length;
  const markLoaded = (i: number) => setLoaded((l) => (l[i] ? l : l.map((v, j) => v || j === i)));

  // Watch the card: hover, keyboard focus, being on screen, and swipes.
  useEffect(() => {
    const card = boxRef.current?.closest("a");
    if (!card) return;
    const id = requestAnimationFrame(() => setAuto(!prefersReducedMotion()));

    const hold = () => setHeld(true);
    const release = () => setHeld(false);
    // Only a mouse hovers; a finger resting on the card should not stop it.
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hold();
    };
    const onFocusOut = (e: FocusEvent) => {
      if (!card.contains(e.relatedTarget as Node | null)) release();
    };
    // A mouse already resting on the card when the page loads fires no pointerenter.
    if (matchMedia("(hover: hover)").matches && card.matches(":hover")) hold();
    card.addEventListener("pointerenter", onEnter);
    card.addEventListener("pointerleave", release);
    card.addEventListener("focusin", hold);
    card.addEventListener("focusout", onFocusOut);

    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(card);

    let start: { x: number; y: number } | null = null;
    let swiped = false;
    const onDown = (e: PointerEvent) => {
      // A new touch: a swipe before it (which fires no click) must not block this one.
      swiped = false;
      if (e.pointerType !== "mouse") start = { x: e.clientX, y: e.clientY };
    };
    const onUp = (e: PointerEvent) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      start = null;
      if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
        swiped = true;
        due.current = false;
        // The visitor is moving the photos now, so they stop moving on their own.
        setAuto(false);
        setShown((s) => {
          const dir = dx < 0 ? 1 : -1;
          return { index: (s.index + dir + count) % count, from: s.index, dir };
        });
      }
    };
    const onCancel = () => {
      start = null;
    };
    // A swipe must not also open the link.
    const onClick = (e: MouseEvent) => {
      if (swiped) e.preventDefault();
      swiped = false;
    };
    card.addEventListener("pointerdown", onDown);
    card.addEventListener("pointerup", onUp);
    card.addEventListener("pointercancel", onCancel);
    card.addEventListener("click", onClick, true);

    return () => {
      cancelAnimationFrame(id);
      observer.disconnect();
      card.removeEventListener("pointerenter", onEnter);
      card.removeEventListener("pointerleave", release);
      card.removeEventListener("focusin", hold);
      card.removeEventListener("focusout", onFocusOut);
      card.removeEventListener("pointerdown", onDown);
      card.removeEventListener("pointerup", onUp);
      card.removeEventListener("pointercancel", onCancel);
      card.removeEventListener("click", onClick, true);
    };
  }, [count]);

  // The clock. If the next photo is still loading when its time comes, it
  // swipes in as soon as it has loaded.
  const { index } = shown;
  useEffect(() => {
    if (!auto || held || !onScreen || count < 2) return;
    const next = (index + 1) % count;
    const timer = window.setTimeout(
      () => {
        if (!loaded[next]) {
          due.current = true;
          return;
        }
        due.current = false;
        setShown({ index: next, from: index, dir: 1 });
      },
      due.current ? 0 : PHOTO_MS,
    );
    return () => window.clearTimeout(timer);
  }, [index, auto, held, onScreen, loaded, count]);

  return (
    <div ref={boxRef} className="absolute inset-0">
      {photos.map((photo, i) => {
        const current = i === shown.index;
        const leaving = i === shown.from;
        // The photo coming in and the one going out slide. The rest wait out of
        // sight: the one before on the left, the others on the right, so a swipe
        // either way brings its photo in from the side it moves from.
        const before = count > 2 && i === (shown.index - 1 + count) % count;
        const offset = current ? 0 : leaving ? -shown.dir * 100 : before ? -100 : 100;
        return (
          <div
            key={i}
            aria-hidden={current ? undefined : true}
            className={`absolute inset-0 ${photo.cardFrame ?? ""} ${current || leaving ? "transition-transform duration-700 ease-kairos" : ""}`}
            style={{ transform: `translateX(${offset}%)` }}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes={sizes}
              className={`object-cover ${photo.cardPosition ?? "object-[50%_0]"}`}
              onLoad={() => markLoaded(i)}
              onError={() => markLoaded(i)}
            />
          </div>
        );
      })}
    </div>
  );
}
