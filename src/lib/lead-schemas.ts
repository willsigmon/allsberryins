import { z } from "zod";

import {
  employeeOptions,
  evidenceRequestTypes,
  productSelectionOptions,
  referralSources,
} from "@/lib/site-data";
import {
  isQuoteProductForInsuranceType,
  quoteInsuranceTypes,
} from "@/lib/quote-routing";

export const quoteProductSelectionOptions = productSelectionOptions;
export const leadReferralSources = referralSources;
export const leadEmployeeOptions = employeeOptions;

export const helpTopics = [
  "Home Insurance",
  "Auto Insurance",
  "Business Insurance",
  "Workers Comp",
  "Life Insurance",
  "Other",
] as const;

const optionalMessageSchema = z
  .string()
  .trim()
  .max(1000, "Keep the message under 1000 characters.")
  .optional()
  .or(z.literal(""));

const honeypotSchema = z.string().max(200).optional().or(z.literal(""));
const turnstileTokenSchema = z.string().trim().max(4096).optional().or(z.literal(""));

export function countPhoneDigits(value: string): number {
  return (value.match(/\d/g) ?? []).length;
}

export const leadPhoneSchema = z
  .string()
  .trim()
  .refine(
    (value) =>
      !value ||
      (/^[0-9()+\-\s]+$/.test(value) && countPhoneDigits(value) >= 10),
    { message: "Enter a valid phone number." },
  )
  .optional();

export const smsConsentSchema = z.object({
  marketingTextOptIn: z.boolean().optional(),
  nonMarketingTextOptIn: z.boolean().optional(),
});
const optionalTrackingFieldSchema = z
  .string()
  .trim()
  .max(120, "Tracking context must stay under 120 characters.")
  .optional();
const optionalTrackingUrlSchema = z
  .string()
  .trim()
  .max(500, "Tracking URL must stay under 500 characters.")
  .optional();

const leadAttributionSchema = {
  fbclid: optionalTrackingFieldSchema,
  gclid: optionalTrackingFieldSchema,
  landingPage: optionalTrackingUrlSchema,
  msclkid: optionalTrackingFieldSchema,
  referrer: optionalTrackingUrlSchema,
  utmCampaign: optionalTrackingFieldSchema,
  utmContent: optionalTrackingFieldSchema,
  utmMedium: optionalTrackingFieldSchema,
  utmSource: optionalTrackingFieldSchema,
  utmTerm: optionalTrackingFieldSchema,
} satisfies Record<string, z.ZodTypeAny>;

const quoteFormFieldsSchema = z.object({
  insuranceType: z.enum(quoteInsuranceTypes, {
    error: "Choose personal, commercial, or life insurance.",
  }),
  products: z
    .array(z.enum(quoteProductSelectionOptions))
    .min(1, "Select at least one coverage type."),
  firstName: z.string().trim().min(2, "First name is required."),
  lastName: z.string().trim().min(2, "Last name is required."),
  phone: leadPhoneSchema,
  email: z.string().trim().email("Enter a valid email address."),
  address: z.string().trim().max(200, "Address must be under 200 characters.").optional().or(z.literal("")),
  zipCode: z.string().trim().regex(/^\d{5}$/, "Enter a valid 5-digit ZIP code."),
  referralSource: z.enum(leadReferralSources, {
    error: "Please tell us how you heard about us.",
  }),
  businessName: z
    .string()
    .trim()
    .max(200, "Business name must be under 200 characters.")
    .optional()
    .or(z.literal("")),
  employees: z.enum(leadEmployeeOptions).optional(),
  message: optionalMessageSchema,
  honeypot: honeypotSchema,
  ...smsConsentSchema.shape,
});

type QuoteFormFieldValues = z.infer<typeof quoteFormFieldsSchema>;

