
import React from 'react';
import { useCabinet } from '../hooks/useCabinetStore'; // For theme access

interface StartupModalProps {
  onLoadDesign: () => void;
  onStartNew: () => void;
}

const StartupModal: React.FC<StartupModalProps> = ({ onLoadDesign, onStartNew }) => {
  const { theme } = useCabinet(); // Access theme for consistent styling

  return (
    <div 
        className="fixed inset-0 bg-black/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center z-[1000] p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="startup-modal-title"
        aria-describedby="startup-modal-description"
    >
      <div 
        className={`bg-slate-100 dark:bg-slate-800 p-6 sm:p-8 rounded-xl shadow-2xl w-full max-w-md border border-slate-300 dark:border-slate-700`}
      >
        <h2 id="startup-modal-title" className="text-2xl font-semibold text-slate-800 dark:text-slate-100 mb-3 text-center">
          Welcome!
        </h2>
        <p id="startup-modal-description" className="text-sm text-slate-600 dark:text-slate-300 mb-6 text-center">
          Would you like to load an existing rack design or start fresh?
        </p>
        <div className="space-y-3.5">
          <button
            onClick={onLoadDesign}
            className="w-full py-3 px-4 bg-sky-500 hover:bg-sky-600 dark:bg-sky-600 dark:hover:bg-sky-500 text-white rounded-lg text-sm font-medium transition-colors duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-800 shadow-md hover:shadow-lg"
            aria-label="Load an existing rack design from a file"
          >
            Load Existing Design
          </button>
          <button
            onClick={onStartNew}
            className="w-full py-3 px-4 bg-slate-300 hover:bg-slate-400 dark:bg-slate-600 dark:hover:bg-slate-500 text-slate-700 dark:text-slate-200 rounded-lg text-sm font-medium transition-colors duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-800 shadow-md hover:shadow-lg"
            aria-label="Start a new, empty rack design"
          >
            Start New Design
          </button>
        </div>
      </div>
    </div>
  );
};

export default StartupModal;
