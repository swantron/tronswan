import React from 'react';
import { Link } from 'react-router-dom';

import { logger } from '../../utils/logger';
import { Card } from '../common/Card';

import SEO from './SEO';

import '../../styles/Projects.css';

interface Project {
  slug: string;
  title: string;
  tagline: string;
  internalPath?: string;
  /** Label for the in-site link. Defaults to "explore →". */
  internalLabel?: string;
  externalUrl?: string;
  blogUrl?: string;
  liveUrl?: string;
  tags: string[];
}

interface BloggingItem {
  slug: string;
  title: string;
  year: string;
  description: string;
  url: string;
}

const BLOGGING: BloggingItem[] = [
  {
    slug: 'drivetron',
    title: 'drivetron: a driving log the whole family shares',
    year: '2026',
    description:
      'emma has her permit and 50 hours to log. the sheet of paper was never going to work in our house.',
    url: 'https://swantron.com/2026/11/19/drivetron/',
  },
  {
    slug: 'minifier-cli',
    title:
      'minifier-cli: shrink any docker image without touching its dockerfile',
    year: '2026',
    description:
      "born from vuln noise on third-party images we run but don't own — traces runtime file access, rebuilds from scratch.",
    url: 'https://swantron.com/2026/06/01/minifier-cli/',
  },
  {
    slug: 'self-hosting-bluesky-pds',
    title: 'self-hosting a bluesky pds',
    year: '2026',
    description:
      'running my own at protocol personal data server — federated, portable.',
    url: 'https://swantron.com/2026/01/29/self-hosting-bluesky-pds/',
  },
  {
    slug: 'wordpress-to-hugo-migration',
    title: 'wordpress → hugo migration',
    year: '2026',
    description:
      'fourteen years of posts moved off wordpress onto a hugo static site.',
    url: 'https://swantron.com/2026/01/18/wordpress-to-hugo-migration/',
  },
  {
    slug: 'secure-base-images',
    title: 'secure base images for docker',
    year: '2025',
    description:
      'distroless docker base for static go binaries — zero vulns, no shell, non-root.',
    url: 'https://swantron.com/2025/11/30/secure-base-images/',
  },
  {
    slug: 'aggressive-tv-repair',
    title: 'aggressive tv repair: baking a motherboard',
    year: '2018',
    description: 'an lg tv with a stuck boot sequence got a turn in the oven.',
    url: 'https://swantron.com/2018/02/20/aggressive-tv-repair-baking-a-motherboard/',
  },
  {
    slug: 'garage-door-hack',
    title: 'garage door hack: open-er-o-matic 3000',
    year: '2011',
    description:
      'arduino + ping sensor + servo + leds, automating the garage door.',
    url: 'https://swantron.com/2011/04/13/garage-door-hack/',
  },
];

const PRODUCTS: Project[] = [
  {
    slug: 'wrenchtron',
    title: 'wrenchtron',
    tagline: 'service intervals and recall lookup for a mixed fleet.',
    internalPath: '/wrenchtron',
    externalUrl: 'https://wrenchtron.com',
    tags: ['Next.js', 'Firebase', 'PWA', 'TypeScript'],
  },
  {
    slug: 'drivetron',
    title: 'drivetron',
    tagline:
      'a shared driving log for a teen and the parent who signs the hours.',
    externalUrl: 'https://drivetron.app',
    blogUrl: 'https://swantron.com/2026/11/19/drivetron/',
    tags: ['Next.js', 'Firebase', 'PWA', 'Stripe', 'TypeScript'],
  },
  {
    slug: 'curbspec',
    title: 'curbspec',
    tagline:
      'one sheet on a used vehicle: due spend, known issues, and campaigns.',
    externalUrl: 'https://curbspec.com',
    tags: ['Next.js', 'Gemini API', 'Postgres', 'Stripe', 'TypeScript'],
  },
  {
    slug: 'chomptron',
    title: 'chomptron',
    tagline: 'type the ingredients you have, get a recipe.',
    internalPath: '/chomptron',
    internalLabel: 'try it →',
    externalUrl: 'https://chomptron.com',
    tags: ['React', 'Gemini API', 'GCP'],
  },
];

const EXPERIMENTS: Project[] = [
  {
    slug: 'weathertron',
    title: 'weathertron',
    tagline: 'current conditions and a five-day forecast.',
    internalPath: '/weathertron',
    tags: ['React', 'OpenWeather API'],
  },
  {
    slug: 'music',
    title: 'music',
    tagline: 'top tracks, artists, and playlists from a spotify account.',
    internalPath: '/music',
    tags: ['React', 'Spotify API', 'OAuth'],
  },
  {
    slug: 'mlb',
    title: 'mlb stats hub',
    tagline: 'live standings and team records.',
    internalPath: '/mlb',
    tags: ['React', 'MLB Stats API'],
  },
];

