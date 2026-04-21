export class PowerShellDeobfuscator {
  /**
   * Áp dụng các kỹ thuật giải mã nâng cao cho kịch bản PowerShell.
   */
  static deobfuscate(script: string): string {
    let result = script;

    // 1. Loại bỏ các ký tự dấu nháy ngược (backticks) dùng để làm rối lệnh (ví dụ: `s`e`t-v`a`r)
    result = result.replace(/`([a-zA-Z0-9])/g, '$1');

    // 2. Giải mã các chuỗi Base64 phổ biến
    const base64Regex = /\[(?:System\.)?Convert\]::FromBase64String\(['"]([^'"]+)['"]\)/gi;
    result = result.replace(base64Regex, (match, p1) => {
      try {
        const decoded = Buffer.from(p1, 'base64').toString('utf8');
        return isText(decoded) ? `'${decoded.replace(/'/g, "''")}'` : match;
      } catch {
        return match;
      }
    });

    // 3. Xử lý nối chuỗi phức tạp (e.g., "a" + "b" + "c")
    let oldResult;
    do {
      oldResult = result;
      result = result.replace(/['"]([^'"]+)['"]\s*\+\s*['"]([^'"]+)['"]/g, "'$1$2'");
    } while (result !== oldResult);

    // 4. Giải mã các phép toán -replace đơn giản
    const replaceRegex = /['"]([^'"]+)['"]\s*-replace\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]/gi;
    result = result.replace(replaceRegex, (match, str, find, replace) => {
      try {
        return `'${str.split(find).join(replace)}'`;
      } catch {
        return match;
      }
    });

    // 5. Xử lý các hàm đảo ngược chuỗi (ví dụ: 'txt.ps1' -split '' | % {$_} | Select-Object -Index (7..0) -join '')
    // Đây là các pattern phức tạp, chúng ta sẽ làm sạch các khoảng trắng dư thừa trước
    result = result.split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .join('\n');

    return result;
  }
}

function isText(str: string): boolean {
  // Kiểm tra xem chuỗi đã giải mã có phải là văn bản/mã nguồn hợp lệ không
  return /^[\x00-\x7F]*$/.test(str) && str.length > 0;
}
