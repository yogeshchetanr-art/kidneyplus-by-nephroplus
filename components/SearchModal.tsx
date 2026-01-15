
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Page, HealthTab, TrackerTab } from '../types';
import { XIcon, SearchIcon } from './icons';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  setActivePage: (page: Page) => void;
  setActivePageWithTab: (page: Page, tab: HealthTab | TrackerTab) => void;
}

const SEARCHABLE_ITEMS: { name: string; page: Page; tab?: HealthTab | TrackerTab }[] = [
  { name: 'Home', page: Page.Home },
  { name: 'Customer Journey', page: Page.Journey },
  { name: 'Health Tracker', page: Page.Tracker },
  { name: 'Vitals', page: Page.Tracker, tab: 'Vitals' },
  { name: 'Blood Pressure', page: Page.Tracker, tab: 'Vitals' },
  { name: 'Glucose', page: Page.Tracker, tab: 'Vitals' },
  { name: 'Weight', page: Page.Tracker, tab: 'Vitals' },
  { name: 'Diet Plan', page: Page.Tracker, tab: 'Diet' },
  { name: 'Fitness', page: Page.Tracker, tab: 'Fitness' },
  { name: 'Education Hub', page: Page.Education },
  { name: 'Reels', page: Page.Education },
  { name: 'Health Store', page: Page.Store },
  { name: 'Medicines', page: Page.Store },
  { name: 'Lab Tests', page: Page.Store },
  { name: 'Products', page: Page.Store },
  { name: 'Consultation', page: Page.Store },
  { name: 'My Health Profile', page: Page.Symptoms },
  { name: 'Symptoms', page: Page.Symptoms, tab: 'Symptoms' },
  { name: 'Lab Results', page: Page.Symptoms, tab: 'Labs' },
  { name: 'Reports', page: Page.Symptoms, tab: 'Reports' },
  { name: 'Profile', page: Page.Profile },
  { name: 'Health Score', page: Page.HealthScore },
  { name: 'Assessments', page: Page.Assessment },
  { name: 'Dietary Assessment', page: Page.DietaryAssessment },
  { name: 'Physical Assessment', page: Page.PhysicalActivenessAssessment },
  { name: 'Physiotherapy Assessment', page: Page.PhysiotherapyAssessment },
  { name: 'Prescriptions', page: Page.Prescriptions },
  { name: 'Community', page: Page.Community },
];

// FIX: Added variants to resolve framer-motion prop type errors
const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const searchBarVariants = {
  hidden: { y: -50, opacity: 0 },
  visible: { y: 0, opacity: 1 },
};

const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose, setActivePage, setActivePageWithTab }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(() => {
    if (!searchTerm.trim()) {
      return [];
    }
    const lowerCaseSearch = searchTerm.toLowerCase();
    return SEARCHABLE_ITEMS.filter(item =>
      item.name.toLowerCase().includes(lowerCaseSearch)
    ).slice(0, 10); // Limit to 10 results
  }, [searchTerm]);

  const handleResultClick = (item: typeof SEARCHABLE_ITEMS[0]) => {
    if (item.tab) {
      setActivePageWithTab(item.page, item.tab);
    } else {
      setActivePage(item.page);
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          // FIX: Replaced direct props with variants
          {...{
              variants: backdropVariants,
              initial: "hidden",
              animate: "visible",
              exit: "hidden",
              className: "fixed inset-0 bg-black bg-opacity-50 z-[100] flex flex-col",
              onClick: onClose
          } as any}
        >
          <motion.div
            // FIX: Replaced direct props with variants
            {...{
                variants: searchBarVariants,
                initial: "hidden",
                animate: "visible",
                exit: "hidden",
                className: "bg-white p-4 shadow-md w-full",
                onClick: (e: React.MouseEvent) => e.stopPropagation()
            } as any}
          >
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
              <input
                type="text"
                autoFocus
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search for anything in the app..."
                className="w-full pl-10 pr-10 py-2 border-2 border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-gray-900"
              />
              <button onClick={onClose} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-gray-100">
                <XIcon className="w-6 h-6 text-text-secondary" />
              </button>
            </div>
          </motion.div>

          {searchTerm.trim() && (
            <motion.div
              // FIX: Replaced direct props with variants
              {...{
                  variants: backdropVariants,
                  initial: "hidden",
                  animate: "visible",
                  exit: "hidden",
                  className: "bg-white flex-1 overflow-y-auto",
                  onClick: (e: React.MouseEvent) => e.stopPropagation()
              } as any}
            >
              {filteredItems.length > 0 ? (
                <ul className="divide-y">
                  {filteredItems.map(item => (
                    <li key={item.name}>
                      <button
                        onClick={() => handleResultClick(item)}
                        className="w-full text-left px-4 py-3 hover:bg-gray-50 flex justify-between items-center"
                      >
                        <span className="text-gray-900">{item.name}</span>
                        <span className="text-xs text-text-secondary">{item.page}{item.tab ? ` > ${item.tab}` : ''}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="p-4 text-center text-text-secondary">No results found for "{searchTerm}"</p>
              )}
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SearchModal;
