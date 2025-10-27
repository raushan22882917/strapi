import type { Core } from '@strapi/types';
import { getService } from '../utils';

const auditLogsService = ({ strapi }: { strapi: Core.Strapi }) => ({
  /**
   * Create an audit log entry
   */
  async create(data: any) {
    return strapi.db.query('plugin::audit-logs.audit-log').create({
      data,
    });
  },

  /**
   * Find audit logs with filters, pagination, and sorting
   */
  async find(params: {
    filters?: any;
    sort?: string | string[];
    pagination?: { page?: number; pageSize?: number; start?: number; limit?: number };
  }) {
    const { filters = {}, sort, pagination } = params;

    // Build the query
    const query: any = {
      where: {},
      orderBy: sort || { createdAt: 'desc' },
    };

    // Apply filters
    if (filters.contentType) {
      query.where.contentType = filters.contentType;
    }
    if (filters.userId) {
      query.where.userId = filters.userId;
    }
    if (filters.action) {
      query.where.action = filters.action;
    }
    if (filters.recordId) {
      query.where.recordId = filters.recordId;
    }

    // Date range filters
    if (filters.startDate || filters.endDate) {
      query.where.createdAt = {};
      if (filters.startDate) {
        query.where.createdAt.$gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        query.where.createdAt.$lte = new Date(filters.endDate);
      }
    }

    // Apply pagination
    if (pagination) {
      if (pagination.page && pagination.pageSize) {
        query.offset = (pagination.page - 1) * pagination.pageSize;
        query.limit = pagination.pageSize;
      } else if (pagination.start !== undefined && pagination.limit !== undefined) {
        query.offset = pagination.start;
        query.limit = pagination.limit;
      }
    }

    // Get total count for pagination
    const total = await strapi.db.query('plugin::audit-logs.audit-log').count({ where: query.where });

    // Get the data
    const data = await strapi.db.query('plugin::audit-logs.audit-log').findMany(query);

    return {
      data,
      meta: {
        pagination: {
          ...pagination,
          total,
          pageCount: pagination?.pageSize ? Math.ceil(total / pagination.pageSize) : 1,
        },
      },
    };
  },

  /**
   * Find one audit log by ID
   */
  async findOne(id: number | string) {
    return strapi.db.query('plugin::audit-logs.audit-log').findOne({
      where: { id },
    });
  },

  /**
   * Delete old audit logs based on retention policy
   */
  async cleanupOldLogs() {
    const config = getService('config').get();
    
    if (!config.retentionDays) {
      return; // No retention policy set
    }

    const retentionDate = new Date();
    retentionDate.setDate(retentionDate.getDate() - config.retentionDays);

    const deleted = await strapi.db.query('plugin::audit-logs.audit-log').deleteMany({
      where: {
        createdAt: {
          $lt: retentionDate,
        },
      },
    });

    strapi.log.info(`[Audit Logs] Cleaned up ${deleted.count || 0} old audit logs`);
    return deleted;
  },

  /**
   * Get statistics about audit logs
   */
  async getStats(filters?: { startDate?: string; endDate?: string }) {
    const where: any = {};

    if (filters?.startDate || filters?.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.$gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.createdAt.$lte = new Date(filters.endDate);
      }
    }

    const total = await strapi.db.query('plugin::audit-logs.audit-log').count({ where });

    // Count by action type
    const actions = await strapi.db.connection
      .from('audit_logs')
      .where(where)
      .groupBy('action')
      .select('action')
      .count('* as count');

    // Count by content type (top 10)
    const contentTypes = await strapi.db.connection
      .from('audit_logs')
      .where(where)
      .groupBy('content_type')
      .select('content_type as contentType')
      .count('* as count')
      .orderBy('count', 'desc')
      .limit(10);

    return {
      total,
      byAction: actions.reduce((acc: any, item: any) => {
        acc[item.action] = parseInt(item.count, 10);
        return acc;
      }, {}),
      topContentTypes: contentTypes.map((item: any) => ({
        contentType: item.contentType,
        count: parseInt(item.count, 10),
      })),
    };
  },
});

export default auditLogsService;

