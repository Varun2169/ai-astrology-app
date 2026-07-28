import { z } from 'zod';

export const requiredText = (label: string) => z.string().trim().min(1, `${label} is required.`);
