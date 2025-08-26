import { ImgResult, ImgModels } from "./types";

type FALImageRequest = {
  prompt: string;
  image_size?: "square_hd" | "square" | "portrait_4_3" | "portrait_16_9" | "landscape_4_3" | "landscape_16_9";
  num_inference_steps?: number;
  guidance_scale?: number;
  num_images?: number;
  enable_safety_checker?: boolean;
};

type FALImageResponse = {
  images: Array<{
    url: string;
    width: number;
    height: number;
    content_type: string;
  }>;
  timings: {
    inference: number;
  };
  seed: number;
  has_nsfw_concepts: boolean[];
  prompt: string;
};

// FAL-AI models available for text-to-image
const falModels = [
  "fal-ai/flux/schnell", // Fast generation
  "fal-ai/flux/dev", // High quality
  "fal-ai/stable-diffusion-v3-medium", // Stable Diffusion 3
  "fal-ai/aura-flow", // Artistic style
] as const;

export type FALModels = (typeof falModels)[number];

export async function generateWithFAL(
  prompt: string, 
  model: FALModels = "fal-ai/flux/schnell"
): Promise<ImgResult> {
  try {
    const apiKey = import.meta.env.VITE_FAL_API_KEY;
    if (!apiKey) {
      console.warn('FAL-AI API key not configured');
      return {
        model: model as ImgModels,
        prompt: prompt ?? "",
        img: null,
        censored: false,
        regenerating: false,
      };
    }

    const requestBody: FALImageRequest = {
      prompt: `${prompt}, high quality, detailed, 8k`,
      image_size: "square_hd",
      num_inference_steps: 28,
      guidance_scale: 3.5,
      num_images: 1,
      enable_safety_checker: true,
    };

    const response = await fetch(`https://fal.run/${model}`, {
      method: 'POST',
      headers: {
        'Authorization': `Key ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`FAL-AI API request failed: ${response.status} ${response.statusText}`, errorText);
      return {
        model: model as ImgModels,
        prompt: prompt ?? "",
        img: null,
        censored: false,
        regenerating: false,
      };
    }

    const data: FALImageResponse = await response.json();
    
    if (!data.images || data.images.length === 0) {
      console.error('No images returned from FAL-AI');
      return {
        model: model as ImgModels,
        prompt: prompt ?? "",
        img: null,
        censored: false,
        regenerating: false,
      };
    }

    const imageUrl = data.images[0].url;
    const isCensored = data.has_nsfw_concepts && data.has_nsfw_concepts[0];
    
    return {
      model: model as ImgModels,
      prompt: prompt ?? "",
      img: imageUrl,
      censored: isCensored,
      regenerating: false,
    };
    
  } catch (err) {
    console.error(`Error generating with FAL-AI: ${err}`);
    return {
      model: model as ImgModels,
      prompt: prompt ?? "",
      img: null,
      censored: false,
      regenerating: false,
    };
  }
}

export { falModels };