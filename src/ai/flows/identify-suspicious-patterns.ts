'use server';
/**
 * @fileOverview Luồng Genkit xác định các mẫu nghi ngờ trong mã PowerShell (Phiên bản PRO).
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const IdentifySuspiciousPatternsInputSchema = z.object({
  deobfuscatedScript: z.string().describe('Mã PowerShell đã giải mã.'),
});
export type IdentifySuspiciousPatternsInput = z.infer<typeof IdentifySuspiciousPatternsInputSchema>;

const SuspiciousPatternSchema = z.object({
  pattern: z.string().describe('Mẫu nghi ngờ được tìm thấy.'),
  description: z.string().describe('Giải thích lý do nghi ngờ (Tiếng Việt).'),
  severity: z.enum(['Low', 'Medium', 'High']).describe('Mức độ nghiêm trọng.'),
  lineNumber: z.number().int().optional().describe('Số dòng tìm thấy.'),
  mitreTechnique: z.string().optional().describe('Kỹ thuật MITRE ATT&CK liên quan.'),
});

const IdentifySuspiciousPatternsOutputSchema = z.array(SuspiciousPatternSchema);
export type IdentifySuspiciousPatternsOutput = z.infer<typeof IdentifySuspiciousPatternsOutputSchema>;

export async function identifySuspiciousPatterns(input: IdentifySuspiciousPatternsInput): Promise<IdentifySuspiciousPatternsOutput> {
  return identifySuspiciousPatternsFlow(input);
}

const identifySuspiciousPatternsPrompt = ai.definePrompt({
  name: 'identifySuspiciousPatternsPrompt',
  input: { schema: IdentifySuspiciousPatternsInputSchema },
  output: { schema: IdentifySuspiciousPatternsOutputSchema },
  prompt: `Bạn là chuyên gia phân tích mã độc cấp cao (Tier 3). Hãy phân tích mã PowerShell sau để tìm các dấu hiệu tấn công fileless, cơ chế duy trì, hoặc đánh cắp dữ liệu.

Mã nguồn:
\`\`\`powershell
{{{deobfuscatedScript}}}
\`\`\`

Yêu cầu phân tích chi tiết:
- 'pattern': Đoạn mã hoặc lệnh nghi ngờ cụ thể.
- 'description': Giải thích kỹ thuật bằng TIẾNG VIỆT.
- 'severity': Đánh giá mức độ nguy hiểm (Low/Medium/High).
- 'lineNumber': Dòng xuất hiện mã.
- 'mitreTechnique': Tên kỹ thuật MITRE ATT&CK (ví dụ: T1059.001).`,
});

const identifySuspiciousPatternsFlow = ai.defineFlow(
  {
    name: 'identifySuspiciousPatternsFlow',
    inputSchema: IdentifySuspiciousPatternsInputSchema,
    outputSchema: IdentifySuspiciousPatternsOutputSchema,
  },
  async (input) => {
    const { output } = await identifySuspiciousPatternsPrompt(input);
    if (!output) {
      throw new Error('Không thể phân tích các mẫu nghi ngờ từ AI.');
    }
    return output;
  }
);
