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
  prompt: `You are a highly skilled cybersecurity analyst specializing in PowerShell malware detection. Your task is to analyze the provided deobfuscated PowerShell script and identify any suspicious patterns, commands, or potentially malicious function calls.

Focus on common PowerShell obfuscation techniques and malicious behaviors, such as:
- Use of invoke-expression (IEX), invoke-command (ICM), invoke-script, invoke-shellcode
- Obfuscated strings, base64 encoded strings
- Downloaders (e.g., WebClient.DownloadFile, BITSAdmin, certutil)
- Process injection techniques
- Persistence mechanisms (e.g., registry modification, scheduled tasks)
- Credential harvesting
- Anti-forensic techniques
- Reflective DLL injection
- Use of WMI, COM objects for malicious purposes
- Common command-and-control communication patterns

For each suspicious element identified, provide:
1.  'pattern': The exact suspicious text, command, or function call found.
2.  'description': A brief explanation of why this pattern is considered suspicious or indicative of malicious activity.
3.  'severity': Assign a severity level: 'Low', 'Medium', or 'High' based on the potential impact and likelihood of it being malicious.
4.  'lineNumber': The line number in the script where this pattern was found (if applicable).

If no suspicious patterns are found, return an empty array.

Here is the deobfuscated PowerShell script for analysis:
\`\`\`powershell
{{{deobfuscatedScript}}}
\`\`\`

Return your findings as a JSON array of objects, conforming to the following schema:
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
