
import React from 'react';
import NetworkRackIcon from './icons/NetworkRackIcon';

const Toolbar: React.FC = () => {
  return (
    <div 
      className="px-6 py-3 flex items-center justify-start sticky top-0 z-50 
                 bg-gradient-to-r from-primary-blue-light to-blue-600 
                 dark:from-primary-blue-dark-header dark:to-blue-800 
                 shadow-lg dark:shadow-xl 
                 border-b border-blue-700/30 dark:border-blue-900/40"
    >
      <NetworkRackIcon className="w-7 h-7 mr-3 text-white drop-shadow-sm" />
      <h1 className="text-2xl font-bold text-white tracking-tight drop-shadow-sm">
        Network Cabinet Planner
      </h1>
    </div>
  );
};

export default Toolbar;
