
import pool from '../config/db.js';

export const getPendingOpportunities = async () => {
  const result = await pool.query(`
    SELECT
      opportunities.*,
      categories.name AS category_name,
      categories.slug AS category_slug,
      users.full_name AS employer_name,
      employer_profiles.company_name,
      employer_profiles.logo_url AS company_logo
    FROM opportunities
    INNER JOIN categories
      ON opportunities.category_id = categories.id
    INNER JOIN users
      ON opportunities.employer_id = users.id
    LEFT JOIN employer_profiles
      ON users.id = employer_profiles.user_id
    WHERE opportunities.status = 'pending'
    ORDER BY opportunities.created_at ASC
  `);

  return result.rows;
};


export const approveOpportunity = async (id, adminId) => {
  const result = await pool.query(
    `
      UPDATE opportunities
      SET
        status = 'approved',
        reviewed_by = $2,
        reviewed_at = NOW(),
        rejection_reason = NULL,
        updated_at = NOW()
      WHERE id = $1
        AND status = 'pending'
      RETURNING *
    `,
    [id, adminId]
  );

  return result.rows[0];
};


export const rejectOpportunity = async (id, adminId, reason) => {
  const result = await pool.query(
    `
      UPDATE opportunities
      SET
        status = 'rejected',
        reviewed_by = $2,
        reviewed_at = NOW(),
        rejection_reason = $3,
        updated_at = NOW()
      WHERE id = $1
        AND status = 'pending'
      RETURNING *
    `,
    [id, adminId, reason]
  );

  return result.rows[0];
};


export const getAllOpportunities = async (
  status,
  page = 1,
  limit = 10
) => {
  const offset = (page - 1) * limit;

  const countResult = await pool.query(
    `
      SELECT COUNT(*)
      FROM opportunities
      WHERE ($1::text IS NULL OR status = $1)
    `,
    [status]
  );

  const result = await pool.query(
    `
      SELECT
        opportunities.*,
        categories.name AS category_name,
        categories.slug AS category_slug,
        users.full_name AS employer_name,
        employer_profiles.company_name,
        employer_profiles.logo_url AS company_logo
      FROM opportunities
      INNER JOIN categories
        ON opportunities.category_id = categories.id
      INNER JOIN users
        ON opportunities.employer_id = users.id
      LEFT JOIN employer_profiles
        ON users.id = employer_profiles.user_id
      WHERE ($1::text IS NULL OR opportunities.status = $1)
      ORDER BY opportunities.created_at DESC
      LIMIT $2 OFFSET $3
    `,
    [status, limit, offset]
  );

  return {
    opportunities: result.rows,
    total: Number(countResult.rows[0].count),
  };
};


export const getAllUsers = async (role, search, page = 1, limit = 10) => {
  const offset = (page - 1) * limit;

  const countResult = await pool.query(
    `
      SELECT COUNT(*)
      FROM users
      WHERE ($1::text IS NULL OR role = $1)
        AND (
          $2::text IS NULL
          OR full_name ILIKE '%' || $2 || '%'
          OR email ILIKE '%' || $2 || '%'
        )
    `,
    [role, search]
  );

  const result = await pool.query(
    `
      SELECT
        id,
        full_name,
        email,
        role,
        is_active,
        is_email_verified,
        created_at
      FROM users
      WHERE ($1::text IS NULL OR role = $1)
        AND (
          $2::text IS NULL
          OR full_name ILIKE '%' || $2 || '%'
          OR email ILIKE '%' || $2 || '%'
        )
      ORDER BY created_at DESC
      LIMIT $3 OFFSET $4
    `,
    [role, search, limit, offset]
  );

  return {
    users: result.rows,
    total: Number(countResult.rows[0].count),
  };
};


export const getUserById = async (id) => {
  const result = await pool.query(
    `
      SELECT
        users.id,
        users.full_name,
        users.email,
        users.role,
        users.is_active,
        users.is_email_verified,
        users.created_at,

        job_seeker_profiles.phone,
        job_seeker_profiles.location,
        job_seeker_profiles.professional_title,
        job_seeker_profiles.bio,
        job_seeker_profiles.cv_url,
        job_seeker_profiles.linkedin_url,
        job_seeker_profiles.portfolio_url,

        employer_profiles.company_name,
        employer_profiles.company_description,
        employer_profiles.industry,
        employer_profiles.website_url,
        employer_profiles.logo_url,
        employer_profiles.verification_status,
        employer_profiles.verified_at

      FROM users

      LEFT JOIN job_seeker_profiles
        ON users.id = job_seeker_profiles.user_id

      LEFT JOIN employer_profiles
        ON users.id = employer_profiles.user_id

      WHERE users.id = $1
    `,
    [id]
  );

  return result.rows[0];
};


