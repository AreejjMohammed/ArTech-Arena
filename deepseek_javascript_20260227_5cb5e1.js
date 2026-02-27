'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaFilter, FaTimes } from 'react-icons/fa';

export default function Filters({ onFilterChange, types = [], schools = [], missions = [] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [filters, setFilters] = useState({
    type: '',
    school: '',
    mission: '',
    sort: 'newest'
  });

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'mostLiked', label: 'Most Liked' },
    { value: 'mostViewed', label: 'Most Viewed' }
  ];

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const clearFilters = () => {
    const resetFilters = {
      type: '',
      school: '',
      mission: '',
      sort: 'newest'
    };
    setFilters(resetFilters);
    onFilterChange(resetFilters);
  };

  return (
    <div className="relative mb-8">
      {/* Mobile Filter Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden w-full glass-card p-4 flex items-center justify-between"
      >
        <span className="flex items-center gap-2">
          <FaFilter className="text-cosmos-glow" />
          Filters & Sort
        </span>
        <span>{isOpen ? <FaTimes /> : <FaFilter />}</span>
      </button>

      {/* Filter Panel */}
      <AnimatePresence>
        <motion.div
          initial={false}
          animate={isOpen ? 'open' : 'closed'}
          variants={{
            open: { height: 'auto', opacity: 1 },
            closed: { height: 0, opacity: 0 }
          }}
          className="md:hidden overflow-hidden"
        >
          <div className="pt-4 space-y-4">
            {/* Filter Content - Mobile */}
            <FilterContent
              filters={filters}
              types={types}
              schools={schools}
              missions={missions}
              sortOptions={sortOptions}
              onFilterChange={handleFilterChange}
              onClear={clearFilters}
            />
          </div>
        </motion.div>

        {/* Desktop Filters */}
        <div className="hidden md:block">
          <FilterContent
            filters={filters}
            types={types}
            schools={schools}
            missions={missions}
            sortOptions={sortOptions}
            onFilterChange={handleFilterChange}
            onClear={clearFilters}
          />
        </div>
      </AnimatePresence>
    </div>
  );
}

function FilterContent({ filters, types, schools, missions, sortOptions, onFilterChange, onClear }) {
  return (
    <div className="glass-card p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold flex items-center gap-2">
          <FaFilter className="text-cosmos-glow" />
          Filter Gallery
        </h3>
        <button
          onClick={onClear}
          className="text-sm text-gray-400 hover:text-white transition flex items-center gap-1"
        >
          <FaTimes size={12} />
          Clear all
        </button>
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        {/* Type Filter */}
        <div>
          <label className="block text-sm text-gray-400 mb-2">Art Type</label>
          <select
            value={filters.type}
            onChange={(e) => onFilterChange('type', e.target.value)}
            className="w-full bg-cosmos-dark border border-cosmos-glow/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cosmos-glow"
          >
            <option value="">All Types</option>
            {types.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        {/* School Filter */}
        <div>
          <label className="block text-sm text-gray-400 mb-2">School</label>
          <select
            value={filters.school}
            onChange={(e) => onFilterChange('school', e.target.value)}
            className="w-full bg-cosmos-dark border border-cosmos-glow/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cosmos-glow"
          >
            <option value="">All Schools</option>
            {schools.map(school => (
              <option key={school} value={school}>{school}</option>
            ))}
          </select>
        </div>

        {/* Mission Filter */}
        <div>
          <label className="block text-sm text-gray-400 mb-2">Mission</label>
          <select
            value={filters.mission}
            onChange={(e) => onFilterChange('mission', e.target.value)}
            className="w-full bg-cosmos-dark border border-cosmos-glow/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cosmos-glow"
          >
            <option value="">All Missions</option>
            {missions.map(mission => (
              <option key={mission.id} value={mission.id}>{mission.title}</option>
            ))}
          </select>
        </div>

        {/* Sort Options */}
        <div>
          <label className="block text-sm text-gray-400 mb-2">Sort By</label>
          <select
            value={filters.sort}
            onChange={(e) => onFilterChange('sort', e.target.value)}
            className="w-full bg-cosmos-dark border border-cosmos-glow/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cosmos-glow"
          >
            {sortOptions.map(option => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}