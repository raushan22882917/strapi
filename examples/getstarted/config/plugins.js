module.exports = ({ env }) => ({
  'audit-logs': {
    enabled: true,
    config: {
      enabled: true,
      excludeContentTypes: [],
      retentionDays: null, // Keep logs forever for testing
      captureUserAgent: true,
      captureIpAddress: true,
    },
  },
});
