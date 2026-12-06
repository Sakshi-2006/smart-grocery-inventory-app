import { z } from 'zod'
import { UNITS } from '@/lib/grocery'

export const quantitySchema = z.coerce
  .number({ error: 'Enter a quantity' })
  .positive('Quantity must be above zero')
  .max(100000, 'Quantity is too large')

export const unitSchema = z.enum(UNITS, { error: 'Choose a unit' })

export const expiryDateSchema = z
  .string()
  .regex(/^(\d{4}-\d{2}-\d{2})?$/, 'Use a valid expiry date')
  .transform((value) => (value ? new Date(`${value}T23:59:59.999Z`) : null))

export const idSchema = z.object({ id: z.string().min(1, 'Missing id') })

export function firstIssueMessage(error: z.ZodError) {
  return error.issues[0]?.message ?? 'Check the form and try again'
}

export function parseOrThrow<T extends z.ZodType>(schema: T, input: unknown): z.output<T> {
  const result = schema.safeParse(input)
  if (!result.success) throw new Error(firstIssueMessage(result.error))
  return result.data
}
