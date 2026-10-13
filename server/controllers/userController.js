const getProfile = (req, res) => {
  res.status(200).json({
    message: "You are authenticated!",
    userId: req.userId,
  });
};

module.exports = {
  getProfile,
};
