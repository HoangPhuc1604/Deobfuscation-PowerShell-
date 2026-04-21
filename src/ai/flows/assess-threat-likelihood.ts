'use server';
/**
 * @fileOverview Luồng Genkit đánh giá khả năng đe dọa chuyên sâu (Phiên bản PRO).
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
  recommendations: z.array(z.string()).describe('Các khuyến nghị bảo mật.'),
});
export type AssessThreatLikelihoodOutput = z.infer<typeof AssessThreatLikelihoodOutputSchema>;

export async function assessThreatLikelihood(input: AssessThreatLikelihoodInput): Promise<AssessThreatLikelihoodOutput> {
  return assessThreatLikelihoodFlow(input);
}

const prompt = ai.definePrompt({
  name: 'assessThreatLikelihoodPrompt',
  input: {schema: AssessThreatLikelihoodInputSchema},
  output: {schema: AssessThreatLikelihoodOutputSchema},
  prompt: `Bạn là chuyên gia săn lùng mối đe dọa (Threat Hunter). Hãy đánh giá rủi ro tổng thể của kịch bản PowerShell này.

Mã nguồn:
\`\`\`powershell
{{{deobfuscatedScript}}}
\`\`\`

Các mẫu đã xác định:
{{#each identifiedPatterns}}- {{{this}}}
{{/each}}

Nhiệm vụ:
1. Xác định 'threatLikelihood': Thấp (Low), Trung bình (Medium), Cao (High), Nghiêm trọng (Critical).
2. Viết 'explanation' chi tiết bằng TIẾNG VIỆT về hành vi độc hại dự kiến.
3. Đưa ra 'recommendations' cụ thể để ứng phó sự cố.`,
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
