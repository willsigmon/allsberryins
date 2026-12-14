import { zodResolver } from "@hookform/resolvers/zod";
import { createFormControl } from "react-hook-form";
import { describe, expect, it, vi } from "vitest";

import { quoteFormSchema, type QuoteFormValues } from "@/lib/lead-schemas";
import { registerQuoteAddress } from "@/lib/quote-address";

describe("quote address edits", () => {
  it("does not run the full resolver while typing, but still validates on submit", async () => {
    const resolver = vi.fn(zodResolver(quoteFormSchema));
    const form = createFormControl<QuoteFormValues>({ resolver });
    const field = registerQuoteAddress(form);
    const address = "42 Example Street";
    for (let i = 1; i <= address.length; i++) field.onChange(address.slice(0, i));
    expect(resolver).not.toHaveBeenCalled();

    const submit = vi.fn();
    await form.handleSubmit(submit)();
    expect(resolver).toHaveBeenCalledOnce();
    expect(resolver.mock.calls[0][0].address).toBe(address);
    expect(submit).not.toHaveBeenCalled(); // Other required fields are empty.
  });

  it("clears an overlength error on the very next edit without clearing other errors", () => {
    const form = createFormControl<QuoteFormValues>();
    const field = registerQuoteAddress(form);
    form.setError("zipCode", { type: "manual", message: "Invalid ZIP" });
    const address = "A".repeat(200);
    field.onChange(`${address}B`);
    expect(form.getFieldState("address").error?.message).toContain("200");
    field.onChange(`  ${address}  `);
    expect(form.getFieldState("address").error).toBeUndefined();
    expect(form.getFieldState("zipCode").error?.message).toBe("Invalid ZIP");
  });
});
