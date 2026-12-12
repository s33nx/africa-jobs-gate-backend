
import {
  getAllOpportunities,
  getOpportunityById,
} from '../models/opportunity.model.js';

export const fetchOpportunities = async (req, res) => {
  try {
    const { category, search } = req.query;

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const { opportunities, total } = await getAllOpportunities(
      category,
      search,
      page,
      limit
    );

    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      count: opportunities.length,
      total,
      currentPage: page,
      totalPages,
      limit,
      data: opportunities,
    });
  } catch (error) {
    console.error('Error fetching opportunities:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch opportunities.',
    });
  }
};


export const fetchOpportunityById = async (req, res) => {
  try {
    const { id } = req.params;

    const opportunity = await getOpportunityById(id);

    if (!opportunity) {
      return res.status(404).json({
        success: false,
        message: 'Opportunity not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: opportunity,
    });
  } catch (error) {
    console.error('Error fetching opportunity:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch opportunity.',
    });
  }
};
