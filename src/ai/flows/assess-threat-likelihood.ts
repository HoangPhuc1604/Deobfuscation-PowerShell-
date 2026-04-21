'use server';
/**
 * @fileOverview Luồng Genkit đánh giá khả năng đe dọa của kịch bản PowerShell.
 *
 * - assessThreatLikelihood - Hàm chính để đánh giá mức độ nguy hiểm.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AssessThreatLikelihoodInputSchema = z.object({
  deobfuscatedScript: z.string().describe('Mã PowerShell đã giải mã.'),
  identifiedPatterns: z.array(z.string()).describe('Danh sách các mẫu nghi ngờ đã xác định.'),
});
export type AssessThreatLikelihoodInput = z.infer<typeof AssessThreatLikelihoodInputSchema>;

const AssessThreatLikelihoodOutputSchema = z.object({
  threatLikelihood: z.enum(['Low', 'Medium', 'High', 'Critical']).describe('Mức độ đe dọa.'),
  explanation: z.string().describe('Lời giải thích bằng tiếng Việt.'),
});
export type AssessThreatLikelihoodOutput = z.infer<typeof AssessThreatLikelihoodOutputSchema>;

export async function assessThreatLikelihood(input: AssessThreatLikelihoodInput): Promise<AssessThreatLikelihoodOutput> {
  return assessThreatLikelihoodFlow(input);
}

const prompt = ai.definePrompt({
  name: 'assessThreatLikelihoodPrompt',
  input: {schema: AssessThreatLikelihoodInputSchema},
  output: {schema: AssessThreatLikelihoodOutputSchema},
  prompt: `Bạn là một chuyên gia phân tích an ninh mạng cấp cao. Hãy đánh giá khả năng gây đe dọa của tệp PowerShell sau dựa trên các mẫu nghi ngờ đã xác định.

Mã nguồn PowerShell:
\`\`\`powershell
{{{deobfuscatedScript}}}
\`\`\`

Các mẫu nghi ngờ:
{{#each identifiedPatterns}}- {{{this}}}
{{/each}}

Nhiệm vụ:
1. Xác định mức độ đe dọa: 'Low' (Thấp), 'Medium' (Trung bình), 'High' (Cao), 'Critical' (Nghiêm trọng).
2. Cung cấp lời giải thích chi tiết bằng TIẾNG VIỆT, tham chiếu cụ thể đến các mẫu đã xác định.`,
});

const assessThreatLikelihoodFlow = ai.defineFlow(
  {
    name: 'assessThreatLikelihoodFlow',
    inputSchema: AssessThreatLikelihoodInputSchema,
    outputSchema: AssessThreatLikelihoodOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('Không thể nhận đánh giá từ AI.');
    }
    return output;
  }
);
