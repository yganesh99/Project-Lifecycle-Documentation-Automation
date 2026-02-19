// Simple Admin Auth Middleware
// Checks for X-Admin-API-Key header
module.exports = (req, res, next) => {
	const apiKey = req.header('X-Admin-API-Key');
	const validKey = process.env.ADMIN_API_KEY || 'secret-admin-key';

	if (!apiKey || apiKey !== validKey) {
		return res
			.status(403)
			.json({ error: 'Access denied. Invalid API Key.' });
	}
	next();
};
