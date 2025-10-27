import { diff, deepClone } from '../utils/diff';

describe('diff utility', () => {
  describe('diff', () => {
    it('should detect added fields', () => {
      const oldData = { name: 'Test' };
      const newData = { name: 'Test', age: 25 };
      
      const result = diff(oldData, newData);
      
      expect(result).toEqual({
        age: { from: undefined, to: 25 },
      });
    });

    it('should detect changed fields', () => {
      const oldData = { name: 'Test', age: 25 };
      const newData = { name: 'Updated', age: 26 };
      
      const result = diff(oldData, newData);
      
      expect(result).toEqual({
        name: { from: 'Test', to: 'Updated' },
        age: { from: 25, to: 26 },
      });
    });

    it('should detect removed fields', () => {
      const oldData = { name: 'Test', age: 25 };
      const newData = { name: 'Test' };
      
      const result = diff(oldData, newData);
      
      expect(result).toEqual({
        age: { from: 25, to: undefined },
      });
    });

    it('should return null if no changes', () => {
      const oldData = { name: 'Test', age: 25 };
      const newData = { name: 'Test', age: 25 };
      
      const result = diff(oldData, newData);
      
      expect(result).toBeNull();
    });

    it('should ignore Strapi internal fields', () => {
      const oldData = { 
        name: 'Test', 
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      };
      const newData = { 
        name: 'Test', 
        createdAt: '2024-01-02',
        updatedAt: '2024-01-02',
      };
      
      const result = diff(oldData, newData);
      
      expect(result).toBeNull();
    });

    it('should handle nested objects', () => {
      const oldData = { 
        name: 'Test',
        meta: { count: 1 },
      };
      const newData = { 
        name: 'Test',
        meta: { count: 2 },
      };
      
      const result = diff(oldData, newData);
      
      expect(result).toEqual({
        meta: { 
          from: { count: 1 }, 
          to: { count: 2 },
        },
      });
    });
  });

  describe('deepClone', () => {
    it('should clone simple objects', () => {
      const obj = { name: 'Test', age: 25 };
      const cloned = deepClone(obj);
      
      expect(cloned).toEqual(obj);
      expect(cloned).not.toBe(obj);
    });

    it('should clone nested objects', () => {
      const obj = { 
        name: 'Test', 
        meta: { count: 1 },
      };
      const cloned = deepClone(obj);
      
      expect(cloned).toEqual(obj);
      expect(cloned.meta).not.toBe(obj.meta);
    });

    it('should handle null', () => {
      expect(deepClone(null)).toBeNull();
    });

    it('should handle primitives', () => {
      expect(deepClone(123)).toBe(123);
      expect(deepClone('test')).toBe('test');
    });
  });
});

