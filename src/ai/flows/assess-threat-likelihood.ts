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
  prompt: `You are a highly experienced cybersecurity analyst specializing in fileless malware detection and PowerShell script analysis. Your task is to assess the threat likelihood of a given deobfuscated PowerShell script based on identified suspicious patterns.

Consider the following deobfuscated PowerShell script and the list of suspicious patterns found within it.

Deobfuscated PowerShell Script:
\`\`\`powershell
{{{deobfuscatedScript}}}
\`\`\`

Identified Suspicious Patterns:
{{#each identifiedPatterns}}- {{{this}}}
{{/each}}

Based on your expert knowledge of fileless malware, common obfuscation techniques, and known malicious PowerShell behaviors:
1.  Determine the overall threat likelihood of this script.
2.  Provide a detailed explanation for your assessment, explicitly referencing the identified patterns, their common use in malware, and how they contribute to the overall threat level.
3.  Assign one of the following threat likelihood categories: 'Low', 'Medium', 'High', 'Critical'.

Ensure your output is a JSON object matching the following schema.`,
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
      throw new Error('Failed to get threat likelihood assessment from AI model.');
    }
    return output;
  }
);
