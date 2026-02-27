'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/useAuth';
import Grid from '@/components/ui/Grid';
import Button from '@/components/ui/Button';
import ArtworkCard from '@/components/gallery/ArtworkCard';
import { FaRocket, FaCalendar, FaUsers, FaPalette, FaArrowLeft } from 'react-icons/fa';
import { format } from 'date-fns';

export default function MissionDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [mission, setMission] = useState(null);
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMissionData();
  }, [id]);

  const fetchMissionData = async () => {
    try {
      // Fetch mission details
      const missionDoc = await getDoc(doc(db, 'missions', id));
      if (missionDoc.exists()) {
        setMission({ id: missionDoc.id, ...missionDoc.data() });
      }

      // Fetch artworks for this mission
      const artworksQuery = query(
        collection(db, 'artworks'), 
        where('missionId', '==', id),
        where('status', '==', 'approved')
      );
      const artworksSnapshot = await getDocs(artworksQuery);
      const artworksData = artworksSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setArtworks(artworksData);
    } catch (error) {
      console.error('Error fetching mission:', error);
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

  if (!mission) {
    return (
      <div className="min-h-screen pt-24 text-center">
        <p className="text-gray-400">Mission not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12 px-4">
      <div className="container mx-auto">
        {/* Back Button */}
        <Link href="/missions">
          <Button variant="ghost" size="sm" icon={<FaArrowLeft />} className="mb-6">
            Back to Missions
          </Button>
        </Link>

        {/* Mission Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-8 mb-8"
        >
          <div className="flex flex-col md:flex-row justify-between items-start gap-6">
            <div>
              <h1 className="text-4xl font-bold mb-4">{mission.title}</h1>
              <p className="text-xl text-gray-300 mb-6">{mission.description}</p>
              
              <div className="flex flex-wrap gap-6">
                <div className="flex items-center gap-2">
                  <FaCalendar className="text-cosmos-glow" />
                  <span className="text-gray-300">
                    {mission.deadline ? (
                      <>Deadline: {format(new Date(mission.deadline), 'MMMM d, yyyy')}</>
                    ) : (
                      'No deadline'
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <FaUsers className="text-cosmos-glow" />
                  <span className="text-gray-300">{artworks.length} Participants</span>
                </div>
                <div className="flex items-center gap-2">
                  <FaPalette className="text-cosmos-glow" />
                  <span className="text-gray-300">{mission.type || 'All art types'}</span>
                </div>
              </div>
            </div>

            {user && (
              <Link href="/submit">
                <Button variant="primary" size="lg" icon={<FaRocket />}>
                  Join Mission
                </Button>
              </Link>
            )}
          </div>

          {/* Mission Requirements */}
          {mission.requirements && (
            <div className="mt-6 pt-6 border-t border-cosmos-glow/20">
              <h3 className="font-semibold mb-3">Mission Requirements</h3>
              <ul className="list-disc list-inside text-gray-400 space-y-1">
                {mission.requirements.map((req, index) => (
                  <li key={index}>{req}</li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>

        {/* Mission Artworks */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-2xl font-bold mb-6">Mission Gallery</h2>
          
          {artworks.length > 0 ? (
            <Grid cols={3}>
              {artworks.map(artwork => (
                <ArtworkCard key={artwork.id} artwork={artwork} />
              ))}
            </Grid>
          ) : (
            <div className="text-center py-12 glass-card">
              <FaRocket className="text-5xl text-cosmos-glow mx-auto mb-4 opacity-50" />
              <p className="text-gray-400 mb-4">No artworks submitted for this mission yet</p>
              {user && (
                <Link href="/submit">
                  <Button variant="primary" size="lg">
                    Be the First to Submit
                  </Button>
                </Link>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}