import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight, Compass, MoveUpRight, Sparkles } from 'lucide-react';

import { HeroSearch } from '@/components/HeroSearch';
import { HomepageAnimations } from '@/components/HomepageAnimations';
import { DestinationCarousel } from '@/components/DestinationCarousel';
import { categories, destinations, featuredExperiences, seasonalHighlights, tripIdeas } from '@/lib/data';
import styles from './page.module.css';

const categoryArtwork = [
  'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1000&q=85',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=85',
  'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1000&q=85',
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=85',
  'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1000&q=85',
  'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1000&q=85',
];

const storyArtwork = [
  'https://images.unsplash.com/photo-1528164344705-47542687000d?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1100&q=85',
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1100&q=85',
];

const seasonArtwork = [
  'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1100&q=85',
  'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1100&q=85',
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1100&q=85',
];

export default function HomePage() {
  return (
    <HomepageAnimations className={styles.home}>
      <section className={styles.heroSection} aria-labelledby="home-title">
        <div className={styles.heroCopy}>
          <div className={styles.heroEyebrow} data-hero-eyebrow>
            <span className={styles.eyebrowLine} />
            A more considered way to travel
          </div>
          <h1 id="home-title" className={styles.heroTitle}>
            <span data-hero-line>Find your</span>
            <em data-hero-line> somewhere.</em>
          </h1>
          <p className={styles.heroText} data-hero-support>
            The world is full of places that feel like they were waiting for you.
            Let&apos;s find one, and make the journey yours.
          </p>

          <HeroSearch />

          <div className={styles.heroActions} data-hero-actions>
            <Link href="/explore" className={styles.primaryAction}>
              Explore destinations <ArrowRight size={16} />
            </Link>
            <Link href="/trip-planner" className={styles.secondaryAction}>
              Plan a journey <MoveUpRight size={15} />
            </Link>
          </div>

          <div className={styles.heroFootnote} data-hero-footnote>
            <span className={styles.footnoteMark}><Compass size={15} /></span>
            Thoughtfully curated. Entirely your own.
          </div>
        </div>

        <div className={styles.heroVisual}>
          <div className={styles.heroImageFrame} data-hero-image>
            <Image
              src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1900&q=90"
              alt="A quiet alpine lake surrounded by mountains at sunrise"
              fill
              priority
              sizes="(max-width: 760px) 100vw, 58vw"
              className={styles.heroImage}
              data-hero-photo
            />
            <div className={styles.heroImageShade} />
            <div className={styles.imageCaption} data-hero-caption>
              <span>THE ART OF GETTING AWAY</span>
              <strong>Somewhere, closer to yourself.</strong>
            </div>
          </div>
          <div className={styles.heroImageMeta}>
            <span className={styles.metaDot} />
            <span>Engadin, Switzerland</span>
            <span className={styles.metaDivider} />
            <span>A place to pause</span>
          </div>
        </div>

        <a href="#discover" className={styles.scrollCue} aria-label="Scroll to discover">
          <span>SCROLL TO DISCOVER</span>
          <ArrowDown size={14} />
        </a>
      </section>

      <div className={styles.discoveryFlow}>
        <section id="discover" className={styles.categorySection} aria-labelledby="category-title">
          <div className={`${styles.sectionIntro} ${styles.categoryIntro}`} data-gsap-intro>
            <div>
              <p className={styles.kicker} data-gsap-intro-item>A world of ways to wander</p>
              <h2 id="category-title" className={styles.sectionTitle} data-gsap-intro-item>
                Go where your <em>curiosity</em> leads.
              </h2>
            </div>
            <p className={styles.sectionAside} data-gsap-intro-item>
              Start with a feeling, then find the kind of escape that feels like you.
              Each path opens a world of places to explore.
            </p>
          </div>

          <div className={styles.categoryGrid} data-gsap-stagger>
            {categories.map((category, index) => (
              <Link
                key={category.id}
                href="/explore"
                className={`${styles.categoryTile} ${styles[`categoryTile${index + 1}`]}`}
                data-gsap-stagger-item
              >
                <Image
                  src={categoryArtwork[index]}
                  alt=""
                  fill
                  sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 33vw"
                  className={styles.categoryImage}
                  data-gsap-image
                />
                <span className={styles.categoryShade} />
                <span className={styles.categoryIndex}>0{index + 1}</span>
                <span className={styles.categoryText}>
                  <span>{category.guide}</span>
                  <strong>{category.name}</strong>
                </span>
                <span className={styles.categoryArrow}><ArrowUpRight size={17} /></span>
              </Link>
            ))}
          </div>
        </section>

        <section className={styles.destinationSection} aria-labelledby="destination-title">
          <div className={styles.sectionIntro} data-gsap-intro>
            <div>
              <p className={styles.kicker} data-gsap-intro-item>Places with a point of view</p>
              <h2 id="destination-title" className={styles.sectionTitle} data-gsap-intro-item>
                A few places to <em>begin.</em>
              </h2>
            </div>
            <Link href="/explore" className={styles.textLink} data-gsap-intro-item>
              See all destinations <ArrowRight size={15} />
            </Link>
          </div>

          <DestinationCarousel destinations={destinations} />
        </section>
      </div>

      <div>
        <section className={styles.inspirationSection} aria-labelledby="inspiration-title">
          <div className={styles.sectionIntro} data-gsap-intro>
            <div>
              <p className={styles.kicker} data-gsap-intro-item>The long way round</p>
              <h2 id="inspiration-title" className={styles.sectionTitle} data-gsap-intro-item>
                Journeys, not just <em>itineraries.</em>
              </h2>
            </div>
            <p className={styles.sectionAside} data-gsap-intro-item>
              A little inspiration for the story you haven&apos;t written yet.
            </p>
          </div>

          <div className={styles.storyGrid} data-gsap-stagger>
            {tripIdeas.map((idea, index) => (
              <Link
                href="/trip-planner"
                key={idea.title}
                className={`${styles.storyCard} ${styles[`storyCard${index + 1}`]}`}
                data-gsap-stagger-item
              >
                <Image
                  src={storyArtwork[index]}
                  alt=""
                  fill
                  sizes="(max-width: 700px) 100vw, 60vw"
                  className={styles.storyImage}
                  data-gsap-image
                />
                <span className={styles.storyShade} />
                <span className={styles.storyTopline}>
                  <span>THE WAYPOINT JOURNAL</span>
                  <span>{idea.period}</span>
                </span>
                <span className={styles.storyContent}>
                  <span>{idea.destination}</span>
                  <strong>{idea.title}</strong>
                  <span className={styles.storyLink}>Explore the idea <ArrowUpRight size={14} /></span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <div>
        <section className={styles.experienceSection} aria-labelledby="experience-title">
          <div className={styles.experienceIntro} data-gsap-intro>
            <p className={styles.kicker} data-gsap-intro-item>Small moments, lasting stories</p>
            <h2 id="experience-title" className={styles.sectionTitle} data-gsap-intro-item>
              The details that <em>stay with you.</em>
            </h2>
            <p data-gsap-intro-item>
              Not just where you go. The market you stumble into, the train you
              almost missed, the table with the best view.
            </p>
            <Link href="/explore" className={styles.textLink} data-gsap-intro-item>
              Find your next experience <ArrowRight size={15} />
            </Link>
          </div>
          <div className={styles.experienceList} data-gsap-stagger>
            {featuredExperiences.map((experience, index) => (
                <Link
                  href="/explore"
                  key={experience}
                  className={styles.experienceRow}
                  data-gsap-stagger-item
                >
                  <span className={styles.experienceNumber}>0{index + 1}</span>
                  <span className={styles.experienceName}>{experience}</span>
                  <span className={styles.experienceIcon}><ArrowUpRight size={16} /></span>
                </Link>
            ))}
          </div>
          <div className={styles.experienceSeal} aria-hidden="true">
            <Sparkles size={16} />
            <span>GO A LITTLE<br />FURTHER</span>
          </div>
        </section>
      </div>

      <div>
        <section className={styles.seasonSection} aria-labelledby="season-title">
          <div className={styles.sectionIntro} data-gsap-intro>
            <div>
              <p className={styles.kicker} data-gsap-intro-item>The world, right now</p>
              <h2 id="season-title" className={styles.sectionTitle} data-gsap-intro-item>
                A season for <em>somewhere.</em>
              </h2>
            </div>
            <span className={styles.seasonNote} data-gsap-intro-item>Three reasons to start dreaming</span>
          </div>
          <div className={styles.seasonGrid} data-gsap-stagger>
            {seasonalHighlights.map((highlight, index) => (
              <Link
                href="/explore"
                className={styles.seasonCard}
                key={highlight.title}
                data-gsap-stagger-item
              >
                <Image
                  src={seasonArtwork[index]}
                  alt=""
                  fill
                  sizes="(max-width: 700px) 100vw, 33vw"
                  className={styles.seasonImage}
                  data-gsap-image
                />
                <span className={styles.seasonShade} />
                <span className={styles.seasonNumber}>0{index + 1} / 03</span>
                <span className={styles.seasonCopy}>
                  <span>{highlight.season} EDITION</span>
                  <strong>{highlight.title}</strong>
                </span>
                <span className={styles.seasonArrow}><ArrowUpRight size={17} /></span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </HomepageAnimations>
  );
}
