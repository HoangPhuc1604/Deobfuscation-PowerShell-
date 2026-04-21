'use server';
/**
 * @fileOverview Luồng Genkit xác định các mẫu nghi ngờ trong mã PowerShell.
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
  severity: z.enum(['Low', 'Medium', 'High']).optional(),
  lineNumber: z.number().int().optional(),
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
  prompt: `Bạn là chuyên gia phân tích mã độc. Hãy phân tích mã PowerShell sau và tìm các mẫu lệnh nguy hiểm như IEX, chuỗi Base64, trình tải xuống, Process injection, hoặc cơ chế duy trì.

Mã nguồn:
\`\`\`powershell
{{{deobfuscatedScript}}}
\`\`\`

Yêu cầu đầu ra:
- 'pattern': Lệnh/mẫu nghi ngờ.
- 'description': Giải thích bằng TIẾNG VIỆT lý do nghi ngờ.
- 'severity': 'Low' (Thấp), 'Medium' (Trung bình), hoặc 'High' (Cao).
- 'lineNumber': Số dòng tìm thấy mẫu.`,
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
