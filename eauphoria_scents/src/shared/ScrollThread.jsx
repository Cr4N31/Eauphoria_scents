import { useEffect, useRef, useState } from "react";

const K = 0.62; // 0.55 is a true ellipse; higher gives words more room

const PETAL = "M0 0 C3 -3 8 -10 15 -7 C21 -3 19 5 13 6 C8 7 3 3 0 0Z";
const SPACING = 46; // px between petals: lower = fuller

// Places petals along the path, skipping any that would cover text
function plantPetals(path, group, box) {
  const base = box.getBoundingClientRect();
  const range = document.createRange();
  const text = [...box.querySelectorAll("h2, h3, p, a")].flatMap((el) => {
    range.selectNodeContents(el);
    return [...range.getClientRects()].map((r) => ({
      l: r.left - base.left,
      r: r.right - base.left,
      t: r.top - base.top + r.height * 0.22,
      b: r.bottom - base.top - r.height * 0.22,
    }));
  });
  const covers = (x, y) =>
    text.some((t) => x > t.l && x < t.r && y > t.t && y < t.b);

  const total = path.getTotalLength();
  const petals = [];
  group.replaceChildren();

  for (let i = 0, at = 24; at < total - 30; i++, at += SPACING) {
    const here = path.getPointAtLength(at);
    const next = path.getPointAtLength(at + 1);
    const heading =
      (Math.atan2(next.y - here.y, next.x - here.x) * 180) / Math.PI;
    const angle = heading + (i % 2 ? 50 : -50); // alternate sides
    const size = [0.8, 1, 0.65][i % 3];
    const rad = (angle * Math.PI) / 180;
    const blocked = [0, 9, 18].some((n) =>
      covers(
        here.x + Math.cos(rad) * n * size,
        here.y + Math.sin(rad) * n * size,
      ),
    );
    if (blocked) continue;

    const holder = document.createElementNS(path.namespaceURI, "g");
    holder.setAttribute(
      "transform",
      `translate(${here.x} ${here.y}) rotate(${angle}) scale(${size})`,
    );
    const petal = document.createElementNS(path.namespaceURI, "path");
    petal.setAttribute("d", PETAL);
    petal.setAttribute("transform", "scale(0)");
    holder.append(petal);
    group.append(holder);
    petals.push({ el: petal, at: at / total });
  }
  return petals;
}

// The box around a word, as four points an oval passes through
function oval(el, base) {
  const r = el.getBoundingClientRect();
  const em = parseFloat(getComputedStyle(el).fontSize);
  const cx = r.left - base.left + r.width / 2;
  const cy = r.top - base.top + r.height / 2;
  const rx = r.width / 2 + em * 0.14;
  const ry = em * 0.55;
  return {
    cx,
    cy,
    T: [cx, cy - ry],
    R: [cx + rx, cy],
    B: [cx, cy + ry],
    L: [cx - rx, cy],
  };
}

// Smooth quarter curves through the named points, e.g. around(o, "BRTLB")
function around(o, points) {
  return [...points]
    .slice(1)
    .map((name, i) => {
      const from = o[points[i]];
      const to = o[name];
      const vertical = "TB".includes(points[i]);
      const c1 = vertical
        ? [from[0] + (to[0] - o.cx) * K, from[1]]
        : [from[0], from[1] + (to[1] - o.cy) * K];
      const c2 = vertical
        ? [to[0], to[1] + (from[1] - o.cy) * K]
        : [to[0] + (from[0] - o.cx) * K, to[1]];
      return `C ${c1} ${c2} ${to}`;
    })
    .join(" ");
}

// containerRef must be positioned (relative) and isolated (isolate).
function ScrollThread({ containerRef, fromRef, viaRef, toRef }) {
  const pathRef = useRef(null);
  const petalsRef = useRef(null);
  const [d, setD] = useState("");

  useEffect(() => {
    const box = containerRef.current;
    let frame = 0;

    const measure = () => {
      const base = box.getBoundingClientRect();
      const a = oval(fromRef.current, base);
      const b = oval(viaRef.current, base);
      const c = oval(toRef.current, base);

      const pad = parseFloat(getComputedStyle(box).paddingRight) || 20;
      const paragraph = toRef.current.parentElement.previousElementSibling;
      const textRight = paragraph.getBoundingClientRect().right - base.left;
      const roomy = base.width - textRight > 110; // space for the curl?
      const x = roomy
        ? Math.min(textRight + 100, base.width - 30)
        : base.width - pad / 2;

      const [sx, sy] = b.R;
      const [px, py] = c.B;
      const m = sy + (py - sy) * 0.5;

      const curl = roomy
        ? [
            `C ${x},${m + 10} ${x - 10},${m + 36} ${x - 38},${m + 36}`,
            `C ${x - 64},${m + 36} ${x - 64},${m} ${x - 38},${m}`,
            `C ${x - 12},${m} ${x},${m + 26} ${x},${m + 74}`,
          ].join(" ")
        : `L ${x},${m + 74}`;

      setD(
        [
          // circle "Create"
          `M ${a.B}`,
          around(a, "BRTLB"),
          // glide to the top of "Story" and circle it
          `C ${a.R[0]},${a.B[1]} ${b.L[0]},${b.T[1]} ${b.T}`,
          around(b, "TRBLTR"),
          // out to the right, curl, and down
          `C ${sx},${sy + 45} ${x},${sy + 45} ${x},${m - 50}`,
          curl,
          // sweep under the heading and circle "Presence"
          `C ${x},${py - 20} ${x - 30},${py} ${x - 80},${py}`,
          `L ${px},${py}`,
          around(c, "BLTRB"),
        ].join(" "),
      );
    };

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };

    const observer = new ResizeObserver(schedule);
    observer.observe(box);
    document.fonts?.ready.then(schedule);
    schedule();

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [containerRef, fromRef, viaRef, toRef]);

  useEffect(() => {
    const path = pathRef.current;
    if (!d || !path) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const petals = plantPetals(path, petalsRef.current, containerRef.current);

    const draw = () => {
      const vh = window.innerHeight;
      const start = fromRef.current.getBoundingClientRect().top;
      const end = toRef.current.getBoundingClientRect().top;
      // begins when "Create" is at 80% of the screen,
      // finishes when "Presence" reaches 65%
      const raw = (vh * 0.8 - start) / (end - start + vh * 0.15);
      const p = reduce.matches ? 1 : Math.min(1, Math.max(0, raw));
      path.style.strokeDashoffset = 1 - p;
      path.style.opacity = p > 0 ? 0.5 : 0;

      // each petal opens just after the line's tip passes it
      for (const { el, at } of petals) {
        const t = Math.min(1, Math.max(0, (p - at) / 0.05));
        el.setAttribute("transform", `scale(${t * (2 - t)})`);
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };

    draw();
    // capture: true also catches scrolling inside a custom scroll container
    window.addEventListener("scroll", onScroll, {
      passive: true,
      capture: true,
    });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [d, containerRef, fromRef, toRef]);

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible"
    >
      <path
        ref={pathRef}
        d={d}
        pathLength="1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="1"
        style={{ strokeDashoffset: 1, opacity: 0 }}
      />
      <g ref={petalsRef} fill="currentColor" opacity="0.35" />
    </svg>
  );
}

export default ScrollThread;
