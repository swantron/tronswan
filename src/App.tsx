import React, { Suspense, lazy } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useLocation,
} from 'react-router-dom';

import ErrorBoundary from './components/ui/ErrorBoundary';
import Footer from './components/ui/Footer';
import PageTransition from './components/ui/PageTransition';
import SEO from './components/ui/SEO';
import { logger } from './utils/logger';
import './App.css';

const logo = '/robotard-removebg-preview.webp';

export const SHORT_PATHS = [
  '/gangamstyle',
  '/hacking',
  '/dealwithit',
  '/dealwithfont',
  '/dealwithword',
  '/wrigley',
  '/baseball2',
  '/kingkong',
  '/buschleague',
  '/thumbsup',
  '/jobwelldone',
  '/coffee',
  '/mishap',
  '/peloton',
  '/seeya',
  '/dynomite',
  '/working',
  '/hard-at-work',
];

const Music = lazy(() => import('./components/music/Music'));
const HealthPage = lazy(() => import('./components/status/HealthPage'));
const SwantronDetail = lazy(
  () => import('./components/swantron/SwantronDetail')
);
const SwantronList = lazy(() => import('./components/swantron/SwantronList'));
const Chomptron = lazy(() => import('./components/ui/Chomptron'));
const FizzBuzz = lazy(() => import('./components/ui/FizzBuzz'));
const Hello = lazy(() => import('./components/ui/Hello'));
const MLB = lazy(() => import('./components/ui/MLB'));
const Projects = lazy(() => import('./components/ui/Projects'));
const Resume = lazy(() => import('./components/ui/Resume'));
const StudyGuide = lazy(() => import('./components/ui/StudyGuide'));
const Weather = lazy(() => import('./components/ui/Weather'));
const Wrenchtron = lazy(() => import('./components/ui/Wrenchtron'));
const Baseball2 = lazy(() => import('./components/video/Baseball2'));
const BuschLeague = lazy(() => import('./components/video/BuschLeague'));
const Coffee = lazy(() => import('./components/video/Coffee'));
const DealWithFont = lazy(() => import('./components/video/DealWithFont'));
const DealWithIt = lazy(() => import('./components/video/DealWithIt'));
const DealWithWord = lazy(() => import('./components/video/DealWithWord'));
const Dynomite = lazy(() => import('./components/video/Dynomite'));
const GangamStyle = lazy(() => import('./components/video/GangamStyle'));
const Hacking = lazy(() => import('./components/video/Hacking'));
const JobWellDone = lazy(() => import('./components/video/JobWellDone'));
const KingKong = lazy(() => import('./components/video/KingKong'));
const Mishap = lazy(() => import('./components/video/Mishap'));
const Peloton = lazy(() => import('./components/video/Peloton'));
const Seeya = lazy(() => import('./components/video/Seeya'));
const Shorts = lazy(() => import('./components/video/Shorts'));
const ThumbsUp = lazy(() => import('./components/video/ThumbsUp'));
const Working = lazy(() => import('./components/video/Working'));
const HardAtWork = lazy(() => import('./components/video/HardAtWork'));
const Wrigley = lazy(() => import('./components/video/Wrigley'));

function Home() {
  React.useEffect(() => {
    logger.info('Home page loaded', {
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      referrer: document.referrer,
    });
  }, []);

  const handleSwantronClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const random = Math.random();
    const index = Math.min(
      SHORT_PATHS.length - 1,
      Math.floor(random * SHORT_PATHS.length)
    );
    const path = SHORT_PATHS[index];

    logger.info('Swantron link clicked', {
      selectedPath: path,
      randomValue: random,
      timestamp: new Date().toISOString(),
    });

    window.location.href = path;
  };

  return (
    <div className='home-container'>
      <h1 className='App-title' data-testid='app-title'>
        tron swan dot com
      </h1>
      {/* eslint-disable-next-line jsx-a11y/anchor-is-valid */}
      <a
        href='#'
        onClick={handleSwantronClick}
        data-testid='swantron-link'
        role='button'
        aria-label='Click the robot for a random video'
        className='logo-link'
      >
        <img
          src={logo}
          className='App-logo'
          alt='logo'
          data-testid='app-logo'
          fetchPriority='high'
          loading='eager'
        />
      </a>

      <div className='home-cta-row'>
        <Link
          to='/projects'
          className='projects-cta'
          data-testid='projects-link'
        >
          projects →
        </Link>
      </div>
    </div>
  );
}

