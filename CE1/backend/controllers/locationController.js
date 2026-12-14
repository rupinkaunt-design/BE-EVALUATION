const { searchLocations } = require('../services/locationService');

/**
 * @desc    Search locations for autocomplete
 * @route   GET /api/v1/locations/search?q=Bengaluru
 * @access  Public
 */
const search = async (req, res, next) => {
  try {
    const query = req.query.q;

    if (typeof query !== 'string' || query.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Search query parameter "q" must be at least 2 characters long.',
        data: [],
      });
    }

    const limit = Math.min(10, Math.max(1, parseInt(req.query.limit, 10) || 5));
    const results = await searchLocations(query, limit);

    return res.status(200).json({
      success: true,
      count: results.length,
      query: query.trim(),
      data: results,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  search,
};
