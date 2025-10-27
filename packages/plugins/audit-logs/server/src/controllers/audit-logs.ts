import type { Core } from '@strapi/types';
import { getService } from '../utils';

const controller: Core.Controller = {
  /**
   * Get audit logs with filtering, pagination, and sorting
   */
  async find(ctx) {
    const { query } = ctx.request;

    // Parse filters from query params
    const filters: any = {};
    
    if (query.contentType) {
      filters.contentType = query.contentType;
    }
    if (query.userId) {
      filters.userId = parseInt(query.userId as string, 10);
    }
    if (query.action) {
      filters.action = query.action;
    }
    if (query.recordId) {
      filters.recordId = query.recordId;
    }
    if (query.startDate) {
      filters.startDate = query.startDate;
    }
    if (query.endDate) {
      filters.endDate = query.endDate;
    }

    // Parse pagination
    const pagination: any = {};
    if (query.page) {
      pagination.page = parseInt(query.page as string, 10);
    }
    if (query.pageSize) {
      pagination.pageSize = parseInt(query.pageSize as string, 10);
    }

    // Parse sorting
    let sort: any = query.sort || 'createdAt:desc';

    const result = await getService('audit-logs').find({
      filters,
      sort,
      pagination,
    });

    ctx.body = result;
  },

  /**
   * Get a single audit log by ID
   */
  async findOne(ctx) {
    const { id } = ctx.params;

    const auditLog = await getService('audit-logs').findOne(id);

    if (!auditLog) {
      return ctx.notFound('Audit log not found');
    }

    ctx.body = { data: auditLog };
  },

  /**
   * Get statistics about audit logs
   */
  async getStats(ctx) {
    const { query } = ctx.request;

    const filters: any = {};
    if (query.startDate) {
      filters.startDate = query.startDate;
    }
    if (query.endDate) {
      filters.endDate = query.endDate;
    }

    const stats = await getService('audit-logs').getStats(filters);

    ctx.body = { data: stats };
  },

  /**
   * Manually trigger cleanup of old logs
   */
  async cleanup(ctx) {
    const result = await getService('audit-logs').cleanupOldLogs();

    ctx.body = {
      message: 'Cleanup completed',
      deleted: result?.count || 0,
    };
  },
};

export default controller;

