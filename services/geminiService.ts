
import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import type { AspectRatio } from '../types';

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = (error) => reject(error);
  });
};

const OUTFIT_CATEGORIES = ['Casual', 'Business', 'Night Out'];

export const generateOutfits = async (imageFile: File, itemDescription: string): Promise<string[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  const base64Image = await fileToBase64(imageFile);

  const imagePart = {
    inlineData: {
      data: base64Image,
      mimeType: imageFile.type,
    },
  };

  const generationPromises = OUTFIT_CATEGORIES.map(category => {
    const textPart = {
      text: `Create a visually appealing flat-lay image of a complete '${category}' outfit. The central piece is this ${itemDescription}. All other items should complement it perfectly in color and style. The background must be a clean, solid neutral color.`,
    };
    return ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [imagePart, textPart] },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });
  });

  const responses = await Promise.all(generationPromises);

  return responses.map(response => {
    const part = response.candidates?.[0]?.content?.parts?.[0];
    if (part?.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
    throw new Error('Failed to generate outfit image.');
  });
};

export const editImage = async (imageFile: File, prompt: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  const base64Image = await fileToBase64(imageFile);

  const imagePart = {
    inlineData: {
      data: base64Image,
      mimeType: imageFile.type,
    },
  };
  const textPart = { text: prompt };

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts: [imagePart, textPart] },
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  const part = response.candidates?.[0]?.content?.parts?.[0];
  if (part?.inlineData) {
    return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
  }
  throw new Error('Failed to edit image.');
};

export const generateVideo = async (imageFile: File, prompt: string, aspectRatio: AspectRatio): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  const base64Image = await fileToBase64(imageFile);

  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: prompt,
    image: {
      imageBytes: base64Image,
      mimeType: imageFile.type,
    },
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: aspectRatio,
    }
  });

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) {
    throw new Error('Video generation failed or returned no link.');
  }

  const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  if (!videoResponse.ok) {
    throw new Error('Failed to download the generated video.');
  }
  const videoBlob = await videoResponse.blob();
  return URL.createObjectURL(videoBlob);
};