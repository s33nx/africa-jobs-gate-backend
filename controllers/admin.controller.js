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
  getAdminAnalytics,
  getAllApplications,
  getAllReports,
} from '../models/admin.model.js';

import {
  // other functions
  getAdminCategories,
  createCategory,
  updateCategory,
  updateCategoryStatus,
} from '../models/category.model.js';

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

export const fetchAdminAnalytics = async (req, res) => {
  try {
    const rawRange = req.query.range;
    const range = rawRange === undefined ? 6 : Number(rawRange);
    const allowedRanges = [1, 3, 6, 12];

    if (
      (rawRange !== undefined && typeof rawRange !== 'string') ||
      !allowedRanges.includes(range)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Range must be one of 1, 3, 6, or 12 months.',
      });
    }

    const analytics = await getAdminAnalytics(range);

    res.status(200).json({
      success: true,
      rangeMonths: range,
      data: analytics,
    });
  } catch (error) {
    console.error('Error fetching admin analytics:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch admin analytics.',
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

export const fetchAllReports = async (req, res) => {
  try {
    const rawStatus = req.query.status;
    const rawTargetType = req.query.targetType;
    const rawSearch = req.query.search;

    if (
      (rawStatus !== undefined && typeof rawStatus !== 'string') ||
      (rawTargetType !== undefined && typeof rawTargetType !== 'string') ||
      (rawSearch !== undefined && typeof rawSearch !== 'string')
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid report filters.',
      });
    }

    const status = rawStatus?.trim() || null;
    const targetType = rawTargetType?.trim() || null;
    const search = rawSearch?.trim() || null;
    const allowedStatuses = ['open', 'under_review', 'resolved'];
    const allowedTargetTypes = ['user', 'opportunity'];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid report status.',
      });
    }

    if (targetType && !allowedTargetTypes.includes(targetType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid report target type.',
      });
    }

    if (search && search.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Search must be 100 characters or fewer.',
      });
    }

    const rawPage = req.query.page;
    const rawLimit = req.query.limit;
    const pageValue = rawPage === undefined ? 1 : Number(rawPage);
    const limitValue = rawLimit === undefined ? 10 : Number(rawLimit);

    if (
      (rawPage !== undefined && typeof rawPage !== 'string') ||
      (rawLimit !== undefined && typeof rawLimit !== 'string') ||
      !Number.isSafeInteger(pageValue) ||
      pageValue < 1 ||
      !Number.isSafeInteger(limitValue) ||
      limitValue < 1
    ) {
      return res.status(400).json({
        success: false,
        message: 'Page and limit must be positive integers.',
      });
    }

    const page = pageValue;
    const limit = Math.min(50, limitValue);
    const { reports, total } = await getAllReports(
      status,
      targetType,
      search,
      page,
      limit
    );

    res.status(200).json({
      success: true,
      count: reports.length,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      limit,
      data: reports,
    });
  } catch (error) {
    console.error('Error fetching reports:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch reports.',
    });
  }
};

export const fetchAdminCategories = async (req, res) => {
  try {
    const search = req.query.search?.trim() || null;
    const sort = req.query.sort === 'oldest' ? 'oldest' : 'newest';

    let status = null;

    if (req.query.status === 'active') {
      status = true;
    } else if (req.query.status === 'archived') {
      status = false;
    } else if (req.query.status) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category status.',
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

    const { categories, total } = await getAdminCategories(
      search,
      status,
      sort,
      page,
      limit
    );

    res.status(200).json({
      success: true,
      count: categories.length,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      limit,
      data: categories,
    });
  } catch (error) {
    console.error('Error fetching admin categories:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories.',
    });
  }
};

export const createAdminCategory = async (req, res) => {
  try {
    const { name, description } = req.body || {};

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required.',
      });
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Description must be a string.',
      });
    }

    const cleanName = name.trim();
    const slug = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    if (!slug) {
      return res.status(400).json({
        success: false,
        message: 'Category name must contain letters or numbers.',
      });
    }

    const category = await createCategory(
      cleanName,
      slug,
      description?.trim() || null
    );

    res.status(201).json({
      success: true,
      message: 'Category created successfully.',
      data: category,
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'A category with this name already exists.',
      });
    }

    console.error('Error creating category:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to create category.',
    });
  }
};

export const updateAdminCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body || {};

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required.',
      });
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Description must be a string.',
      });
    }

    const cleanName = name.trim();
    const slug = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    if (!slug) {
      return res.status(400).json({
        success: false,
        message: 'Category name must contain letters or numbers.',
      });
    }

    const category = await updateCategory(
      id,
      cleanName,
      slug,
      description?.trim() || null
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Category updated successfully.',
      data: category,
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'A category with this name already exists.',
      });
    }

    console.error('Error updating category:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to update category.',
    });
  }
};

export const changeAdminCategoryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body || {};

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isActive must be true or false.',
      });
    }

    const category = await updateCategoryStatus(id, isActive);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: `Category ${isActive ? 'activated' : 'archived'} successfully.`,
      data: category,
    });
  } catch (error) {
    console.error('Error updating category status:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to update category status.',
    });
  }
};