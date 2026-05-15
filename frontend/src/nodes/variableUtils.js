/**
 * Set of common JavaScript reserved words to avoid using as variable names.
 */
const RESERVED_WORDS = new Set([
  'break','case','catch','class','const','continue','debugger','default','delete','do','else',
  'export','extends','finally','for','function','if','import','in','instanceof','new','return',
  'super','switch','this','throw','try','typeof','var','void','while','with','yield','let','static',
  'await','implements','interface','package','private','protected','public','enum','abstract',
  'synchronized','throws','get','set','of'
]);

/**
 * Validates if a string is a valid JavaScript identifier and not a reserved word.
 * @param {string} name 
 * @returns {boolean}
 */
export function isValidJSIdentifier(name) {
  if (typeof name !== 'string' || !name) return false;
  // Valid JS identifiers start with A-Z, a-z, $, or _, followed by alphanumeric, $, or _
  if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name)) return false;
  return !RESERVED_WORDS.has(name);
}

/**
 * Extracts unique variables from a template string using {{variableName}} syntax.
 * @param {string} text 
 * @returns {string[]} Array of unique valid JS identifiers
 */
export function extractTemplateVariables(text) {
  if (typeof text !== 'string') return [];
  
  const vars = new Set();
  // Matches: {{ variableName }} (allow whitespace around the name)
  // The capturing group [A-Za-z_$][A-Za-z0-9_$]* ensures we only pick up JS-like names
  const re = /{{\s*([A-Za-z_$][A-Za-z0-9_$]*)\s*}}/g;
  
  let match;
  while ((match = re.exec(text)) !== null) {
    const name = match[1];
    if (isValidJSIdentifier(name)) {
      vars.add(name);
    }
  }

  return Array.from(vars);
}

