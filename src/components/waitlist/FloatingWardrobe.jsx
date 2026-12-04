import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/*
 * Three garment cut-outs hung in 3D space: each floats on its own slow loop, the whole
 * rack leans towards the pointer, and a few soap bubbles drift up behind them.
 * Reduced motion: everything stays still.
 */
const PIECES = [
  { src: '/images/garments/bomber.webp', alt: 'Rust bomber jacket on a hanger', cls: 'left-[-2%] top-[20%] w-[38%] z-10', depth: 30, rot: -8 },
  { src: '/images/garments/denim.webp', alt: 'Blue denim jacket', cls: 'left-[19%] top-[6%] w-[42%] z-20', depth: 70, rot: -3 },
  { src: '/images/garments/blazer.webp', alt: 'Black blazer on a hanger', cls: 'left-[41%] top-[9%] w-[40%] z-[25]', depth: 100, rot: 3 },
  { src: '/images/garments/tee.webp', alt: 'White cotton t-shirt on a hanger', cls: 'right-[-2%] top-[22%] w-[36%] z-30', depth: 140, rot: 8 },
];

const BUBBLES = [
  { s: 54, l: '8%', d: 0, t: 9 },
  { s: 26, l: '22%', d: 2.5, t: 7 },
  { s: 40, l: '70%', d: 1.2, t: 10 },
  { s: 18, l: '84%', d: 4, t: 6.5 },
  { s: 30, l: '50%', d: 5.5, t: 8.5 },
];

export default function FloatingWardrobe() {
  const root = useRef(null);
  const rig = useRef(null);

  useEffect(() => {
    const el = root.current;
    const r = rig.current;
    if (!el || !r) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-piece]', { y: 80, autoAlpha: 0, rotationY: -25, duration: 1.3, ease: 'power3.out', stagger: 0.14, delay: 0.15 });
      gsap.utils.toArray('[data-piece]').forEach((p, i) => {
        gsap.to(p, { y: i % 2 ? 14 : -16, rotationZ: `+=${i % 2 ? -2 : 2}`, duration: 3 + i * 0.6, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1.4 });
      });
      gsap.utils.toArray('[data-bubble]').forEach((b) => {
        const t = Number(b.dataset.t);
        gsap.fromTo(b, { y: 0, autoAlpha: 0 }, { y: -520, autoAlpha: 1, duration: t, ease: 'none', repeat: -1, delay: Number(b.dataset.d) });
        gsap.to(b, { x: 18, duration: t / 4, ease: 'sine.inOut', repeat: -1, yoyo: true });
      });
    }, el);

    if (!matchMedia('(pointer: fine)').matches) return () => ctx.revert();
    const ry = gsap.quickTo(r, 'rotationY', { duration: 0.9, ease: 'power3.out' });
    const rx = gsap.quickTo(r, 'rotationX', { duration: 0.9, ease: 'power3.out' });
    const move = (e) => {
      const nx = (e.clientX / innerWidth) * 2 - 1;
      const ny = (e.clientY / innerHeight) * 2 - 1;
      ry(nx * 14);
      rx(-ny * 8);
    };
    addEventListener('pointermove', move);
    return () => {
      removeEventListener('pointermove', move);
      ctx.revert();
    };
  }, []);

  return (
    <div ref={root} className="relative mx-auto aspect-[1/1] w-full max-w-[560px] [perspective:1200px]">
      {/* Glow and floor */}
      <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.95),rgba(188,210,255,0.35)_60%,transparent)] blur-2xl" aria-hidden />
      <div className="absolute bottom-[6%] left-1/2 h-[7%] w-[70%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(10,40,120,0.2),transparent)] blur-md" aria-hidden />

      {BUBBLES.map((b, i) => (
        <span
          key={i}
          data-bubble
          data-t={b.t}
          data-d={b.d}
          aria-hidden
          className="pointer-events-none absolute bottom-[8%] rounded-full opacity-0"
          style={{
            left: b.l,
            width: b.s,
            height: b.s,
            background: 'radial-gradient(circle at 30% 28%, rgba(255,255,255,0.95), rgba(255,255,255,0.25) 28%, rgba(147,197,253,0.18) 62%, rgba(59,130,246,0.35))',
            boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.6)',
          }}
        />
      ))}

      <div ref={rig} className="absolute inset-0 [transform-style:preserve-3d]">
        {PIECES.map((p) => (
          <img
            key={p.src}
            data-piece
            src={p.src}
            alt={p.alt}
            draggable={false}
            width={720}
            height={900}
            className={`absolute select-none drop-shadow-[0_24px_28px_rgba(10,30,90,0.25)] ${p.cls}`}
            style={{ transform: `translateZ(${p.depth}px) rotate(${p.rot}deg)` }}
          />
        ))}
      </div>
    </div>
  );
}
