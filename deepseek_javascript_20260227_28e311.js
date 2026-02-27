'use client';

import { useState, useEffect } from 'react';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import GalleryGrid from '@/components/gallery/GalleryGrid';
import Filters from '@/components/gallery/Filters';
import { useFirestore } from '@/hooks/useFirestore';
import { motion } from 'framer-motion';
import { FaPaintBrush } from 'react-icons/fa';

export default function GalleryPage() {
  const [filters, setFilters] = useState({
    type: '',
    school: '',
    mission: '',
    sort: 'newest'
  });

  const [types, setTypes] = useState([]);
  const [schools, setSchools] = useState([]);
  const [missions, setMissions] = useState([]);

  // Build query constraints based on filters
  const getConstraints = () => {
    const constraints = [
      { type: 'where', field: 'status', operator: '==', value: 'approved' }
    ];

    if (filters.type) {
      constraints.push({ type: 'where', field: 'type', operator: '==', value: filters.type });
    }

    if (filters.school) {
      constraints.push({ type: 'where', field: 'school', operator: '==', value: filters.school });
    }

    if (filters.mission) {
      constraints.push({ type: 'where', field: 'missionId', operator: '==', value: filters.mission });
    }

    // Sorting
    const sortMap = {
      'newest': { field: 'createdAt', direction: 'desc' },
      'oldest': { field: 'createdAt', direction: 'asc' },
      'mostLiked': { field: 'likes', direction: 'desc' },
      'mostViewed': { field: 'views', direction: 'desc' }
    };

    const sortConfig = sortMap[filters.sort] || sortMap.newest;
    constraints.push({ type: 'orderBy', field: sortConfig.field, direction: sortConfig.direction });

    return constraints;
  };

  const { data: artworks, loading, hasMore, loadMore } = useFirestore('artworks', getConstraints(), 12);

  // Fetch filter options
  useEffect(() => {
    const fetchFilterOptions = async () => {
      try {
        // Fetch unique art types
        const typesSnapshot = await getDocs(collection(db, 'artworks'));
        const uniqueTypes = [...new Set(typesSnapshot.docs.map(doc => doc.data().type))];
        setTypes(uniqueTypes.filter(Boolean));

        // Fetch unique schools
        const usersSnapshot = await getDocs(collection(db, 'users'));
        const uniqueSchools = [...new Set(usersSnapshot.docs.map(doc => doc.data().school))];
        setSchools(uniqueSchools.filter(Boolean));

        // Fetch missions
        const missionsSnapshot = await getDocs(collection(db, 'missions'));
        setMissions(missionsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error('Error fetching filter options:', error);
      }
    };

    fetchFilterOptions();
  }, []);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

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
            Creative <span className="gradient-text">Universe</span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Explore amazing artworks created by young artists from around the cosmos
          </p>
        </motion.div>

        {/* Filters */}
        <Filters
          onFilterChange={handleFilterChange}
          types={types}
          schools={schools}
          missions={missions}
        />

        {/* Gallery Grid */}
        <GalleryGrid
          artworks={artworks}
          loading={loading}
          hasMore={hasMore}
          onLoadMore={loadMore}
        />

        {!loading && artworks.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <FaPaintBrush className="text-6xl text-cosmos-glow mx-auto mb-4 opacity-50" />
            <p className="text-gray-400">No artworks found. Be the first to submit!</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}