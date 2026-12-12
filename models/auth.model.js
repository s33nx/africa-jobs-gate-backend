
import pool from '../config/db.js';

export const createUser = async ({
  fullName,
  email,
  passwordHash,
  role,
  companyName,
}) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Create the user account
    const userResult = await client.query(
      `
        INSERT INTO users (full_name, email, password, role)
        VALUES ($1, $2, $3, $4)
        RETURNING id, full_name, email, role
      `,
      [fullName, email, passwordHash, role]
    );

    const user = userResult.rows[0];

    // Create the appropriate profile
    if (role === 'job_seeker') {
      await client.query(
        `
          INSERT INTO job_seeker_profiles (user_id)
          VALUES ($1)
        `,
        [user.id]
      );
    }

    if (role === 'employer') {
      await client.query(
        `
          INSERT INTO employer_profiles (user_id, company_name)
          VALUES ($1, $2)
        `,
        [user.id, companyName]
      );
    }

    await client.query('COMMIT');

    return user;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const findUserByEmail = async (email) => {
  const result = await pool.query(
    `
      SELECT
        id,
        full_name,
        email,
        password,
        role,
        is_active
      FROM users
      WHERE email = $1
    `,
    [email]
  );

  return result.rows[0];
};
