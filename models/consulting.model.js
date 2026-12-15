
import pool from '../config/db.js';

export const createConsultingEnquiry = async (enquiryData) => {
  const {
    requesterType,
    fullName,
    email,
    phone,
    organisationName,
    serviceType,
    message,
  } = enquiryData;

  const result = await pool.query(
    `
      INSERT INTO consulting_enquiries (
        requester_type,
        full_name,
        email,
        phone,
        organisation_name,
        service_type,
        message
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `,
    [
      requesterType,
      fullName,
      email,
      phone,
      organisationName || null,
      serviceType,
      message,
    ]
  );

  return result.rows[0];
};
