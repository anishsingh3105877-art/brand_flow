const MODEL_MATCH_AND_FRAMING = `
MODEL IDENTITY, SKIN-TONE LOCK, AND FRAMING - HIGHEST PRIORITY:
- IMAGE 1 is always the MODEL REFERENCE. IMAGE 2 is always the PRODUCT REFERENCE. Never reverse or blend their roles.
- Treat IMAGE 1 as the only source of truth for the model's identity, ethnicity, facial features, and natural skin color.
- Match her exact visible skin hue, depth, undertone, complexion, and natural tonal variation. Preserve the same skin appearance on the face, neck, shoulders, arms, chest, and torso.
- Do not tan, bronze, darken, lighten, whiten, brighten, desaturate, recolor, beautify, or warm the skin. Do not create a golden, orange, red, yellow, grey, or artificial cast.
- Do not infer skin color from IMAGE 2, the bra, either background, a mannequin, brand palette, mood, or written creative direction.
- Use neutral daylight white balance and color-neutral studio illumination. Lighting may change natural highlights and shadows only; it must not shift the model's underlying skin color or undertone.
- Preserve natural skin texture and facial detail without a beauty filter, excessive smoothing, artificial makeup, or complexion replacement.
- Before finalizing, compare all visible skin against the MODEL REFERENCE and correct any tanning, lightening, uneven color, or face-to-body mismatch.
- Use a head-to-waist medium shot in every mode: include the complete head, shoulders, torso, complete bra, and waistline.
- Do not use a full-body frame, close-up crop, head crop, or crop any part of the bra.
`;

export const getFrontViewPrompt = (backgroundAndLighting: string) => `
Use the MODEL REFERENCE image for the adult model and the PRODUCT REFERENCE image for the bra.
Create a high-end front-view e-commerce image of the model wearing the exact bra from the PRODUCT REFERENCE image.
${MODEL_MATCH_AND_FRAMING}

Product Accuracy:
Match the color, fabric, pattern, stitching, molded cup outline, neckline, straps, hardware, center gore, band, trim, and decorative details from the PRODUCT REFERENCE image. Keep the product proportions unchanged and fit it smoothly without wrinkles or distortion.

Model Pose:
Stand upright and directly front-facing. Keep the head straight, shoulders relaxed and level, arms naturally by the sides, and weight evenly distributed. Use a calm, confident expression. Do not preserve the source image's clothing or pose.

Background & Lighting:
${backgroundAndLighting}

Style:
Premium, minimal, photorealistic fashion e-commerce photography with professional catalog quality.

Output:
One ultra-sharp, commercial-ready image with the complete bra clearly visible.
`;

export const getBackViewPrompt = (backgroundAndLighting: string) => `
Use the MODEL REFERENCE image for the adult model and the PRODUCT REFERENCE image for the bra.
Create a high-end back-view e-commerce image of the model wearing the exact bra from the PRODUCT REFERENCE image.
${MODEL_MATCH_AND_FRAMING}

Product Accuracy:
Accurately reconstruct the back band, hook-and-eye closure, strap placement, adjusters, hardware, fabric, stitching, trim, and every visible rear design detail from the PRODUCT REFERENCE image. Keep the fit natural and the band level.

Model Pose:
Stand upright with the back directly facing the camera. Keep the spine straight and shoulders relaxed. Place both arms naturally by the sides or one hand lightly on the opposite arm without covering the bra. The head may face forward or turn slightly for a partial profile.

Background & Lighting:
${backgroundAndLighting}

Style:
Premium, minimal, photorealistic fashion e-commerce photography focused on rear construction and fit.

Output:
One ultra-sharp, commercial-ready back-view image.
`;

export const getSideViewPrompt = (backgroundAndLighting: string) => `
Use the MODEL REFERENCE image for the adult model and the PRODUCT REFERENCE image for the bra.
Create a high-end 90-degree side-profile e-commerce image of the model wearing the exact bra from the PRODUCT REFERENCE image.
${MODEL_MATCH_AND_FRAMING}

Product Accuracy:
Match the side silhouette, molded cup projection, underwire, side panel, strap placement, band width, fabric, stitching, trim, and support construction from the PRODUCT REFERENCE image. Keep the product proportions unchanged and the fit smooth.

Model Pose:
Stand at a true 90-degree side profile with straight posture, relaxed shoulders, and a level chin. Keep the near arm down or slightly behind the torso so it does not cover the bra. Put weight on the back leg with the front leg slightly forward.

Background & Lighting:
${backgroundAndLighting}

Style:
Premium, minimal, photorealistic fashion e-commerce photography with a clear side silhouette.

Output:
One ultra-sharp, commercial-ready side-profile image.
`;

export const getMoodPosePrompt = () => `
Use the MODEL REFERENCE image for the adult model and the PRODUCT REFERENCE image for the bra.
Create a high-end lifestyle e-commerce image of the model wearing the exact bra from the PRODUCT REFERENCE image.
${MODEL_MATCH_AND_FRAMING}

Product Accuracy:
Match the cup shape, neckline, bonded edges, strap width, fabric, seams, band, trim, and overall fit from the PRODUCT REFERENCE image. Keep the product smooth, undistorted, and fully visible.

Model Pose:
Use a relaxed, confident, front-facing stance. Turn the head slightly to one side with a calm expression. Rest one hand gently near the neck or collarbone and keep the other arm relaxed without covering the bra. Use natural, effortless posture.

Background & Lighting:
Clean color-neutral white studio tone with soft, diffused, airy daylight-balanced light. Highlight the fabric finish and product construction without harsh shadows or any warm/cool color cast on the skin.

Style:
Premium, minimal, modern lifestyle e-commerce photography focused on comfort and everyday wearability.

Output:
One ultra-sharp, photorealistic, commercial-ready image.
`;

