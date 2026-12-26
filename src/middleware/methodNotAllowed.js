module.exports = methods => (req, res) => res.status(405).set('Allow', methods).json({ error: { status: 405, message: 'Method not allowed' } });

