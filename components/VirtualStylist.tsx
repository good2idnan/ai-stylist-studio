import React, { useState } from 'react';
import { generateOutfits } from '../services/geminiService';
import type { Outfit } from '../types';
import Button from './common/Button';
import FileUpload from './common/FileUpload';
import LoadingSpinner from './common/LoadingSpinner';

const VirtualStylist: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [itemDescription, setItemDescription] = useState('');
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!selectedFile || !itemDescription) {
      setError('Please select a file and provide a description.');
      return;
    }
    setLoading(true);
    setError(null);
    setOutfits([]);

    try {
      const generatedImages = await generateOutfits(selectedFile, itemDescription);
      const newOutfits: Outfit[] = [
        { category: 'Casual', image: generatedImages[0] },
        { category: 'Business', image: generatedImages[1] },
        { category: 'Night Out', image: generatedImages[2] },
      ];
      setOutfits(newOutfits);
    } catch (err) {
      setError('Failed to generate outfits. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-800">AI Virtual Stylist</h2>
        <p className="text-gray-600 mt-2">Upload a photo of a clothing item and get three complete outfit ideas.</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        {/* Left Column: Controls */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-lg space-y-6">
          <h3 className="text-xl font-semibold text-gray-800 border-b pb-3">Create Your Look</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">1. Upload Item</label>
              <FileUpload selectedFile={selectedFile} onFileSelect={setSelectedFile} />
            </div>
            <div>
              <label htmlFor="item-description" className="block text-sm font-medium text-gray-700 mb-2">2. Describe Item</label>
              <input
                id="item-description"
                type="text"
                value={itemDescription}
                onChange={(e) => setItemDescription(e.target.value)}
                placeholder="e.g., 'patterned red skirt'"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
          <Button onClick={handleGenerate} disabled={loading || !selectedFile || !itemDescription} className="w-full !py-3">
            {loading ? <LoadingSpinner /> : 'Generate Outfits'}
          </Button>
          {error && <p className="text-red-500 text-sm text-center mt-2">{error}</p>}
        </div>
        
        {/* Right Column: Results */}
        <div className="lg:col-span-3">
           <div className="bg-white p-6 rounded-xl shadow-lg min-h-[400px]">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center">Your Outfit Suggestions</h3>
                {loading ? (
                    <div className="flex flex-col justify-center items-center h-96">
                        <LoadingSpinner />
                        <p className="mt-4 text-gray-600">Styling your outfits...</p>
                    </div>
                ) : outfits.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {outfits.map((outfit) => (
                            <div key={outfit.category} className="border rounded-lg overflow-hidden shadow-md bg-gray-50 transition-transform hover:scale-105">
                            <img src={outfit.image} alt={`${outfit.category} outfit`} className="w-full h-auto object-cover aspect-square" />
                            <div className="p-3 text-center">
                                <p className="font-semibold text-gray-800">{outfit.category}</p>
                            </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-96 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                        <p className="text-gray-500 px-4 text-center">Your generated outfits will appear here.</p>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default VirtualStylist;