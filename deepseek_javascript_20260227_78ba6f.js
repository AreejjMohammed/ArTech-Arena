'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCloudUploadAlt, FaFile, FaTimes, FaCheckCircle } from 'react-icons/fa';

export default function FileUpload({ onFileSelect, accept = 'image/*,video/*,audio/*', maxSize = 10 * 1024 * 1024 }) {
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    if (rejectedFiles.length > 0) {
      const error = rejectedFiles[0].errors[0];
      if (error.code === 'file-too-large') {
        setError(`File too large. Max size: ${maxSize / 1024 / 1024}MB`);
      } else if (error.code === 'file-invalid-type') {
        setError('Invalid file type');
      }
      return;
    }

    const selectedFile = acceptedFiles[0];
    setFile(selectedFile);
    onFileSelect(selectedFile);
    setError('');
  }, [maxSize, onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: accept.split(',').reduce((acc, type) => ({ ...acc, [type]: [] }), {}),
    maxSize,
    multiple: false
  });

  const removeFile = () => {
    setFile(null);
    onFileSelect(null);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`
          relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
          transition-all duration-300
          ${isDragActive ? 'border-cosmos-glow bg-cosmos-glow/10' : 'border-cosmos-glow/30 hover:border-cosmos-glow'}
          ${file ? 'bg-cosmos-glow/5' : ''}
        `}
      >
        <input {...getInputProps()} />
        
        <AnimatePresence mode="wait">
          {!file ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <FaCloudUploadAlt className="text-5xl mx-auto mb-4 text-cosmos-glow" />
              <p className="text-lg mb-2">
                {isDragActive ? 'Drop your file here' : 'Drag & drop your artwork here'}
              </p>
              <p className="text-sm text-gray-400">
                or click to browse
              </p>
              <p className="text-xs text-gray-500 mt-2">
                Max size: {maxSize / 1024 / 1024}MB
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="file"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center justify-between p-4 bg-cosmos-light/30 rounded-lg"
            >
              <div className="flex items-center gap-3">
                <FaFile className="text-cosmos-glow text-xl" />
                <div className="text-left">
                  <p className="font-medium truncate max-w-[200px]">{file.name}</p>
                  <p className="text-xs text-gray-400">{formatFileSize(file.size)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <FaCheckCircle className="text-green-400" />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile();
                  }}
                  className="p-1 hover:bg-red-500/20 rounded-full transition"
                >
                  <FaTimes className="text-red-400" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      {error && (
        <p className="mt-2 text-sm text-red-400">{error}</p>
      )}
    </div>
  );
}