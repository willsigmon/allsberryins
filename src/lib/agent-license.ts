/**
 * Agent license strings come straight from Erin's wording. Some already say
 * "License"/"Licensed" (e.g. "Licensed in CA, NV & AZ / License # 4322549",
 * "CA License #: 4602593"), so only add the label when it is missing.
 */
export function formatAgentLicense(license: string, label = "License"): string {
  return /licen[cs]e/i.test(license) ? license : label + " " + license;
}
