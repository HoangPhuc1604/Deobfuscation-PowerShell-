'use server';
/**
 * @fileOverview A Genkit flow for assessing the threat likelihood of a deobfuscated PowerShell script.
 *
 * - assessThreatLikelihood - A function that assesses the threat likelihood of a given script.
 * - AssessThreatLikelihoodInput - The input type for the assessThreatLikelihood function.
 * - AssessThreatLikelihoodOutput - The return type for the assessThreatLikelihood function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AssessThreatLikelihoodInputSchema = z.object({
  deobfuscatedScript: z.string().describe('The deobfuscated PowerShell script content.'),
  identifiedPatterns: z.array(z.string()).describe('A list of suspicious patterns identified in the script.'),
});
export type AssessThreatLikelihoodInput = z.infer<typeof AssessThreatLikelihoodInputSchema>;

const AssessThreatLikelihoodOutputSchema = z.object({
  threatLikelihood: z.enum(['Low', 'Medium', 'High', 'Critical']).describe('The assessed threat likelihood of the script.'),
  explanation: z.string().describe('A contextual explanation for the threat likelihood assessment, referencing identified patterns and their prevalence in known malware.'),
});
export type AssessThreatLikelihoodOutput = z.infer<typeof AssessThreatLikelihoodOutputSchema>;

export async function assessThreatLikelihood(input: AssessThreatLikelihoodInput): Promise<AssessThreatLikelihoodOutput> {
  return assessThreatLikelihoodFlow(input);
}

const prompt = ai.definePrompt({
  name: 'assessThreatLikelihoodPrompt',
  input: {schema: AssessThreatLikelihoodInputSchema},
  output: {schema: AssessThreatLikelihoodOutputSchema},
  prompt: `Bạn là một chuyên gia phân tích an ninh mạng cấp cao chuyên về phát hiện mã độc fileless và phân tích kịch bản PowerShell. Nhiệm vụ của bạn là đánh giá khả năng gây đe dọa của một tệp PowerShell đã được giải mã dựa trên các mẫu nghi ngờ đã được xác định.

Hãy xem xét mã nguồn PowerShell đã được giải mã và danh sách các mẫu nghi ngờ sau đây.

Mã nguồn PowerShell đã giải mã:
\`\`\`powershell
{{{deobfuscatedScript}}}
\`\`\`

Các mẫu nghi ngờ được xác định:
{{#each identifiedPatterns}}- {{{this}}}
{{/each}}

Dựa trên kiến thức chuyên môn của bạn về mã độc fileless, các kỹ thuật làm rối mã phổ biến và các hành vi PowerShell độc hại đã biết:
1. Xác định mức độ đe dọa tổng thể của kịch bản này.
2. Cung cấp một lời giải thích chi tiết bằng TIẾNG VIỆT cho đánh giá của bạn, tham chiếu cụ thể đến các mẫu đã xác định, cách chúng thường được sử dụng trong mã độc và cách chúng góp phần vào mức độ đe dọa tổng thể.
3. Chỉ định một trong các loại khả năng đe dọa sau: 'Low', 'Medium', 'High', 'Critical'.

Đảm bảo đầu ra của bạn là một đối tượng JSON khớp với lược đồ được cung cấp. Lời giải thích phải bằng TIẾNG VIỆT.`,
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
      throw new Error('Không thể nhận đánh giá mức độ đe dọa từ mô hình AI.');
    }
    return output;
  }
);
