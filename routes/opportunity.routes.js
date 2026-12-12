
import express from 'express';

import {
  fetchOpportunities,
  fetchOpportunityById,
} from '../controllers/opportunity.controller.js';

const router = express.Router();

router.get('/', fetchOpportunities);
router.get('/:id', fetchOpportunityById);

export default router;
