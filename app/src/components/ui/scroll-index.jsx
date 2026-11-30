// Adapted from KokonutUI scroll-index (MIT, https://github.com/kokonut-labs/kokonutui): a side rail of ticks, one per
// marked section (`data-si` attribute), for a page that scrolls in the window. The rail is fixed beside the content
// (so it cannot affect sticky layouts), fades out once the indexed content has been passed, and opens a closed
// <details> before scrolling to it.
import {
  useEffect,
  useRef,
  useState
} from "react";
import { cn } from "@/lib/utils";
function markTicks(ticks, active) {
  ticks.forEach((tick, i) => {
    if (!tick) {
      return;
    }
    let state = "ahead";
    if (i === active) {
      state = "current";
    } else if (i < active) {
      state = "passed";
    }
    tick.dataset.state = state;
    tick.tabIndex = i === Math.max(active, 0) ? 0 : -1;
    if (i === active) {
      tick.setAttribute("aria-current", "location");
    } else {
      tick.removeAttribute("aria-current");
    }
  });
}
const RAIL = 280;
const OFFSET = 16;
const SWELL = 1.6;
const REACH = 26;
const SNAP = 18;
const FLASH = 900;
function easeInOut(t) {
  return t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2;
}
export default function ScrollIndex({
  children,
  selector = "[data-si]",
  scroller = "window",
  className
}) {
  const contentRef = useRef(null);
  const railRef = useRef(null);
  const navRef = useRef(null);
  const headRef = useRef(null);
  const labelRef = useRef(null);
  const tickRefs = useRef([]);
  const [sections, setSections] = useState([]);
  const api = useRef({ jump: () => void 0, show: () => void 0 });
  useEffect(() => {
    const box = contentRef.current;
    const content = contentRef.current;
    const rail = railRef.current;
    const head = headRef.current;
    const label = labelRef.current;
    if (!(box && content && rail && head && label)) {
      return;
    }
    const usesWindow = scroller === "window";
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    let list = [];
    let start = 0;
    let end = 1;
    let active = -1;
    let height = RAIL;
    let raf = 0;
    let tween = 0;
    let flashTimer = 0;
    let painted = false;
    let hover = null;
    let drag = null;
    const swell = [];
    const getScroll = () => usesWindow ? window.scrollY : box.scrollTop;
    const setScroll = (value) => {
      if (usesWindow) {
        window.scrollTo({ top: value, left: 0, behavior: "instant" });
      } else {
        box.scrollTop = value;
      }
    };
    const measure = () => {
      const scroll = getScroll();
      if (usesWindow) {
        const top = content.getBoundingClientRect().top + scroll;
        start = Math.max(top - OFFSET, 0);
        end = Math.max(
          top + content.offsetHeight - window.innerHeight,
          start + 1
        );
      } else {
        start = 0;
        end = Math.max(box.scrollHeight - box.clientHeight, 1);
      }
      const origin = usesWindow ? 0 : box.getBoundingClientRect().top - scroll;
      list = Array.from(content.querySelectorAll(selector)).map(
        (el) => {
          const at = Math.min(
            Math.max(
              el.getBoundingClientRect().top + scroll - origin - OFFSET,
              start
            ),
            end
          );
          return {
            el,
            text: el.dataset.si ?? el.textContent?.trim() ?? "",
            level: Number(el.tagName.slice(1)) || 2,
            at,
            pos: (at - start) / (end - start)
          };
        }
      );
      height = rail.clientHeight || RAIL;
      setSections(list.map(({ text, level, pos }) => ({ text, level, pos })));
    };
    const fraction = () => Math.min(Math.max((getScroll() - start) / (end - start), 0), 1);
    const nearest = (y) => {
      let best = -1;
      let distance = Number.POSITIVE_INFINITY;
      list.forEach((s, i) => {
        const d = Math.abs(s.pos * height - y);
        if (d < distance) {
          distance = d;
          best = i;
        }
      });
      return { index: best, distance };
    };
    const placeLabel = (index, visible) => {
      const section = list[index];
      if (!section) {
        label.style.opacity = "0";
        return;
      }
      if (label.textContent !== section.text) {
        label.textContent = section.text;
      }
      label.style.transform = `translate3d(0, ${(section.pos * height).toFixed(1)}px, 0) translateY(-50%)`;
      label.style.opacity = visible ? "1" : "0";
    };
    const current = () => {
      const scroll = getScroll() + 1;
      let index = -1;
      for (let i = 0; i < list.length; i++) {
        if (list[i].at <= scroll) {
          index = i;
        }
      }
      return index;
    };
    const paint = () => {
      raf = 0;
      if (navRef.current) navRef.current.style.opacity = getScroll() > end + 120 ? "0" : "1";
      head.style.transform = `translate3d(0, ${(fraction() * height).toFixed(1)}px, 0)`;
      const now = current();
      if (now !== active) {
        active = now;
        markTicks(tickRefs.current, active);
        if (painted && hover === null && !drag && active >= 0) {
          placeLabel(active, true);
          window.clearTimeout(flashTimer);
          flashTimer = window.setTimeout(() => {
            if (hover === null && !drag) {
              label.style.opacity = "0";
            }
          }, FLASH);
        }
      }
      let moving = false;
      tickRefs.current.forEach((tick, i) => {
        if (!tick) {
          return;
        }
        const y = (list[i]?.pos ?? 0) * height;
        const target = hover === null || reduceMotion ? 1 : 1 + SWELL * Math.exp(-((hover - y) ** 2) / (2 * REACH * REACH));
        const value = (swell[i] ?? 1) + (target - (swell[i] ?? 1)) * 0.35;
        swell[i] = Math.abs(value - target) < 5e-3 ? target : value;
        moving ||= swell[i] !== target;
        tick.style.setProperty("--swell", swell[i].toFixed(3));
      });
      painted = true;
      if (moving) {
        schedule();
      }
    };
    function schedule() {
      if (!raf) {
        raf = requestAnimationFrame(paint);
      }
    }
    const stopTween = () => {
      cancelAnimationFrame(tween);
      tween = 0;
    };
    const scrollTo = (target) => {
      stopTween();
      const from = getScroll();
      const to = Math.min(Math.max(target, 0), usesWindow ? 1e9 : end);
      if (reduceMotion || Math.abs(to - from) < 2) {
        setScroll(to);
        return;
      }
      const duration = Math.min(
        Math.max(260 + Math.abs(to - from) * 0.12, 300),
        650
      );
      const begin = performance.now();
      const step = (now) => {
        const t = Math.min((now - begin) / duration, 1);
        setScroll(from + (to - from) * easeInOut(t));
        tween = t < 1 ? requestAnimationFrame(step) : 0;
      };
      tween = requestAnimationFrame(step);
    };
    api.current = {
      jump: (index) => {
        if (list[index]?.el.tagName === "DETAILS" && !list[index].el.open) {
          list[index].el.open = true;
          measure();
        }
        const section = list[index];
        if (section) {
          scrollTo(section.at);
        }
      },
      show: (index) => {
        hover = (list[index]?.pos ?? 0) * height;
        placeLabel(index, true);
        schedule();
      }
    };
    const railY = (event) => Math.min(
      Math.max(event.clientY - rail.getBoundingClientRect().top, 0),
      height
    );
    const scrub = (y) => setScroll(start + y / height * (end - start));
    const onDown = (event) => {
      if (drag || event.button !== 0) {
        return;
      }
      event.preventDefault();
      rail.setPointerCapture(event.pointerId);
      stopTween();
      const y = railY(event);
      drag = { id: event.pointerId, moved: false, y, t: event.timeStamp, v: 0 };
      hover = y;
      rail.dataset.dragging = "";
      placeLabel(nearest(y).index, true);
      schedule();
    };
    const onMove = (event) => {
      const y = railY(event);
      if (drag && event.pointerId === drag.id) {
        const dt = Math.max(event.timeStamp - drag.t, 1);
        drag.v = drag.v * 0.4 + (y - drag.y) / dt * 0.6;
        drag.moved ||= Math.abs(y - drag.y) > 3;
        drag.y = y;
        drag.t = event.timeStamp;
        if (drag.moved) {
          scrub(y);
        }
      } else if (event.pointerType !== "mouse") {
        return;
      }
      hover = y;
      placeLabel(nearest(y).index, true);
      schedule();
    };
    const onUp = (event) => {
      if (!drag || event.pointerId !== drag.id) {
        return;
      }
      const { moved, y, v } = drag;
      drag = null;
      delete rail.dataset.dragging;
      if (event.pointerType !== "mouse") {
        hover = null;
        placeLabel(-1, false);
      }
      const projected = moved ? y + v * 120 : y;
      const hit = nearest(projected);
      if (hit.index >= 0 && (!moved || hit.distance < SNAP)) {
        api.current.jump(hit.index);
      }
      schedule();
    };
    const onLeave = () => {
      if (drag) {
        return;
      }
      hover = null;
      placeLabel(-1, false);
      schedule();
    };
    const scrollTarget = usesWindow ? window : box;
    const onScroll = () => schedule();
    const onInput = () => stopTween();
    measure();
    paint();
    const resize = new ResizeObserver(() => {
      measure();
      schedule();
    });
    resize.observe(content);
    resize.observe(box);
    scrollTarget.addEventListener("scroll", onScroll, { passive: true });
    scrollTarget.addEventListener("wheel", onInput, { passive: true });
    scrollTarget.addEventListener("touchstart", onInput, { passive: true });
    rail.addEventListener("pointerdown", onDown);
    rail.addEventListener("pointermove", onMove);
    rail.addEventListener("pointerup", onUp);
    rail.addEventListener("pointercancel", onUp);
    rail.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      stopTween();
      window.clearTimeout(flashTimer);
      resize.disconnect();
      scrollTarget.removeEventListener("scroll", onScroll);
      scrollTarget.removeEventListener("wheel", onInput);
      scrollTarget.removeEventListener("touchstart", onInput);
      rail.removeEventListener("pointerdown", onDown);
      rail.removeEventListener("pointermove", onMove);
      rail.removeEventListener("pointerup", onUp);
      rail.removeEventListener("pointercancel", onUp);
      rail.removeEventListener("pointerleave", onLeave);
    };
  }, [selector, scroller]);
  const onTickKey = (index, event) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
      return;
    }
    event.preventDefault();
    const next = Math.min(
      Math.max(index + (event.key === "ArrowDown" ? 1 : -1), 0),
      sections.length - 1
    );
    tickRefs.current[next]?.focus();
  };
  return <div className={className}><div ref={contentRef}>{children}</div><nav
    aria-label="On this page"
    className="si-nav"
    ref={navRef}
  ><div
    className="si-rail relative w-full cursor-pointer touch-none select-none data-[dragging]:cursor-grabbing"
    ref={railRef}
    style={{ height: RAIL }}
  >{sections.map((section, index) => <button
    aria-label={section.text}
    className="si-tick absolute right-0 h-4 w-3.5 -translate-y-1/2 rounded-sm"
    data-state="ahead"
    key={`${index}-${section.text}`}
    onBlur={() => labelRef.current?.style.setProperty("opacity", "0")}
    onClick={(event) => {
      if (event.detail === 0) {
        api.current.jump(index);
      }
    }}
    onFocus={() => api.current.show(index)}
    onKeyDown={(event) => onTickKey(index, event)}
    ref={(el) => {
      tickRefs.current[index] = el;
    }}
    style={{ top: `${(section.pos * 100).toFixed(3)}%` }}
    tabIndex={index === 0 ? 0 : -1}
    type="button"
  ><span className="si-bar absolute top-1/2 right-0 h-[1.5px] w-full origin-right -translate-y-1/2 scale-x-[var(--swell,1)] rounded-full" /></button>)}<span
    aria-hidden="true"
    className="si-head pointer-events-none absolute top-0 right-0 h-[2px] w-6 -translate-y-1/2 rounded-full will-change-transform"
    ref={headRef}
  /><span
    aria-hidden="true"
    className="si-label pointer-events-none absolute top-0 right-9 whitespace-nowrap opacity-0 transition-[opacity,transform] duration-150 ease-out"
    ref={labelRef}
  /></div></nav></div>;
}
