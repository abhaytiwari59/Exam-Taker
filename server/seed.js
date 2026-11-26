require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const Exam = require('./models/Exam');
const User = require('./models/User');

const exams = [
  {
    title: 'DSA Fundamentals',
    description: 'Test your knowledge of data structures and algorithms.',
    duration: 10,
    questions: [
      { question: 'What is the time complexity of binary search?', options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'], answer: 1 },
      { question: 'Which data structure works on FIFO principle?', options: ['Stack', 'Queue', 'Tree', 'Graph'], answer: 1 },
      { question: 'Worst case time complexity of QuickSort?', options: ['O(n log n)', 'O(n)', 'O(n^2)', 'O(log n)'], answer: 2 },
      { question: 'Which of these is NOT a linear data structure?', options: ['Array', 'Linked List', 'Tree', 'Queue'], answer: 2 },
      { question: 'Stack follows which principle?', options: ['FIFO', 'LIFO', 'Random', 'Priority'], answer: 1 },
      { question: 'Height of a balanced BST with n nodes is?', options: ['O(n)', 'O(log n)', 'O(n^2)', 'O(1)'], answer: 1 },
      { question: "Dijkstra's algorithm typically uses which data structure?", options: ['Stack', 'Queue', 'Priority Queue', 'Array'], answer: 2 },
      { question: 'In-order traversal of a BST gives elements in?', options: ['Random order', 'Sorted order', 'Reverse order', 'Level order'], answer: 1 },
      { question: 'Average lookup time in a hash table is?', options: ['O(n)', 'O(log n)', 'O(1)', 'O(n^2)'], answer: 2 },
      { question: 'Which sorting algorithm is stable?', options: ['Quick Sort', 'Heap Sort', 'Merge Sort', 'Selection Sort'], answer: 2 },
    ],
  },
  {
    title: 'Java Programming',
    description: 'Core Java concepts, OOP and collections.',
    duration: 10,
    questions: [
      { question: 'Which of these is NOT a primitive type in Java?', options: ['int', 'boolean', 'String', 'char'], answer: 2 },
      { question: 'What is the size of an int in Java?', options: ['2 bytes', '4 bytes', '8 bytes', '1 byte'], answer: 1 },
      { question: 'Which keyword is used to inherit a class?', options: ['implements', 'extends', 'inherits', 'super'], answer: 1 },
      { question: 'JVM stands for?', options: ['Java Virtual Machine', 'Java Verified Method', 'Just Virtual Machine', 'Java Variable Manager'], answer: 0 },
      { question: 'Which collection allows duplicate elements?', options: ['Set', 'HashSet', 'ArrayList', 'TreeSet'], answer: 2 },
      { question: 'Default value of a boolean instance variable?', options: ['true', 'false', 'null', '0'], answer: 1 },
      { question: 'Method overloading is an example of?', options: ['Runtime polymorphism', 'Compile-time polymorphism', 'Inheritance', 'Encapsulation'], answer: 1 },
      { question: 'A final variable in Java?', options: ['Can be reassigned', 'Cannot be reassigned', 'Is always static', 'Must be initialized to null'], answer: 1 },
      { question: 'Which of these is a checked exception?', options: ['NullPointerException', 'IOException', 'ArithmeticException', 'ArrayIndexOutOfBoundsException'], answer: 1 },
      { question: 'The entry point of a Java program is?', options: ['public void start()', 'public static void main(String[] args)', 'static main()', 'void main()'], answer: 1 },
    ],
  },
  {
    title: 'DBMS Essentials',
    description: 'Database concepts, SQL and normalization.',
    duration: 10,
    questions: [
      { question: 'Which key uniquely identifies a row in a table?', options: ['Foreign key', 'Primary key', 'Candidate key', 'Composite key'], answer: 1 },
      { question: 'Which SQL command is used to retrieve data?', options: ['INSERT', 'UPDATE', 'SELECT', 'DELETE'], answer: 2 },
      { question: 'Normalization mainly reduces?', options: ['Redundancy', 'Security', 'Speed', 'Storage size only'], answer: 0 },
      { question: "In ACID, 'I' stands for?", options: ['Integrity', 'Isolation', 'Index', 'Insert'], answer: 1 },
      { question: 'Which JOIN returns all rows from the left table?', options: ['INNER JOIN', 'RIGHT JOIN', 'LEFT JOIN', 'CROSS JOIN'], answer: 2 },
      { question: 'Which of these is a DDL command?', options: ['SELECT', 'CREATE', 'UPDATE', 'INSERT'], answer: 1 },
      { question: 'A foreign key references?', options: ['Any column', 'Primary key of another table', 'Itself only', 'A view'], answer: 1 },
      { question: '3NF removes which type of dependency?', options: ['Partial', 'Transitive', 'Functional', 'None'], answer: 1 },
      { question: 'Which of these is a NoSQL database?', options: ['MySQL', 'Oracle', 'MongoDB', 'PostgreSQL'], answer: 2 },
      { question: 'Indexes primarily improve?', options: ['Write speed', 'Read speed', 'Storage', 'Backup'], answer: 1 },
    ],
  },
  {
    title: 'Operating Systems',
    description: 'Processes, memory management and scheduling.',
    duration: 10,
    questions: [
      { question: 'Which of these is an operating system?', options: ['Oracle', 'Linux', 'MySQL', 'Chrome'], answer: 1 },
      { question: 'Which is NOT a valid process state?', options: ['Running', 'Ready', 'Waiting', 'Compiling'], answer: 3 },
      { question: 'Which is NOT a necessary condition for deadlock?', options: ['Mutual exclusion', 'Hold and wait', 'Circular wait', 'Preemption'], answer: 3 },
      { question: 'Thrashing is caused by?', options: ['Excessive paging', 'Low RAM usage', 'Fast CPU', 'Few processes'], answer: 0 },
      { question: 'Which scheduling algorithm is non-preemptive?', options: ['Round Robin', 'FCFS', 'SRTF', 'Priority (preemptive)'], answer: 1 },
      { question: 'Virtual memory allows?', options: ['Faster CPU', 'Running programs larger than physical memory', 'Removing RAM', 'Avoiding disk'], answer: 1 },
      { question: 'A semaphore is used for?', options: ['Synchronization', 'Storage', 'Compilation', 'Encryption'], answer: 0 },
      { question: 'Which is a page replacement algorithm?', options: ['LRU', 'FIFO Queue only', 'DFS', 'BFS'], answer: 0 },
      { question: 'The kernel is?', options: ['Core of the OS', 'A user app', 'A compiler', 'A file system'], answer: 0 },
      { question: 'A context switch saves?', options: ['Only CPU registers', 'Process state', 'Only memory', 'Nothing'], answer: 1 },
    ],
  },
];

const run = async () => {
  await connectDB();
  await Exam.deleteMany({});
  await Exam.insertMany(exams);
  console.log('✅ Exams seeded');

  const adminEmail = 'admin@exam.com';
  const exists = await User.findOne({ email: adminEmail });
  if (!exists) {
    const hashed = await bcrypt.hash('admin123', 10);
    await User.create({ name: 'Admin', email: adminEmail, password: hashed, role: 'admin' });
    console.log('✅ Admin created -> admin@exam.com / admin123');
  }

  await mongoose.connection.close();
  process.exit(0);
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});