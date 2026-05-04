module.exports = (req, res) => {
  res.status(200).json({
    message: 'Portfolio Backend API is running...',
    endpoints: [
      '/api/project',
      '/api/skill',
      '/api/contact',
      '/api/upload',
      '/api/user'
    ],
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
};
