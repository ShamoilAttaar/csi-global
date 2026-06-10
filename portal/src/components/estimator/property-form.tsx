"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Wand2, RotateCcw } from "lucide-react";
import { estimateInputSchema, FEATURE_KEYS, FEATURE_META, type EstimateInput } from "@/lib/types";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const SAMPLE: EstimateInput = {
  label: "Sample property",
  square_footage: 1550,
  bedrooms: 3,
  bathrooms: 2,
  year_built: 1997,
  lot_size: 6800,
  distance_to_city_center: 4.1,
  school_rating: 7.6,
};

interface PropertyFormProps {
  onSubmit: (values: EstimateInput) => void;
  isLoading?: boolean;
  defaultValues?: Partial<EstimateInput>;
  submitLabel?: string;
}

export function PropertyForm({
  onSubmit,
  isLoading,
  defaultValues,
  submitLabel = "Estimate price",
}: PropertyFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EstimateInput>({
    resolver: zodResolver(estimateInputSchema),
    defaultValues,
    mode: "onBlur",
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
      <Field label="Label (optional)" htmlFor="label" error={errors.label?.message}>
        <Input
          id="label"
          placeholder="e.g. 12 Oak Street"
          aria-invalid={!!errors.label}
          {...register("label")}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        {FEATURE_KEYS.map((key) => {
          const meta = FEATURE_META[key];
          return (
            <Field
              key={key}
              label={meta.label}
              htmlFor={key}
              unit={meta.unit}
              error={errors[key]?.message}
            >
              <Input
                id={key}
                type="number"
                step={meta.step ?? "any"}
                placeholder={meta.placeholder}
                inputMode="decimal"
                aria-invalid={!!errors[key]}
                {...register(key, { valueAsNumber: true })}
              />
            </Field>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" isLoading={isLoading}>
          <Wand2 className="h-4 w-4" />
          {submitLabel}
        </Button>
        <Button type="button" variant="secondary" onClick={() => reset(SAMPLE)}>
          <Wand2 className="h-4 w-4" />
          Fill sample
        </Button>
        <Button type="button" variant="ghost" onClick={() => reset({})}>
          <RotateCcw className="h-4 w-4" />
          Clear
        </Button>
      </div>
    </form>
  );
}
