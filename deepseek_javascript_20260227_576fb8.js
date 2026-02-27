'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { collection, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '@/lib/firebase';
import { useAuth } from '@/hooks/useAuth';
import Button from '../ui/Button';
import FileUpload from './FileUpload';
import { FaRocket, FaSpinner } from 'react-icons/fa';
import toast from 'react-hot-toast';

export default function SubmitArtworkForm() {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [missions, setMissions] = useState([]);
  const [file, setFile] = useState(null);
  const { register, handleSubmit, formState: { errors } } = useForm();

  useEffect(() => {
    fetchMissions();
  }, []);

  const fetchMissions = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'missions'));
      const missionsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setMissions(missionsData);
    } catch (error) {
      console.error('Error fetching missions:', error);
    }
  };

  const onSubmit = async (data) => {
    if (!user) {
      toast.error('Please login to submit artwork');
      router.push('/login');
      return;
    }

    if (!file) {
      toast.error('Please select a file to upload');
      return;
    }

    setLoading(true);
    const toastId = toast.loading('Uploading your artwork to the cosmos...');

    try {
      // Upload file to Storage
      const fileRef = ref(storage, `artworks/${user.uid}/${Date.now()}_${file.name}`);
      await uploadBytes(fileRef, file);
      const fileUrl = await getDownloadURL(fileRef);

      // Save metadata to Firestore
      const artworkData = {
        title: data.title,
        description: data.description,
        type: data.type,
        school: data.school,
        grade: data.grade,
        missionId: data.missionId || null,
        studentId: user.uid,
        studentName: user.displayName,
        studentEmail: user.email,
        imageUrl: fileUrl,
        fileType: file.type,
        fileName: file.name,
        fileSize: file.size,
        status: 'pending',
        likes: 0,
        views: 0,
        stars: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      const docRef = await addDoc(collection(db, 'artworks'), artworkData);
      
      // Update user stats
      // You would update the user's artwork count here

      toast.success('Artwork launched successfully!', { id: toastId });
      router.push('/profile');
    } catch (error) {
      console.error('Error submitting artwork:', error);
      toast.error('Failed to launch artwork. Please try again.', { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto"
    >
      <div className="glass-card p-8">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <FaRocket className="text-cosmos-glow" />
          Launch Your Creation
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium mb-2">Artwork Title *</label>
            <input
              type="text"
              {...register('title', { required: 'Title is required' })}
              className="w-full bg-cosmos-dark border border-cosmos-glow/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-cosmos-glow"
              placeholder="Enter artwork title"
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-400">{errors.title.message}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <textarea
              {...register('description')}
              rows="4"
              className="w-full bg-cosmos-dark border border-cosmos-glow/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-cosmos-glow"
              placeholder="Tell us about your artwork..."
            />
          </div>

          {/* Art Type */}
          <div>
            <label className="block text-sm font-medium mb-2">Art Type *</label>
            <select
              {...register('type', { required: 'Please select art type' })}
              className="w-full bg-cosmos-dark border border-cosmos-glow/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-cosmos-glow"
            >
              <option value="">Select type</option>
              <option value="Digital Art">Digital Art</option>
              <option value="Animation">Animation</option>
              <option value="Music">Music</option>
            </select>
            {errors.type && (
              <p className="mt-1 text-sm text-red-400">{errors.type.message}</p>
            )}
          </div>

          {/* School & Grade */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">School *</label>
              <input
                type="text"
                {...register('school', { required: 'School is required' })}
                className="w-full bg-cosmos-dark border border-cosmos-glow/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-cosmos-glow"
                placeholder="Your school name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Grade *</label>
              <input
                type="text"
                {...register('grade', { required: 'Grade is required' })}
                className="w-full bg-cosmos-dark border border-cosmos-glow/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-cosmos-glow"
                placeholder="e.g., Grade 5"
              />
            </div>
          </div>

          {/* Mission Selection */}
          <div>
            <label className="block text-sm font-medium mb-2">Mission (Optional)</label>
            <select
              {...register('missionId')}
              className="w-full bg-cosmos-dark border border-cosmos-glow/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-cosmos-glow"
            >
              <option value="">Select a mission</option>
              {missions.map(mission => (
                <option key={mission.id} value={mission.id}>
                  {mission.title}
                </option>
              ))}
            </select>
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium mb-2">Upload Artwork *</label>
            <FileUpload onFileSelect={setFile} />
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            disabled={loading}
            icon={loading ? <FaSpinner className="animate-spin" /> : <FaRocket />}
          >
            {loading ? 'Launching...' : 'Launch into Cosmos'}
          </Button>
        </form>
      </div>
    </motion.div>
  );
}