import randomIp from "./randomIp";
import { ImgModels, ImgResult, imgModels } from "./types";
import { generateWithFAL, FALModels, falModels } from "./fal_img";

type GIMGProps = {
  model?: ImgModels;
  prompt?: string;
  amount?: number;
};
const censoredContent = "iiigAooooAKKKKAC".repeat(339);

function convertBlobToBase64(blob: Blob) {
  return new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve(reader.result as string);
    };

    reader.readAsDataURL(blob);
  });
}

// Determine which provider to use based on model
function isFALModel(model: string): model is FALModels {
  return falModels.includes(model as FALModels);
}

// Check if providers are available
function getAvailableProviders() {
  const hfToken = import.meta.env.VITE_HUGGINGFACE_TOKEN;
  const falKey = import.meta.env.VITE_FAL_API_KEY;
  
  return {
    huggingface: hfToken && hfToken !== 'hf_your_token_here',
    fal: !!falKey
  };
}

export async function generate(prompt: string, model: ImgModels) {
  try {
    // Check if this is a FAL-AI model
    if (isFALModel(model)) {
      return await generateWithFAL(prompt, model);
    }
    
    // Otherwise use HuggingFace
    return await generateWithHuggingFace(prompt, model);
  } catch (err) {
    console.error(`Error in generate: ${err}`);
    return {
      model,
      prompt: prompt ?? "",
      img: null,
      censored: false,
      regenerating: false,
    };
  }
}

export async function generateWithHuggingFace(prompt: string, model: ImgModels) {
  try {
    // Check if token is available
    const token = import.meta.env.VITE_HUGGINGFACE_TOKEN;
    if (!token || token === 'hf_your_token_here') {
      console.warn('HuggingFace token not configured properly');
      return {
        model,
        prompt: prompt ?? "",
        img: null,
        censored: false,
        regenerating: false,
      };
    }

    const data = {
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
        "cache-control": "no-cache",
        pragma: "no-cache",
        "x-forwarded-for": randomIp(),
        "x-use-cache": "false",
        "x-wait-for-model": "true",
      },
      body: JSON.stringify({
        inputs: `${prompt}, hd, 8k, detailed, high quality`,
        parameters: {
          width: 1024,
          height: 1024,
          num_inference_steps: 25,
        },
      }),
      method: "POST",
    };
    
    const url = `https://api-inference.huggingface.co/models/${model}`;
    const fetchResult = await fetch(url, data);
    
    if (!fetchResult.ok) {
      console.error(`API request failed: ${fetchResult.status} ${fetchResult.statusText}`);
      return {
        model,
        prompt: prompt ?? "",
        img: null,
        censored: false,
        regenerating: false,
      };
    }
    
    const blob = await fetchResult.blob();

    if (blob.type === "application/json") {
      const errorData = await blob.text();
      console.error('API returned JSON error:', errorData);
      return {
        model,
        prompt: prompt ?? "",
        img: null,
        censored: false,
        regenerating: false,
      };
    }

    const imgRes = URL.createObjectURL(blob);
    const base64 = await convertBlobToBase64(blob);
    const isCensored = base64.includes(censoredContent);
    
    const _res: ImgResult = {
      model,
      prompt: prompt ?? "",
      img: imgRes,
      censored: isCensored,
      regenerating: false,
    } as ImgResult;

    return _res;
  } catch (err) {
    console.error(`Error generate: ${err}`);
    return {
      model,
      prompt: prompt ?? "",
      img: null,
      censored: false,
      regenerating: false,
    };
  }
}

export default async function generateImage(
  props: GIMGProps,
  setResults: React.Dispatch<React.SetStateAction<ImgResult[]>>,
  setResultsLoaded: React.Dispatch<React.SetStateAction<boolean>>
) {
  if (typeof props.prompt != "string") {
    return {
      code: 400,
      data: {
        status: "error",
        message: "Prompt must be a string!",
      },
    };
  }

  if (!props.prompt?.length) {
    return {
      code: 400,
      data: {
        status: "error",
        message: "Prompt is required!",
      },
    };
  }

  if (props.amount && isNaN(props.amount)) {
    return {
      code: 400,
      data: {
        status: "error",
        message: "Amount must be a number.",
      },
    };
  }

  if (props.model && typeof props.model != "string") {
    return {
      code: 400,
      data: {
        status: "error",
        message: "Model must be a string.",
      },
    };
  }

  if (props.model && !imgModels.includes(props.model)) {
    return {
      code: 400,
      data: {
        status: "error",
        message: "Invalid model.",
      },
    };
  }

  // Check if any provider is available
  const providers = getAvailableProviders();
  if (!providers.huggingface && !providers.fal) {
    return {
      code: 401,
      data: {
        status: "error",
        message: "Tidak ada API key yang dikonfigurasi. Silakan tambahkan HuggingFace token atau FAL-AI key ke file .env.",
      },
    };
  }

  const model: string | null = (props.model as string) || null;
  const amountProps: number = props.amount ?? 1;
  const amount: number =
    amountProps < 1 ? 1 : amountProps > 4 ? 4 : amountProps;

  const results: ImgResult[] = [];
  setResultsLoaded(false);

  // Generate images sequentially to avoid overwhelming the API
  for (let i = 0; i < amount; i++) {
    try {
      const usedModel: string =
        model || imgModels[Math.floor(Math.random() * imgModels.length)];
      
      const _res: ImgResult = await generate(
        props.prompt ?? "",
        usedModel as ImgModels
      );
      
      results.push(_res);
      // Update results immediately as each image is generated
      setResults([...results]);
      
      // Add a small delay between requests to be nice to the API
      if (i < amount - 1) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    } catch (err) {
      console.error('Error generating image:', err);
      const errorResult = {
        prompt: props.prompt ?? "",
        model: (model || imgModels[0]) as ImgModels,
        img: null,
        censored: false,
        regenerating: false,
      };
      results.push(errorResult);
      setResults([...results]);
    }
  }

  setResultsLoaded(true);

  return {
    code: 200,
    data: {
      status: "success",
      result: results,
    },
  };
}
