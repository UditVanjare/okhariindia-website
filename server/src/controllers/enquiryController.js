import { Enquiry } from '../models/Enquiry.js';
import { sendEnquiryNotificationEmail } from '../services/emailService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createEnquiry = asyncHandler(async (req, res) => {
  const { type, name, mobile, email, company, message } = req.body;

  const enquiry = await Enquiry.create({
    type,
    name,
    mobile,
    email: email || '',
    company: company || '',
    message,
    status: 'new',
  });

  sendEnquiryNotificationEmail(enquiry);

  res.status(201).json({
    success: true,
    data: enquiry,
    message: 'Your enquiry has been received. Our team will contact you shortly.',
  });
});

