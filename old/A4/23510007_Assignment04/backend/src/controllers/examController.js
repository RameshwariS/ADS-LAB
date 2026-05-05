const { Exam, Question, Option, ExamQuestion } = require('../models/associations');

// @route    POST api/exams
// @desc     Create an exam
// @access   Private (Teacher/Admin)
exports.createExam = async (req, res) => {
  const { title, description, startTime, endTime, durationMinutes, questionIds } = req.body;

  try {
    const exam = await Exam.create({
      title,
      description,
      startTime: startTime || null,
      endTime: endTime || null,
      durationMinutes,
      isPublished: true, // Auto-publish for now
      createdBy: req.user.id
    });

    if (questionIds && questionIds.length > 0) {
      await exam.addQuestions(questionIds);
    }

    const fullExam = await Exam.findByPk(exam.id, {
      include: [
        {
          model: Question,
          include: [{ model: Option, as: 'options' }]
        }
      ]
    });

    res.json(fullExam);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @route    GET api/exams
// @desc     Get all exams (available for students if published)
// @access   Private
exports.getExams = async (req, res) => {
  try {
    let exams;
    if (req.user.role === 'Student') {
      exams = await Exam.findAll({ 
        where: { isPublished: true },
        include: [Question]
      });
    } else {
      exams = await Exam.findAll({
        include: [Question]
      });
    }
    res.json(exams);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @route    GET api/exams/:id
// @desc     Get exam by ID with questions
// @access   Private
exports.getExamById = async (req, res) => {
  try {
    const exam = await Exam.findByPk(req.params.id, {
      include: [
        {
          model: Question,
          include: [{ model: Option, as: 'options' }]
        }
      ]
    });

    if (!exam) {
      return res.status(404).json({ msg: 'Exam not found' });
    }

    res.json(exam);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
