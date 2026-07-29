import { departmentSchema, emailSchema, nameSchema, passwordSchema } from '@/lib/validation';
import {z} from 'zod';

export const loginSchema = z.object({
    email: emailSchema,
    password: passwordSchema,
    rememberMe: z.boolean().optional(),
})

export const registerSchema = z.object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    department: departmentSchema,
})