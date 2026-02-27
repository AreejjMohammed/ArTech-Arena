// Run this script to populate Firestore with sample data
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const sampleMissions = [
  {
    title: 'Cosmic Landscapes',
    description: 'Create a digital artwork depicting an imaginary cosmic landscape. Use vibrant colors and imaginative elements to bring your universe to life.',
    difficulty: 'Beginner',
    type: 'Digital Art',
    requirements: [
      'Must be original digital artwork',
      'Include at least 3 celestial bodies',
      'Use a cosmic color palette'
    ],
    deadline: new Date('2024-12-31'),
    createdAt: serverTimestamp(),
    starsReward: 5
  },
  {
    title: 'Animation Adventure',
    description: 'Create a short animation (15-30 seconds) telling a story about a space adventure.',
    difficulty: 'Intermediate',
    type: 'Animation',
    requirements: [
      'Minimum 15 seconds length',
      'Include sound effects or music',
      'Tell a complete story'
    ],
    deadline: new Date('2024-12-31'),
    createdAt: serverTimestamp(),
    starsReward: 10
  },
  {
    title: 'Galactic Symphony',
    description: 'Compose a piece of music that captures the feeling of traveling through space.',
    difficulty: 'Advanced',
    type: 'Music',
    requirements: [
      'Original composition',
      'Minimum 1 minute length',
      'Use at least 3 different instruments/sounds'
    ],
    deadline: new Date('2024-12-31'),
    createdAt: serverTimestamp(),
    starsReward: 15
  }
];

export const seedMissions = async () => {
  try {
    for (const mission of sampleMissions) {
      await addDoc(collection(db, 'missions'), mission);
      console.log(`Added mission: ${mission.title}`);
    }
    console.log('Sample missions added successfully!');
  } catch (error) {
    console.error('Error adding sample missions:', error);
  }
};