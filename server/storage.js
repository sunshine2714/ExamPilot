// In-memory storage for the exam platform
let storage = {
  users: new Map(),
  exams: new Map(),
  questions: new Map(),
  examResults: new Map(),
  enrollments: new Map(),
  nextUserId: 1,
  nextExamId: 1,
  nextQuestionId: 1,
  nextResultId: 1
};

function initializeStorage() {
  // Initialize with default admin user
  const adminUser = {
    id: storage.nextUserId++,
    username: 'admin',
    email: 'admin@exam.com',
    password: 'admin123', // In production, this should be hashed
    role: 'admin',
    firstName: 'System',
    lastName: 'Administrator',
    createdAt: new Date().toISOString()
  };

  // Initialize with default teacher
  const teacherUser = {
    id: storage.nextUserId++,
    username: 'teacher',
    email: 'teacher@exam.com',
    password: 'teacher123',
    role: 'teacher',
    firstName: 'John',
    lastName: 'Teacher',
    createdAt: new Date().toISOString()
  };

  // Initialize with default student
  const studentUser = {
    id: storage.nextUserId++,
    username: 'student',
    email: 'student@exam.com',
    password: 'student123',
    role: 'student',
    firstName: 'Jane',
    lastName: 'Student',
    createdAt: new Date().toISOString()
  };

  storage.users.set(adminUser.id, adminUser);
  storage.users.set(teacherUser.id, teacherUser);
  storage.users.set(studentUser.id, studentUser);

  console.log('Storage initialized with default users');
}

function getStorage() {
  return storage;
}

function resetStorage() {
  storage = {
    users: new Map(),
    exams: new Map(),
    questions: new Map(),
    examResults: new Map(),
    enrollments: new Map(),
    nextUserId: 1,
    nextExamId: 1,
    nextQuestionId: 1,
    nextResultId: 1
  };
  initializeStorage();
}

module.exports = {
  initializeStorage,
  getStorage,
  resetStorage
};
