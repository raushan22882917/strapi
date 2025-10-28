# Audit Logs Plugin for Strapi

> Automated audit logging system for tracking all content changes in Strapi

## Overview

The Audit Logs plugin automatically captures and stores detailed information about all content operations (create, update, delete, publish, unpublish) performed through Strapi's Content API. It provides a comprehensive audit trail for compliance, debugging, and monitoring purposes.

**Key Benefits:**
- 🔍 **Complete Audit Trail**: Track who changed what, when, and how
- 🔒 **Compliance Ready**: Meet regulatory requirements with detailed logs
- 🐛 **Debugging**: Easily trace issues and changes in your content
- 📊 **Transparency**: Know exactly what's happening in your system

## Features

- ✅ **Automatic Logging**: Captures all content changes without requiring manual intervention
- ✅ **Comprehensive Metadata**: Tracks user, timestamp, IP address, user agent, and content type information
- ✅ **Change Tracking**: Records field-level diffs for update operations
- ✅ **REST API**: Query audit logs via `/admin/audit-logs` endpoint
- ✅ **Advanced Filtering**: Filter by content type, user, action type, and date range
- ✅ **Pagination & Sorting**: Efficiently browse through large audit log datasets
- ✅ **Role-Based Access Control**: Restrict access using Strapi's permission system
- ✅ **Configurable**: Enable/disable globally, exclude specific content types, set retention policies
- ✅ **Performance Optimized**: Uses database lifecycle hooks for minimal overhead
- ✅ **Retention Policy**: Automatically cleanup old logs based on configured retention days

## Installation

### In a Strapi Monorepo

This plugin is already included in the monorepo structure. Simply enable it in your Strapi application.

### Enable the Plugin

Add the plugin to your Strapi application's plugin configuration:

```js
// config/plugins.js (or .ts)
module.exports = {
  'audit-logs': {
    enabled: true,
    config: {
      enabled: true, // Enable/disable logging globally
      excludeContentTypes: [
        // List content types to exclude from logging
        // Example: 'api::private-note.private-note',
      ],
      retentionDays: null, // null = keep forever, or specify days (e.g., 90)
      captureUserAgent: true,
      captureIpAddress: true,
    },
  },
};
```

### Configure TypeScript (if using TypeScript)

If your Strapi app uses TypeScript, you can also configure it like this:

```typescript
// config/plugins.ts
export default {
  'audit-logs': {
    enabled: true,
    config: {
      enabled: true,
      excludeContentTypes: [] as string[],
      retentionDays: 90 as number | null,
      captureUserAgent: true,
      captureIpAddress: true,
    },
  },
};
```

## Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `enabled` | `boolean` | `true` | Enable or disable audit logging globally |
| `excludeContentTypes` | `string[]` | `[]` | Array of content type UIDs to exclude from logging |
| `retentionDays` | `number \| null` | `null` | Number of days to retain logs. `null` means keep forever |
| `captureUserAgent` | `boolean` | `true` | Capture user agent string from requests |
| `captureIpAddress` | `boolean` | `true` | Capture IP address from requests |

### Configuration Examples

#### Enable Logging for All Content Types

```js
module.exports = {
  'audit-logs': {
    enabled: true,
    config: {
      enabled: true,
      excludeContentTypes: [],
    },
  },
};
```

#### Exclude Specific Content Types

```js
module.exports = {
  'audit-logs': {
    enabled: true,
    config: {
      enabled: true,
      excludeContentTypes: [
        'api::session.session',    // Don't log sessions
        'api::temp.temp',          // Don't log temporary data
        'api::draft.draft',        // Don't log drafts
      ],
    },
  },
};
```

#### Set Up Auto-Cleanup

```js
module.exports = {
  'audit-logs': {
    enabled: true,
    config: {
      enabled: true,
      excludeContentTypes: [],
      retentionDays: 90, // Automatically delete logs older than 90 days
    },
  },
};
```

#### Disable Logging Completely

```js
module.exports = {
  'audit-logs': {
    enabled: true,
    config: {
      enabled: false, // No logs will be created
    },
  },
};
```

## Usage

### Automatic Logging

Once enabled, the plugin **automatically** logs all content operations. No code changes required!

**What Gets Logged:**
- ✅ **Creates**: When new content is created
- ✅ **Updates**: When content is modified (with field-level changes)
- ✅ **Deletes**: When content is deleted
- ✅ **Publishes**: When content is published
- ✅ **Unpublishes**: When content is unpublished

**Example**: Simply create an article through the API:
```bash
curl -X POST http://localhost:1337/api/articles \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"data": {"title": "My Article", "content": "Content here"}}'
```

An audit log entry is created automatically!

### API Endpoints

#### Get Audit Logs

```
GET /admin/audit-logs
```

