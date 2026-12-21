
import express from 'express';
import {
  fetchPendingOpportunities,
  approveOpportunityByAdmin,
  rejectOpportunityByAdmin,
  fetchAllOpportunities,
  fetchAllUsers,
  fetchUserById,
  changeUserStatus,
  fetchPendingEmployers,
  reviewEmployer,
  fetchConsultingEnquiries,
  changeConsultingEnquiryStatus,
  fetchAdminDashboardStats,
  fetchAdminAnalytics,
  fetchAllApplications,
  fetchAllReports,
  fetchAdminCategories,
  createAdminCategory,
  updateAdminCategory,
  changeAdminCategoryStatus,
} from '../controllers/admin.controller.js';

import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';

const router = express.Router();

// All admin routes require authentication and admin access
router.use(protect, authorize('admin'));

// Get all pending opportunities
router.get('/opportunities/pending', fetchPendingOpportunities);

// Approve a pending opportunity
router.patch(
  '/opportunities/:id/approve',
  approveOpportunityByAdmin
);

// Reject a pending opportunity
router.patch(
  '/opportunities/:id/reject',
  rejectOpportunityByAdmin
);

// Get all opportunities with optional status filtering and pagination
router.get('/opportunities', fetchAllOpportunities);

// Get all users with optional role and search filtering and pagination
router.get('/users', fetchAllUsers);

// Get a specific user by ID
router.get('/users/:id', fetchUserById);

// Activate or deactivate a user account
router.patch('/users/:id/status', changeUserStatus);

// Get employers awaiting verification
router.get('/employers/pending', fetchPendingEmployers);

// Verify or reject an employer
router.patch('/employers/:id/verification', reviewEmployer);

// Get all consulting enquiries
router.get('/consulting-enquiries', fetchConsultingEnquiries);

// Update consulting enquiry status
router.patch('/consulting-enquiries/:id/status', changeConsultingEnquiryStatus);

// Get admin dashboard statistics
router.get('/dashboard/stats', fetchAdminDashboardStats);

// Get admin analytics time series and category breakdowns
router.get('/analytics', fetchAdminAnalytics);

// Get all applications with optional status filtering and pagination
router.get('/applications', fetchAllApplications);

// Get reports with optional filters and pagination
router.get('/reports', fetchAllReports);

// Category management
router.get('/categories', fetchAdminCategories);
router.post('/categories', createAdminCategory);
router.patch('/categories/:id', updateAdminCategory);
router.patch('/categories/:id/status', changeAdminCategoryStatus);

export default router;
