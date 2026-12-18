import { analyzeCropImageTool } from '../tools/visionTool.js';

export async function runCropHealthAgent({
  imagePath,
  imageMimeType,
  cropName,
  symptoms,
  question,
  language,
}) {
  const symptomDescription = symptoms?.length
    ? `${symptoms.join(', ')}. Farmer query: ${question}`
    : question;

  const result = await analyzeCropImageTool({
    imagePath,
    mimeType: imageMimeType,
    cropName,
    symptomDescription,
    language,
  });

  return result;
}
