'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Card from '@/components/ui/Card';
import Grid from '@/components/ui/Grid';
import Button from '@/components/ui/Button';
import { FaRocket, FaCalendar, FaUsers, FaPalette } from 'react-icons/fa';
import { formatDistanceToNow } from 'date-fns';

export default function MissionsPage() {
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMissions();
  }, []);

  const fetchMissions = async () => {
    try {
      const q = query(collection(db, 'missions'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const missionsData = await Promise.all(
        querySnapshot.docs.map(async (doc) => {
          const mission = { id: doc.id, ...doc.data() };
          
          // Count artworks for this mission
          const artworksQuery = query(collection(db, 'artworks'), where('missionId', '==', doc.id));
          const artworksSnapshot = await getDocs(artworksQuery);
          mission.artworkCount = artworksSnapshot.size;
          
          return mission;
        })
      );
      setMissions(missionsData);
    } catch (error) {
      console.error('Error fetching missions:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cosmos-glow"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12 px-4">
      <div className="container mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Cosmic <span className="gradient-text">Missions</span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Embark on creative missions and showcase your talent to the universe
          </p>
        </motion.div>

        {/* Missions Grid */}
        <Grid cols={2}>
          {missions.map((mission, index) => (
            <motion.div
              key={mission.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link href={`/missions/${mission.id}`}>
                <Card className="h-full group">
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <h2 className="text-2xl font-bold group-hover:text-cosmos-glow transition">
                        {mission.title}
                      </h2>
                      <span className="star-badge text-sm">
                        {mission.difficulty || 'Intermediate'}
                      </span>
                    </div>

                    <p className="text-gray-400 mb-6 line-clamp-3">
                      {mission.description}
                    </p>

                    <div className="space-y-3 mb-6">
                      <div className="flex items-center gap-3 text-sm">
                        <FaCalendar className="text-cosmos-glow" />
                        <span className="text-gray-300">
                          {mission.deadline ? (
                            <>Due {formatDistanceToNow(new Date(mission.deadline), { addSuffix: true })}</>
                          ) : (
                            'No deadline'
                          )}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <FaUsers className="text-cosmos-glow" />
                        <span className="text-gray-300">{mission.artworkCount || 0} participants</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <FaPalette className="text-cosmos-glow" />
                        <span className="text-gray-300">{mission.type || 'All types'}</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center">
                      <div className="flex -space-x-2">
                        {/* Placeholder for participant avatars */}
                        {[...Array(3)].map((_, i) => (
                          <div
                            key={i}
                            className="w-8 h-8 rounded-full bg-cosmos-glow/30 border-2 border-cosmos-dark"
                          />
                        ))}
                      </div>
                      <Button variant="ghost" size="sm" icon={<FaRocket />}>
                        View Mission
                      </Button>
                    </div>
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </Grid>

        {missions.length === 0 && (
          <div className="text-center py-12">
            <FaRocket className="text-6xl text-cosmos-glow mx-auto mb-4 opacity-50" />
            <p className="text-gray-400">No active missions at the moment. Check back soon!</p>
          </div>
        )}
      </div>
    </div>
  );
}