
import React from 'react';
import { Page } from '../types';
import { HomeIcon, JourneyIcon, TrackerIcon, EducationIcon, StoreIcon } from './icons';

interface BottomNavProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
}

const NavItem: React.FC<{
  page: Page;
  activePage: Page;
  setActivePage: (page: Page) => void;
  Icon: React.ElementType;
}> = ({ page, activePage, setActivePage, Icon }) => {
  const isActive = activePage === page;

  return (
    <button
      onClick={() => setActivePage(page)}
      className="flex-1 flex items-center justify-center h-full group"
      aria-current={isActive ? 'page' : undefined}
    >
      <div
        className={`flex flex-col items-center justify-center space-y-1 py-1 px-4 rounded-lg transition-all duration-200 ${
          isActive
            ? 'bg-primary-lighter'
            : ''
        }`}
      >
        <Icon className={`w-6 h-6 transition-colors ${isActive ? 'text-accent' : 'text-text-secondary group-hover:text-primary'}`} />
        <span className={`text-xs font-medium transition-colors ${isActive ? 'text-primary' : 'text-text-secondary group-hover:text-primary'}`}>{page}</span>
      </div>
    </button>
  );
};

const BottomNav: React.FC<BottomNavProps> = ({ activePage, setActivePage }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white shadow-[0_-2px_10px_rgba(0,0,0,0.05)] h-20 flex justify-around items-center z-50 px-2">
      <NavItem page={Page.Home} activePage={activePage} setActivePage={setActivePage} Icon={HomeIcon} />
      <NavItem page={Page.Journey} activePage={activePage} setActivePage={setActivePage} Icon={JourneyIcon} />
      <NavItem page={Page.Tracker} activePage={activePage} setActivePage={setActivePage} Icon={TrackerIcon} />
      <NavItem page={Page.Education} activePage={activePage} setActivePage={setActivePage} Icon={EducationIcon} />
      <NavItem page={Page.Store} activePage={activePage} setActivePage={setActivePage} Icon={StoreIcon} />
    </nav>
  );
};

export default BottomNav;