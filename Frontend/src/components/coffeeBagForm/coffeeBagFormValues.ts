import { z } from 'zod';
import type {
  CoffeeBag,
  CoffeeBagCreateRequest,
  CoffeeBagUpdateRequest,
} from '@/api/coffeeBags/coffeeRequestSchemas';
import { CoffeeBagCreateRequestSchema } from '@/api/coffeeBags/coffeeRequestSchemas';

export const ROAST_STYLES = ['Espresso', 'Filter', 'Omni'] as const;

export const CoffeeBagFormSchema = CoffeeBagCreateRequestSchema.extend({
  emptied: z
    .string()
    .optional()
    .refine(
      (value) => value === undefined || value === '' || !isFutureDate(value),
      { message: 'Emptied cannot be in the future' },
    ),
});

export type CoffeeBagFormValues = z.infer<typeof CoffeeBagFormSchema>;

const defaultValues: CoffeeBagFormValues = {
  roaster: '',
  name: '',
  origin: '',
  roastStyle: '',
  flavourNotes: '',
  opened: '',
  emptied: '',
};

export function getDefaultValues(): CoffeeBagFormValues {
  return { ...defaultValues };
}

export function getEditValues(coffeeBag: CoffeeBag): CoffeeBagFormValues {
  return {
    roaster: coffeeBag.roaster,
    name: coffeeBag.name ?? '',
    origin: coffeeBag.origin,
    roastStyle: coffeeBag.roastStyle,
    flavourNotes: coffeeBag.flavourNotes ?? '',
    opened: coffeeBag.opened?.slice(0, 10) ?? '',
    emptied: coffeeBag.emptied?.slice(0, 10) ?? '',
  };
}

function formatDateOnly(value?: string) {
  return value ? new Date(`${value}T00:00:00.000Z`).toISOString() : undefined;
}

function isFutureDate(value: string) {
  return value > todayInputValue();
}

export function todayInputValue() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function toCreateRequest(
  values: CoffeeBagFormValues,
): CoffeeBagCreateRequest {
  return {
    roaster: values.roaster,
    name: values.name,
    origin: values.origin,
    roastStyle: values.roastStyle,
    flavourNotes: values.flavourNotes,
    opened: formatDateOnly(values.opened),
  };
}

export function toUpdateRequest(
  values: CoffeeBagFormValues,
): CoffeeBagUpdateRequest {
  return {
    ...values,
    opened: formatDateOnly(values.opened),
    clearOpened: values.opened === '',
    emptied: formatDateOnly(values.emptied),
    clearEmptied: values.emptied === '',
  };
}
