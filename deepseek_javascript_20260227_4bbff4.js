'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaHeart, FaEye, FaStar } from 'react-icons/fa';
import Card from '../ui/Card';
import Badge from '../ui/Badge';

export default function ArtworkCard({ artwork }) {
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(artwork.likes || 0);

  const handleLike = (e) => {
    e.preventDefault();
    setLiked(!liked);
    setLikes(prev => liked ? prev - 1 : prev + 1);
  };

  const getTypeColor = (type) => {
    const colors = {
      'Digital Art': 'bg-blue-600/20 text-blue-400',
      'Animation': 'bg-purple-600/20 text-purple-400',
      'Music': 'bg-green-600/20 text-green-400'
    };
    return colors[type] || 'bg-gray-600/20 text-gray-400';
  };

  return (
    <Link href={`/gallery/${artwork.id}`}>
      <Card className="group relative">
        <div className="relative aspect-square overflow-hidden">
          <Image
            src={artwork.imageUrl || '/placeholder.svg'}
            alt={artwork.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          
          {/* Overlay with actions */}
          <div className="absolute inset-0 bg-gradient-to-t from-cosmos-dark via-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <div className="flex justify-between items-center">
                <div className="flex space-x-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getTypeColor(artwork.type)}`}>
                    {artwork.type}
                  </span>
                  {artwork.status === 'approved' && (
                    <Badge variant="approved">Approved</Badge>
                  )}
                </div>
                <motion.button
                  whileTap={{ scale: 1.2 }}
                  onClick={handleLike}
                  className={`p-2 rounded-full ${liked ? 'text-red-500' : 'text-white'} bg-black/50 backdrop-blur-sm`}
                >
                  <FaHeart />
                </motion.button>
              </div>
            </div>
          </div>

          {/* Star Level Indicator */}
          {artwork.stars > 0 && (
            <div className="absolute top-2 right-2 flex items-center space-x-1 bg-black/50 backdrop-blur-sm px-2 py-1 rounded-full">
              <FaStar className="text-yellow-400" />
              <span className="text-xs font-semibold">{artwork.stars}</span>
            </div>
          )}
        </div>

        <div className="p-4">
          <h3 className="font-semibold text-lg mb-1 group-hover:text-cosmos-glow transition">
            {artwork.title}
          </h3>
          <p className="text-sm text-gray-400 mb-2">by {artwork.studentName}</p>
          <p className="text-xs text-gray-500">{artwork.school}</p>
          
          <div className="flex items-center justify-between mt-3 text-sm text-gray-400">
            <div className="flex items-center space-x-2">
              <FaEye className="text-cosmos-glow" />
              <span>{artwork.views || 0}</span>
            </div>
            <div className="flex items-center space-x-2">
              <FaHeart className={liked ? 'text-red-500' : ''} />
              <span>{likes}</span>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}