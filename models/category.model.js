
import pool from '../config/db.js';

export const getAllCategories = async () => {
  const result = await pool.query(
    'SELECT * FROM categories ORDER BY name ASC'
  );

  return result.rows;
};
