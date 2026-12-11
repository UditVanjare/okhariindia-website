import express from 'express';
import { createEnquiry } from '../controllers/enquiryController.js';
import { validate } from '../middlewares/validate.js';
import { enquirySchema } from '../validators/enquiryValidator.js';

const router = express.Router();

router.post('/', validate(enquirySchema), createEnquiry);

export default router;

