
import express from 'express';
import { fetchCategories } from '../controllers/category.controller.js';

const router = express.Router();

router.get('/', fetchCategories);

export default router;
