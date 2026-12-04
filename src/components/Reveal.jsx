import { Children, cloneElement, isValidElement, useEffect, useRef, useState } from 'react';

// True once the element has scrolled into view (and stays true).
export function useInView({ threshold = 0.18, rootMargin = '0px 0px -8% 0px', immediate = false } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (immediate || typeof IntersectionObserver === 'undefined') {
      const id = requestAnimationFrame(() => setInView(true));
      return () => cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, rootMargin, immediate]);
  return [ref, inView];
}

// Fades and lifts its content in when it enters the viewport.
export function Reveal({ as: Tag = 'div', delay = 0, immediate = false, className = '', style, children, ...rest }) {
  const [ref, inView] = useInView({ immediate });
  return (
    <Tag
      ref={ref}
      className={`reveal ${inView ? 'is-in' : ''} ${className}`}
      style={{ '--d': `${delay}ms`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

// Splits text into words that rise out of a mask one after another.
// Accepts plain strings and simple elements such as <em> and <br />.
export function RevealText({ as: Tag = 'h2', delay = 0, stagger = 55, immediate = false, className = '', children }) {
  const [ref, inView] = useInView({ immediate, threshold: 0.3 });
  let i = 0;

  const split = (node) =>
    Children.map(node, (child) => {
      if (typeof child === 'string') {
        return child.split(/(\s+)/).map((part, k) => {
          if (!part) return null;
          if (/^\s+$/.test(part)) return ' ';
          const d = delay + i++ * stagger;
          return (
            <span className="rw-mask" key={`${k}-${part}`}>
              <span className="rw-word" style={{ '--d': `${d}ms` }}>
                {part}
              </span>
            </span>
          );
        });
      }
      if (isValidElement(child) && child.props.children) {
        return cloneElement(child, {}, split(child.props.children));
      }
      return child;
    });

  const label = textOf(children);
  return (
    <Tag ref={ref} className={`${inView ? 'is-in' : ''} ${className}`} aria-label={label}>
      <span aria-hidden="true">{split(children)}</span>
    </Tag>
  );
}

function textOf(node) {
  return Children.toArray(node)
    .map((c) => (typeof c === 'string' ? c : isValidElement(c) ? (c.type === 'br' ? ' ' : textOf(c.props.children)) : ''))
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}
