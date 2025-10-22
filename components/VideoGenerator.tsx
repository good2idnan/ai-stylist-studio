import React, { useState, useEffect, useRef } from 'react';
import { generateVideo } from '../services/geminiService';
import type { AspectRatio } from '../types';
import Button from './common/Button';
import FileUpload from './common/FileUpload';
import LoadingSpinner from './common/LoadingSpinner';

// Fix: The global declaration for `window.aistudio` has been removed as it was causing a type conflict.
// The necessary type definitions are already available in the execution environment.

const LOADING_MESSAGES = [
    "Warming up the video studio...",
    "Storyboarding your scene...",
    "Rendering the frames...",
    "Adding the final touches...",
    "Almost ready...",
];

const VideoGenerator: React.FC = () => {
  const [apiKeySelected, setApiKeySelected] = useState(false);
  const [checkingApiKey, setCheckingApiKey] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [error, setError] = useState<string | null>(null);
  const messageIntervalRef = useRef<number | null>(null);

  const checkApiKey = async () => {
    setCheckingApiKey(true);
    if (window.aistudio && await window.aistudio.hasSelectedApiKey()) {
      setApiKeySelected(true);
    }
    setCheckingApiKey(false);
  };

  useEffect(() => {
    checkApiKey();
  }, []);

  useEffect(() => {
    if (loading) {
      messageIntervalRef.current = window.setInterval(() => {
        setLoadingMessage(prev => {
          const currentIndex = LOADING_MESSAGES.indexOf(prev);
          const nextIndex = (currentIndex + 1) % LOADING_MESSAGES.length;
          return LOADING_MESSAGES[nextIndex];
        });
      }, 3000);
    } else {
      if (messageIntervalRef.current) {
        clearInterval(messageIntervalRef.current);
      }
      setLoadingMessage(LOADING_MESSAGES[0]);
    }

    return () => {
      if (messageIntervalRef.current) {
        clearInterval(messageIntervalRef.current);
      }
    };
  }, [loading]);

  const handleSelectKey = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      // Assume success after opening dialog to avoid race conditions
      setApiKeySelected(true);
    }
  };

  const handleGenerate = async () => {
    if (!selectedFile || !prompt) {
      setError('Please select a file and provide a prompt.');
      return;
    }
    setLoading(true);
    setError(null);
    setVideoUrl(null);

    try {
      const result = await generateVideo(selectedFile, prompt, aspectRatio);
      setVideoUrl(result);
    } catch (err: any) {
      let errorMessage = 'Failed to generate the video. Please try again.';
      if (err.message && err.message.includes("Requested entity was not found.")) {
          errorMessage = "Your API Key is invalid. Please select a valid key.";
          setApiKeySelected(false);
      }
      setError(errorMessage);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (checkingApiKey) {
    return <div className="p-8 text-center"><LoadingSpinner /></div>;
  }

  if (!apiKeySelected) {
    return (
      <div className="p-6 md:p-8 max-w-2xl mx-auto text-center bg-white rounded-xl shadow-lg">
          <h2 className="text-2xl font-bold text-gray-800">API Key Required for Video Generation</h2>
          <p className="text-gray-600 mt-4">
              To use the Veo video generation feature, you need to select an API key. This will open a dialog to choose your key.
              For more information on billing, please visit <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">Google AI billing documentation</a>.
          </p>
          <div className="mt-6">
              <Button onClick={handleSelectKey}>Select API Key</Button>
          </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-800">AI Video Generator</h2>
        <p className="text-gray-600 mt-2">Turn a single photo into a dynamic video with a text prompt.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start bg-white p-8 rounded-xl shadow-lg">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">1. Upload a starting image</label>
            <FileUpload selectedFile={selectedFile} onFileSelect={setSelectedFile} />
          </div>
          <div>
            <label htmlFor="video-prompt" className="block text-sm font-medium text-gray-700 mb-1">2. Describe the video scene</label>
            <textarea
              id="video-prompt"
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., 'A cinematic shot of a car driving through a neon-lit city at night'"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">3. Select Aspect Ratio</label>
            <div className="flex space-x-4">
              {(['16:9', '9:16'] as AspectRatio[]).map(ratio => (
                <label key={ratio} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="aspectRatio"
                    value={ratio}
                    checked={aspectRatio === ratio}
                    onChange={() => setAspectRatio(ratio)}
                    className="form-radio h-4 w-4 text-indigo-600"
                  />
                  <span className="text-gray-700">{ratio} ({ratio === '16:9' ? 'Landscape' : 'Portrait'})</span>
                </label>
              ))}
            </div>
          </div>
          <Button onClick={handleGenerate} disabled={loading || !selectedFile || !prompt}>
            {loading ? <LoadingSpinner /> : 'Generate Video'}
          </Button>
          {error && <p className="text-red-500 mt-2">{error}</p>}
        </div>

        <div className="mt-6 lg:mt-0">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Your Generated Video</h3>
          <div className="aspect-video w-full border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 flex items-center justify-center">
            {loading ? (
              <div className="text-center">
                <LoadingSpinner />
                <p className="mt-4 text-gray-600">{loadingMessage}</p>
                <p className="text-sm text-gray-500 mt-1">(Video generation can take a few minutes)</p>
              </div>
            ) : videoUrl ? (
              <video src={videoUrl} controls autoPlay loop className="w-full h-full rounded-md" />
            ) : (
              <p className="text-gray-500">Your generated video will appear here.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoGenerator;