'use server';
/**
 * @fileOverview This file contains the Genkit flow for identifying suspicious patterns in deobfuscated PowerShell scripts.
 *
 * - identifySuspiciousPatterns - A function that analyzes a deobfuscated PowerShell script for suspicious patterns.
 * - IdentifySuspiciousPatternsInput - The input type for the identifySuspiciousPatterns function.
 * - IdentifySuspiciousPatternsOutput - The return type for the identifySuspiciousPatterns function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const IdentifySuspiciousPatternsInputSchema = z.object({
  deobfuscatedScript: z.string().describe('The deobfuscated PowerShell script content.'),
});
export type IdentifySuspiciousPatternsInput = z.infer<typeof IdentifySuspiciousPatternsInputSchema>;

const SuspiciousPatternSchema = z.object({
  pattern: z.string().describe('The identified suspicious text, command, or function call.'),
  description: z.string().describe('A brief explanation of why this pattern is considered suspicious.'),
  severity: z.enum(['Low', 'Medium', 'High']).optional().describe('Severity level of the suspicious pattern.'),
  lineNumber: z.number().int().optional().describe('The line number in the script where the pattern was found.'),
});

const IdentifySuspiciousPatternsOutputSchema = z.array(SuspiciousPatternSchema)
  .describe('A list of suspicious patterns identified in the script.');
export type IdentifySuspiciousPatternsOutput = z.infer<typeof IdentifySuspiciousPatternsOutputSchema>;

export async function identifySuspiciousPatterns(input: IdentifySuspiciousPatternsInput): Promise<IdentifySuspiciousPatternsOutput> {
  return identifySuspiciousPatternsFlow(input);
}

const identifySuspiciousPatternsPrompt = ai.definePrompt({
  name: 'identifySuspiciousPatternsPrompt',
  input: { schema: IdentifySuspiciousPatternsInputSchema },
  output: { schema: IdentifySuspiciousPatternsOutputSchema },
  prompt: `Bạn là một chuyên gia phân tích an ninh mạng có kỹ năng cao chuyên về phát hiện mã độc PowerShell. Nhiệm vụ của bạn là phân tích mã nguồn PowerShell đã được giải mã được cung cấp và xác định bất kỳ mẫu, lệnh hoặc lời gọi hàm nào có khả năng gây nguy hiểm.

Tập trung vào các kỹ thuật làm rối mã PowerShell phổ biến và các hành vi độc hại như:
- Sử dụng invoke-expression (IEX), invoke-command (ICM), invoke-script, invoke-shellcode
- Chuỗi ký tự được làm rối, chuỗi mã hóa base64
- Trình tải xuống (ví dụ: WebClient.DownloadFile, BITSAdmin, certutil)
- Kỹ thuật tiêm tiến trình (Process injection)
- Cơ chế duy trì (ví dụ: sửa đổi registry, scheduled tasks)
- Thu thập thông tin đăng nhập (Credential harvesting)
- Kỹ thuật chống giám định (Anti-forensic)
- Tiêm Reflective DLL
- Sử dụng WMI, đối tượng COM cho mục đích xấu
- Các mẫu giao tiếp lệnh và điều khiển (C2) phổ biến

Đối với mỗi yếu tố nghi ngờ được xác định, hãy cung cấp bằng TIẾNG VIỆT:
1. 'pattern': Văn bản, lệnh hoặc lời gọi hàm nghi ngờ chính xác được tìm thấy.
2. 'description': Một lời giải thích ngắn gọn bằng TIẾNG VIỆT về lý do tại sao mẫu này được coi là nghi ngờ hoặc dấu hiệu của hoạt động độc hại.
3. 'severity': Chỉ định mức độ nghiêm trọng: 'Low', 'Medium', hoặc 'High' dựa trên tác động tiềm tàng.
4. 'lineNumber': Số dòng trong kịch bản nơi tìm thấy mẫu này.

Nếu không tìm thấy mẫu nghi ngờ nào, hãy trả về một mảng trống.

Mã nguồn PowerShell để phân tích:
\`\`\`powershell
{{{deobfuscatedScript}}}
\`\`\`

Trả về kết quả dưới dạng mảng đối tượng JSON, khớp với lược đồ sau (mô tả phải bằng TIẾNG VIỆT):
\`\`\`json
{{jsonSchema output}}
\`\`\`
`,
});

const identifySuspiciousPatternsFlow = ai.defineFlow(
  {
    name: 'identifySuspiciousPatternsFlow',
    inputSchema: IdentifySuspiciousPatternsInputSchema,
    outputSchema: IdentifySuspiciousPatternsOutputSchema,
  },
  async (input) => {
    const { output } = await identifySuspiciousPatternsPrompt(input);
    return output!;
  }
);
