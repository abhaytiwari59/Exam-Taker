const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: { type: [String], required: true },
  answer: { type: Number, required: true },
});

const examSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
    duration: { type: Number, default: 10 },
    questions: [questionSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Exam', examSchema);