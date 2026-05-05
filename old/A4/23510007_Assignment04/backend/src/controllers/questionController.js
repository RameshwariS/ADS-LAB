const { Question, Option } = require('../models/associations');

// @route    POST api/questions
// @desc     Create a question with options
// @access   Private (Teacher/Admin)
exports.createQuestion = async (req, res) => {
  const { questionText, imageUrl, mathExpression, difficulty, options } = req.body;

  try {
    const question = await Question.create({
      questionText,
      imageUrl,
      mathExpression,
      difficulty,
      createdBy: req.user.id
    });

    if (options && options.length > 0) {
      const optionsWithQuestionId = options.map(opt => ({
        ...opt,
        questionId: question.id
      }));
      await Option.bulkCreate(optionsWithQuestionId);
    }

    const fullQuestion = await Question.findByPk(question.id, {
      include: [{ model: Option, as: 'options' }]
    });

    res.json(fullQuestion);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @route    GET api/questions
// @desc     Get all questions
// @access   Private (Teacher/Admin)
exports.getQuestions = async (req, res) => {
  try {
    const questions = await Question.findAll({
      include: [{ model: Option, as: 'options' }],
      order: [['createdAt', 'DESC']]
    });
    res.json(questions);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @route    PUT api/questions/:id
// @desc     Update a question
// @access   Private (Teacher/Admin)
exports.updateQuestion = async (req, res) => {
  const { questionText, imageUrl, mathExpression, difficulty, options } = req.body;

  try {
    let question = await Question.findByPk(req.params.id);

    if (!question) {
      return res.status(404).json({ msg: 'Question not found' });
    }

    // Update fields
    question.questionText = questionText || question.questionText;
    question.imageUrl = imageUrl || question.imageUrl;
    question.mathExpression = mathExpression || question.mathExpression;
    question.difficulty = difficulty || question.difficulty;

    await question.save();

    if (options) {
      // Simple approach: Delete old options and create new ones
      await Option.destroy({ where: { questionId: question.id } });
      const optionsWithQuestionId = options.map(opt => ({
        ...opt,
        questionId: question.id
      }));
      await Option.bulkCreate(optionsWithQuestionId);
    }

    const updatedQuestion = await Question.findByPk(question.id, {
      include: [{ model: Option, as: 'options' }]
    });

    res.json(updatedQuestion);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
