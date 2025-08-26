export type CompletionModel = {
  model_name: string;
  type: string;
  reported_type: string;
  description: string;
  cover_img_url: string;
  tags: string[];
};

export type Message = {
  role: "system" | "user" | "assistant";
  content: string;
};

const _imgModels = [
  // HuggingFace models
  "stabilityai/stable-diffusion-2-1",
  "runwayml/stable-diffusion-v1-5",
  "prompthero/openjourney",
  "wavymulder/Analog-Diffusion",
  "nitrosocke/Arcane-Diffusion",
  "22h/vintedois-diffusion-v0-1",
  "dallinmackay/Van-Gogh-diffusion",
  "prompthero/midjourney-v4-diffusion",
  // FAL-AI models (newer, faster)
  "fal-ai/flux/schnell",
  "fal-ai/flux/dev",
  "fal-ai/stable-diffusion-v3-medium",
  "fal-ai/aura-flow",
] as const;

export const imgModels = [..._imgModels] as string[];
export type ImgModels = (typeof _imgModels)[number];
export type ImgResult = {
  prompt: string;
  model: ImgModels;
  img: string | null;
  censored: boolean;
  regenerating: boolean;
};
