import React, {
  useState,
  useEffect,
  useImperativeHandle,
  forwardRef,
  useCallback,
  useRef,
} from 'react';

import {
  fetchUptimeData,
  getServiceUptime,
} from '../../services/uptimeApiService';
import {
  fetchWatchtronStatus,
  getDeployForUrl,
} from '../../services/watchtronApiService';
import { logger } from '../../utils/logger';
import { runtimeConfig } from '../../utils/runtimeConfig';
import '../../styles/ServiceHealth.css';

export type ServiceStatus = 'healthy' | 'degraded' | 'down' | 'skipped';

export interface ServiceSummary {
  healthy: number;
  degraded: number;
  down: number;
  skipped: number;
}

interface ServiceHealthProps {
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
  onSummary?: (summary: ServiceSummary) => void;
}

export interface ServiceHealthRef {
  checkAllServices: () => Promise<void>;
}

interface ServiceInfo {
  name: string;
  url: string;
  description: string;
  status: ServiceStatus;
  lastChecked: Date;
  responseTime?: number;
  uptime?: number;
  // Deploy provenance from watchtron (the deploy-verification side of the blend).
  deploy?: {
    pass: boolean;
    version: string | null;
    at: string;
    endToEnd: boolean | null;
    whiteBox: boolean;
  };
}

