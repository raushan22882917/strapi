/**
 * Calculate the difference between two objects
 * Returns an object containing only the changed fields
 */
export function diff(oldData: any, newData: any): any {
  if (!oldData || !newData) {
    return newData;
  }

  const changes: any = {};

  // Get all keys from both objects
  const allKeys = new Set([
    ...Object.keys(oldData || {}),
    ...Object.keys(newData || {}),
  ]);

  for (const key of allKeys) {
    const oldValue = oldData[key];
    const newValue = newData[key];

    // Skip internal Strapi fields
    if (['createdAt', 'updatedAt', 'publishedAt', 'createdBy', 'updatedBy'].includes(key)) {
      continue;
    }

    // If values are different, record the change
    if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
      changes[key] = {
        from: oldValue,
        to: newValue,
      };
    }
  }

  return Object.keys(changes).length > 0 ? changes : null;
}

/**
 * Deep clone an object to avoid reference issues
 */
export function deepClone(obj: any): any {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  try {
    return JSON.parse(JSON.stringify(obj));
  } catch (error) {
    return obj;
  }
}

