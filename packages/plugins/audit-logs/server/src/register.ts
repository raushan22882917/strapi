import type { Core } from '@strapi/types';

export default ({ strapi }: { strapi: Core.Strapi }) => {
  // Register middleware to capture request context for audit logs
  strapi.server.use(async (ctx, next) => {
    // Store the context in a way that can be accessed by lifecycle hooks
    try {
      // Create a simple context store if it doesn't exist
      if (!(strapi as any).requestContext) {
        (strapi as any).requestContext = {
          current: null,
          get: function() { return this.current; },
          set: function(val: any) { this.current = val; },
        };
      }
      
      (strapi as any).requestContext.set(ctx);
      await next();
      (strapi as any).requestContext.set(null);
    } catch (error) {
      await next();
    }
  });
};

