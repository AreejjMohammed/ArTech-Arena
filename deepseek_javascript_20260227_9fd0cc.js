'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import ArtworkCard from './ArtworkCard';
import Grid from '../ui/Grid';
import Skeleton from '../ui/Skeleton';

export default function GalleryGrid({ artworks, loading, hasMore, onLoadMore }) {
  const observerRef = useRef();
  const lastArtworkRef = useCallback(node => {
    if (loading) return;
    if (observerRef.current) observerRef.current.disconnect();
    
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        onLoadMore();
      }
    });
    
    if (node) observerRef.current.observe(node);
  }, [loading, hasMore, onLoadMore]);

  if (loading && artworks.length === 0) {
    return (
      <Grid>
        {[...Array(6)].map((_, i) => (
          <div key={i} className="aspect-square">
            <Skeleton className="w-full h-full" />
          </div>
        ))}
      </Grid>
    );
  }

  if (artworks.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400">No artworks found</p>
      </div>
    );
  }

  return (
    <>
      <Grid>
        {artworks.map((artwork, index) => (
          <div
            key={artwork.id}
            ref={index === artworks.length - 1 ? lastArtworkRef : null}
          >
            <ArtworkCard artwork={artwork} />
          </div>
        ))}
      </Grid>
      
      {loading && (
        <div className="mt-8">
          <Grid>
            {[...Array(3)].map((_, i) => (
              <div key={i} className="aspect-square">
                <Skeleton className="w-full h-full" />
              </div>
            ))}
          </Grid>
        </div>
      )}
    </>
  );
}