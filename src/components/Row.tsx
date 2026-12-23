import { useRef, type ReactNode } from 'react';

interface RowProps {
  id: string;
  title: string;
  children: ReactNode;
}

/** A titled, horizontally scrolling shelf with previous and next arrows. */
export default function Row({ id, title, children }: RowProps) {
  const track = useRef<HTMLDivElement>(null);
  const scroll = (direction: number) =>
    track.current?.scrollBy({ left: direction * track.current.clientWidth * 0.9, behavior: 'smooth' });

  return (
    <section aria-labelledby={id} className="shelf">
      <h2 id={id}>{title}</h2>
      <div className="shelf-body">
        <button type="button" className="arrow left" onClick={() => scroll(-1)} aria-label={`Scroll ${title} back`}>‹</button>
        <div className="row-scroll" ref={track}>{children}</div>
        <button type="button" className="arrow right" onClick={() => scroll(1)} aria-label={`Scroll ${title} forward`}>›</button>
      </div>
    </section>
  );
}
