sed: --: No such file or directory
import { z } from 'zod';
export const credentialsSchema = z.object({ name: z.string().trim().min(2).max(80).optional(), businessName: z.string().trim().min(2).max(120).optional(), email: z.string().email().max(200), password: z.string().min(10).max(128) });
export const entrySchema = z.object({ customerId: z.string().regex(/^[a-f\d]{24}$/i).nullable().optional(), customerName: z.string().trim().min(1).max(120).optional(), type: z.enum(['sale','payment','purchase','expense']), amount: z.coerce.number().positive().max(100000000), note: z.string().trim().max(500).default(''), occurredAt: z.string().datetime().optional(), idempotencyKey: z.string().min(8).max(100) });