**Query Parameters:**

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `contentType` | string | Filter by content type UID | `api::article.article` |
| `userId` | number | Filter by user ID | `1` |
| `action` | string | Filter by action type | `create`, `update`, `delete`, `publish`, `unpublish` |
| `recordId` | string | Filter by record ID | `123` |
| `startDate` | string | Filter logs after this date | `2024-01-20T00:00:00Z` |
| `endDate` | string | Filter logs before this date | `2024-01-27T23:59:59Z` |
| `page` | number | Page number (default: 1) | `1` |
| `pageSize` | number | Items per page (default: 25) | `50` |
| `sort` | string | Sort field and direction | `createdAt:desc` |

**Example Requests:**

```bash
# Get all audit logs
curl -X GET "http://localhost:1337/admin/audit-logs" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get logs for specific content type
curl -X GET "http://localhost:1337/admin/audit-logs?contentType=api::article.article" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get all updates by a specific user
curl -X GET "http://localhost:1337/admin/audit-logs?userId=1&action=update" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get logs within date range with pagination
curl -X GET "http://localhost:1337/admin/audit-logs?startDate=2024-01-01&endDate=2024-01-31&page=1&pageSize=50" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response Format:**

```json
{
  "data": [
    {
      "id": 1,
      "contentType": "api::article.article",
      "recordId": "123",
      "action": "update",
      "userId": 1,
      "username": "admin",
      "userEmail": "admin@example.com",
      "changes": {
        "title": {
          "old": "Old Title",
          "new": "New Title"
        },
        "content": {
          "old": "Old content",
          "new": "New content"
        }
      },
      "payload": null,
      "ipAddress": "127.0.0.1",
      "userAgent": "Mozilla/5.0...",
      "createdAt": "2024-01-27T10:30:00.000Z",
      "updatedAt": "2024-01-27T10:30:00.000Z"
    }
  ],
  "meta": {
    "pagination": {
      "page": 1,
      "pageSize": 25,
      "total": 150,
      "pageCount": 6
    }
  }
}
```

#### Get Single Audit Log

```
GET /admin/audit-logs/:id
```

```bash
curl -X GET "http://localhost:1337/admin/audit-logs/1" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### Get Statistics

```
GET /admin/audit-logs/stats
```

**Query Parameters:**
- `startDate` - Start date for statistics
- `endDate` - End date for statistics

```bash
curl -X GET "http://localhost:1337/admin/audit-logs/stats?startDate=2024-01-01&endDate=2024-01-31" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:**

```json
{
  "data": {
    "total": 1523,
    "byAction": {
      "create": 450,
      "update": 823,
      "delete": 150,
      "publish": 100,
      "unpublish": 0
    },
    "topContentTypes": [
      { "contentType": "api::article.article", "count": 645 },
      { "contentType": "api::product.product", "count": 432 }
    ]
  }
}
```

#### Cleanup Old Logs

```
POST /admin/audit-logs/cleanup
```

Manually trigger cleanup of old logs based on retention policy.

```bash
curl -X POST "http://localhost:1337/admin/audit-logs/cleanup" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Data Schema

### Audit Log Entry Fields

Each audit log entry contains the following fields:

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `id` | integer | Unique log entry ID | `1` |
| `contentType` | string | The UID of the content type | `api::article.article` |
| `recordId` | string | The ID of the affected record | `"123"` |
| `action` | enum | The type of operation | `create`, `update`, `delete`, `publish`, `unpublish` |
| `userId` | integer | The ID of the user who performed the action | `1` (null for system actions) |
| `username` | string | The username of the actor | `"admin"` or `"system"` |
| `userEmail` | string | The email of the actor | `"admin@example.com"` |
| `changes` | JSON | For updates - field-level diff showing old and new values | `{"title": {"old": "...", "new": "..."}}` |
| `payload` | JSON | For creates/deletes - the full record data | Full object data |
| `ipAddress` | string | The IP address of the request | `"127.0.0.1"` |
| `userAgent` | string | The user agent string | `"Mozilla/5.0..."` |
| `createdAt` | datetime | When the log was created | `"2024-01-27T10:30:00.000Z"` |
| `updatedAt` | datetime | When the log was last updated | `"2024-01-27T10:30:00.000Z"` |

### Understanding Changes and Payload

**For CREATE operations:**
- ✅ `payload` contains the complete new record
- ❌ `changes` is null

**For UPDATE operations:**
- ✅ `changes` contains only the fields that were modified (old → new)
- ❌ `payload` is null

**For DELETE operations:**
- ✅ `payload` contains the complete deleted record
- ❌ `changes` is null

## Permissions

### Required Permission

The plugin registers the following permission:

- `plugin::audit-logs.read` - Required to view and access audit logs

