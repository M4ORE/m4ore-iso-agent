/**
 * Input validation for generation requests using Zod.
 */

import { z } from "zod";
import { DOC_TYPES } from "./types.js";

export const GenerationRequestSchema = z.object({
  docType: z.enum(DOC_TYPES),
  organizationContext: z.string().min(1, "Organization context is required"),
  targetClauses: z.array(z.string()).optional(),
  industryPack: z.string().optional(),
  scope: z.string().optional(),
  additionalInstructions: z.string().optional(),
});

export type ValidatedRequest = z.infer<typeof GenerationRequestSchema>;

export function validateRequest(input: unknown): {
  success: true;
  data: ValidatedRequest;
} | {
  success: false;
  errors: string[];
} {
  const result = GenerationRequestSchema.safeParse(input);
  if (result.success) {
    return { success: true, data: result.data };
  }
  const errors = result.error.issues.map(
    (issue) => `${issue.path.join(".")}: ${issue.message}`
  );
  return { success: false, errors };
}
