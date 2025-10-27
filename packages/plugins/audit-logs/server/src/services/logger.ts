import type { Core } from '@strapi/types';
import { getService } from '../utils';
import { diff } from '../utils/diff';

const loggerService = ({ strapi }: { strapi: Core.Strapi }) => ({
  /**
   * Check if logging is enabled for a content type
   */
  shouldLog(contentType: string): boolean {
    const config = getService('config').get();
    
    if (!config.enabled) {
      return false;
    }

    // Don't log audit-logs themselves to avoid recursion
    if (contentType === 'plugin::audit-logs.audit-log') {
      return false;
    }

    // Check exclusion list
    if (config.excludeContentTypes.includes(contentType)) {
      return false;
    }

    return true;
  },

  /**
   * Extract user information from context
   */
  extractUserInfo(ctx?: any) {
    const user = ctx?.state?.user;
    
    if (!user) {
      return {
        userId: null,
        username: 'system',
        userEmail: null,
      };
    }

    return {
      userId: user.id,
      username: user.username || user.firstname || user.email || 'unknown',
      userEmail: user.email || null,
    };
  },

  /**
   * Extract request metadata
   */
  extractRequestMetadata(ctx?: any) {
    const config = getService('config').get();
    
    return {
      ipAddress: config.captureIpAddress && ctx?.request?.ip ? ctx.request.ip : null,
      userAgent: config.captureUserAgent && ctx?.request?.header?.['user-agent'] 
        ? ctx.request.header['user-agent'] 
        : null,
    };
  },

  /**
   * Log a create action
   */
  async logCreate(contentType: string, recordId: string | number, payload: any, ctx?: any) {
    if (!this.shouldLog(contentType)) {
      return;
    }

    try {
      const userInfo = this.extractUserInfo(ctx);
      const requestMetadata = this.extractRequestMetadata(ctx);

      await getService('audit-logs').create({
        contentType,
        recordId: String(recordId),
        action: 'create',
        ...userInfo,
        ...requestMetadata,
        payload,
        changes: null,
      });
    } catch (error) {
      strapi.log.error('[Audit Logs] Failed to log create action:', error);
    }
  },

  /**
   * Log an update action with diff
   */
  async logUpdate(
    contentType: string,
    recordId: string | number,
    oldData: any,
    newData: any,
    ctx?: any
  ) {
    if (!this.shouldLog(contentType)) {
      return;
    }

    try {
      const userInfo = this.extractUserInfo(ctx);
      const requestMetadata = this.extractRequestMetadata(ctx);
      const changes = diff(oldData, newData);

      await getService('audit-logs').create({
        contentType,
        recordId: String(recordId),
        action: 'update',
        ...userInfo,
        ...requestMetadata,
        payload: null,
        changes,
      });
    } catch (error) {
      strapi.log.error('[Audit Logs] Failed to log update action:', error);
    }
  },

  /**
   * Log a delete action
   */
  async logDelete(contentType: string, recordId: string | number, payload: any, ctx?: any) {
    if (!this.shouldLog(contentType)) {
      return;
    }

    try {
      const userInfo = this.extractUserInfo(ctx);
      const requestMetadata = this.extractRequestMetadata(ctx);

      await getService('audit-logs').create({
        contentType,
        recordId: String(recordId),
        action: 'delete',
        ...userInfo,
        ...requestMetadata,
        payload,
        changes: null,
      });
    } catch (error) {
      strapi.log.error('[Audit Logs] Failed to log delete action:', error);
    }
  },

  /**
   * Log a publish action
   */
  async logPublish(contentType: string, recordId: string | number, ctx?: any) {
    if (!this.shouldLog(contentType)) {
      return;
    }

    try {
      const userInfo = this.extractUserInfo(ctx);
      const requestMetadata = this.extractRequestMetadata(ctx);

      await getService('audit-logs').create({
        contentType,
        recordId: String(recordId),
        action: 'publish',
        ...userInfo,
        ...requestMetadata,
        payload: null,
        changes: null,
      });
    } catch (error) {
      strapi.log.error('[Audit Logs] Failed to log publish action:', error);
    }
  },

  /**
   * Log an unpublish action
   */
  async logUnpublish(contentType: string, recordId: string | number, ctx?: any) {
    if (!this.shouldLog(contentType)) {
      return;
    }

    try {
      const userInfo = this.extractUserInfo(ctx);
      const requestMetadata = this.extractRequestMetadata(ctx);

      await getService('audit-logs').create({
        contentType,
        recordId: String(recordId),
        action: 'unpublish',
        ...userInfo,
        ...requestMetadata,
        payload: null,
        changes: null,
      });
    } catch (error) {
      strapi.log.error('[Audit Logs] Failed to log unpublish action:', error);
    }
  },
});

export default loggerService;

