import { useState, useEffect, useRef } from 'react';

export function useSticky<T extends HTMLElement = HTMLDivElement>(): [React.RefObject<T>, boolean] {
  const [isStuck, setIsStuck] = useState(false);
  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsStuck(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      {
        threshold: [0, 1],
        rootMargin: '-1px 0px 0px 0px',
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

  return [ref, isStuck];
}
