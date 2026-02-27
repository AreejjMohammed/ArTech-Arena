'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/useAuth';
import Grid from '@/components/ui/Grid';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import ArtworkCard from '@/components/gallery/ArtworkCard';
import { FaUser, FaStar, FaRocket, FaMedal, FaPalette, FaTrophy } from 'react-icons/fa';

export default function ProfilePage() {
  const { user, userData, loading } = useAuth();
  const router = useRouter();
  const [artworks, setArtworks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    approved: 0,
    pending: 0,
    likes: 0
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      fetchUserArtworks();
    }
  }, [user]);

  const fetchUserArtworks = async () => {
    try {
      const q = query(collection(db, 'artworks'), where('studentId', '==', user.uid));
      const querySnapshot = await getDocs(q);
      const userArtworks = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      setArtworks(userArtworks);

      // Calculate stats
      const approved = userArtworks.filter(a => a.status === 'approved').length;
      const pending = userArtworks.filter(a => a.status === 'pending').length;
      const totalLikes = userArtworks.reduce((sum, a) => sum + (a.likes || 0), 0);

      setStats({
        total: userArtworks.length,
        approved,
        pending,
        likes: totalLikes
      });
    } catch (error) {
      console.error('Error fetching artworks:', error);
    }
  };

  const getLevelIcon = (level) => {
    const icons = {
      'Explorer': '🌟',
      'Creator': '✨',
      'Innovator': '💫',
      'Leader': '👑'
    };
    return icons[level] || '🌟';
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
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-8 mb-8"
        >
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            {/* Avatar */}
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-gradient-to-r from-cosmos-glow to-purple-600 flex items-center justify-center">
                <FaUser className="text-4xl text-white" />
              </div>
              <div className="absolute -bottom-2 -right-2 bg-cosmos-dark rounded-full p-1">
                <FaStar className="text-yellow-400" />
              </div>
            </div>

            {/* User Info */}
            <div className="flex-grow">
              <div className="flex flex-col md:flex-row md:items-center gap-4 mb-2">
                <h1 className="text-3xl font-bold">{userData?.name || user?.displayName}</h1>
                <Badge variant="star" className="text-sm">
                  {getLevelIcon(userData?.level)} {userData?.level || 'Explorer'} • {userData?.stars || 1} Star
                </Badge>
              </div>
              <p className="text-gray-400 mb-4">{user?.email}</p>
              
              {/* School & Grade */}
              {(userData?.school || userData?.grade) && (
                <p className="text-sm text-gray-300">
                  {userData?.school} {userData?.grade && `• Grade ${userData.grade}`}
                </p>
              )}
            </div>

            {/* Quick Stats */}
            <div className="flex gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-cosmos-glow">{stats.total}</div>
                <div className="text-xs text-gray-400">Artworks</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-400">{stats.approved}</div>
                <div className="text-xs text-gray-400">Approved</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-400">{stats.likes}</div>
                <div className="text-xs text-gray-400">Likes</div>
              </div>
            </div>
          </div>

          {/* Badges */}
          {userData?.badges?.length > 0 && (
            <div className="mt-6 pt-6 border-t border-cosmos-glow/20">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <FaMedal className="text-yellow-400" />
                Achievements
              </h3>
              <div className="flex flex-wrap gap-2">
                {userData.badges.map((badge, index) => (
                  <Badge key={index} variant="star" className="text-xs">
                    {badge}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        {/* User's Artworks */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <FaPalette className="text-cosmos-glow" />
            My Creations
          </h2>

          {artworks.length > 0 ? (
            <Grid cols={3}>
              {artworks.map(artwork => (
                <ArtworkCard key={artwork.id} artwork={artwork} />
              ))}
            </Grid>
          ) : (
            <div className="text-center py-12 glass-card">
              <FaRocket className="text-5xl text-cosmos-glow mx-auto mb-4 opacity-50" />
              <p className="text-gray-400 mb-4">You haven't launched any artworks yet</p>
              <button
                onClick={() => router.push('/submit')}
                className="text-cosmos-glow hover:underline"
              >
                Launch your first creation →
              </button>
            </div>
          )}
        </motion.div>

        {/* Missions Participated */}
        {artworks.some(a => a.missionId) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-12"
          >
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <FaTrophy className="text-cosmos-glow" />
              Missions Participated
            </h2>
            <div className="grid md:grid-cols-3 gap-4">
              {Array.from(new Set(artworks.filter(a => a.missionId).map(a => a.missionId))).map(missionId => (
                <Card key={missionId} className="p-4">
                  <h3 className="font-semibold">Mission #{missionId.slice(0, 8)}</h3>
                  <p className="text-sm text-gray-400 mt-2">
                    {artworks.filter(a => a.missionId === missionId).length} artworks submitted
                  </p>
                </Card>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}