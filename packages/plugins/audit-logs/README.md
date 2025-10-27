# Audit Logs Plugin for Strapi

> Automated audit logging system for tracking all content changes in Strapi

## Overview

The Audit Logs plugin automatically captures and stores detailed information about all content operations (create, update, delete, publish, unpublish) performed through Strapi's Content API. It provides a comprehensive audit trail for compliance, debugging, and monitoring purposes.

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

### In a Strapi monorepo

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
        // 'api::private-note.private-note',
      ],
      retentionDays: null, // null = keep forever, or specify days (e.g., 90)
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

## Usage

### Automatic Logging

Once enabled, the plugin automatically logs all content operations. No code changes required!

### API Endpoints

#### Get Audit Logs

```
GET /admin/audit-logs
```

**Query Parameters:**

- `contentType` - Filter by content type UID (e.g., `api::article.article`)
- `userId` - Filter by user ID
- `action` - Filter by action type (`create`, `update`, `delete`, `publish`, `unpublish`)
- `recordId` - Filter by record ID
- `startDate` - Filter logs created after this date (ISO 8601 format)
- `endDate` - Filter logs created before this date (ISO 8601 format)
- `page` - Page number for pagination (default: 1)
- `pageSize` - Number of items per page (default: 25)
- `sort` - Sort field and direction (e.g., `createdAt:desc`)

**Example:**

```bash
# Get all audit logs for articles created in the last 7 days
curl -X GET \
  "http://localhost:1337/admin/audit-logs?contentType=api::article.article&startDate=2024-01-20T00:00:00Z&pageSize=50" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:**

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
          "from": "Old Title",
          "to": "New Title"
        },
        "status": {
          "from": "draft",
          "to": "published"
        }
      },
      "payload": null,
      "ipAddress": "127.0.0.1",
      "userAgent": "Mozilla/5.0...",
      "createdAt": "2024-01-27T10:30:00.000Z"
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

#### Get Statistics

```
GET /admin/audit-logs/stats
```

**Query Parameters:**

- `startDate` - Start date for statistics
- `endDate` - End date for statistics

**Response:**

```json
{
  "data": {
    "total": 1523,
    "byAction": {
      "create": 450,
      "update": 823,
      "delete": 150,
      "publish": 100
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

## Data Schema

### Audit Log Entry

Each audit log entry contains:

- **contentType** (string): The UID of the content type (e.g., `api::article.article`)
- **recordId** (string): The ID of the affected record
- **action** (enum): The type of operation (`create`, `update`, `delete`, `publish`, `unpublish`)
- **userId** (integer): The ID of the user who performed the action (null for system actions)
- **username** (string): The username of the actor
- **userEmail** (string): The email of the actor
- **changes** (JSON): For updates - field-level diff showing old and new values
- **payload** (JSON): For creates/deletes - the full record data
- **ipAddress** (string): The IP address of the request
- **userAgent** (string): The user agent string
- **createdAt** (datetime): When the log was created
- **updatedAt** (datetime): When the log was last updated

## Permissions

The plugin registers the following permissions:

- `plugin::audit-logs.read` - Required to view audit logs
- `plugin::audit-logs.access` - Required to access the audit logs admin panel

### Granting Permissions

1. Go to Settings → Roles
2. Select a role (e.g., Editor, Super Admin)
3. Under "Plugins" → "Audit Logs", check the permissions
4. Save

## Architecture

See [DESIGN_NOTE.md](./DESIGN_NOTE.md) for detailed architectural information.

## Performance Considerations

- **Database Indexes**: The plugin automatically creates indexes on frequently queried fields (contentType, userId, action, createdAt)
- **Async Logging**: All logging operations are non-blocking
- **Error Handling**: Logging errors don't affect the main content operations
- **Retention Policy**: Configure `retentionDays` to automatically clean up old logs

## Troubleshooting

### Logs are not being created

1. Check that the plugin is enabled in `config/plugins.js`
2. Verify the `enabled` config option is `true`
3. Check server logs for any error messages
4. Ensure the content type is not in the `excludeContentTypes` list

### Performance issues

1. Set a reasonable `retentionDays` value (e.g., 90 days)
2. Run the cleanup endpoint periodically: `POST /admin/audit-logs/cleanup`
3. Consider archiving old logs to cold storage

### Missing user information

- User information is only captured when authenticated
- System operations (e.g., cron jobs) will show `username: "system"`

## Development

### Running Tests

```bash
yarn test:unit
```

### Building

```bash
yarn build
```

### Watching for Changes

```bash
yarn watch
```

## License

See LICENSE file

## Support

For issues and questions:
- GitHub Issues: https://github.com/strapi/strapi/issues
- Strapi Community: https://discord.strapi.io

