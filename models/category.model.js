
import pool from '../config/db.js';

export const getAllCategories = async () => {
  const result = await pool.query(
    'SELECT * FROM categories ORDER BY name ASC'
  );

  return result.rows;
};

export const getAdminCategories = async (
  search,
  status,
  sort,
  page = 1,
  limit = 10
) => {
  const offset = (page - 1) * limit;

  const countResult = await pool.query(
    `
      SELECT COUNT(*)
      FROM categories
      WHERE (
        $1::text IS NULL
        OR name ILIKE '%' || $1 || '%'
        OR slug ILIKE '%' || $1 || '%'
      )
      AND (
        $2::boolean IS NULL
        OR is_active = $2
      )
    `,
    [search, status]
  );

  const sortOrder = sort === 'oldest' ? 'ASC' : 'DESC';

  const result = await pool.query(
    `
      SELECT
        categories.id,
        categories.name,
        categories.slug,
        categories.description,
        categories.is_active,
        categories.created_at,
        categories.updated_at,
        COUNT(opportunities.id)::int AS listings_count

      FROM categories

      LEFT JOIN opportunities
        ON categories.id = opportunities.category_id

      WHERE (
        $1::text IS NULL
        OR categories.name ILIKE '%' || $1 || '%'
        OR categories.slug ILIKE '%' || $1 || '%'
      )
      AND (
        $2::boolean IS NULL
        OR categories.is_active = $2
      )

      GROUP BY categories.id

      ORDER BY categories.created_at ${sortOrder}

      LIMIT $3 OFFSET $4
    `,
    [search, status, limit, offset]
  );

  return {
    categories: result.rows,
    total: Number(countResult.rows[0].count),
  };
};

export const createCategory = async (name, slug, description) => {
  const result = await pool.query(
    `
      INSERT INTO categories (
        name,
        slug,
        description
      )
      VALUES ($1, $2, $3)
      RETURNING *
    `,
    [name, slug, description]
  );

  return result.rows[0];
};

export const updateCategory = async (
  id,
  name,
  slug,
  description
) => {
  const result = await pool.query(
    `
      UPDATE categories
      SET
        name = $1,
        slug = $2,
        description = $3,
        updated_at = NOW()
      WHERE id = $4
      RETURNING *
    `,
    [name, slug, description, id]
  );

  return result.rows[0];
};

export const updateCategoryStatus = async (id, isActive) => {
  const result = await pool.query(
    `
      UPDATE categories
      SET
        is_active = $1,
        updated_at = NOW()
      WHERE id = $2
      RETURNING *
    `,
    [isActive, id]
  );

  return result.rows[0];
};