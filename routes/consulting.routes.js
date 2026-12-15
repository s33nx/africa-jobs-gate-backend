
import express from 'express';
import { submitConsultingEnquiry } from '../controllers/consulting.controller.js';

const router = express.Router();

router.post('/', submitConsultingEnquiry);

export default router;