### Granting Permissions

To allow users to access audit logs:

1. Open Strapi Admin Panel
2. Navigate to **Settings** → **Roles**
3. Click on a role (e.g., "Editor", "Super Admin")
4. Switch to the **"Plugins"** tab
5. Find **"Audit logs"** section
6. Check the **"Read audit logs"** checkbox
7. Click **"Save"**

**Important:** Users without this permission will receive a `403 Forbidden` error when trying to access the audit logs API.

### Security Best Practices

- ✅ Grant audit log access only to trusted roles (Super Admin, Compliance Officers)
- ✅ Regularly review who has access permissions
- ⚠️ Audit logs contain sensitive data - restrict access appropriately
- ✅ Consider excluding sensitive content types using `excludeContentTypes` config

## Architecture

For detailed architectural information, see [DESIGN_NOTE.md](./DESIGN_NOTE.md).

**Key Architectural Points:**
- Uses database lifecycle hooks for automatic logging
- Non-blocking async operations
- Role-based access control (RBAC)
- Configurable via `config/plugins.js`

## Performance Considerations

- **Database Indexes**: The plugin automatically creates indexes on frequently queried fields (contentType, userId, action, createdAt)
- **Async Logging**: All logging operations are non-blocking
- **Error Handling**: Logging errors don't affect the main content operations
- **Retention Policy**: Configure `retentionDays` to automatically clean up old logs
- **Storage**: Average log entry is ~2-5 KB depending on payload size

## Troubleshooting

### Logs Are Not Being Created

**Check 1**: Verify plugin is enabled
```js
// config/plugins.js
module.exports = {
  'audit-logs': {
    enabled: true,  // Must be true
  },
};
```

**Check 2**: Verify logging is enabled
```js
config: {
  enabled: true,  // Must be true
}
```

**Check 3**: Check if content type is excluded
```js
config: {
  excludeContentTypes: ['api::article.article'],  // Check this list
}
```

**Check 4**: View server logs for errors
```bash
# Look for "[Audit Logs]" prefix in console output
```

### Can't Access Audit Logs Endpoint (403 Forbidden)

**Problem**: You don't have the required permission.

**Solution**: 
1. Go to Settings → Roles
2. Select your role
3. Go to "Plugins" tab
4. Check "Read audit logs" permission
5. Save

### Missing User Information in Logs

- User information is only captured when requests are authenticated
- System operations (e.g., cron jobs) will show `username: "system"`
- Make sure the request includes proper authentication headers

### Performance Issues

1. **Set retention policy**: Delete old logs automatically
   ```js
   config: {
     retentionDays: 90,  // Delete logs older than 90 days
   }
   ```

2. **Exclude frequently-changing content types**:
   ```js
   config: {
     excludeContentTypes: ['api::session.session'],
   }
   ```

3. **Run manual cleanup**:
   ```bash
   curl -X POST "http://localhost:1337/admin/audit-logs/cleanup" \
     -H "Authorization: Bearer YOUR_TOKEN"
   ```

4. **Consider archiving old logs** to cold storage for compliance

## Examples

### Example 1: Track Content Changes for Compliance

```js
// config/plugins.js
module.exports = {
  'audit-logs': {
    enabled: true,
    config: {
      enabled: true,
      excludeContentTypes: [],  // Log everything
      retentionDays: 365,       // Keep for 1 year
    },
  },
};
```

### Example 2: Development - Skip Temp Data

```js
// config/plugins.js
module.exports = {
  'audit-logs': {
    enabled: true,
    config: {
      enabled: true,
      excludeContentTypes: [
        'api::temp.temp',
        'api::draft.draft',
      ],
      retentionDays: null,  // Keep forever for debugging
    },
  },
};
```

### Example 3: Production - Selective Logging

```js
// config/plugins.js
module.exports = {
  'audit-logs': {
    enabled: true,
    config: {
      enabled: true,
      excludeContentTypes: [
        'api::session.session',
        'api::log.log',
        'api::temp.temp',
      ],
      retentionDays: 90,
      captureIpAddress: true,  // Capture IP for security
    },
  },
};
```

## Development

### Running Tests

```bash
yarn test:unit
```

### Building the Plugin

```bash
yarn build
```

### Watching for Changes

```bash
yarn watch
```

## Contributing

This plugin follows Strapi's plugin conventions. When contributing:

1. Follow the existing code structure
2. Add tests for new features
3. Update documentation
4. Follow TypeScript best practices

## License

See [LICENSE](./LICENSE) file

## Support

For issues and questions:
- **GitHub Issues**: https://github.com/strapi/strapi/issues
- **Strapi Community**: https://discord.strapi.io
- **Documentation**: See [DESIGN_NOTE.md](./DESIGN_NOTE.md) for architecture details

---