function validateQuoteFormFields(values: QuoteFormFieldValues, ctx: z.RefinementCtx) {
  const hasMismatchedProduct = values.products.some(
    (product) => !isQuoteProductForInsuranceType(product, values.insuranceType),
  );

  if (hasMismatchedProduct) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["products"],
      message: "Choose coverage options that match the selected insurance type.",
    });
  }

  const needsEmployees = values.products.some(
    (product) => product === "business" || product === "workers-comp",
  );

  if (needsEmployees && !values.employees) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["employees"],
      message: "Please choose the number of employees.",
    });
  }

  const businessName = values.businessName?.trim() ?? "";
  if (values.insuranceType === "commercial" && businessName.length < 2) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["businessName"],
      message: "Business name is required for commercial quotes.",
    });
  }

  validateTextOptInPhone(values, ctx);
}

function validateTextOptInPhone(
  values: { marketingTextOptIn?: boolean; phone?: string },
  ctx: z.RefinementCtx,
) {
  if (values.marketingTextOptIn && !values.phone) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["phone"],
      message: "Enter a phone number to receive texts.",
    });
  }
}

export const quoteFormSchema = quoteFormFieldsSchema.superRefine(validateQuoteFormFields);

export type QuoteFormValues = z.infer<typeof quoteFormSchema>;

export const agentContactSchema = z
  .object({
    name: z.string().trim().min(2, "Your name is required."),
    phone: leadPhoneSchema,
    email: z.string().trim().email("Enter a valid email address."),
    helpTopic: z.enum(helpTopics, { error: "Select how the agent can help." }),
    message: optionalMessageSchema,
    honeypot: honeypotSchema,
    ...smsConsentSchema.shape,
  })
  .superRefine(validateTextOptInPhone);

export type AgentContactValues = z.infer<typeof agentContactSchema>;

export const evidenceRequestSchema = z
  .object({
    name: z.string().trim().min(2, "Your name is required."),
    companyOrAgency: z.string().trim().min(2, "Company, lender, or agency name is required."),
    phone: leadPhoneSchema,
    email: z.string().trim().email("Enter a valid email address."),
    zipCode: z.string().trim().regex(/^\d{5}$/, "Enter a valid 5-digit ZIP code."),
    requestType: z.enum(evidenceRequestTypes, {
      error: "Select the type of request.",
    }),
    requestedFor: z.string().trim().min(2, "Tell us who the proof is for."),
    dueDate: z.string().trim().max(40).optional().or(z.literal("")),
    message: optionalMessageSchema,
    honeypot: honeypotSchema,
    ...smsConsentSchema.shape,
  })
  .superRefine(validateTextOptInPhone);

export type EvidenceRequestValues = z.infer<typeof evidenceRequestSchema>;

export const leadTypeLabels: Record<string, string> = {
  "quote-request": "Quote Request",
  "agent-contact": "Agent Contact",
  "evidence-request": "Evidence of Insurance Request",
};

export const leadsApiSchema = z
  .discriminatedUnion("type", [
    z.object({
      type: z.literal("quote-request"),
      assignedAgentSlug: optionalTrackingFieldSchema,
      entryPoint: optionalTrackingFieldSchema,
      turnstileToken: turnstileTokenSchema,
      ...leadAttributionSchema,
      ...quoteFormFieldsSchema.shape,
    }),
    z.object({
      type: z.literal("agent-contact"),
      entryPoint: optionalTrackingFieldSchema,
      agentSlug: z.string().trim().min(1),
      agentName: z.string().trim().min(1),
      turnstileToken: turnstileTokenSchema,
      ...leadAttributionSchema,
      ...agentContactSchema.shape,
    }),
    z.object({
      type: z.literal("evidence-request"),
      assignedAgentSlug: optionalTrackingFieldSchema,
      audience: z.string().trim().optional(),
      entryPoint: optionalTrackingFieldSchema,
      turnstileToken: turnstileTokenSchema,
      ...leadAttributionSchema,
      ...evidenceRequestSchema.shape,
    }),
  ])
  .superRefine((values, ctx) => {
    if (values.type === "quote-request") {
      validateQuoteFormFields(values, ctx);
      return;
    }

    validateTextOptInPhone(values, ctx);
  });

export const chatRequestSchema = z.object({
  message: z.string().trim().min(1, "Message is required.").max(1000),
  honeypot: honeypotSchema,
});
