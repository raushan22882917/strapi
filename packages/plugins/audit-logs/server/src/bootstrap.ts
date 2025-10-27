import type { Core } from '@strapi/types';
import { getService } from './utils';
import { deepClone } from './utils/diff';

/**
 * Store for tracking old data before updates
 */
const beforeUpdateData = new Map<string, any>();

/**
 * Register lifecycle hooks for audit logging
 */
const registerLifecycleHooks = () => {
  // Get current context (koa ctx) if available
  const getContext = () => {
    try {
      // Try to get context from async local storage or current request
      return (strapi as any).requestContext?.get();
    } catch {
      return null;
    }
  };

  // Subscribe to all model lifecycle events
  strapi.db.lifecycles.subscribe({
    // After create - log the creation
    async afterCreate(event) {
      const { model, result } = event;
      
      if (!result?.id) return;

      const logger = getService('logger');
      const ctx = getContext();
      
      await logger.logCreate(
        model.uid,
        result.id,
        deepClone(result),
        ctx
      );
    },

    // Before update - store the old data
    async beforeUpdate(event) {
      const { model, params } = event;
      
      if (!params.where?.id) return;

      try {
        // Fetch the current data before update
        const oldData = await strapi.db.query(model.uid).findOne({
          where: { id: params.where.id },
        });

        if (oldData) {
          const key = `${model.uid}:${params.where.id}`;
          beforeUpdateData.set(key, deepClone(oldData));
        }
      } catch (error) {
        strapi.log.error('[Audit Logs] Error in beforeUpdate:', error);
      }
    },

    // After update - log the changes
    async afterUpdate(event) {
      const { model, result, params } = event;
      
      if (!result?.id && !params.where?.id) return;

      const recordId = result?.id || params.where?.id;
      const key = `${model.uid}:${recordId}`;
      
      try {
        const oldData = beforeUpdateData.get(key);
        
        if (oldData) {
          const logger = getService('logger');
          const ctx = getContext();
          
          await logger.logUpdate(
            model.uid,
            recordId,
            oldData,
            deepClone(result || params.data),
            ctx
          );

          // Clean up stored data
          beforeUpdateData.delete(key);
        }
      } catch (error) {
        strapi.log.error('[Audit Logs] Error in afterUpdate:', error);
        beforeUpdateData.delete(key);
      }
    },

    // Before delete - store the data being deleted
    async beforeDelete(event) {
      const { model, params } = event;
      
      if (!params.where?.id) return;

      try {
        // Fetch the data before deletion
        const data = await strapi.db.query(model.uid).findOne({
          where: { id: params.where.id },
        });

        if (data) {
          const key = `delete:${model.uid}:${params.where.id}`;
          beforeUpdateData.set(key, deepClone(data));
        }
      } catch (error) {
        strapi.log.error('[Audit Logs] Error in beforeDelete:', error);
      }
    },

    // After delete - log the deletion
    async afterDelete(event) {
      const { model, params } = event;
      
      if (!params.where?.id) return;

      const recordId = params.where.id;
      const key = `delete:${model.uid}:${recordId}`;
      
      try {
        const deletedData = beforeUpdateData.get(key);
        const logger = getService('logger');
        const ctx = getContext();
        
        await logger.logDelete(
          model.uid,
          recordId,
          deletedData || { id: recordId },
          ctx
        );

        // Clean up stored data
        beforeUpdateData.delete(key);
      } catch (error) {
        strapi.log.error('[Audit Logs] Error in afterDelete:', error);
        beforeUpdateData.delete(key);
      }
    },
  });

  // Also hook into document service for draft/publish operations
  strapi.documents.use(async (context, next) => {
    const { action, contentType } = context;
    
    // Track publish/unpublish actions
    if (action === 'publish' || action === 'unpublish') {
      const result = await next();
      
      try {
        const logger = getService('logger');
        const ctx = getContext();
        const recordId = (result as any)?.documentId || (result as any)?.id;

        if (recordId) {
          if (action === 'publish') {
            await logger.logPublish(contentType.uid, recordId, ctx);
          } else if (action === 'unpublish') {
            await logger.logUnpublish(contentType.uid, recordId, ctx);
          }
        }
      } catch (error) {
        strapi.log.error(`[Audit Logs] Error logging ${action}:`, error);
      }

      return result;
    }

    return next();
  });
};

/**
 * Bootstrap function called when Strapi starts
 */
export default async ({ strapi }: { strapi: Core.Strapi }) => {
  // Register permissions
  await getService('permissions').registerPermissions();

  // Register lifecycle hooks
  registerLifecycleHooks();

  // Setup cron job for cleanup if retention policy is set
  const config = getService('config').get();
  if (config.retentionDays) {
    // Run cleanup daily at midnight
    strapi.cron.add({
      'audit-logs-cleanup': {
        task: async () => {
          await getService('audit-logs').cleanupOldLogs();
        },
        options: {
          rule: '0 0 * * *', // Every day at midnight
        },
      },
    });
  }

  strapi.log.info('[Audit Logs] Plugin initialized successfully');
};

