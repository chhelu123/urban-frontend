import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/*
 * Hero backdrop: big, soft, glossy 3D blobs in the site's blues (Supermemory palette),
 * lit from the top left, drifting very slowly. Static under reduced motion.
 */
const BLOBS = [
  // Big one behind the clothes (right)
  { cls: 'right-[-18%] top-[-24%] aspect-square w-[max(520px,58vw)]', shape: '58% 42% 46% 54% / 52% 48% 52% 48%', tone: 'deep', drift: [-18, 14, 6] },
  // Rolling one along the bottom left
  { cls: 'left-[-20%] bottom-[-28%] aspect-square w-[max(420px,48vw)]', shape: '46% 54% 60% 40% / 55% 45% 55% 45%', tone: 'mid', drift: [16, -12, -5] },
  // Small accent near the top, left of centre
  { cls: 'left-[36%] top-[-6%] aspect-square w-[max(130px,15vw)]', shape: '50% 50% 45% 55% / 55% 45% 55% 45%', tone: 'ice', drift: [10, 12, 8] },
  // Soft one low on the right, under the clothes
  { cls: 'right-[4%] bottom-[-20%] aspect-square w-[max(240px,28vw)]', shape: '52% 48% 40% 60% / 50% 55% 45% 50%', tone: 'mid', drift: [-12, -10, -6] },
];

const TONES = {
  deep: {
    background: 'radial-gradient(circle at 32% 28%, #f4f8ff 0%, #cfe1ff 16%, #8fbcff 38%, #2f86ff 66%, #175cd4 88%, #12479f 100%)',
    boxShadow: 'inset -40px -50px 90px rgba(18,71,159,0.45), inset 30px 30px 70px rgba(255,255,255,0.55), 0 40px 80px -30px rgba(23,92,212,0.45)',
  },
  mid: {
    background: 'radial-gradient(circle at 30% 26%, #ffffff 0%, #e3eeff 18%, #a9c8ff 44%, #6fa8ff 70%, #2f86ff 100%)',
    boxShadow: 'inset -30px -40px 70px rgba(23,92,212,0.35), inset 24px 24px 60px rgba(255,255,255,0.6), 0 30px 60px -30px rgba(23,92,212,0.35)',
  },
  ice: {
    background: 'radial-gradient(circle at 30% 26%, #ffffff 0%, #eaf3ff 30%, #a9c8ff 75%, #6fa8ff 100%)',
    boxShadow: 'inset -16px -20px 40px rgba(47,134,255,0.35), inset 12px 12px 30px rgba(255,255,255,0.7)',
  },
};

export default function BlobBand() {
  const root = useRef(null);

  useEffect(() => {
    if (!root.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-blob]').forEach((el, i) => {
        const [x, y, r] = BLOBS[i].drift;
        gsap.to(el, { x, y, rotation: r, duration: 9 + i * 2, ease: 'sine.inOut', repeat: -1, yoyo: true });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={root} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#eef4ff_0%,#e6efff_60%,#dde9ff_100%)]" />
      {BLOBS.map((b, i) => (
        <div key={i} data-blob className={`absolute ${b.cls}`} style={{ borderRadius: b.shape, ...TONES[b.tone] }} />
      ))}
      {/* Soft veil on the text side so copy stays readable */}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(238,244,255,0.78)_0%,rgba(238,244,255,0.55)_38%,rgba(238,244,255,0)_62%)] max-lg:bg-[linear-gradient(180deg,rgba(238,244,255,0.75)_0%,rgba(238,244,255,0.45)_55%,rgba(238,244,255,0)_80%)]" />
      {/* Hand over to the cream page below */}
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-[#f5eee5]" />
    </div>
  );
}
