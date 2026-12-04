import React, { useState, useEffect, useRef } from 'react';

import { logger } from '../../utils/logger';
import { runtimeConfig } from '../../utils/runtimeConfig';
import SEO from '../ui/SEO';

import GitHubStatus, { type GitHubData } from './GitHubStatus';
import IncidentHistory from './IncidentHistory';
import ServiceHealth, {
  ServiceHealthRef,
  type ServiceSummary,
} from './ServiceHealth';

import '../../styles/HealthPage.css';

interface HealthData {
  github: GitHubData;
  services: {
    tronswan: 'healthy' | 'degraded' | 'down';
    chomptron: 'healthy' | 'degraded' | 'down';
    swantron: 'healthy' | 'degraded' | 'down';
    jswan: 'healthy' | 'degraded' | 'down';
    mtServices: 'healthy' | 'degraded' | 'down';
    wrenchtron: 'healthy' | 'degraded' | 'down';
    mlbApi: 'healthy' | 'degraded' | 'down';
    spotifyApi: 'healthy' | 'degraded' | 'down';
    weatherApi: 'healthy' | 'degraded' | 'down';
  };
}

function HealthPage() {
  const [healthData, setHealthData] = useState<HealthData>({
    github: {
      user: null,
      repositories: [],
      repoActions: {},
      loading: true,
      error: null,
    },
    services: {
      tronswan: 'healthy',
      chomptron: 'healthy',
      swantron: 'healthy',
      jswan: 'healthy',
      mtServices: 'healthy',
      wrenchtron: 'healthy',
      mlbApi: 'healthy',
      spotifyApi: 'healthy',
      weatherApi: 'healthy',
    },
  });

  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [activeTab, setActiveTab] = useState<'services' | 'deployments'>(
    'services'
  );
  const [countdown, setCountdown] = useState(30);
  const [liveSummary, setLiveSummary] = useState<ServiceSummary | null>(null);
  const serviceHealthRef = useRef<ServiceHealthRef>(null);

  const refreshData = async () => {
    setLastUpdated(new Date());
    setCountdown(30);

    // Trigger service health checks
    if (serviceHealthRef.current) {
      await serviceHealthRef.current.checkAllServices();
    }
  };

  // Banner follows the live checks. Seed state is all-healthy and must not
  // be shown as a result. Skipped probes (auth, missing credential) are left
  // out of the ratio so they cannot contradict "all systems operational".
  const getOverallStatus = () => {
    if (!liveSummary) {
      return {
        pending: true,
        allHealthy: false,
        healthyCount: 0,
        totalCount: 0,
        downCount: 0,
        degradedCount: 0,
        skippedCount: 0,
        status: 'pending' as const,
      };
    }

    const downCount = liveSummary.down;
    const degradedCount = liveSummary.degraded;
    const totalCount = liveSummary.healthy + degradedCount + downCount;

    return {
      pending: false,
      allHealthy: totalCount > 0 && downCount === 0 && degradedCount === 0,
      healthyCount: liveSummary.healthy,
      totalCount,
      downCount,
      degradedCount,
      skippedCount: liveSummary.skipped,
      status: (downCount > 0
        ? 'down'
        : degradedCount > 0
          ? 'degraded'
          : 'healthy') as 'down' | 'degraded' | 'healthy',
    };
  };

  // Count deployment issues
  const getDeploymentStatus = () => {
    const failedDeployments = Object.values(healthData.github.repoActions || {})
      .flat()
      .filter(run => run.conclusion === 'failure').length;

    return { failedDeployments };
  };

  useEffect(() => {
    // Skip data fetching in test environment
    if (typeof window === 'undefined' || process.env.NODE_ENV === 'test') {
      return;
    }

    // Initialize runtime config on component mount
    const initializeConfig = async () => {
      await runtimeConfig.initialize();
    };

    initializeConfig();

    // Auto-refresh interval with countdown
    const interval = setInterval(() => {
      refreshData();
    }, 30000);

    // Countdown timer
    const countdownInterval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(interval);
      clearInterval(countdownInterval);
    };
  }, []);

  return (
    <div className='health-page'>
      <SEO
        title='Service Health & Deployment Status - Tron Swan'
        description='Monitor service health, deployment status, and infrastructure metrics for Tron Swan applications. Real-time status from GitHub Actions.'
        keywords='service health, deployment status, GitHub Actions, monitoring, DevOps'
        url='/status'
      />

      <div className='health-content'>
        <h1 className='page-title health-title' data-testid='health-title'>
          service health & status
        </h1>

        {/* Overall Status Summary */}
        {(() => {
          const overallStatus = getOverallStatus();
          return (
            <div
              className={`overall-status-card status-${overallStatus.status}`}
            >
              <div className='status-indicator'>
                {overallStatus.pending ? (
                  <span className='status-text'>Checking services</span>
                ) : overallStatus.allHealthy ? (
                  <>
                    <span className='status-icon' />
                    <span className='status-text'>All Systems Operational</span>
                  </>
                ) : overallStatus.downCount > 0 ? (
                  <>
                    <span className='status-icon' />
                    <span className='status-text'>System Issues Detected</span>
                  </>
                ) : (
                  <>
                    <span className='status-icon' />
                    <span className='status-text'>Degraded Performance</span>
                  </>
                )}
              </div>
              <div className='status-metrics'>
                <div className='metric'>
                  <span className='metric-value'>
                    {overallStatus.pending
                      ? '–'
                      : `${overallStatus.healthyCount}/${overallStatus.totalCount}`}
                  </span>
                  <span className='metric-label'>services healthy</span>
                </div>
                {overallStatus.skippedCount > 0 && (
                  <div className='metric'>
                    <span className='metric-value'>
                      {overallStatus.skippedCount}
                    </span>
                    <span className='metric-label'>not checked</span>
                  </div>
                )}
                {overallStatus.downCount > 0 && (
                  <div className='metric metric-error'>
                    <span className='metric-value'>
                      {overallStatus.downCount}
                    </span>
                    <span className='metric-label'>down</span>
                  </div>
                )}
                {overallStatus.degradedCount > 0 && (
                  <div className='metric metric-warning'>
                    <span className='metric-value'>
                      {overallStatus.degradedCount}
                    </span>
                    <span className='metric-label'>degraded</span>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        <p className='health-intro' data-testid='health-intro'>
          live checks run in your browser. uptime and incidents come from{' '}
          <a
            href='https://github.com/swantron/uptime-monitor'
            target='_blank'
            rel='noopener noreferrer'
            className='health-intro-link'
          >
            uptime-monitor
          </a>
          . deploys are verified by{' '}
          <a
            href='https://github.com/swantron/watchtron'
            target='_blank'
            rel='noopener noreferrer'
            className='health-intro-link'
          >
            watchtron
          </a>
          .
        </p>

        <div className='health-controls'>
          <span className='last-updated' data-testid='last-updated'>
            Last updated: {lastUpdated.toLocaleTimeString()}
            <span className='countdown'> • Next refresh in {countdown}s</span>
          </span>
        </div>

        {/* Tab Navigation */}
        <div className='tab-navigation'>
          {(() => {
            const overallStatus = getOverallStatus();
            const deploymentStatus = getDeploymentStatus();

            return (
              <>
                <button
                  className={`tab-button ${activeTab === 'services' ? 'active' : ''}`}
                  onClick={() => {
                    logger.info('Health tab changed', {
                      from: activeTab,
                      to: 'services',
                      timestamp: new Date().toISOString(),
                    });
                    setActiveTab('services');
                  }}
                >
                  Services & APIs
                  {!overallStatus.pending && overallStatus.downCount > 0 && (
                    <span className='tab-badge badge-error'>
                      {overallStatus.downCount}
                    </span>
                  )}
                  {!overallStatus.pending &&
                    overallStatus.downCount === 0 &&
                    overallStatus.degradedCount === 0 && (
                      <span className='tab-badge badge-success' />
                    )}
                  {!overallStatus.pending &&
                    overallStatus.degradedCount > 0 &&
                    overallStatus.downCount === 0 && (
                      <span className='tab-badge badge-warning'>
                        {overallStatus.degradedCount}
                      </span>
                    )}
                </button>
                <button
                  className={`tab-button ${activeTab === 'deployments' ? 'active' : ''}`}
                  onClick={() => {
                    logger.info('Health tab changed', {
                      from: activeTab,
                      to: 'deployments',
                      timestamp: new Date().toISOString(),
                    });
                    setActiveTab('deployments');
                  }}
                >
                  Deployments
                  {deploymentStatus.failedDeployments > 0 && (
                    <span className='tab-badge badge-error'>
                      {deploymentStatus.failedDeployments}
                    </span>
                  )}
                  {!healthData.github.loading &&
                    deploymentStatus.failedDeployments === 0 && (
                      <span className='tab-badge badge-success' />
                    )}
                </button>
              </>
            );
          })()}
        </div>

        {/* Tab Content */}
        <div className='tab-content'>
          {activeTab === 'services' && (
            <div className='health-section'>
              <p className='health-section-note'>
                each service shows a live response time (measured from your
                browser now), continuous uptime from uptime-monitor&apos;s
                5-minute checks, and the last verified deploy from watchtron (✓
                = the new build was proven serving end-to-end).
              </p>
              <ServiceHealth
                ref={serviceHealthRef}
                services={healthData.services}
                onSummary={setLiveSummary}
              />
            </div>
          )}

          {activeTab === 'deployments' && (
            <div className='health-section'>
              <GitHubStatus
                data={healthData.github}
                onDataChange={githubData =>
                  setHealthData(prev => ({ ...prev, github: githubData }))
                }
              />
            </div>
          )}
        </div>

        {/* Google Cloud Resources */}
        <div className='health-section google-resources-section'>
          <h2>Google Cloud Resources</h2>
          <div className='google-resources-links'>
            <a
              href='https://aistudio.google.com/app/projects'
              target='_blank'
              rel='noopener noreferrer'
              className='resource-link'
            >
              AI Studio Projects
            </a>
            <a
              href='https://console.cloud.google.com/cloud-build/builds?project=chomptron'
              target='_blank'
              rel='noopener noreferrer'
              className='resource-link'
            >
              Cloud Build
            </a>
            <a
              href='https://console.cloud.google.com/run/detail/us-central1/chomptron/observability/metrics?project=chomptron'
              target='_blank'
              rel='noopener noreferrer'
              className='resource-link'
            >
              Cloud Run Metrics
            </a>
            <a
              href='https://console.firebase.google.com'
              target='_blank'
              rel='noopener noreferrer'
              className='resource-link'
            >
              Firebase Console
            </a>
          </div>
        </div>

        {/* Incident History */}
        <IncidentHistory days={7} />
      </div>
    </div>
  );
}

export default HealthPage;
