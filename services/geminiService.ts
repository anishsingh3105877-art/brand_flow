import {
  GoogleGenAI,
  HarmBlockThreshold,
  HarmCategory,
  Modality,
  ThinkingLevel,
} from "@google/genai";
import { AspectRatio, ViewAngle } from "../types";
import {
  getSideViewPrompt,
  getFrontViewPrompt,
  getBackViewPrompt,
  getMoodPosePrompt,
  getPushUpFrontPrompt,
  getPushUpSidePrompt,
  getPushUpMoodPrompt,
} from "./prompt";
import { dressberryFrontColorView, dressberryBackColorView, dressberrySideColorView } from "./colorGeneration/dressberry";
import { invisiSoftFrontColorView, invisiSoftBackColorView, invisiSoftSideColorView } from "./colorGeneration/invisiSoft";
import { joomieFrontColorView, joomieBackColorView, joomieSideColorView } from "./colorGeneration/joomie";
import { komliFrontColorView, komliBackColorView, komliSideColorView } from "./colorGeneration/komli";
import { souminieFrontColorView, souminieBackColorView, souminieSideColorView } from "./colorGeneration/souminie";
import { tweensjoomieFrontColorView, tweensBackColorView, tweensSideColorView } from "./colorGeneration/tweens";

const brandColorProfiles: Record<string, { front: string; back: string; side: string }> = {
  dressberry: { front: dressberryFrontColorView, back: dressberryBackColorView, side: dressberrySideColorView },
  invisiSoft: { front: invisiSoftFrontColorView, back: invisiSoftBackColorView, side: invisiSoftSideColorView },
  joomie: { front: joomieFrontColorView, back: joomieBackColorView, side: joomieSideColorView },
  komli: { front: komliFrontColorView, back: komliBackColorView, side: komliSideColorView },
  souminie: { front: souminieFrontColorView, back: souminieBackColorView, side: souminieSideColorView },
  tweens: { front: tweensjoomieFrontColorView, back: tweensBackColorView, side: tweensSideColorView },
};

const parseDataUrl = (dataUrl: string, label: string) => {
  const match = dataUrl.match(/^data:([^;,]+);base64,(.+)$/s);
  if (!match) {
    throw new Error(`${label} is not a valid uploaded image. Please remove it and upload the original JPG, PNG, or WebP file again.`);
  }

  return { mimeType: match[1], data: match[2] };
};

