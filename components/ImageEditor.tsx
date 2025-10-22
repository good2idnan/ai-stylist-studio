
import React, { useState } from 'react';
import { editImage } from '../services/geminiService';
import Button from './common/Button';
import FileUpload from './common/FileUpload';
import LoadingSpinner from './common/LoadingSpinner';

const ImageEditor: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState('');
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setOriginalImage(URL.createObjectURL(file));
    setEditedImage(null);
  };

  const handleEdit = async () => {
    if (!selectedFile || !prompt) {
      setError('Please select a file and provide an edit prompt.');
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const result = await editImage(selectedFile, prompt);
      setEditedImage(result);
    } catch (err) {
      setError('Failed to edit the image. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-800">AI Image Editor</h2>
        <p className="text-gray-600 mt-2">Upload a photo and describe the changes you want to make.</p>
      </div>
      
      <div className="bg-white p-8 rounded-xl shadow-lg space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">1. Upload your image</label>
              <FileUpload selectedFile={selectedFile} onFileSelect={handleFileSelect} />
            </div>
            <div>
              <label htmlFor="edit-prompt" className="block text-sm font-medium text-gray-700 mb-1">2. Describe your edit</label>
              <input
                id="edit-prompt"
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., 'Add a retro filter' or 'make the sky blue'"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <Button onClick={handleEdit} disabled={loading || !selectedFile || !prompt}>
              {loading ? <LoadingSpinner /> : 'Apply Edit'}
            </Button>
          </div>
          <div className="relative">
             {loading && (
              <div className="absolute inset-0 bg-white bg-opacity-75 flex flex-col justify-center items-center rounded-lg z-10">
                <LoadingSpinner />
                <p className="mt-2 text-gray-600">Applying your edits...</p>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <h3 className="text-center font-semibold mb-2 text-gray-700">Original</h3>
                <div className="aspect-square border rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                  {originalImage ? <img src={originalImage} alt="Original" className="w-full h-full object-cover" /> : <p className="text-gray-400">Upload an image</p>}
                </div>
              </div>
              <div>
                <h3 className="text-center font-semibold mb-2 text-gray-700">Edited</h3>
                <div className="aspect-square border rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                  {editedImage ? <img src={editedImage} alt="Edited" className="w-full h-full object-cover" /> : <p className="text-gray-400">Your result</p>}
                </div>
              </div>
            </div>
          </div>
        </div>
        {error && <p className="text-red-500 text-center">{error}</p>}
      </div>
    </div>
  );
};

export default ImageEditor;
