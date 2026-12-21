import {
  getPendingOpportunities,
  approveOpportunity,
  rejectOpportunity,
  getAllOpportunities,
  getAllUsers,
  getUserById,
  updateUserStatus,
  getPendingEmployers,
  updateEmployerVerification,
  getAllConsultingEnquiries,
  updateConsultingEnquiryStatus,
  getAdminDashboardStats,
  getAllApplications,
} from '../models/admin.model.js';

export const fetchPendingOpportunities = async (req, res) => {
  try {
    const opportunities = await getPendingOpportunities();

    res.status(200).json({
      success: true,
      count: opportunities.length,
      data: opportunities,
    });
  } catch (error) {
    console.error('Error fetching pending opportunities:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch pending opportunities.',
    });
  }
};


export const approveOpportunityByAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.user.id;

    const opportunity = await approveOpportunity(id, adminId);

    if (!opportunity) {
      return res.status(404).json({
        success: false,
        message: 'Pending opportunity not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Opportunity approved successfully.',
      data: opportunity,
    });
  } catch (error) {
    console.error('Error approving opportunity:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to approve opportunity.',
    });
  }
};

export const rejectOpportunityByAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body || {};
    const adminId = req.user.id;

    if (!reason || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: 'A rejection reason is required.',
      });
    }

    const opportunity = await rejectOpportunity(
      id,
      adminId,
      reason.trim()
    );

    if (!opportunity) {
      return res.status(404).json({
        success: false,
        message: 'Pending opportunity not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Opportunity rejected successfully.',
      data: opportunity,
    });
  } catch (error) {
    console.error('Error rejecting opportunity:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to reject opportunity.',
    });
  }
};


export const fetchAllOpportunities = async (req, res) => {
  try {
    const { status } = req.query;

    const allowedStatuses = [
      'pending',
      'approved',
      'rejected',
      'closed',
    ];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid opportunity status.',
      });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      50,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const { opportunities, total } = await getAllOpportunities(
      status || null,
      page,
      limit
    );

    res.status(200).json({
      success: true,
      count: opportunities.length,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      limit,
      data: opportunities,
    });
  } catch (error) {
    console.error('Error fetching all opportunities:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch opportunities.',
    });
  }
};


export const fetchAllUsers = async (req, res) => {
  try {
    const { role, search } = req.query;

    const allowedRoles = ['job_seeker', 'employer', 'admin'];

    if (role && !allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user role.',
      });
    }

    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const cleanSearch = search?.trim() || null;

    const { users, total } = await getAllUsers(
      role || null,
      cleanSearch,
      page,
      limit
    );

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      limit,
      data: users,
    });
  } catch (error) {
    console.error('Error fetching users:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch users.',
    });
  }
};


export const fetchUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await getUserById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error('Error fetching user:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch user details.',
    });
  }
};


export const changeUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;
    const adminId = req.user.id;

    if (typeof is_active !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'is_active must be true or false.',
      });
    }

    if (id === adminId && is_active === false) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own account.',
      });
    }

    const user = await updateUserStatus(id, is_active);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: `User account ${is_active ? 'activated' : 'deactivated'} successfully.`,
      data: user,
    });
  } catch (error) {
    console.error('Error updating user status:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to update user status.',
    });
  }
};


export const fetchPendingEmployers = async (req, res) => {
  try {
    const employers = await getPendingEmployers();

    res.status(200).json({
      success: true,
      count: employers.length,
      data: employers,
    });
  } catch (error) {
    console.error('Error fetching pending employers:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch pending employers.',
    });
  }
};


export const reviewEmployer = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reason } = req.body || {};
    const adminId = req.user.id;

    if (!['verified', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be verified or rejected.',
      });
    }

   if (
  status === 'rejected' &&
  (typeof reason !== 'string' || !reason.trim())
) {
  return res.status(400).json({
    success: false,
    message: 'A valid rejection reason is required.',
  });
}

    const employer = await updateEmployerVerification(
      id,
      adminId,
      status,
      status === 'rejected' ? reason.trim() : null
    );

    if (!employer) {
      return res.status(404).json({
        success: false,
        message: 'Pending employer not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: `Employer ${status} successfully.`,
      data: employer,
    });
  } catch (error) {
    console.error('Error reviewing employer:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to review employer.',
    });
  }
};


export const fetchConsultingEnquiries = async (req, res) => {
  try {
    const { status } = req.query;

    const allowedStatuses = ['new', 'in_progress', 'resolved'];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid enquiry status.',
      });
    }

    const enquiries = await getAllConsultingEnquiries(status);

    res.status(200).json({
      success: true,
      count: enquiries.length,
      data: enquiries,
    });
  } catch (error) {
    console.error('Error fetching consulting enquiries:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch consulting enquiries.',
    });
  }
};


export const changeConsultingEnquiryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    const allowedStatuses = ['new', 'in_progress', 'resolved'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid enquiry status.',
      });
    }

    const enquiry = await updateConsultingEnquiryStatus(id, status);

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: 'Consulting enquiry not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Consulting enquiry status updated successfully.',
      data: enquiry,
    });
  } catch (error) {
    console.error('Error updating consulting enquiry:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to update consulting enquiry.',
    });
  }
};


export const fetchAdminDashboardStats = async (req, res) => {
  try {
    const stats = await getAdminDashboardStats();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('Error fetching admin dashboard stats:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch admin dashboard statistics.',
    });
  }
};

export const fetchAllApplications = async (req, res) => {
  try {
    const { status } = req.query;

    const allowedStatuses = [
      'submitted',
      'under_review',
      'shortlisted',
      'rejected',
      'accepted',
    ];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application status.',
      });
    }

    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const { applications, total } = await getAllApplications(
      status || null,
      page,
      limit
    );

    res.status(200).json({
      success: true,
      count: applications.length,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      limit,
      data: applications,
    });
  } catch (error) {
    console.error('Error fetching applications:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch applications.',
    });
  }
};