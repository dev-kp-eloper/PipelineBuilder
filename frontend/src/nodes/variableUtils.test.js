import { isValidJSIdentifier, extractTemplateVariables } from './variableUtils';

describe('variableUtils', () => {
  describe('isValidJSIdentifier', () => {
    it('should return true for valid identifiers', () => {
      expect(isValidJSIdentifier('myVar')).toBe(true);
      expect(isValidJSIdentifier('_private')).toBe(true);
      expect(isValidJSIdentifier('$money')).toBe(true);
      expect(isValidJSIdentifier('var123')).toBe(true);
    });

    it('should return false for invalid identifiers', () => {
      expect(isValidJSIdentifier('123var')).toBe(false);
      expect(isValidJSIdentifier('my-var')).toBe(false);
      expect(isValidJSIdentifier('my var')).toBe(false);
      expect(isValidJSIdentifier('!wow')).toBe(false);
      expect(isValidJSIdentifier('')).toBe(false);
      expect(isValidJSIdentifier(null)).toBe(false);
    });

    it('should return false for reserved words', () => {
      expect(isValidJSIdentifier('if')).toBe(false);
      expect(isValidJSIdentifier('else')).toBe(false);
      expect(isValidJSIdentifier('class')).toBe(false);
      expect(isValidJSIdentifier('return')).toBe(false);
      expect(isValidJSIdentifier('const')).toBe(false);
    });
  });

  describe('extractTemplateVariables', () => {
    it('should extract single variable', () => {
      const text = 'Hello {{name}}!';
      expect(extractTemplateVariables(text)).toEqual(['name']);
    });

    it('should extract multiple unique variables', () => {
      const text = '{{greeting}}, {{name}}! How is {{name}}?';
      expect(extractTemplateVariables(text).sort()).toEqual(['greeting', 'name']);
    });

    it('should handle spaces inside curly braces', () => {
      const text = '{{ name }} and {{age   }} and {{   id}}';
      expect(extractTemplateVariables(text).sort()).toEqual(['age', 'id', 'name']);
    });

    it('should ignore invalid identifiers inside braces', () => {
      const text = '{{123bad}} and {{good}} and {{still-bad}}';
      expect(extractTemplateVariables(text)).toEqual(['good']);
    });

    it('should ignore reserved words inside braces', () => {
      const text = '{{if}} and {{loop}} and {{myVar}}';
      // 'if' is reserved, 'loop' is not a standard JS keyword (it's often a label but not a reserved word in the set we defined)
      expect(extractTemplateVariables(text)).toEqual(['loop', 'myVar']);
    });

    it('should return empty array for no variables', () => {
      expect(extractTemplateVariables('Hello world')).toEqual([]);
      expect(extractTemplateVariables('{{}}')).toEqual([]);
      expect(extractTemplateVariables('')).toEqual([]);
    });

    it('should handle malformed braces', () => {
      expect(extractTemplateVariables('{name}')).toEqual([]);
      expect(extractTemplateVariables('{{name}')).toEqual([]);
      expect(extractTemplateVariables('{name}}')).toEqual([]);
    });
  });
});
