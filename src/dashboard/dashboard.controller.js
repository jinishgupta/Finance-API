import dashboardService from './dashboard.service.js';

export const getSummary = async (req, res, next) => {
  try {
    const summary = await dashboardService.getSummary();
    res.status(200).json({ success: true, data: summary });
  } catch (error) {
    next(error);
  }
};

export const getByCategory = async (req, res, next) => {
  try {
    const data = await dashboardService.getByCategory();
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getTrends = async (req, res, next) => {
  try {
    const { period = 'monthly' } = req.query;
    const trends = await dashboardService.getTrends(period);
    res.status(200).json({ success: true, data: trends });
  } catch (error) {
    next(error);
  }
};

export const getRecent = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const recent = await dashboardService.getRecent(limit);
    res.status(200).json({ success: true, data: recent });
  } catch (error) {
    next(error);
  }
};
