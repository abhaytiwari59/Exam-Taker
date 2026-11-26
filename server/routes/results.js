const router = require('express').Router();
const Exam = require('../models/Exam');
const Result = require('../models/Result');
const { protect } = require('../middleware/auth');
const { broadcastLeaderboard } = require('../socket');

router.post('/', protect, async (req, res) => {
  try {
    const { examId, answers, timeTaken } = req.body;
    const exam = await Exam.findById(examId);
    if (!exam) return res.status(404).json({ message: 'Exam not found' });

    let score = 0;
    exam.questions.forEach((q, i) => {
      if (Number(answers[i]) === q.answer) score++;
    });

    const total = exam.questions.length;
    const percentage = Math.round((score / total) * 100);

    const result = await Result.create({
      user: req.user._id,
      exam: examId,
      score,
      total,
      percentage,
      timeTaken: timeTaken || 0,
    });

    broadcastLeaderboard();

    res.status(201).json({
      _id: result._id,
      score,
      total,
      percentage,
      timeTaken: result.timeTaken,
      createdAt: result.createdAt,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/me', protect, async (req, res) => {
  try {
    const results = await Result.find({ user: req.user._id })
      .populate('exam', 'title')
      .sort({ createdAt: 1 });
    res.json(results);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;