
import { getAllCategories } from '../models/category.model.js';

export const fetchCategories = async (req, res) => {
  try {
    const categories = await getAllCategories();

    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error('Error fetching categories:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories.',
    });
  }
};
