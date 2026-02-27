export const formatDate = (timestamp) => {
  if (!timestamp) return 'N/A';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const calculateLevel = (stars) => {
  if (stars >= 20) return 'Leader';
  if (stars >= 10) return 'Innovator';
  if (stars >= 5) return 'Creator';
  return 'Explorer';
};

export const getFileType = (mimeType) => {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'audio';
  return 'other';
};

export const truncateText = (text, length = 100) => {
  if (!text || text.length <= length) return text;
  return text.substr(0, length) + '...';
};

export const generateId = () => {
  return Math.random().toString(36).substr(2, 9);
};