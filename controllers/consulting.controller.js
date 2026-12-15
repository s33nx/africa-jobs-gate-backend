
import { createConsultingEnquiry } from '../models/consulting.model.js';

export const submitConsultingEnquiry = async (req, res) => {
  try {
    const {
      requesterType,
      fullName,
      email,
      phone,
      organisationName,
      serviceType,
      message,
    } = req.body || {};

    if (
      !requesterType ||
      !fullName ||
      !email ||
      !serviceType ||
      !message
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields.',
      });
    }

    if (!['individual', 'organisation'].includes(requesterType)) {
      return res.status(400).json({
        success: false,
        message: 'Requester type must be individual or organisation.',
      });
    }

    if (
      requesterType === 'organisation' &&
      (!organisationName || !organisationName.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: 'Organisation name is required.',
      });
    }

    const enquiry = await createConsultingEnquiry({
      requesterType,
      fullName,
      email,
      phone,
      organisationName,
      serviceType,
      message,
    });

    res.status(201).json({
      success: true,
      message: 'Consulting enquiry submitted successfully.',
      data: enquiry,
    });
  } catch (error) {
    console.error('Error submitting consulting enquiry:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to submit consulting enquiry.',
    });
  }
};