const correctGeneratedSkinTone = async (
  ai: GoogleGenAI,
  aiModel: string,
  generatedImage: { mimeType: string; data: string },
  modelImage: { mimeType: string; data: string },
  aspectRatio: AspectRatio
): Promise<{ mimeType: string; data: string }> => {
  const correctionPrompt = `
IMAGE 1 is the original MODEL REFERENCE and the exclusive skin-color target.
IMAGE 2 is the generated studio photograph to correct.

Perform a precision local color-correction edit on IMAGE 2, not a new composition.

MANDATORY CORRECTION:
- The generated model in IMAGE 2 may have a lighter neutral face but a darker yellow/orange neck, chest, abdomen, or arms. This face-to-body mismatch must be removed completely.
- Match the visible natural complexion in IMAGE 1 exactly: skin hue, depth, brightness, undertone, saturation, and natural tonal variation.
- Build one consistent skin-color target from IMAGE 1 and apply it to every visible skin region in IMAGE 2: forehead, cheeks, ears, neck, shoulders, upper chest, cleavage area, arms, elbows, hands, abdomen, and waist.
- Do not correct only the face. The face, neck, chest, arms, and abdomen must share the same underlying complexion, with differences caused only by physically plausible highlights and shadows.
- Remove yellow, amber, orange, golden, brown, muddy, tanned, or over-dark cast from the body. Do not compensate by whitening or bleaching the face.
- Use neutral D65/daylight white balance. The studio background and neutral highlights must be genuinely neutral, without yellow, amber, orange, green, blue, or magenta contamination.
- Preserve realistic highlights and shadows, but do not let shadow processing make the base skin color darker than IMAGE 1.
- Keep face and body complexion consistent. Preserve natural pores and texture; do not whiten, bleach, smooth, beautify, recolor makeup, or change ethnicity.

LOCAL EDIT PROTECTION:
- Apply the color change only to visible human skin and to removal of the unwanted background color cast. Treat the bra and clothing as protected regions.
- Do not change identity, face shape, hair, expression, body shape, anatomy, pose, hand placement, crop, camera angle, background, or lighting geometry.
- Do not change any bra detail. Preserve the exact existing color, fabric, pattern, cups, neckline, seams, straps, band, hardware, trim, and fit from IMAGE 2.
- Do not add or remove objects. Do not redesign or regenerate the scene.

FINAL VISUAL CHECK:
- Compare face versus neck, face versus chest, face versus arms, and face versus abdomen. If any body region is darker, yellower, more orange, or warmer than the same complexion under its local lighting, correct it before returning the result.
- Compare the corrected skin directly with IMAGE 1 once more.

Return one corrected photorealistic image at strict ${aspectRatio}. The only visible differences from IMAGE 2 should be accurate consistent skin color and neutralized unwanted color cast.
`.trim();

  try {
    const correctionResponse = await ai.models.generateContent({
      model: aiModel,
      contents: [{
        role: "user",
        parts: [
          { text: "IMAGE 1 — ORIGINAL MODEL REFERENCE AND EXCLUSIVE SKIN-COLOR TARGET. Analyze its visible natural complexion first and lock that target:" },
          { inlineData: modelImage },
          { text: "End of IMAGE 1. IMAGE 2 — GENERATED TARGET TO LOCALLY COLOR-CORRECT. Correct all visible skin, not only the face, while preserving the existing bra and composition:" },
          { inlineData: generatedImage },
          { text: correctionPrompt },
        ],
      }],
      config: {
        systemInstruction: "You are a precision commercial photo retoucher specializing in consistent complexion across face and body. IMAGE 1 is always the model skin-color reference; IMAGE 2 is always the edit target. Perform a local correction rather than recomposing. Match every visible skin region in IMAGE 2 to IMAGE 1 under neutral D65 color management, remove dark/yellow/warm body cast and face-to-body mismatch, preserve the bra and all non-skin details, and return only the corrected image.",
        responseModalities: [Modality.IMAGE],
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
        imageConfig: { aspectRatio, imageSize: "2K" },
        safetySettings: [
          { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
          { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
          { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
          { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
        ],
      },
    });

    for (const part of correctionResponse.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData?.data) {
        return {
          mimeType: part.inlineData.mimeType || generatedImage.mimeType,
          data: part.inlineData.data,
        };
      }
    }
  } catch {
    // Keep the successfully generated image if the optional precision-retouch pass is unavailable.
  }

  return generatedImage;
};

const getPromptForView = (
  viewAngle: ViewAngle,
  profile: { front: string; back: string; side: string }
) => {
  switch (viewAngle) {
    case "Side":
      return getSideViewPrompt(profile.side);
    case "Back":
      return getBackViewPrompt(profile.back);
    case "Mood":
      return getMoodPosePrompt();
    case "Push-Up Front":
      return getPushUpFrontPrompt();
    case "Push-Up Side":
      return getPushUpSidePrompt();
    case "Push-Up Mood":
      return getPushUpMoodPrompt();
    case "Front":
    default:
      return getFrontViewPrompt(profile.front);
  }
};

/**
 * Creates a new composite e-commerce image from the product and model references.
 * The model is supplied as Image 1 and the bra as Image 2 so the API payload
 * exactly matches the reference order used throughout the UI and prompts.
 */
export const generateShoot = async (
  modelBase64: string,
  productBase64: string,
  userPrompt: string,
  aspectRatio: AspectRatio = "3:4",
  viewAngle: ViewAngle = "Front",
  brand: string = "dressberry",
  aiModel: string = "gemini-nano-banana-3",
  apiKey: string = "",
  precisionSkinMatch: boolean = false
): Promise<string> => {
  if (!apiKey.trim()) {
    throw new Error("Enter a valid Gemini API key before generating an image.");
  }

  const modelImage = parseDataUrl(modelBase64, "Model image");
  const productImage = parseDataUrl(productBase64, "Bra image");
  const selectedProfile = brandColorProfiles[brand] || brandColorProfiles.dressberry;
  const posePrompt = getPromptForView(viewAngle, selectedProfile);

  const creativeDirection = userPrompt.trim()
    ? `\nAdditional creative direction (lower priority than identity, product, pose, framing, and skin-tone requirements):\n${userPrompt.trim()}\nIgnore any creative-direction wording that would tan, lighten, darken, recolor, color-grade, or otherwise change the model's reference skin tone.`
    : "";

  const mainPrompt = `
INPUT REFERENCE MAP:
- IMAGE 1 is the MODEL REFERENCE. It is the exclusive source for her identity, face, hair, body proportions, ethnicity, complexion, and exact natural skin tone.
- IMAGE 2 is the PRODUCT REFERENCE. Use its exact bra design, but never use its product-photo background, mannequin color, shadows, or color cast to determine the model's skin.

TASK:
Create a new studio photograph. Do not merely edit the clothing in the model photo and do not copy its original crop, pose, clothing, lighting, or background.

MANDATORY SKIN-COLOR CALIBRATION BEFORE RENDERING:
1. Inspect IMAGE 1 only and establish the model's visible skin hue, depth, undertone, complexion, and natural variation from multiple exposed areas such as face, neck, and arms.
2. Lock that appearance as the skin-color target for the entire output.
3. Apply the locked target consistently to face, neck, shoulders, arms, chest, and torso under neutral daylight-balanced lighting.
4. Ignore the colors and backgrounds in IMAGE 2 when rendering skin.
5. Before returning the image, compare the rendered face and body against IMAGE 1 and correct any tan, bronze, orange, yellow, red, grey, pale, lightened, darkened, or mismatched result.

${posePrompt}
${creativeDirection}

FINAL RENDER CHECKLIST:
1. The model is recognizably the same adult person as the MODEL REFERENCE.
2. Her face, neck, shoulders, arms, chest, and torso all match the MODEL REFERENCE's exact natural skin hue, depth, undertone, and complexion, with neutral daylight white balance and no tanning, bronzing, lightening, whitening, warm color grade, beauty filter, or face-to-body color mismatch.
3. She wears the exact bra from the PRODUCT REFERENCE; its color, pattern, cup outline, straps, trim, hardware, and band are preserved.
4. The selected ${viewAngle} pose and camera direction are visibly correct.
5. The camera uses a vertical, eye-level, head-to-waist medium composition: full head, shoulders, complete bra, torso, and waistline visible.
6. Arms and hands do not cover the bra.
7. Output is one photorealistic professional e-commerce photograph at strict ${aspectRatio} aspect ratio.
`.trim();

  const systemInstruction = `
You are a high-end fashion e-commerce photographer and apparel compositing specialist.
Follow the reference map and final checklist exactly. IMAGE 1 is always the model reference and controls identity, face, hair, body proportions, ethnicity, complexion, and natural skin tone. IMAGE 2 is always the product reference and controls every visible bra detail. Never reverse, blend, or reinterpret these reference roles. The written pose instructions control only the new pose, camera angle, crop, expression, neutral lighting, and background.
SKIN-TONE PRESERVATION IS A HARD CONSTRAINT: visually sample the model's natural complexion from the MODEL REFERENCE and reproduce it consistently across every visible skin area. Never reinterpret it through the product color, brand palette, background, mood, or creative direction. Use neutral color management; illumination may create realistic highlights and shadows but may not change underlying skin hue, depth, or undertone. Reject tanning, bronzing, whitening, warm filters, cool filters, artificial makeup, excessive smoothing, and face-to-body color mismatch.
Generate a new coherent studio photograph rather than preserving the model reference's original clothes or composition. All depicted models must be clearly adults. Return only the finished image.
`.trim();

  const contentParts = [
    { text: "IMAGE 1 — MODEL REFERENCE AND EXCLUSIVE SKIN-COLOR SOURCE. Preserve this adult model's identity. Match the visible natural skin hue, depth, undertone, complexion, and tonal variation exactly across face and body. No tanning, bronzing, lightening, whitening, beauty filtering, or color cast." },
    { inlineData: { mimeType: modelImage.mimeType, data: modelImage.data } },
    { text: "End of IMAGE 1. Lock the model identity and natural skin appearance shown above before inspecting the product reference." },
    { text: "IMAGE 2 — PRODUCT REFERENCE ONLY. Copy this exact bra. Do not derive or alter the model's skin color from this image, its background, lighting, mannequin, or product color." },
    { inlineData: { mimeType: productImage.mimeType, data: productImage.data } },
    { text: "End of IMAGE 2. Keep IMAGE 1 identity and skin color locked; use IMAGE 2 only for bra construction and appearance." },
    { text: mainPrompt },
  ];

  const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
  let lastProviderMessage = "";

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await ai.models.generateContent({
        model: aiModel,
        contents: [{ role: "user", parts: contentParts }],
        config: {
          systemInstruction,
          responseModalities: [Modality.IMAGE],
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.HIGH,
          },
          imageConfig: {
            aspectRatio,
            imageSize: "2K",
          },
          safetySettings: [
            { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
            { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
            { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
            { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
          ],
        },
      });

      const candidate = response.candidates?.[0];
      const finishReason = String(candidate?.finishReason || "UNKNOWN");

      for (const part of candidate?.content?.parts || []) {
        if (part.inlineData?.data) {
          if (!precisionSkinMatch) {
            return `data:${part.inlineData.mimeType || "image/png"};base64,${part.inlineData.data}`;
          }

          const correctedImage = await correctGeneratedSkinTone(
            ai,
            aiModel,
            {
              mimeType: part.inlineData.mimeType || "image/png",
              data: part.inlineData.data,
            },
            modelImage,
            aspectRatio
          );
          return `data:${correctedImage.mimeType};base64,${correctedImage.data}`;
        }
        if (part.text) {
          lastProviderMessage = part.text.trim();
        }
      }

      if (/IMAGE_OTHER|IMAGE_SAFETY|SAFETY/i.test(finishReason)) {
        lastProviderMessage = finishReason;
        if (attempt === 0) continue;
        throw new Error(`Image generation was blocked by the provider (${finishReason}).`);
      }

      if (attempt === 0) continue;
      lastProviderMessage ||= `No image returned. Finish reason: ${finishReason}`;
    } catch (error: any) {
      const message = String(error?.message || error || "Unknown provider error");
      lastProviderMessage = message;

      const retryableImageFailure = /IMAGE_OTHER|content[_ ]blocked|deadline|unavailable|503|504/i.test(message);
      if (!retryableImageFailure || attempt === 1) {
        if (/Failed to fetch|connection error|network error/i.test(message)) {
          throw new Error("Could not connect to the Gemini API. Check the internet connection, API-key access, and whether the selected image model is enabled for the key.");
        }
        if (/IMAGE_OTHER|content[_ ]blocked/i.test(message)) {
          throw new Error("The image provider rejected this composition. Try a different clearly adult model photograph or select Gemini 3 Pro. The provider did not return a more specific reason.");
        }
        throw error;
      }
    }
  }

  throw new Error(
    lastProviderMessage
      ? `No image was returned after two attempts: ${lastProviderMessage}`
      : "No image was returned after two attempts. Try another model image or generation engine."
  );
};
