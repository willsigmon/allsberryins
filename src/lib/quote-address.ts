import type { UseFormReturn } from "react-hook-form";

import { quoteFormSchema, type QuoteFormValues } from "@/lib/lead-schemas";

type AddressForm = Pick<
  UseFormReturn<QuoteFormValues>,
  "register" | "setValue" | "getFieldState" | "setError" | "clearErrors"
>;

// Register the native input so suggestions and resets work without watching
// every keystroke from the root of the quote form.
export function registerQuoteAddress(form: AddressForm) {
  const { name, ref } = form.register("address");

  function onChange(address: string) {
    form.setValue("address", address);
    // Use the submit schema's field rule synchronously: a correction can arrive
    // before React renders the previous error.
    const issue = quoteFormSchema.shape.address.safeParse(address).error?.issues[0];
    if (issue?.message === form.getFieldState("address").error?.message) return;
    if (issue) {
      form.setError("address", { type: issue.code, message: issue.message });
    } else {
      form.clearErrors("address");
    }
  }

  return { name, inputRef: ref, onChange };
}
