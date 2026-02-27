'use client';

import { useState, useEffect } from 'react';
import { collection, query, where, orderBy, limit, getDocs, startAfter } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export function useFirestore(collectionName, constraints = [], pageSize = 10) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [lastDoc, setLastDoc] = useState(null);

  const fetchData = async (reset = false) => {
    try {
      setLoading(true);
      
      let q = collection(db, collectionName);
      
      // Apply constraints
      constraints.forEach(constraint => {
        if (constraint.type === 'where') {
          q = query(q, where(constraint.field, constraint.operator, constraint.value));
        } else if (constraint.type === 'orderBy') {
          q = query(q, orderBy(constraint.field, constraint.direction));
        }
      });

      // Add pagination
      q = query(q, limit(pageSize));
      
      if (!reset && lastDoc) {
        q = query(q, startAfter(lastDoc));
      }

      const querySnapshot = await getDocs(q);
      const newData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      setHasMore(querySnapshot.docs.length === pageSize);
      setLastDoc(querySnapshot.docs[querySnapshot.docs.length - 1]);

      if (reset) {
        setData(newData);
      } else {
        setData(prev => [...prev, ...newData]);
      }

      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadMore = () => {
    if (hasMore && !loading) {
      fetchData();
    }
  };

  const refresh = () => {
    setLastDoc(null);
    fetchData(true);
  };

  useEffect(() => {
    fetchData(true);
  }, [JSON.stringify(constraints)]);

  return { data, loading, error, hasMore, loadMore, refresh };
}