const router = require('express').Router();
const Exam = require('../models/Exam');
const { protect } = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
  try {
    const exams = await Exam.find().select('title description duration');
    res.json(exams);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) return res.status(404).json({ message: 'Exam not found' });

    res.json({
      _id: exam._id,
      title: exam.title,
      description: exam.description,
      duration: exam.duration,
      questions: exam.questions.map((q) => ({
        _id: q._id,
        question: q.question,
        options: q.options,
      })),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;