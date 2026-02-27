'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { collection, query, where, getDocs, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { ref, deleteObject } from 'firebase/storage';
import { db, storage } from '@/lib/firebase';
import { useAuth } from '@/hooks/useAuth';
import Grid from '@/components/ui/Grid';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { 
  FaRocket, FaUsers, FaPalette, FaSchool, FaCheck, FaTimes, 
  FaDownload, FaTrash, FaEye, FaStar, FaChartBar 
} from 'react-icons/fa';
import Papa from 'papaparse';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const { user, userRole, loading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('pending');
  const [pendingArtworks, setPendingArtworks] = useState([]);
  const [allArtworks, setAllArtworks] = useState([]);
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({
    totalArtworks: 0,
    totalStudents: 0,
    totalSchools: 0,
    totalMissions: 0,
    pendingApprovals: 0
  });

  useEffect(() => {
    if (!loading && (!user || userRole !== 'admin')) {
      router.push('/');
    }
  }, [user, userRole, loading, router]);

  useEffect(() => {
    if (userRole === 'admin') {
      fetchData();
    }
  }, [userRole]);

  const fetchData = async () => {
    try {
      // Fetch all artworks
      const artworksSnapshot = await getDocs(collection(db, 'artworks'));
      const artworks = artworksSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setAllArtworks(artworks);
      setPendingArtworks(artworks.filter(a => a.status === 'pending'));

      // Fetch all users (students)
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const users = usersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setStudents(users.filter(u => u.role === 'student'));

      // Fetch missions count
      const missionsSnapshot = await getDocs(collection(db, 'missions'));
      
      // Calculate stats
      const schools = new Set(users.map(u => u.school).filter(Boolean));
      
      setStats({
        totalArtworks: artworks.length,
        totalStudents: users.filter(u => u.role === 'student').length,
        totalSchools: schools.size,
        totalMissions: missionsSnapshot.size,
        pendingApprovals: artworks.filter(a => a.status === 'pending').length
      });
    } catch (error) {
      console.error('Error fetching admin data:', error);
      toast.error('Failed to load dashboard data');
    }
  };

  const handleApprove = async (artworkId) => {
    try {
      await updateDoc(doc(db, 'artworks', artworkId), {
        status: 'approved',
        approvedAt: new Date().toISOString()
      });
      
      // Update local state
      setPendingArtworks(prev => prev.filter(a => a.id !== artworkId));
      setAllArtworks(prev => prev.map(a => 
        a.id === artworkId ? { ...a, status: 'approved' } : a
      ));
      
      toast.success('Artwork approved!');
    } catch (error) {
      console.error('Error approving artwork:', error);
      toast.error('Failed to approve artwork');
    }
  };

  const handleReject = async (artworkId) => {
    try {
      await updateDoc(doc(db, 'artworks', artworkId), {
        status: 'rejected',
        rejectedAt: new Date().toISOString()
      });
      
      setPendingArtworks(prev => prev.filter(a => a.id !== artworkId));
      setAllArtworks(prev => prev.map(a => 
        a.id === artworkId ? { ...a, status: 'rejected' } : a
      ));
      
      toast.success('Artwork rejected');
    } catch (error) {
      console.error('Error rejecting artwork:', error);
      toast.error('Failed to reject artwork');
    }
  };

  const handleDelete = async (artwork) => {
    if (!confirm('Are you sure you want to delete this artwork? This action cannot be undone.')) {
      return;
    }

    try {
      // Delete from Storage if exists
      if (artwork.imageUrl) {
        const imageRef = ref(storage, artwork.imageUrl);
        await deleteObject(imageRef).catch(() => {}); // Ignore if file doesn't exist
      }

      // Delete from Firestore
      await deleteDoc(doc(db, 'artworks', artwork.id));
      
      // Update state
      setAllArtworks(prev => prev.filter(a => a.id !== artwork.id));
      setPendingArtworks(prev => prev.filter(a => a.id !== artwork.id));
      
      toast.success('Artwork deleted');
    } catch (error) {
      console.error('Error deleting artwork:', error);
      toast.error('Failed to delete artwork');
    }
  };

  const exportToCSV = () => {
    const exportData = allArtworks.map(artwork => ({
      Title: artwork.title,
      Student: artwork.studentName,
      School: artwork.school,
      Grade: artwork.grade,
      Type: artwork.type,
      Status: artwork.status,
      'Submission Date': artwork.createdAt ? new Date(artwork.createdAt.toDate()).toLocaleDateString() : 'N/A',
      Likes: artwork.likes || 0,
      Views: artwork.views || 0,
      'Mission ID': artwork.missionId || 'N/A'
    }));

    const csv = Papa.unparse(exportData);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `artech-arena-export-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    toast.success('Data exported successfully');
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
          className="flex justify-between items-center mb-8"
        >
          <div>
            <h1 className="text-4xl font-bold mb-2">
              Mission <span className="gradient-text">Control</span>
            </h1>
            <p className="text-gray-400">Manage the creative universe</p>
          </div>
          <Button
            variant="primary"
            onClick={exportToCSV}
            icon={<FaDownload />}
          >
            Export Data
          </Button>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid md:grid-cols-5 gap-4 mb-8"
        >
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Artworks</p>
                <p className="text-2xl font-bold">{stats.totalArtworks}</p>
              </div>
              <FaPalette className="text-3xl text-cosmos-glow opacity-50" />
            </div>
          </Card>
          
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Students</p>
                <p className="text-2xl font-bold">{stats.totalStudents}</p>
              </div>
              <FaUsers className="text-3xl text-cosmos-glow opacity-50" />
            </div>
          </Card>
          
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Schools</p>
                <p className="text-2xl font-bold">{stats.totalSchools}</p>
              </div>
              <FaSchool className="text-3xl text-cosmos-glow opacity-50" />
            </div>
          </Card>
          
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Missions</p>
                <p className="text-2xl font-bold">{stats.totalMissions}</p>
              </div>
              <FaRocket className="text-3xl text-cosmos-glow opacity-50" />
            </div>
          </Card>
          
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Pending</p>
                <p className="text-2xl font-bold text-yellow-400">{stats.pendingApprovals}</p>
              </div>
              <FaStar className="text-3xl text-yellow-400 opacity-50" />
            </div>
          </Card>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <div className="flex space-x-4 border-b border-cosmos-glow/20">
            <button
              onClick={() => setActiveTab('pending')}
              className={`px-4 py-2 font-medium transition-colors relative ${
                activeTab === 'pending' ? 'text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              Pending Approval
              {activeTab === 'pending' && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-cosmos-glow"
                />
              )}
            </button>
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 font-medium transition-colors relative ${
                activeTab === 'all' ? 'text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              All Artworks
            </button>
            <button
              onClick={() => setActiveTab('students')}
              className={`px-4 py-2 font-medium transition-colors relative ${
                activeTab === 'students' ? 'text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              Students
            </button>
          </div>
        </motion.div>

        {/* Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          {activeTab === 'pending' && (
            <div className="space-y-4">
              {pendingArtworks.length === 0 ? (
                <p className="text-center text-gray-400 py-8">No pending approvals</p>
              ) : (
                pendingArtworks.map(artwork => (
                  <Card key={artwork.id} className="p-4">
                    <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                      <div className="flex-grow">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">{artwork.title}</h3>
                          <Badge variant="pending">Pending</Badge>
                        </div>
                        <p className="text-sm text-gray-400 mb-2">
                          by {artwork.studentName} • {artwork.school} • Grade {artwork.grade}
                        </p>
                        <p className="text-sm text-gray-300 mb-2">{artwork.description}</p>
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span>Type: {artwork.type}</span>
                          <span>Submitted: {artwork.createdAt?.toDate?.().toLocaleDateString() || 'N/A'}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleApprove(artwork.id)}
                          icon={<FaCheck />}
                        >
                          Approve
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleReject(artwork.id)}
                          icon={<FaTimes />}
                        >
                          Reject
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => window.open(artwork.imageUrl, '_blank')}
                          icon={<FaEye />}
                        >
                          View
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          )}

          {activeTab === 'all' && (
            <div className="space-y-4">
              {allArtworks.map(artwork => (
                <Card key={artwork.id} className="p-4">
                  <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                    <div className="flex-grow">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">{artwork.title}</h3>
                        <Badge variant={artwork.status}>{artwork.status}</Badge>
                      </div>
                      <p className="text-sm text-gray-400 mb-2">
                        by {artwork.studentName} • {artwork.school} • Grade {artwork.grade}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>Type: {artwork.type}</span>
                        <span>Likes: {artwork.likes || 0}</span>
                        <span>Views: {artwork.views || 0}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => window.open(artwork.imageUrl, '_blank')}
                        icon={<FaEye />}
                      >
                        View
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDelete(artwork)}
                        icon={<FaTrash />}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {activeTab === 'students' && (
            <div className="space-y-4">
              {students.map(student => (
                <Card key={student.id} className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg mb-1">{student.name}</h3>
                      <p className="text-sm text-gray-400 mb-2">{student.email}</p>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>School: {student.school || 'Not specified'}</span>
                        <span>Grade: {student.grade || 'Not specified'}</span>
                        <Badge variant="star">{student.level || 'Explorer'}</Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-400">Artworks: {
                        allArtworks.filter(a => a.studentId === student.id).length
                      }</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}