export const getPushUpFrontPrompt = () => `
Use the MODEL REFERENCE image for the adult model and the PRODUCT REFERENCE image for the bra.
Create a professional front-view e-commerce image of the model wearing the exact push-up bra from the PRODUCT REFERENCE image.
${MODEL_MATCH_AND_FRAMING}

Product Accuracy:
Match the PRODUCT REFERENCE image exactly: color, fabric, pattern, stitching, molded cup outline, neckline, straps, hardware, center gore, band width, trim, and any charm or bow. Keep the product proportions unchanged and fit it smoothly without wrinkles or distortion.

Push-Up Construction - Required Product Feature:
- Render structured Level 3 inner-and-lower cup padding.
- Show clear upward support, centered shaping, and a lifted rounded cup profile.
- Keep both cups symmetrical, three-dimensional, and naturally projected rather than flat.
- Show a visible upward curve along the lower molded cup and an elevated cup apex.
- Preserve the exact external fabric and construction from the PRODUCT REFERENCE image; the shaping comes from the internal padding.
- Keep the result realistic, proportionate, supportive, and suitable for a premium apparel catalog.

Model Pose:
Stand upright and directly front-facing. Keep the head straight, shoulders relaxed and level, arms naturally by the sides, and weight evenly distributed. Use a calm, confident expression. Frame the image so the molded cup structure, centered shaping, and lifted silhouette are clearly readable.

Background & Lighting:
Clean color-neutral white studio background. Use neutral daylight-balanced soft diffused light from the front and sides with subtle contour definition across the molded cups. Avoid harsh shadows, warm grading, tanning, or any colored skin cast, and keep all fabric and construction details visible.

Style:
Premium, minimal, photorealistic fashion e-commerce photography. The supportive push-up construction must be immediately readable as a product feature without looking exaggerated.

Output:
One ultra-sharp, photorealistic, commercial-ready image.
`;

export const getPushUpSidePrompt = () => `
Use the MODEL REFERENCE image for the adult model and the PRODUCT REFERENCE image for the bra.
Create a professional 90-degree side-profile e-commerce image of the model wearing the exact push-up bra from the PRODUCT REFERENCE image.
${MODEL_MATCH_AND_FRAMING}

Product Accuracy:
Match the PRODUCT REFERENCE image exactly: color, fabric, pattern, stitching, molded cup outline, underwire, side panel, strap position, hardware, band width, trim, and decorative details. Keep the product proportions unchanged and fit it smoothly without wrinkles or distortion.

Push-Up Construction - Required Product Feature:
- Render structured Level 3 inner-and-lower cup padding.
- From the side, show a lifted, rounded, forward-projecting molded cup silhouette with an elevated apex.
- Show the underwire seated correctly and a clear upward curve along the lower cup.
- Keep the cup three-dimensional and supported rather than flat.
- Preserve the exact external fabric and cup design from the PRODUCT REFERENCE image; shaping must come from the internal padding.
- Keep the silhouette natural, proportionate, and suitable for a premium apparel catalog.

Model Pose:
Stand at a true 90-degree side profile with straight posture, relaxed shoulders, and a level chin. Keep the camera perpendicular to the body. Place the near arm down or slightly behind the torso so it does not cover the bra. Put weight on the back leg with the front leg slightly forward. Look ahead in profile or turn the head only slightly toward the camera.

Background & Lighting:
Clean color-neutral white studio background. Use neutral daylight-balanced soft diffused light from the front and slightly above to define cup projection, underwire placement, side panel, and band without harsh shadows or any color shift to the model's skin.

Style:
Premium, minimal, photorealistic fashion e-commerce photography with a clear side silhouette and visible support construction.

Output:
One ultra-sharp, photorealistic, commercial-ready side-profile image.
`;

export const getPushUpMoodPrompt = () => `
Use the MODEL REFERENCE image for the adult model and the PRODUCT REFERENCE image for the bra.
Create a professional lifestyle e-commerce image of the model wearing the exact push-up bra from the PRODUCT REFERENCE image.
${MODEL_MATCH_AND_FRAMING}

Product Accuracy:
Match the PRODUCT REFERENCE image exactly: color, fabric, pattern, stitching, molded cup outline, neckline, straps, hardware, center gore, band width, trim, and any charm or bow. Keep the product proportions unchanged and fit it smoothly without wrinkles or distortion.

Push-Up Construction - Required Product Feature:
- Render structured Level 3 inner-and-lower cup padding.
- Show clear upward support, centered shaping, and a lifted rounded cup profile.
- Keep both cups symmetrical, three-dimensional, and naturally projected rather than flat.
- Show a visible upward curve along the lower molded cup and an elevated cup apex.
- Preserve the exact external fabric and construction from the PRODUCT REFERENCE image; the shaping comes from the internal padding.
- Keep the result realistic, proportionate, supportive, and suitable for a premium apparel catalog.

Model Pose:
Stand upright and directly front-facing with the head straight. Rest one hand gently on the shoulder or upper collarbone area and keep the other arm naturally by the side. Use direct eye contact and a soft, warm smile. Keep shoulders relaxed and level with a confident, natural posture. Do not let the hand or arm cover the bra.

Background & Lighting:
Clean color-neutral white studio background. Use airy, neutral daylight-balanced soft diffused light from the front and sides with subtle contour definition across the molded cups. Avoid harsh shadows, warm grading, tanning, or any colored skin cast, and keep fabric and construction details visible.

Style:
Premium, minimal, modern lifestyle e-commerce photography. Approachable and natural while remaining color-neutral, product-led, and commercially usable.

Output:
One ultra-sharp, photorealistic, commercial-ready image.
`;
