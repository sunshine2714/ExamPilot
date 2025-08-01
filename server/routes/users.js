const express = require('express');
const { getStorage } = require('../storage');
const { requireAuth, requireRole } = require('./auth');
const router = express.Router();

// Get all users (admins only)
router.get('/', requireRole('admin'), (req, res) => {
  const storage = getStorage();
  const users = Array.from(storage.users.values()).map(user => {
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  });
  
  res.json({ users });
});

// Get user by ID
router.get('/:id', requireAuth, (req, res) => {
  const userId = parseInt(req.params.id);
  const storage = getStorage();
  const user = storage.users.get(userId);
  const currentUser = storage.users.get(req.session.userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  // Users can only view their own profile unless they're admin
  if (currentUser.role !== 'admin' && currentUser.id !== userId) {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  const { password, ...userWithoutPassword } = user;
  res.json({ user: userWithoutPassword });
});

// Update user
router.put('/:id', requireAuth, (req, res) => {
  const userId = parseInt(req.params.id);
  const storage = getStorage();
  const user = storage.users.get(userId);
  const currentUser = storage.users.get(req.session.userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  // Users can only update their own profile unless they're admin
  if (currentUser.role !== 'admin' && currentUser.id !== userId) {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  const { firstName, lastName, email, role } = req.body;
  
  // Only admins can change roles
  if (role && currentUser.role !== 'admin') {
    return res.status(403).json({ error: 'Only admins can change user roles' });
  }
  
  // Check if email is already taken by another user
  if (email) {
    const users = Array.from(storage.users.values());
    const emailExists = users.some(u => u.email === email && u.id !== userId);
    if (emailExists) {
      return res.status(400).json({ error: 'Email already exists' });
    }
  }
  
  const updatedUser = {
    ...user,
    firstName: firstName || user.firstName,
    lastName: lastName || user.lastName,
    email: email || user.email,
    role: role || user.role,
    updatedAt: new Date().toISOString()
  };
  
  storage.users.set(userId, updatedUser);
  
  const { password, ...userWithoutPassword } = updatedUser;
  res.json({ user: userWithoutPassword });
});

// Delete user (admins only)
router.delete('/:id', requireRole('admin'), (req, res) => {
  const userId = parseInt(req.params.id);
  const storage = getStorage();
  const user = storage.users.get(userId);
  const currentUser = storage.users.get(req.session.userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  // Prevent self-deletion
  if (currentUser.id === userId) {
    return res.status(400).json({ error: 'Cannot delete your own account' });
  }
  
  storage.users.delete(userId);
  res.json({ message: 'User deleted successfully' });
});

// Get user statistics (for admins and teachers)
router.get('/:id/stats', requireAuth, (req, res) => {
  const userId = parseInt(req.params.id);
  const storage = getStorage();
  const user = storage.users.get(userId);
  const currentUser = storage.users.get(req.session.userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  // Check permissions
  if (currentUser.role === 'student' && currentUser.id !== userId) {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  let stats = {};
  
  if (user.role === 'student') {
    // Student statistics
    const results = Array.from(storage.examResults.values())
      .filter(r => r.studentId === userId);
    
    stats = {
      totalExamsAttempted: results.length,
      averageScore: results.length > 0 ? 
        results.reduce((sum, r) => sum + r.percentage, 0) / results.length : 0,
      bestScore: results.length > 0 ? 
        Math.max(...results.map(r => r.percentage)) : 0,
      recentResults: results
        .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
        .slice(0, 5)
        .map(r => ({
          examId: r.examId,
          score: r.score,
          totalMarks: r.totalMarks,
          percentage: r.percentage,
          submittedAt: r.submittedAt
        }))
    };
  } else if (user.role === 'teacher') {
    // Teacher statistics
    const exams = Array.from(storage.exams.values())
      .filter(e => e.createdBy === userId);
    
    const allResults = Array.from(storage.examResults.values())
      .filter(r => exams.some(e => e.id === r.examId));
    
    stats = {
      totalExamsCreated: exams.length,
      totalStudentsAttempted: new Set(allResults.map(r => r.studentId)).size,
      averageExamScore: allResults.length > 0 ?
        allResults.reduce((sum, r) => sum + r.percentage, 0) / allResults.length : 0,
      recentExams: exams
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5)
        .map(e => ({
          id: e.id,
          title: e.title,
          status: e.status,
          createdAt: e.createdAt
        }))
    };
  }
  
  res.json({ stats });
});

module.exports = router;
