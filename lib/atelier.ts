import { z } from "zod";
import { phoneSchema } from "./domain";
export const caseDetails = z.object({
  display_name: z.string().trim().max(100).default(""),
  project_label: z.string().trim().min(1).max(150),
  brief: z.string().trim().min(1).max(1500),
  dimensions: z.string().trim().max(200).default(""),
  finish: z.string().trim().max(200).default(""),
  base: z.string().trim().max(100).default(""),
  country: z.string().trim().max(100).default(""),
  city: z.string().trim().max(100).default(""),
  internal_notes: z.string().trim().max(1500).default(""),
  assigned_to: z.union([z.uuid(), z.literal("")]).default(""),
  language: z.enum(["fr", "en", "ar"]).default("fr"),
});
export const createCaseInput = z.object({
  key: z.uuid(),
  phone: phoneSchema,
  details: caseDetails,
  distinctProject: z.boolean().default(false),
});
export type CaseDetails = z.infer<typeof caseDetails>;
