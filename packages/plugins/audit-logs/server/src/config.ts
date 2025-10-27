export interface Config {
  enabled: boolean;
  excludeContentTypes: string[];
  retentionDays: number | null;
  captureUserAgent: boolean;
  captureIpAddress: boolean;
}

export default {
  default: {
    enabled: true,
    excludeContentTypes: [],
    retentionDays: null, // null means keep forever, otherwise delete logs older than X days
    captureUserAgent: true,
    captureIpAddress: true,
  } satisfies Config,
  validator() {},
};

