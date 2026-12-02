'use client';

import { useState } from 'react';
import { A11y, Keyboard, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

import { DestinationCard } from '@/components/DestinationCard';
import styles from './DestinationCarousel.module.css';

export function DestinationCarousel({ destinations }) {
  const [swiper, setSwiper] = useState(null);
  const [position, setPosition] = useState({ isBeginning: true, isEnd: false });

  const updatePosition = (instance) => {
    setPosition({ isBeginning: instance.isBeginning, isEnd: instance.isEnd });
  };

  return (
    <div
      className={styles.carousel}
      data-gsap-stagger
      role="region"
      aria-label="Featured destinations"
    >
      <div className={styles.controls}>
        <p>Thoughtful places to begin</p>
        <div className={styles.arrows}>
          <button
            type="button"
            className={styles.arrow}
            onClick={() => swiper?.slidePrev()}
            disabled={!swiper || position.isBeginning}
            aria-label="Show previous destinations"
          >
            <ArrowLeft size={17} />
          </button>
          <button
            type="button"
            className={styles.arrow}
            onClick={() => swiper?.slideNext()}
            disabled={!swiper || position.isEnd}
            aria-label="Show more destinations"
          >
            <ArrowRight size={17} />
          </button>
        </div>
      </div>

      <Swiper
        className={styles.swiper}
        modules={[A11y, Keyboard, Pagination]}
        slidesPerView={1.08}
        spaceBetween={18}
        pagination={{ clickable: true }}
        keyboard={{ enabled: true, onlyInViewport: true }}
        watchOverflow
        breakpoints={{
          640: { slidesPerView: 2, spaceBetween: 20 },
          1024: { slidesPerView: 3, spaceBetween: 24 },
        }}
        onSwiper={(instance) => {
          setSwiper(instance);
          updatePosition(instance);
        }}
        onSlideChange={updatePosition}
        onBreakpoint={updatePosition}
      >
        {destinations.map((destination, index) => (
          <SwiperSlide key={destination.slug} className={styles.slide}>
            <div data-gsap-stagger-item>
              <DestinationCard destination={destination} editorial />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
