import type { Core } from '@strapi/types';

const permissionsService = ({ strapi }: { strapi: Core.Strapi }) => ({
  /**
   * Register permissions for the plugin
   */
  async registerPermissions() {
    await strapi.admin.services.permission.actionProvider.registerMany([
      {
        section: 'plugins',
        displayName: 'Read audit logs',
        uid: 'read',
        pluginName: 'audit-logs',
      },
    ]);
  },
});

export default permissionsService;