function Navigation() {
  const location = useLocation();
  const path = location.pathname;

  const isProjectsActive =
    path === '/projects' ||
    path === '/weathertron' ||
    path === '/chomptron' ||
    path === '/wrenchtron' ||
    path === '/music' ||
    path.startsWith('/music/') ||
    path === '/mlb';
  const isAboutActive = path === '/hello' || path === '/resume';
  const isBlogActive = path.startsWith('/swantron');

  return (
    <nav className='main-nav'>
      <Link
        to='/'
        className={`nav-link ${path === '/' ? 'active' : ''}`}
        aria-current={path === '/' ? 'page' : undefined}
        onClick={() =>
          logger.info('Navigation clicked - Home', {
            target: '/',
            timestamp: new Date().toISOString(),
          })
        }
      >
        home
      </Link>
      <Link
        to='/projects'
        className={`nav-link ${isProjectsActive ? 'active' : ''}`}
        aria-current={isProjectsActive ? 'page' : undefined}
        onClick={() =>
          logger.info('Navigation clicked - Projects', {
            target: '/projects',
            timestamp: new Date().toISOString(),
          })
        }
      >
        projects
      </Link>
      <Link
        to='/hello'
        className={`nav-link ${isAboutActive ? 'active' : ''}`}
        aria-current={isAboutActive ? 'page' : undefined}
        onClick={() =>
          logger.info('Navigation clicked - About', {
            target: '/hello',
            timestamp: new Date().toISOString(),
          })
        }
      >
        about
      </Link>
      <Link
        to='/swantron'
        className={`nav-link ${isBlogActive ? 'active' : ''}`}
        aria-current={isBlogActive ? 'page' : undefined}
        onClick={() =>
          logger.info('Navigation clicked - Blog', {
            target: '/swantron',
            timestamp: new Date().toISOString(),
          })
        }
      >
        blog
      </Link>
    </nav>
  );
}

function NotFound() {
  return (
    <div className='home-container'>
      <SEO
        title='Page not found | Tron Swan'
        description='That page is not on tronswan.com.'
        url='/404'
      />
      <h1 className='page-title'>page not found</h1>
      <p className='App-tagline'>that address is not on this site.</p>
      <Link to='/' className='projects-cta'>
        home →
      </Link>
    </div>
  );
}

function RouteFallback() {
  return (
    <p className='route-fallback' role='status'>
      loading
    </p>
  );
}

function App() {
  React.useEffect(() => {
    logger.info('App initialized', {
      timestamp: new Date().toISOString(),
      nodeEnv: process.env.NODE_ENV,
      userAgent: navigator.userAgent,
    });
  }, []);

  return (
    <Router>
      <div className='App' data-testid='app-container'>
        <header className='App-header' data-testid='app-header'>
          <div className='App-container'>
            <Navigation />

            <ErrorBoundary>
              <PageTransition>
                <Suspense fallback={<RouteFallback />}>
                  <Routes>
                    <Route
                      path='/'
                      element={
                        <>
                          <SEO />
                          <Home />
                        </>
                      }
                    />
                    <Route path='/projects' element={<Projects />} />
                    <Route path='/chomptron' element={<Chomptron />} />
                    <Route path='/wrenchtron' element={<Wrenchtron />} />
                    <Route path='/swantron' element={<SwantronList />} />
                    <Route path='/swantron/:id' element={<SwantronDetail />} />
                    <Route path='/weathertron' element={<Weather />} />
                    <Route path='/hacking' element={<Hacking />} />
                    <Route path='/gangamstyle' element={<GangamStyle />} />
                    <Route path='/dealwithit' element={<DealWithIt />} />
                    <Route path='/dealwithfont' element={<DealWithFont />} />
                    <Route path='/dealwithword' element={<DealWithWord />} />
                    <Route path='/wrigley' element={<Wrigley />} />
                    <Route path='/baseball2' element={<Baseball2 />} />
                    <Route path='/kingkong' element={<KingKong />} />
                    <Route path='/buschleague' element={<BuschLeague />} />
                    <Route path='/thumbsup' element={<ThumbsUp />} />
                    <Route path='/jobwelldone' element={<JobWellDone />} />
                    <Route path='/coffee' element={<Coffee />} />
                    <Route path='/mishap' element={<Mishap />} />
                    <Route path='/peloton' element={<Peloton />} />
                    <Route path='/seeya' element={<Seeya />} />
                    <Route path='/dynomite' element={<Dynomite />} />
                    <Route path='/working' element={<Working />} />
                    <Route path='/hard-at-work' element={<HardAtWork />} />
                    <Route path='/shorts' element={<Shorts />} />
                    <Route path='/music' element={<Music />} />
                    <Route path='/music/callback' element={<Music />} />
                    <Route path='/mlb' element={<MLB />} />
                    <Route path='/trontronbuzztron' element={<FizzBuzz />} />
                    <Route path='/hello' element={<Hello />} />
                    <Route path='/resume' element={<Resume />} />
                    <Route path='/study-guide' element={<StudyGuide />} />
                    <Route path='/status' element={<HealthPage />} />
                    <Route path='*' element={<NotFound />} />
                  </Routes>
                </Suspense>
              </PageTransition>
            </ErrorBoundary>
          </div>
          <Footer />
        </header>
      </div>
    </Router>
  );
}

export default App;
