# 📚 SUPABASE API DOCUMENTATION

**Platform**: Queez Learning Project  
**Database**: Supabase PostgreSQL  
**File**: `/services/supabase.ts`

---

## 🔗 CONNECTION INFO

```typescript
SUPABASE_URL: 'https://qejgxkkaqhstkjdbjqyf.supabase.co'
SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

---

## 📊 DATABASE SCHEMA

### Tables:
1. **users** - User data (teacher & student)
2. **classes** - Class/course data
3. **class_students** - Student-class relationship
4. **materials** - Learning materials
5. **quizzes** - Quiz data
6. **questions** - Quiz questions
7. **quiz_submissions** - Student quiz submissions
8. **notes** - User notes
9. **todos** - User todo lists
10. **notifications** - User notifications

### Storage Buckets:
1. **files** - PDF, DOC, PPT, images (public access)

---

## 🔧 API FUNCTIONS

### USER OPERATIONS

#### createUser()
```typescript
createUser(user: User): Promise<User | null>
```
**Description**: Create new user  
**Returns**: User object or null  
**Example**:
```typescript
const newUser = {
  id: 'user123',
  email: 'test@example.com',
  password: 'hashed_password',
  name: 'John Doe',
  role: 'student',
  avatar: null,
  phone: null,
  address: null,
  createdAt: new Date().toISOString()
};

const result = await createUser(newUser);
```

#### getUserByEmail()
```typescript
getUserByEmail(email: string): Promise<User | null>
```
**Description**: Get user by email  
**Returns**: User object or null  
**Example**:
```typescript
const user = await getUserByEmail('test@example.com');
```

#### getUserById()
```typescript
getUserById(id: string): Promise<User | null>
```
**Description**: Get user by ID  
**Returns**: User object or null  

#### getAllStudents()
```typescript
getAllStudents(): Promise<User[]>
```
**Description**: Get all students  
**Returns**: Array of students  

#### updateUser()
```typescript
updateUser(id: string, updates: Partial<User>): Promise<User | null>
```
**Description**: Update user data  
**Returns**: Updated user object  

---

### CLASS OPERATIONS

#### createClass()
```typescript
createClass(classData: Class): Promise<Class | null>
```
**Description**: Create new class with students  
**Note**: Also inserts student relationships  
**Example**:
```typescript
const newClass = {
  id: 'class123',
  name: 'Matematika Kelas 12',
  description: 'Kelas Matematika untuk kelas 12',
  code: 'MTK12A',
  teacherId: 'teacher123',
  studentIds: ['student1', 'student2'],
  createdAt: new Date().toISOString()
};

const result = await createClass(newClass);
```

#### getClassesByTeacher()
```typescript
getClassesByTeacher(teacherId: string): Promise<Class[]>
```
**Description**: Get all classes by teacher ID  
**Returns**: Array of classes with student IDs  

#### getClassesByStudent()
```typescript
getClassesByStudent(studentId: string): Promise<Class[]>
```
**Description**: Get all classes where student is enrolled  
**Returns**: Array of classes  

#### getClassById()
```typescript
getClassById(id: string): Promise<Class | null>
```
**Description**: Get class by ID with students  
**Returns**: Class object with studentIds array  

#### addStudentToClass()
```typescript
addStudentToClass(classId: string, studentId: string): Promise<boolean>
```
**Description**: Add student to class  
**Returns**: true if success  

---

### MATERIAL OPERATIONS

#### createMaterial()
```typescript
createMaterial(material: Material): Promise<Material | null>
```
**Description**: Create new learning material  
**Note**: Use with file upload to Supabase Storage  
**Example**:
```typescript
const newMaterial = {
  id: 'material123',
  classId: 'class123',
  teacherId: 'teacher123',
  title: 'Integral Tak Tentu',
  description: 'Pengenalan integral',
  content: 'Content here...',
  fileUrl: 'https://...supabase.co/storage/.../file.pdf',
  fileType: 'application/pdf',
  createdAt: new Date().toISOString()
};

