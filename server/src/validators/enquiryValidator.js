import { z } from 'zod';

export const enquirySchema = z.object({
  type: z.enum(['contact', 'gifting', 'distributor', 'wholesale', 'retailer']).default('contact'),
  name: z.string().min(2, 'Name is required'),
  mobile: z.string().min(10, 'Valid mobile number is required'),
  email: z.string().email().optional().or(z.literal('')),
  company: z.string().optional().default(''),
  message: z.string().min(5, 'Message must be at least 5 characters'),
  honeypot: z.string().max(0, 'Spam detected').optional(), // Anti-spam honeypot
});

