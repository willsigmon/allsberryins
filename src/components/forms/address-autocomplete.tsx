"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { type Ref, useCallback, useEffect, useRef, useState } from "react";

import { nextAddressLookupStatus, type AddressLookupStatus } from "@/lib/address-lookup";
import { safeUUID } from "@/lib/uuid";

type PlacePrediction = {
  placeId: string;
  text: { text: string };
  structuredFormat?: {
    mainText: { text: string };
    secondaryText: { text: string };
  };
};

export type ParsedAddress = {
  street: string;
  city: string;
  state: string;
  postalCode: string;
  fullAddress: string;
};

type AddressAutocompleteProps = {
  id: string;
  name: string;
  inputRef: Ref<HTMLInputElement>;
  onChange: (address: string) => void;
  onSelect?: (address: ParsedAddress) => void;
  placeholder?: string;
  className?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
};

export function AddressAutocomplete({
  id,
  name,
  inputRef,
  onChange,
  onSelect,
  placeholder,
  className,
  ...ariaProps
}: AddressAutocompleteProps) {
  const t = useTranslations("addressLookup");
  const [predictions, setPredictions] = useState<PlacePrediction[]>([]);
  const [lookupStatus, setLookupStatus] = useState<AddressLookupStatus>("idle");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);
  const sessionTokenRef = useRef(safeUUID());

  const fetchPredictions = useCallback(async (input: string) => {
    if (input.length < 3) {
      setPredictions([]);
      setLookupStatus("idle");
      setIsOpen(false);
      return;
    }

    try {
      const res = await fetch("/api/places/autocomplete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input,
          sessionToken: sessionTokenRef.current,
        }),
      });

      if (!res.ok) {
        setPredictions([]);
        setLookupStatus(nextAddressLookupStatus({ ok: false, predictionCount: 0 }));
        setIsOpen(true);
        setActiveIndex(-1);
        return;
      }

      const data = await res.json();
      const items: PlacePrediction[] = (data.suggestions ?? []).map(
        (s: { placePrediction: PlacePrediction }) => s.placePrediction,
      );
      const status = nextAddressLookupStatus({
        ok: true,
        predictionCount: items.length,
      });

      setPredictions(items);
      setLookupStatus(status);
      setIsOpen(status === "results" || status === "empty");
      setActiveIndex(-1);
    } catch {
      setPredictions([]);
      setLookupStatus("unavailable");
      setIsOpen(true);
      setActiveIndex(-1);
    }
  }, []);

  const fetchDetails = useCallback(
    async (placeId: string): Promise<ParsedAddress | null> => {
      try {
        const params = new URLSearchParams({
          placeId,
          sessionToken: sessionTokenRef.current,
        });
        const res = await fetch(`/api/places/details?${params}`);
        if (!res.ok) return null;

        const data = await res.json();
        const result: ParsedAddress = {
          street: "",
          city: "",
          state: "",
          postalCode: "",
          fullAddress: data.formattedAddress ?? "",
        };

        let streetNumber = "";
        let streetName = "";

        for (const c of data.addressComponents ?? []) {
          const types: string[] = c.types;
          if (types.includes("street_number")) streetNumber = c.longText ?? "";
          else if (types.includes("route")) streetName = c.longText ?? "";
          else if (types.includes("locality") || types.includes("sublocality_level_1"))
            result.city = c.longText ?? "";
          else if (types.includes("administrative_area_level_1"))
            result.state = c.shortText ?? "";
          else if (types.includes("postal_code"))
            result.postalCode = c.longText ?? "";
        }

        result.street = [streetNumber, streetName].filter(Boolean).join(" ");
        return result;
      } catch {
        return null;
      }
    },
    [],
  );

  const handleSelect = useCallback(
    async (prediction: PlacePrediction) => {
      const details = await fetchDetails(prediction.placeId);

      if (details) {
        onChange(details.street || details.fullAddress);
        onSelect?.(details);
      } else {
        onChange(prediction.text.text);
        onSelect?.({
          street: prediction.structuredFormat?.mainText.text ?? prediction.text.text,
          city: "",
          state: "",
          postalCode: "",
          fullAddress: prediction.text.text,
        });
      }

      setPredictions([]);
      setLookupStatus("idle");
      setIsOpen(false);
      setActiveIndex(-1);
      sessionTokenRef.current = safeUUID();
    },
    [fetchDetails, onChange, onSelect],
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    onChange(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchPredictions(val), 300);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || predictions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, predictions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      handleSelect(predictions[activeIndex]);
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <input
        id={id}
        name={name}
        ref={inputRef}
        type="text"
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={className}
        autoComplete="off"
        role="combobox"
        aria-expanded={isOpen}
        aria-autocomplete="list"
        aria-controls={`${id}-listbox`}
        aria-activedescendant={activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined}
        {...ariaProps}
      />
      {isOpen && lookupStatus !== "idle" ? (
        <ul
          id={`${id}-listbox`}
          role="listbox"
          className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-gray-200 bg-white shadow-lg"
        >
          {lookupStatus === "results"
            ? predictions.map((p, i) => (
                <li
                  key={p.placeId}
                  id={`${id}-option-${i}`}
                  role="option"
                  aria-selected={i === activeIndex}
                  onMouseDown={() => handleSelect(p)}
                  onMouseEnter={() => setActiveIndex(i)}
                  className={`cursor-pointer px-4 py-2.5 text-sm ${
                    i === activeIndex
                      ? "bg-blue-light font-semibold text-gray-900"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {p.structuredFormat ? (
                    <>
                      <span className="font-medium text-gray-900">
                        {p.structuredFormat.mainText.text}
                      </span>
                      <span className="ml-1 text-gray-500">
                        {p.structuredFormat.secondaryText.text}
                      </span>
                    </>
                  ) : (
                    p.text.text
                  )}
                </li>
              ))
            : (
                <li
                  role="option"
                  aria-selected="false"
                  className="px-4 py-3 text-sm leading-6 text-gray-600"
                >
                  {lookupStatus === "empty" ? t("noMatches") : t("unavailable")}
                </li>
              )}
          <li className="border-t border-gray-100 px-4 py-2">
            <Image
              src="https://developers.google.com/static/maps/documentation/images/powered_by_google_on_white.png"
              alt={t("poweredByGoogle")}
              width={120}
              height={14}
              className="h-3.5 w-auto"
              unoptimized
            />
          </li>
        </ul>
      ) : null}
    </div>
  );
}
