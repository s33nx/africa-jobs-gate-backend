
import express from 'express';
import { fetchOpportunities } from '../controllers/opportunity.controller.js';

const router = express.Router();

router.get('/', fetchOpportunities);

export default router;
