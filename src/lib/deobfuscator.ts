export class PowerShellDeobfuscator {
  /**
   * Applies a series of deobfuscation techniques to a PowerShell script.
   */
  static deobfuscate(script: string): string {
    let result = script;

    // 1. Remove backticks used for obfuscation (e.g., `s`e`t-v`a`r)
    result = result.replace(/`([a-zA-Z])/g, '$1');

    // 2. Decode common Base64 patterns
    // Matches patterns like [System.Convert]::FromBase64String("...")
    const base64Regex = /\[(?:System\.)?Convert\]::FromBase64String\(['"]([^'"]+)['"]\)/gi;
    result = result.replace(base64Regex, (match, p1) => {
      try {
        const decoded = Buffer.from(p1, 'base64').toString('utf8');
        // If it looks like binary or garbage, keep original, otherwise return decoded
        return isText(decoded) ? `'${decoded}'` : match;
      } catch {
        return match;
      }
    });

    // 3. Resolve string concatenation (e.g., "a" + "b" + "c")
    result = result.replace(/['"]([^'"]+)['"]\s*\+\s*['"]([^'"]+)['"]/g, "'$1$2'");

    // 4. Resolve simple -replace operations
    // Matches patterns like "a-b-c" -replace "-",""
    const replaceRegex = /['"]([^'"]+)['"]\s*-replace\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]/gi;
    result = result.replace(replaceRegex, (match, str, find, replace) => {
      try {
        return `'${str.split(find).join(replace)}'`;
      } catch {
        return match;
      }
    });

    // 5. Clean up extra whitespace and fix common formatting
    result = result.split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .join('\n');

    return result;
  }
}

function isText(str: string): boolean {
  // Simple heuristic to check if a decoded string is likely text/code
  return /^[\x20-\x7E\r\n\t]*$/.test(str);
}