const relativeTime = (iso: string): string => {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return `${Math.floor(s)}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

const summarize = (services: ServiceInfo[]): ServiceSummary => ({
  healthy: services.filter(s => s.status === 'healthy').length,
  degraded: services.filter(s => s.status === 'degraded').length,
  down: services.filter(s => s.status === 'down').length,
  skipped: services.filter(s => s.status === 'skipped').length,
});

const ServiceHealth = forwardRef<ServiceHealthRef, ServiceHealthProps>(
  ({ services, onSummary }, ref) => {
    const onSummaryRef = useRef(onSummary);
    onSummaryRef.current = onSummary;
    const [checked, setChecked] = useState(false);
    const [serviceData, setServiceData] = useState<ServiceInfo[]>([
      {
        name: 'tron swan dot com',
        url: 'https://tronswan.com',
        description: 'react site / Cloud Run + Firebase',
        status: services.tronswan,
        lastChecked: new Date(),
      },
      {
        name: 'chomp tron dot com',
        url: 'https://chomptron.com',
        description: 'AI recipe react app using Gemini / GCP',
        status: services.chomptron,
        lastChecked: new Date(),
      },
      {
        name: 'swan tron dot com',
        url: 'https://swantron.com',
        description: 'personal blog, hugo',
        status: services.swantron,
        lastChecked: new Date(),
      },
      {
        name: 'ATProto PDS',
        url: 'https://jswan.dev/xrpc/_health',
        description: 'Bluesky PDS on GCE (free tier)',
        status: services.jswan,
        lastChecked: new Date(),
      },
      {
        name: 'mt.services',
        url: 'https://mt.services',
        description: 'Montana consulting / Firebase Hosting',
        status: services.mtServices,
        lastChecked: new Date(),
      },
      {
        name: 'wrench tron dot com',
        url: 'https://wrenchtron.com',
        description: 'auto maintenance tracker / Firebase',
        status: services.wrenchtron,
        lastChecked: new Date(),
      },
      {
        name: 'MLB Stats API',
        url: 'https://statsapi.mlb.com/api/v1/standings?leagueId=103,104',
        description: 'baseball integration',
        status: services.mlbApi,
        lastChecked: new Date(),
      },
      {
        name: 'Spotify API',
        url: 'https://api.spotify.com/v1/search?q=test&type=track&limit=1',
        description: 'spotify integration',
        status: services.spotifyApi,
        lastChecked: new Date(),
      },
      {
        name: 'OpenWeatherMap API',
        url: 'https://api.openweathermap.org/data/2.5/weather?q=Seattle&units=imperial',
        description: 'weather integration',
        status: services.weatherApi,
        lastChecked: new Date(),
      },
    ]);

    const serviceDataRef = useRef(serviceData);
    serviceDataRef.current = serviceData;

    const checkServiceHealth = async (service: ServiceInfo) => {
      logger.debug('Starting health check for service', {
        serviceName: service.name,
        url: service.url,
        timestamp: new Date().toISOString(),
      });

      try {
        const startTime = Date.now();

        // Spotify API - checked by tronswan's server, which holds the client
        // secret (it must never be shipped to the browser)
        if (service.name === 'Spotify API') {
          try {
            const apiResponse = await fetch('/api/health/spotify', {
              method: 'GET',
              cache: 'no-cache',
            });

            const responseTime = Date.now() - startTime;
            let body: { status?: string } = {};
            try {
              body = await apiResponse.json();
            } catch {
              body = {};
            }

            // 401/403 from Spotify, or 503 because the server has no
            // credential, means this probe cannot run. It is not an outage.
            const unauthorized =
              body.status === 'unauthorized' ||
              apiResponse.status === 401 ||
              apiResponse.status === 403 ||
              apiResponse.status === 503;

            if (unauthorized) {
              logger.info('Spotify API health check skipped', {
                serviceName: service.name,
                httpStatus: apiResponse.status,
                timestamp: new Date().toISOString(),
              });
              return {
                ...service,
                status: 'skipped' as const,
                lastChecked: new Date(),
              };
            }

            if (apiResponse.ok) {
              logger.info('Spotify API health check successful', {
                serviceName: service.name,
                url: service.url,
                responseTime: `${responseTime}ms`,
                status: 'healthy',
                httpStatus: apiResponse.status,
                timestamp: new Date().toISOString(),
              });

              return {
                ...service,
                status: 'healthy' as const,
                responseTime,
                lastChecked: new Date(),
              };
            }

            throw new Error(`API request failed: ${apiResponse.status}`);
          } catch (error) {
            logger.warn('Spotify API health check failed', {
              serviceName: service.name,
              url: service.url,
              error: error instanceof Error ? error.message : 'Unknown error',
              status: 'down',
              timestamp: new Date().toISOString(),
            });

            return {
              ...service,
              status: 'down' as const,
              lastChecked: new Date(),
            };
          }
        }
        // Special handling for OpenWeatherMap API - requires API key
        else if (service.name === 'OpenWeatherMap API') {
          try {
            const apiKey = runtimeConfig.get('VITE_WEATHER_API_KEY');
            const urlWithKey = `${service.url}&appid=${apiKey}`;

            const response = await fetch(urlWithKey, {
              method: 'GET',
              cache: 'no-cache',
            });

            const responseTime = Date.now() - startTime;

            if (response.ok) {
              logger.info('OpenWeatherMap API health check successful', {
                serviceName: service.name,
                responseTime: `${responseTime}ms`,
                status: 'healthy',
                httpStatus: response.status,
                timestamp: new Date().toISOString(),
              });

              return {
                ...service,
                status: 'healthy' as const,
                responseTime,
                lastChecked: new Date(),
              };
            } else {
              throw new Error(`API request failed: ${response.status}`);
            }
          } catch (error) {
            logger.warn('OpenWeatherMap API health check failed', {
              serviceName: service.name,
              error: error instanceof Error ? error.message : 'Unknown error',
              status: 'down',
              timestamp: new Date().toISOString(),
            });

            return {
              ...service,
              status: 'down' as const,
              lastChecked: new Date(),
            };
          }
        }
        // For other API endpoints and Bluesky PDS, use GET to actually check the API response
        else if (
          service.name.includes('API') ||
          service.url.includes('/xrpc/_health')
        ) {
          const response = await fetch(service.url, {
            method: 'GET',
            cache: 'no-cache',
          });

          const responseTime = Date.now() - startTime;

          // For other APIs, check if response is OK (200-299)
          if (response.ok) {
            logger.info('Service health check successful', {
              serviceName: service.name,
              url: service.url,
              responseTime: `${responseTime}ms`,
              status: 'healthy',
              httpStatus: response.status,
              timestamp: new Date().toISOString(),
            });

            return {
              ...service,
              status: 'healthy' as const,
              responseTime,
              lastChecked: new Date(),
            };
          } else {
            logger.warn('Service health check failed - bad response', {
              serviceName: service.name,
              url: service.url,
              httpStatus: response.status,
              status: 'down',
              timestamp: new Date().toISOString(),
            });

            return {
              ...service,
              status: 'down' as const,
              lastChecked: new Date(),
            };
          }
        } else {
          // For regular websites, use HEAD request
          await fetch(service.url, {
            method: 'HEAD',
            mode: 'no-cors',
            cache: 'no-cache',
          });
          const responseTime = Date.now() - startTime;

          logger.info('Service health check successful', {
            serviceName: service.name,
            url: service.url,
            responseTime: `${responseTime}ms`,
            status: 'healthy',
            timestamp: new Date().toISOString(),
          });

          return {
            ...service,
            status: 'healthy' as const,
            responseTime,
            lastChecked: new Date(),
          };
        }
      } catch (error) {
        logger.warn('Service health check failed', {
          serviceName: service.name,
          url: service.url,
          error: error instanceof Error ? error.message : 'Unknown error',
          status: 'down',
          timestamp: new Date().toISOString(),
        });

        return {
          ...service,
          status: 'down' as const,
          lastChecked: new Date(),
        };
      }
    };

    const checkAllServices = useCallback(async () => {
      logger.info('Starting health check for all services', {
        serviceCount: serviceDataRef.current.length,
        services: serviceDataRef.current.map(s => s.name),
        timestamp: new Date().toISOString(),
      });

      const updatedServices = await Promise.all(
        serviceDataRef.current.map(service => checkServiceHealth(service))
      );

      // Map service names to Gist keys
      const nameToKey: Record<string, string> = {
        'tron swan dot com': 'tronswan',
        'chomp tron dot com': 'chomptron',
        'swan tron dot com': 'swantron',
        'ATProto PDS': 'jswan',
        'mt.services': 'mtServices',
        'wrench tron dot com': 'wrenchtron',
        'MLB Stats API': 'mlbApi',
      };

      // Fetch uptime data (Gist) + watchtron deploy verdicts, and merge both
      // onto the browser health checks. watchtron is best-effort: if it's
      // unreachable the page still shows uptime, just without deploy provenance.
      const uptimeData = await fetchUptimeData();
      const watchtronData = await fetchWatchtronStatus();
      const servicesWithUptime = updatedServices.map(service => {
        const key = nameToKey[service.name];
        const uptime =
          key && uptimeData ? getServiceUptime(uptimeData, key) : undefined;
        const wt = getDeployForUrl(watchtronData, service.url);
        const lv = wt?.lastVerdict;
        const deploy = lv
          ? {
              pass: lv.pass,
              version: lv.servedVersion ?? null,
              at: lv.at,
              endToEnd: lv.endToEnd ?? null,
              whiteBox: !!lv.whiteBox,
            }
          : undefined;
        return {
          ...service,
          uptime,
          deploy,
        };
      });

      // Log summary of health check results
      const healthyCount = servicesWithUptime.filter(
        s => s.status === 'healthy'
      ).length;
      const downCount = servicesWithUptime.filter(
        s => s.status === 'down'
      ).length;

      logger.info('Health check completed for all services', {
        totalServices: servicesWithUptime.length,
        healthyServices: healthyCount,
        downServices: downCount,
        services: servicesWithUptime.map(s => ({
          name: s.name,
          status: s.status,
          responseTime: s.responseTime,
          uptime: s.uptime,
        })),
        timestamp: new Date().toISOString(),
      });

      setServiceData(servicesWithUptime);
      setChecked(true);
      onSummaryRef.current?.(summarize(servicesWithUptime));
    }, []);

    // Expose checkAllServices to parent component
    useImperativeHandle(ref, () => ({
      checkAllServices,
    }));

    useEffect(() => {
      logger.info('ServiceHealth component initialized', {
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
      });

      checkAllServices();
      const interval = setInterval(() => {
        logger.debug('Periodic health check triggered', {
          timestamp: new Date().toISOString(),
        });
        checkAllServices();
      }, 60000); // Check every minute

      return () => {
        logger.debug('ServiceHealth component cleanup - clearing interval', {
          timestamp: new Date().toISOString(),
        });
        clearInterval(interval);
      };
    }, [checkAllServices]);

    const getStatusIcon = (status: ServiceStatus) => {
      switch (status) {
        case 'healthy':
          return '✓';
        case 'degraded':
          return '⚠';
        case 'down':
          return '✕';
        case 'skipped':
          return '–';
        default:
          return '?';
      }
    };

    const getStatusClass = (status: ServiceStatus) => {
      switch (status) {
        case 'healthy':
          return 'status-healthy';
        case 'degraded':
          return 'status-degraded';
        case 'down':
          return 'status-down';
        case 'skipped':
          return 'status-skipped';
        default:
          return 'status-unknown';
      }
    };

    const getStatusText = (status: ServiceStatus) => {
      switch (status) {
        case 'healthy':
          return 'Operational';
        case 'degraded':
          return 'Degraded Performance';
        case 'down':
          return 'Service Unavailable';
        case 'skipped':
          return 'Not checked';
        default:
          return 'Unknown';
      }
    };

    return (
      <div className='service-health'>
        <div className='service-layout'>
          <div className='service-summary'>
            <h3>Service Summary</h3>
            <div className='summary-stats'>
              <div className='stat'>
                <span className='stat-number'>
                  {checked
                    ? serviceData.filter(s => s.status === 'healthy').length
                    : '–'}
                </span>
                <span className='stat-label'>Healthy</span>
              </div>
              <div className='stat'>
                <span className='stat-number'>
                  {checked
                    ? serviceData.filter(s => s.status === 'degraded').length
                    : '–'}
                </span>
                <span className='stat-label'>Degraded</span>
              </div>
              <div className='stat'>
                <span className='stat-number'>
                  {checked
                    ? serviceData.filter(s => s.status === 'down').length
                    : '–'}
                </span>
                <span className='stat-label'>Down</span>
              </div>
              {serviceData.some(s => s.status === 'skipped') && (
                <div className='stat stat-skipped'>
                  <span className='stat-number'>
                    {serviceData.filter(s => s.status === 'skipped').length}
                  </span>
                  <span className='stat-label'>Not checked</span>
                </div>
              )}
            </div>
          </div>

          <div className='services-list'>
            {serviceData.map((service, index) => (
              <div
                key={index}
                className={`service-item ${getStatusClass(service.status)}`}
              >
                <div className='service-header'>
                  <h4 className='service-name'>{service.name}</h4>
                  <div className='service-status'>
                    <span
                      className={`status-indicator ${getStatusClass(service.status)}`}
                    >
                      {getStatusIcon(service.status)}{' '}
                      {getStatusText(service.status)}
                    </span>
                  </div>
                </div>

                <div className='service-info'>
                  {service.description && (
                    <p className='service-description'>{service.description}</p>
                  )}
                  <div className='service-url'>
                    <a
                      href={service.url}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='service-link'
                    >
                      {service.url}
                    </a>
                  </div>

                  <div className='service-metrics'>
                    {service.responseTime !== undefined && (
                      <div className='metric metric-highlight'>
                        <span className='metric-label'>Response:</span>
                        <span className='metric-value response-time'>
                          {service.responseTime}ms
                        </span>
                      </div>
                    )}

                    {service.uptime !== undefined && (
                      <div className='metric metric-highlight'>
                        <span className='metric-label'>30d Uptime:</span>
                        <span
                          className={`metric-value uptime ${service.uptime >= 99.9 ? 'uptime-excellent' : service.uptime >= 95 ? 'uptime-good' : 'uptime-poor'}`}
                        >
                          {service.uptime.toFixed(2)}%
                        </span>
                      </div>
                    )}

                    {service.deploy && (
                      <div className='metric metric-highlight'>
                        <span className='metric-label'>Last Deploy:</span>
                        <span
                          className={`metric-value deploy ${service.deploy.pass ? 'deploy-verified' : 'deploy-failed'}`}
                        >
                          {service.deploy.pass ? 'verified ✓' : 'failed ✗'}
                          {service.deploy.whiteBox && service.deploy.endToEnd
                            ? ' · e2e'
                            : ''}
                          {service.deploy.version
                            ? ` · ${service.deploy.version.slice(0, 7)}`
                            : ''}
                          {` · ${relativeTime(service.deploy.at)}`}
                        </span>
                      </div>
                    )}

                    <div className='metric'>
                      <span className='metric-label'>Last Checked:</span>
                      <span className='metric-value'>
                        {service.lastChecked.toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
);

ServiceHealth.displayName = 'ServiceHealth';

export default ServiceHealth;
