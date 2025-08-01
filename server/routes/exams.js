const express = require('express');
const { getStorage } = require('../storage');
const { requireAuth, requireRole } = require('./auth');
const router = express.Router();

// Get all exams (role-based filtering)
router.get('/', requireAuth, (req, res) => {
  const storage = getStorage();
  const user = storage.users.get(req.session.userId);
  let exams = Array.from(storage.exams.values());
  
  // Filter based on user role
  if (user.role === 'student') {
    // Students see only published exams
    exams = exams.filter(exam => exam.status === 'published');
  } else if (user.role === 'teacher') {
    // Teachers see only their own exams
    exams = exams.filter(exam => exam.createdBy === user.id);
  }
  // Admins see all exams
  
  res.json({ exams });
});

// Get exam by ID
router.get('/:id', requireAuth, (req, res) => {
  const examId = parseInt(req.params.id);
  const storage = getStorage();
  const exam = storage.exams.get(examId);
  
  if (!exam) {
    return res.status(404).json({ error: 'Exam not found' });
  }
  
  const user = storage.users.get(req.session.userId);
  
  // Check permissions
  if (user.role === 'student' && exam.status !== 'published') {
    return res.status(403).json({ error: 'Exam not available' });
  }
  
  if (user.role === 'teacher' && exam.createdBy !== user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  // Get questions for this exam
  const questions = Array.from(storage.questions.values())
    .filter(q => q.examId === examId);
  
  res.json({ exam: { ...exam, questions } });
});

// Create exam (teachers and admins only)
router.post('/', requireRole('teacher', 'admin'), (req, res) => {
  const { title, description, duration, questions, scheduledDate, status } = req.body;
  
  if (!title || !duration || !questions || questions.length === 0) {
    return res.status(400).json({ error: 'Title, duration, and questions are required' });
  }
  
  const storage = getStorage();
  const user = storage.users.get(req.session.userId);
  
  const newExam = {
    id: storage.nextExamId++,
    title,
    description: description || '',
    duration, // in minutes
    totalQuestions: questions.length,
    totalMarks: questions.reduce((sum, q) => sum + (q.marks || 1), 0),
    createdBy: user.id,
    createdAt: new Date().toISOString(),
    scheduledDate: scheduledDate || null,
    status: status || 'draft'
  };
  
  storage.exams.set(newExam.id, newExam);
  
  // Add questions
  questions.forEach(questionData => {
    const question = {
      id: storage.nextQuestionId++,
      examId: newExam.id,
      question: questionData.question,
      options: questionData.options,
      correctAnswer: questionData.correctAnswer,
      marks: questionData.marks || 1,
      createdAt: new Date().toISOString()
    };
    storage.questions.set(question.id, question);
  });
  
  res.status(201).json({ exam: newExam });
});

// Update exam
router.put('/:id', requireRole('teacher', 'admin'), (req, res) => {
  const examId = parseInt(req.params.id);
  const storage = getStorage();
  const exam = storage.exams.get(examId);
  
  if (!exam) {
    return res.status(404).json({ error: 'Exam not found' });
  }
  
  const user = storage.users.get(req.session.userId);
  
  // Check if user can edit this exam
  if (user.role === 'teacher' && exam.createdBy !== user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  const { title, description, duration, status, scheduledDate } = req.body;
  
  const updatedExam = {
    ...exam,
    title: title || exam.title,
    description: description !== undefined ? description : exam.description,
    duration: duration || exam.duration,
    status: status || exam.status,
    scheduledDate: scheduledDate !== undefined ? scheduledDate : exam.scheduledDate,
    updatedAt: new Date().toISOString()
  };
  
  storage.exams.set(examId, updatedExam);
  res.json({ exam: updatedExam });
});

// Delete exam
router.delete('/:id', requireRole('teacher', 'admin'), (req, res) => {
  const examId = parseInt(req.params.id);
  const storage = getStorage();
  const exam = storage.exams.get(examId);
  
  if (!exam) {
    return res.status(404).json({ error: 'Exam not found' });
  }
  
  const user = storage.users.get(req.session.userId);
  
  if (user.role === 'teacher' && exam.createdBy !== user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  // Delete exam and related questions
  storage.exams.delete(examId);
  
  // Delete questions
  const questions = Array.from(storage.questions.entries())
    .filter(([_, q]) => q.examId === examId);
  questions.forEach(([qId]) => storage.questions.delete(qId));
  
  res.json({ message: 'Exam deleted successfully' });
});

// Submit exam (students only)
router.post('/:id/submit', requireRole('student'), (req, res) => {
  const examId = parseInt(req.params.id);
  const { answers } = req.body;
  
  if (!answers || typeof answers !== 'object') {
    return res.status(400).json({ error: 'Answers are required' });
  }
  
  const storage = getStorage();
  const exam = storage.exams.get(examId);
  
  if (!exam) {
    return res.status(404).json({ error: 'Exam not found' });
  }
  
  if (exam.status !== 'published') {
    return res.status(400).json({ error: 'Exam is not available for submission' });
  }
  
  const user = storage.users.get(req.session.userId);
  const questions = Array.from(storage.questions.values())
    .filter(q => q.examId === examId);
  
  // Check if student has already submitted
  const existingResult = Array.from(storage.examResults.values())
    .find(r => r.examId === examId && r.studentId === user.id);
  
  if (existingResult) {
    return res.status(400).json({ error: 'Exam already submitted' });
  }
  
  // Calculate score
  let score = 0;
  let totalMarks = 0;
  const detailedResults = [];
  
  questions.forEach(question => {
    totalMarks += question.marks;
    const studentAnswer = answers[question.id];
    const isCorrect = studentAnswer === question.correctAnswer;
    
    if (isCorrect) {
      score += question.marks;
    }
    
    detailedResults.push({
      questionId: question.id,
      question: question.question,
      studentAnswer,
      correctAnswer: question.correctAnswer,
      isCorrect,
      marks: question.marks,
      earnedMarks: isCorrect ? question.marks : 0
    });
  });
  
  const result = {
    id: storage.nextResultId++,
    examId,
    studentId: user.id,
    answers,
    score,
    totalMarks,
    percentage: (score / totalMarks) * 100,
    detailedResults,
    submittedAt: new Date().toISOString()
  };
  
  storage.examResults.set(result.id, result);
  
  res.json({ 
    result: {
      id: result.id,
      score,
      totalMarks,
      percentage: result.percentage,
      submittedAt: result.submittedAt
    }
  });
});

// Get exam results
router.get('/:id/results', requireAuth, (req, res) => {
  const examId = parseInt(req.params.id);
  const storage = getStorage();
  const user = storage.users.get(req.session.userId);
  
  let results = Array.from(storage.examResults.values())
    .filter(r => r.examId === examId);
  
  if (user.role === 'student') {
    // Students can only see their own results
    results = results.filter(r => r.studentId === user.id);
  } else if (user.role === 'teacher') {
    // Teachers can see results for their exams
    const exam = storage.exams.get(examId);
    if (!exam || exam.createdBy !== user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }
  }
  
  // Add student information for teachers and admins
  if (user.role !== 'student') {
    results = results.map(result => {
      const student = storage.users.get(result.studentId);
      return {
        ...result,
        student: student ? {
          id: student.id,
          firstName: student.firstName,
          lastName: student.lastName,
          email: student.email
        } : null
      };
    });
  }
  
  res.json({ results });
});

module.exports = router;