const result = await createMaterial(newMaterial);
```

#### getMaterialsByClass()
```typescript
getMaterialsByClass(classId: string): Promise<Material[]>
```
**Description**: Get all materials in a class  
**Returns**: Array of materials (sorted by created_at DESC)  

#### getMaterialById()
```typescript
getMaterialById(id: string): Promise<Material | null>
```
**Description**: Get material by ID  
**Returns**: Material object  

---

### QUIZ OPERATIONS

#### createQuiz()
```typescript
createQuiz(quiz: Quiz): Promise<Quiz | null>
```
**Description**: Create quiz with questions  
**Note**: Inserts quiz and questions in transaction  
**Example**:
```typescript
const newQuiz = {
  id: 'quiz123',
  classId: 'class123',
  teacherId: 'teacher123',
  title: 'Quiz Matematika Bab 1',
  description: 'Quiz pilihan ganda',
  timeLimit: 30,
  isActive: false,
  questions: [
    {
      id: 'q1',
      questionText: '2 + 2 = ?',
      options: ['3', '4', '5', '6'],
      correctAnswer: 1
    }
  ],
  createdAt: new Date().toISOString()
};

const result = await createQuiz(newQuiz);
```

#### getQuizzesByClass()
```typescript
getQuizzesByClass(classId: string): Promise<Quiz[]>
```
**Description**: Get all quizzes in a class with questions  
**Returns**: Array of quizzes (sorted by created_at DESC)  

#### getQuizById()
```typescript
getQuizById(id: string): Promise<Quiz | null>
```
**Description**: Get quiz by ID with questions  
**Returns**: Quiz object with questions array  

#### updateQuiz()
```typescript
updateQuiz(id: string, updates: Partial<Quiz>): Promise<Quiz | null>
```
**Description**: Update quiz data  
**Returns**: Updated quiz object  

#### toggleQuizActive()
```typescript
toggleQuizActive(id: string): Promise<boolean>
```
**Description**: Toggle quiz active/inactive status  
**Returns**: true if success  
**Example**:
```typescript
// Quiz is active, this will make it inactive
await toggleQuizActive('quiz123');

// Now quiz is inactive, this will make it active again
await toggleQuizActive('quiz123');
```

---

### QUIZ SUBMISSION OPERATIONS

#### createSubmission()
```typescript
createSubmission(submission: QuizSubmission): Promise<QuizSubmission | null>
```
**Description**: Create quiz submission (student answer)  
**Example**:
```typescript
const submission = {
  id: 'submission123',
  quizId: 'quiz123',
  studentId: 'student123',
  classId: 'class123',
  answers: { q1: 1, q2: 0, q3: 2 }, // question_id: selected_option_index
  score: 100,
  timeTaken: 180, // seconds
  submittedAt: new Date().toISOString()
};

const result = await createSubmission(submission);
```

#### getSubmissionsByQuiz()
```typescript
getSubmissionsByQuiz(quizId: string): Promise<QuizSubmission[]>
```
**Description**: Get all submissions for a quiz  
**Returns**: Array of submissions (sorted by score DESC)  

#### getSubmissionByQuizAndStudent()
```typescript
getSubmissionByQuizAndStudent(quizId: string, studentId: string): Promise<QuizSubmission | null>
```
**Description**: Get specific student's submission for a quiz  
**Returns**: Latest submission  

#### getSubmissionsByStudent()
```typescript
getSubmissionsByStudent(studentId: string): Promise<QuizSubmission[]>
```
**Description**: Get all submissions by student  
**Returns**: Array of submissions (sorted by submitted_at DESC)  

---

### NOTE OPERATIONS

#### createNote()
```typescript
createNote(note: Note): Promise<Note | null>
```

#### getNotesByUser()
```typescript
getNotesByUser(userId: string): Promise<Note[]>
```

#### updateNote()
```typescript
updateNote(id: string, updates: Partial<Note>): Promise<Note | null>
```

#### deleteNote()
```typescript
deleteNote(id: string): Promise<boolean>
```

---

### TODO OPERATIONS

#### createTodo()
```typescript
createTodo(todo: Todo): Promise<Todo | null>
```

#### getTodosByUser()
```typescript
getTodosByUser(userId: string): Promise<Todo[]>
```

#### updateTodo()
```typescript
updateTodo(id: string, updates: Partial<Todo>): Promise<Todo | null>
```

#### deleteTodo()
```typescript
deleteTodo(id: string): Promise<boolean>
```

---

### NOTIFICATION OPERATIONS

#### createNotification()
```typescript
createNotification(notification: Notification): Promise<Notification | null>
```

#### getNotificationsByUser()
```typescript
getNotificationsByUser(userId: string): Promise<Notification[]>
```

#### markNotificationAsRead()
```typescript
markNotificationAsRead(id: string): Promise<boolean>
```

---

## 🗂️ SUPABASE STORAGE

### Upload File
```typescript
import { supabase } from './services/supabase';

