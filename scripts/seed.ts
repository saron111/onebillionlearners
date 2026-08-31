import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc } from 'firebase/firestore';

// Firebase config - replace with your actual values
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const seedData = async () => {
  console.log('Seeding Firestore...');

  // Seed an organization
  await setDoc(doc(db, 'organizations', 'org1'), {
    name: 'One Billion Learners',
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  // Seed a school
  await setDoc(doc(db, 'schools', 'school1'), {
    name: 'Demo School',
    organizationId: 'org1',
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  // Seed a curriculum
  await setDoc(doc(db, 'curricula', 'curriculum1'), {
    name: 'Math Foundations',
    description: 'Basic math curriculum',
    schoolId: 'school1',
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  // Seed a pack
  await setDoc(doc(db, 'packs', 'pack1'), {
    name: 'Addition',
    description: 'Learn addition',
    curriculumId: 'curriculum1',
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  // Seed a lesson
  await setDoc(doc(db, 'lessons', 'lesson1'), {
    title: 'Introduction to Addition',
    description: 'Basic addition concepts',
    packId: 'pack1',
    content: 'Lesson content here...',
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  // Seed a quiz
  await setDoc(doc(db, 'quizzes', 'quiz1'), {
    title: 'Addition Quiz',
    lessonId: 'lesson1',
    questions: [
      {
        question: 'What is 2 + 2?',
        options: ['3', '4', '5', '6'],
        correctAnswer: 1,
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  console.log('Seed complete.');
};

seedData().catch(console.error);
