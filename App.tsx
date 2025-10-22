
import React, { useState } from 'react';
import { Tab } from './types';
import VirtualStylist from './components/VirtualStylist';
import ImageEditor from './components/ImageEditor';
import VideoGenerator from './components/VideoGenerator';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.Stylist);

  const renderContent = () => {
    switch (activeTab) {
      case Tab.Stylist:
        return <VirtualStylist />;
      case Tab.Editor:
        return <ImageEditor />;
      case Tab.Video:
        return <VideoGenerator />;
      default:
        return null;
    }
  };

  const TabButton = ({ tab, label }: { tab: Tab; label: string }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
        activeTab === tab
          ? 'bg-indigo-600 text-white shadow'
          : 'text-gray-600 hover:bg-gray-200'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-4 flex flex-col sm:flex-row justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">
            Virtual Stylist & Creator Suite
          </h1>
          <nav className="mt-4 sm:mt-0 flex space-x-2 bg-gray-100 p-1 rounded-lg">
            <TabButton tab={Tab.Stylist} label="Virtual Stylist" />
            <TabButton tab={Tab.Editor} label="Image Editor" />
            <TabButton tab={Tab.Video} label="Video Generator" />
          </nav>
        </div>
      </header>
      <main>
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