const fileExt = file.name.split('.').pop();
const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
const filePath = `materials/${fileName}`;

const { data, error } = await supabase.storage
  .from('files')
  .upload(filePath, file, {
    cacheControl: '3600',
    upsert: false
  });

if (!error) {
  // Get public URL
  const { data: urlData } = supabase.storage
    .from('files')
    .getPublicUrl(filePath);
  
  const fileUrl = urlData.publicUrl;
}
```

### Get File URL
```typescript
const { data } = supabase.storage
  .from('files')
  .getPublicUrl('materials/file123.pdf');

console.log(data.publicUrl);
```

### Delete File
```typescript
const { error } = await supabase.storage
  .from('files')
  .remove(['materials/file123.pdf']);
```

---

## 🔄 DATA MAPPING

### Database → App Format

All data from Supabase is automatically mapped to app format using mapper functions:

```typescript
// Database column names (snake_case)
{
  id: '123',
  class_id: 'class123',
  teacher_id: 'teacher123',
  created_at: '2025-11-25T10:00:00'
}

// App format (camelCase)
{
  id: '123',
  classId: 'class123',
  teacherId: 'teacher123',
  createdAt: '2025-11-25T10:00:00'
}
```

Mapping is done automatically in these functions:
- `mapUserFromDB()`
- `mapClassFromDB()`
- `mapMaterialFromDB()`
- `mapQuizFromDB()`
- `mapQuestionFromDB()`
- `mapSubmissionFromDB()`
- `mapNoteFromDB()`
- `mapTodoFromDB()`
- `mapNotificationFromDB()`

---

## ⚠️ IMPORTANT NOTES

### 1. Error Handling
All functions return `null` on error and log to console. Always check for null:

```typescript
const material = await getMaterialById('123');
if (!material) {
  console.error('Material not found');
  return;
}
```

### 2. RLS (Row Level Security)
Currently **DISABLED** for development. Enable for production with proper policies.

### 3. File Upload
Always upload files to Supabase Storage, NOT as base64 in database.

### 4. Quiz Questions
Questions are stored as JSON in `options` column. Use `JSON.stringify()` when inserting.

### 5. Quiz Answers
Student answers are stored as JSON object in `answers` column:
```json
{
  "question_id_1": selected_option_index,
  "question_id_2": selected_option_index
}
```

---

## 📖 USAGE EXAMPLES

### Example 1: Teacher Creates Material with File
```typescript
// 1. Upload file to Supabase Storage
const { data: uploadData, error: uploadError } = await supabase.storage
  .from('files')
  .upload(filePath, file);

// 2. Get public URL
const { data: urlData } = supabase.storage
  .from('files')
  .getPublicUrl(filePath);

// 3. Create material with file URL
const material = {
  id: `material_${Date.now()}`,
  classId: 'class123',
  teacherId: 'teacher123',
  title: 'Integral',
  description: 'Materi integral',
  content: 'Content...',
  fileUrl: urlData.publicUrl,
  fileType: 'application/pdf',
  createdAt: new Date().toISOString()
};

const result = await createMaterial(material);
```

### Example 2: Student Views Material
```typescript
// 1. Get material by ID
const material = await getMaterialById('material123');

// 2. Display in UI
<h1>{material.title}</h1>
<p>{material.description}</p>
<div dangerouslySetInnerHTML={{ __html: material.content }} />

// 3. Show file if exists
{material.fileUrl && (
  <iframe src={material.fileUrl} />
)}
```

### Example 3: Student Submits Quiz
```typescript
// 1. Calculate score
const correctAnswers = questions.filter((q, index) => 
  studentAnswers[q.id] === q.correctAnswer
).length;

const score = (correctAnswers / questions.length) * 100;

// 2. Create submission
const submission = {
  id: `submission_${Date.now()}`,
  quizId: quizId,
  studentId: studentId,
  classId: classId,
  answers: studentAnswers,
  score: score,
  timeTaken: timeSpent,
  submittedAt: new Date().toISOString()
};

const result = await createSubmission(submission);
```

---

**Last Updated**: 25 November 2025  
**Version**: 1.0  
**Status**: Production Ready ✅
