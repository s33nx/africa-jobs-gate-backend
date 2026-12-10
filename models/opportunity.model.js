
import pool from '../config/db.js';

export const getAllOpportunities = async (
  category,
  search,
  page = 1,
  limit = 10
) => {
  let query = `
    FROM opportunities
    INNER JOIN categories
      ON opportunities.category_id = categories.id
    WHERE opportunities.status = 'approved'
  `;

  const values = [];

  if (category) {
    values.push(category);
    query += ` AND categories.slug = $${values.length}`;
  }

  if (search) {
    values.push(`%${search}%`);

    query += `
      AND (
        opportunities.title ILIKE $${values.length}
        OR opportunities.description ILIKE $${values.length}
        OR opportunities.location ILIKE $${values.length}
      )
    `;
  }

  // Get the total number of matching opportunities
  const countQuery = `SELECT COUNT(*) ${query}`;
  const countResult = await pool.query(countQuery, values);

  const total = parseInt(countResult.rows[0].count, 10);

  // Get the opportunities for the requested page
  const offset = (page - 1) * limit;

  const dataQuery = `
    SELECT
      opportunities.*,
      categories.name AS category_name,
      categories.slug AS category_slug
    ${query}
    ORDER BY opportunities.created_at DESC
    LIMIT $${values.length + 1}
    OFFSET $${values.length + 2}
  `;

  const dataResult = await pool.query(dataQuery, [
    ...values,
    limit,
    offset,
  ]);

  return {
    opportunities: dataResult.rows,
    total,
  };
};
