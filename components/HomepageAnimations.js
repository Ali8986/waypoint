'use client';

import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function HomepageAnimations({ children, className }) {
  const rootRef = useRef(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const context = gsap.context(() => {
        const hero = gsap.timeline({ defaults: { ease: 'power3.out' } });

        hero
          .from('[data-hero-eyebrow]', { autoAlpha: 0, y: 12, duration: 0.55 })
          .from('[data-hero-line]', {
            autoAlpha: 0,
            y: 28,
            duration: 0.78,
            stagger: 0.14,
          }, '-=0.28')
          .from('[data-hero-support], [data-hero-search], [data-hero-actions], [data-hero-footnote]', {
            autoAlpha: 0,
            y: 14,
            duration: 0.58,
            stagger: 0.1,
          }, '-=0.3')
          .fromTo('[data-hero-image]', {
            clipPath: 'inset(0 0 0 100%)',
          }, {
            clipPath: 'inset(0 0 0 0)',
            duration: 1.1,
            ease: 'power3.inOut',
            clearProps: 'clipPath',
          }, 0.1)
          .fromTo('[data-hero-photo]', {
            scale: 1.06,
          }, {
            scale: 1,
            duration: 1.45,
            ease: 'power2.out',
            clearProps: 'transform',
          }, 0.12)
          .from('[data-hero-caption]', {
            autoAlpha: 0,
            y: 12,
            duration: 0.55,
          }, '-=0.45');

        root.querySelectorAll('[data-gsap-intro]').forEach((intro) => {
          const targets = intro.querySelectorAll('[data-gsap-intro-item]');
          if (!targets.length) return;

          gsap.from(targets, {
            autoAlpha: 0,
            y: 18,
            duration: 0.68,
            stagger: 0.08,
            ease: 'power2.out',
            clearProps: 'opacity,visibility,transform',
            scrollTrigger: {
              trigger: intro,
              start: 'top 84%',
              toggleActions: 'play none none reverse',
            },
          });
        });

        root.querySelectorAll('[data-gsap-stagger]').forEach((group) => {
          const items = group.querySelectorAll('[data-gsap-stagger-item]');
          if (!items.length) return;

          gsap.from(items, {
            autoAlpha: 0,
            y: 20,
            duration: 0.72,
            stagger: 0.09,
            ease: 'power2.out',
            clearProps: 'opacity,visibility,transform',
            scrollTrigger: {
              trigger: group,
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          });
        });

        root.querySelectorAll('[data-gsap-image]').forEach((image) => {
          gsap.fromTo(image, {
            clipPath: 'inset(0 0 14% 0)',
          }, {
            clipPath: 'inset(0 0 0 0)',
            duration: 0.9,
            ease: 'power2.inOut',
            clearProps: 'clipPath',
            scrollTrigger: {
              trigger: image,
              start: 'top 88%',
              toggleActions: 'play none none reverse',
            },
          });
        });
      }, root);

      return () => context.revert();
    });

    return () => media.revert();
  }, []);

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}