export const updateUserStatus = async (id, isActive) => {
  const result = await pool.query(
    `
      UPDATE users
      SET
        is_active = $2,
        updated_at = NOW()
      WHERE id = $1
      RETURNING
        id,
        full_name,
        email,
        role,
        is_active
    `,
    [id, isActive]
  );

  return result.rows[0];
};


export const getPendingEmployers = async () => {
  const result = await pool.query(
    `
      SELECT
        users.id AS user_id,
        users.full_name,
        users.email,
        users.is_active,
        employer_profiles.company_name,
        employer_profiles.company_description,
        employer_profiles.industry,
        employer_profiles.website_url,
        employer_profiles.location,
        employer_profiles.logo_url,
        employer_profiles.verification_status,
        employer_profiles.created_at
      FROM employer_profiles
      INNER JOIN users
        ON employer_profiles.user_id = users.id
      WHERE employer_profiles.verification_status = 'pending'
      ORDER BY employer_profiles.created_at ASC
    `
  );

  return result.rows;
};



export const updateEmployerVerification = async (
  userId,
  adminId,
  status,
  reason = null
) => {
  const result = await pool.query(
    `
      UPDATE employer_profiles
      SET
        verification_status = $3::varchar,
        reviewed_by = $2,
        reviewed_at = NOW(),
        verified_at = CASE
          WHEN $3::varchar = 'verified' THEN NOW()
          ELSE NULL
        END,
        rejection_reason = $4,
        updated_at = NOW()
      WHERE user_id = $1
        AND verification_status = 'pending'
      RETURNING *
    `,
    [userId, adminId, status, reason]
  );

  return result.rows[0];
};


export const getAllConsultingEnquiries = async (status) => {
  let query = `
    SELECT *
    FROM consulting_enquiries
  `;

  const values = [];

  if (status) {
    query += ` WHERE status = $1`;
    values.push(status);
  }

  query += ` ORDER BY created_at DESC`;

  const result = await pool.query(query, values);

  return result.rows;
};


export const updateConsultingEnquiryStatus = async (id, status) => {
  const result = await pool.query(
    `
      UPDATE consulting_enquiries
      SET
        status = $2,
        updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `,
    [id, status]
  );

  return result.rows[0];
};


export const getAdminDashboardStats = async () => {
  const result = await pool.query(`
    SELECT
      (SELECT COUNT(*) FROM users)::int AS total_users,

      (SELECT COUNT(*)
       FROM users
       WHERE role = 'job_seeker')::int AS total_job_seekers,

      (SELECT COUNT(*)
       FROM users
       WHERE role = 'employer')::int AS total_employers,

      (SELECT COUNT(*)
       FROM opportunities)::int AS total_opportunities,

      (SELECT COUNT(*)
       FROM opportunities
       WHERE status = 'pending')::int AS pending_opportunities,

      (SELECT COUNT(*)
       FROM applications)::int AS total_applications,

      (SELECT COUNT(*)
       FROM consulting_enquiries
       WHERE status = 'new')::int AS new_consulting_enquiries
  `);

  return result.rows[0];
};
export const getAllApplications = async (
  status,
  page = 1,
  limit = 10
) => {
  const offset = (page - 1) * limit;

  const countResult = await pool.query(
    `
      SELECT COUNT(*)
      FROM applications
      WHERE ($1::text IS NULL OR status = $1)
    `,
    [status]
  );

  const result = await pool.query(
    `
      SELECT
        applications.id,
        applications.status,
        applications.cover_letter,
        applications.cv_url,
        applications.applied_at,
        applications.updated_at,

        users.id AS applicant_id,
        users.full_name AS applicant_name,
        users.email AS applicant_email,

        opportunities.id AS opportunity_id,
        opportunities.title AS opportunity_title,
        opportunities.location AS opportunity_location,

        employer_profiles.company_name

      FROM applications

      INNER JOIN users
        ON applications.job_seeker_id = users.id

      INNER JOIN opportunities
        ON applications.opportunity_id = opportunities.id

      LEFT JOIN employer_profiles
        ON opportunities.employer_id = employer_profiles.user_id

      WHERE ($1::text IS NULL OR applications.status = $1)

      ORDER BY applications.applied_at DESC

      LIMIT $2 OFFSET $3
    `,
    [status, limit, offset]
  );

  return {
    applications: result.rows,
    total: Number(countResult.rows[0].count),
  };
};