const TOOLS: Project[] = [
  {
    slug: 'minifier-cli',
    title: 'minifier-cli',
    tagline: 'shrink a third-party docker image to the files it actually runs.',
    externalUrl: 'https://github.com/swantron/minifier-cli',
    blogUrl: 'https://swantron.com/2026/06/01/minifier-cli/',
    tags: ['Go', 'Docker', 'DevX', 'Security'],
  },
  {
    slug: 'watchtron',
    title: 'watchtron',
    tagline:
      'a deploy fails unless the new build proves it is serving traffic.',
    externalUrl: 'https://github.com/swantron/watchtron',
    liveUrl: 'https://watch.swantron.com',
    tags: ['OpenTelemetry', 'Node', 'Terraform', 'GCP', 'CI/CD'],
  },
  {
    slug: 'uptime-monitor',
    title: 'uptime-monitor',
    tagline: 'a five-minute heartbeat for the fleet, stored in a public gist.',
    externalUrl: 'https://github.com/swantron/uptime-monitor',
    tags: ['Node', 'GitHub Actions', 'Monitoring'],
  },
];

function ProjectCards({ projects }: { projects: Project[] }) {
  return (
    <div className='projects-grid'>
      {projects.map(p => (
        <Card key={p.slug} className='projects-card' hoverable>
          <div className='projects-card-inner'>
            <h2 className='projects-card-title'>{p.title}</h2>
            <p className='projects-card-tagline'>{p.tagline}</p>
            <div className='projects-card-tags'>
              {p.tags.map(t => (
                <span key={t} className='projects-card-tag'>
                  {t}
                </span>
              ))}
            </div>
            <div className='projects-card-links'>
              {p.internalPath ? (
                <Link
                  to={p.internalPath}
                  className='projects-card-link primary'
                  data-testid={`projects-card-link-${p.slug}`}
                >
                  {p.internalLabel ?? 'explore →'}
                </Link>
              ) : (
                <a
                  href={p.externalUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='projects-card-link primary'
                  data-testid={`projects-card-link-${p.slug}`}
                >
                  {p.externalUrl?.includes('github.com')
                    ? 'source ↗'
                    : 'live site ↗'}
                </a>
              )}
              {p.internalPath && p.externalUrl && (
                <a
                  href={p.externalUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='projects-card-link secondary'
                >
                  live site ↗
                </a>
              )}
              {p.blogUrl && (
                <a
                  href={p.blogUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='projects-card-link secondary'
                >
                  blog post ↗
                </a>
              )}
              {p.liveUrl && (
                <a
                  href={p.liveUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='projects-card-link secondary'
                >
                  live dashboard ↗
                </a>
              )}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

function Projects() {
  React.useEffect(() => {
    logger.info('Projects page loaded', {
      timestamp: new Date().toISOString(),
    });
  }, []);

  return (
    <div className='projects-page'>
      <SEO
        title='Projects | Tron Swan'
        description='Personal projects by Joseph Swanson — Drivetron, Curbspec, Wrenchtron, Chomptron, Weathertron, Music, MLB. Built with React, Next.js, Firebase, and friends.'
        keywords='Joseph Swanson, projects, drivetron, curbspec, wrenchtron, chomptron, weathertron, React, Next.js, portfolio'
        url='/projects'
      />

      <div className='projects-content'>
        <h1 className='page-title' data-testid='projects-title'>
          projects
        </h1>
        <p className='projects-subtitle'>some things i&apos;ve built</p>

        <section className='projects-group' data-testid='projects-grid'>
          <h2 className='projects-section-title'>products</h2>
          <p className='projects-group-intro'>things people can use</p>
          <ProjectCards projects={PRODUCTS} />
        </section>

        <section className='projects-group'>
          <h2 className='projects-section-title'>experiments</h2>
          <p className='projects-group-intro'>small apps on this site</p>
          <ProjectCards projects={EXPERIMENTS} />
        </section>

        <section className='projects-group'>
          <h2 className='projects-section-title'>tools</h2>
          <p className='projects-group-intro'>the paved road under the fleet</p>
          <ProjectCards projects={TOOLS} />
        </section>

        <div className='projects-writing' data-testid='projects-writing'>
          <h2 className='projects-section-title'>blogging</h2>
          <p className='projects-writing-sub'>
            selected posts from swantron.com
          </p>

          <ul className='projects-writing-list'>
            {BLOGGING.map(w => (
              <li key={w.slug} className='projects-writing-item'>
                <a
                  href={w.url}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='projects-writing-link'
                  data-testid={`projects-writing-link-${w.slug}`}
                >
                  <div className='projects-writing-row'>
                    <span className='projects-writing-title'>
                      {w.title} <span className='projects-writing-ext'>↗</span>
                    </span>
                    <span className='projects-writing-year'>{w.year}</span>
                  </div>
                  <p className='projects-writing-desc'>{w.description}</p>
                </a>
              </li>
            ))}
          </ul>

          <p className='projects-writing-footer'>
            <a
              href='https://swantron.com/hof/'
              target='_blank'
              rel='noopener noreferrer'
              className='projects-inline-link'
            >
              see the full hall of fame ↗
            </a>
          </p>
        </div>

        <div className='projects-professional'>
          <h2 className='projects-section-title'>professional</h2>
          <p className='projects-professional-text'>
            staff devops engineer @ demandbase — developer experience,
            platforms, and the path from code to production. for the full story:{' '}
            <a
              href='https://www.linkedin.com/in/joseph-swanson-11092758/'
              target='_blank'
              rel='noopener noreferrer'
              className='projects-inline-link'
            >
              linkedin ↗
            </a>
            ,{' '}
            <a
              href='https://github.com/swantron'
              target='_blank'
              rel='noopener noreferrer'
              className='projects-inline-link'
            >
              github ↗
            </a>
            , or{' '}
            <Link to='/resume' className='projects-inline-link'>
              résumé
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}

export default Projects;
