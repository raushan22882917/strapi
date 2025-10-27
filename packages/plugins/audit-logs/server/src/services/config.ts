import type { Core } from '@strapi/types';
import type { Config } from '../config';

const configService = ({ strapi }: { strapi: Core.Strapi }) => ({
  /**
   * Get plugin configuration
   */
  get(): Config {
    return strapi.config.get('plugin::audit-logs', {
      enabled: true,
      excludeContentTypes: [],
      retentionDays: null,
      captureUserAgent: true,
      captureIpAddress: true,
    });
  },
});

export default configService;

