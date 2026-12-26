import React, { useState } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { Button } from './components/Button';
import { GenerationStatus, AspectRatio, ViewAngle } from './types';
import { generateShoot } from './services/geminiService';

type DownloadResolution = '1K' | '2K';

const GenerationAnimation: React.FC<{ title: string; detail: string }> = ({ title, detail }) => (
  <div className="generation-visual" role="status" aria-live="polite">
    <div className="generation-aura" aria-hidden="true"></div>
    <div className="generation-orbit" aria-hidden="true">
      <span className="generation-ring generation-ring-outer"></span>
      <span className="generation-ring generation-ring-middle"></span>
      <span className="generation-ring generation-ring-inner"></span>
      <span className="generation-orb generation-orb-one"></span>
      <span className="generation-orb generation-orb-two"></span>
      <span className="generation-orb generation-orb-three"></span>
      <span className="generation-spark generation-spark-one">✦</span>
      <span className="generation-spark generation-spark-two">✦</span>
      <div className="generation-core">
        <span className="generation-core-back"></span>
        <span className="generation-core-front">
          <span className="generation-core-sun"></span>
          <span className="generation-core-mountain"></span>
          <span className="generation-core-scan"></span>
        </span>
      </div>
    </div>
    <div className="generation-copy">
      <h3>{title}</h3>
      <p>{detail}</p>
    </div>
    <div className="generation-progress" aria-hidden="true">
      <span></span>
    </div>
    <div className="generation-steps" aria-hidden="true">
      <span>Composing</span>
      <span>Lighting</span>
      <span>Refining</span>
    </div>
  </div>
);

const App = () => {
  const [modelImage, setModelImage] = useState<string | null>(null);
  const [productImage, setProductImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [status, setStatus] = useState<GenerationStatus>(GenerationStatus.IDLE);
  const [prompt, setPrompt] = useState<string>("");
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("3:4");
  const [viewAngle, setViewAngle] = useState<ViewAngle>("Front");
  const [selectedBrand, setSelectedBrand] = useState<string>("dressberry");
  const [selectedAiModel, setSelectedAiModel] = useState<string>("gemini-nano-banana-3");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [downloadingResolution, setDownloadingResolution] = useState<DownloadResolution | null>(null);
  const [apiKey, setApiKey] = useState<string>(() => sessionStorage.getItem('gemini_api_key') || '');
  const [showApiKey, setShowApiKey] = useState(false);
  const [precisionSkinMatch, setPrecisionSkinMatch] = useState(false);

  const handleApiKeyChange = (value: string) => {
    setApiKey(value);
    if (value.trim()) {
      sessionStorage.setItem('gemini_api_key', value.trim());
    } else {
      sessionStorage.removeItem('gemini_api_key');
    }
  };

  const handleGenerate = async () => {
    if (!modelImage || !productImage || !apiKey.trim()) {
      setErrorMsg(!apiKey.trim() ? "Enter your Gemini API key in the header to start generating." : null);
      return;
    }

    setErrorMsg(null);
    setStatus(GenerationStatus.PREPARING);

    try {
      setStatus(GenerationStatus.GENERATING);
      const result = await generateShoot(
        modelImage,
        productImage,
        prompt,
        aspectRatio,
        viewAngle,
        selectedBrand,
        selectedAiModel,
        apiKey.trim(),
        precisionSkinMatch
      );
      setGeneratedImage(result);
      setStatus(GenerationStatus.COMPLETE);

    } catch (error: any) {
      setStatus(GenerationStatus.ERROR);
      setErrorMsg(error.message || "An unexpected error occurred during generation.");
    }
  };

  const saveImage = (href: string, resolution: DownloadResolution) => {
    const link = document.createElement('a');
    link.href = href;
    link.download = `belle-studio-${viewAngle.toLowerCase().replace(/\s+/g, '-')}-${resolution.toLowerCase()}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadAtResolution = (resolution: DownloadResolution) => {
    if (!generatedImage) return;

    if (resolution === '2K') {
      saveImage(generatedImage, resolution);
      setDownloadingResolution(null);
      return;
    }

    const image = new Image();
    image.onload = () => {
      const maxDimension = 1024;
      const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));

      const context = canvas.getContext('2d');
      if (!context) {
        saveImage(generatedImage, resolution);
        setDownloadingResolution(null);
        return;
      }

      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (blob) {
          const objectUrl = URL.createObjectURL(blob);
          saveImage(objectUrl, resolution);
          window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
        } else {
          saveImage(generatedImage, resolution);
        }
        setDownloadingResolution(null);
      }, 'image/png');
    };
    image.onerror = () => {
      saveImage(generatedImage, resolution);
      setDownloadingResolution(null);
    };
    image.src = generatedImage;
  };

  const handleDownload = (resolution: DownloadResolution) => {
    if (!generatedImage || downloadingResolution) return;

    setDownloadingResolution(resolution);
    downloadAtResolution(resolution);
  };

  const ratios: { value: AspectRatio; label: string }[] = [
    { value: '1:1', label: 'Square' },
    { value: '3:4', label: 'Portrait' },
    { value: '4:3', label: 'Landscape' },
    { value: '16:9', label: 'Cinema' },
    { value: '21:9', label: 'Amazon A+' },
  ];

  const angles: ViewAngle[] = [
    'Front',
    'Side',
    'Back',
    'Mood',
    'Push-Up Front',
    'Push-Up Side',
    'Push-Up Mood',
  ];

  const handlePoseChange = (pose: ViewAngle) => {
    setViewAngle(pose);
    if (pose === 'Mood' || pose.startsWith('Push-Up')) {
      setAspectRatio('3:4');
    }
  };

  const getPoseLabel = (pose: ViewAngle) => {
    if (pose === 'Mood') return 'Mood Pose';
    if (pose.startsWith('Push-Up')) return pose;
    return `${pose} View`;
  };
  const brands = [
    { id: 'dressberry', label: 'Dressberry', color: '#E9ECEF' },
    { id: 'invisiSoft', label: 'InvisiSoft', color: '#FFC5D3' },
    { id: 'joomie', label: 'Joomie', color: '#EAD3D0' },
    { id: 'komli', label: 'Komli', color: '#EECDD3' },
    { id: 'souminie', label: 'Souminie', color: '#E8F5FA' },
    { id: 'tweens', label: 'Tweens', color: '#F5F5DC' } // Assuming this from prev content, adjusting
  ];

  return (
    <div className="app-shell min-h-screen flex flex-col font-sans text-brand-900">
      <div className="ambient-orb ambient-orb-one" aria-hidden="true"></div>
      <div className="ambient-orb ambient-orb-two" aria-hidden="true"></div>
      <div className="ambient-orb ambient-orb-three" aria-hidden="true"></div>
      <div className="studio-light-beam studio-light-beam-one" aria-hidden="true"></div>
      <div className="studio-light-beam studio-light-beam-two" aria-hidden="true"></div>
      <div className="sparkle-field" aria-hidden="true">
        {Array.from({ length: 14 }, (_, index) => <span key={index}></span>)}
      </div>
      {/* Header */}
      <header className="studio-header py-5 sticky top-0 z-10">
        <div className="header-spectrum" aria-hidden="true"></div>
        <div className="container mx-auto px-4 sm:px-6 flex flex-col md:flex-row gap-4 md:gap-6 justify-between md:items-center">
          <div className="brand-lockup flex items-center gap-3">
            <div className="brand-mark w-10 h-10 rounded-xl flex items-center justify-center text-white font-serif font-bold text-lg">
              S
            </div>
            <div>
              <h1 className="brand-title text-2xl font-serif font-semibold tracking-tight">Simple PhotoShoot Studio</h1>
              <p className="text-[10px] uppercase tracking-[0.24em] text-brand-400 font-semibold">AI Fashion Image Lab</p>
            </div>
          </div>
          <div className="w-full md:w-auto md:min-w-[420px]">
            <label htmlFor="gemini-api-key" className="sr-only">Gemini API Key</label>
            <div className={`api-key-shell flex items-center rounded-xl border transition-all ${apiKey.trim() ? 'api-key-ready border-emerald-300' : 'border-brand-200 focus-within:border-brand-500'}`}>
              <div className="pl-3 pr-2 flex items-center gap-2 shrink-0">
                <span className={`w-2 h-2 rounded-full ${apiKey.trim() ? 'bg-emerald-500' : 'bg-brand-300'}`}></span>
                <span className="hidden sm:inline text-[11px] font-semibold uppercase tracking-wider text-brand-500">API Key</span>
              </div>
              <input
                id="gemini-api-key"
                type={showApiKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(event) => handleApiKeyChange(event.target.value)}
                placeholder="Paste Gemini API key"
                autoComplete="off"
                spellCheck={false}
                className="min-w-0 flex-1 px-2 py-2.5 text-sm text-brand-900 outline-none bg-transparent"
              />
              <button
                type="button"
                onClick={() => setShowApiKey((visible) => !visible)}
                className="px-3 py-2.5 text-xs font-semibold text-brand-600 hover:text-brand-900 border-l border-brand-100"
                aria-label={showApiKey ? 'Hide API key' : 'Show API key'}
              >
                {showApiKey ? 'Hide' : 'Show'}
              </button>
            </div>
            <p className="mt-1 text-[10px] text-brand-400 text-right">Kept only for this browser session</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="studio-main flex-grow container mx-auto px-4 py-8 md:py-12">

        <div className="studio-grid max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10">

          {/* Left Column: Inputs */}
          <div className="setup-column reveal-up lg:col-span-5 flex flex-col gap-7">
            <div className="section-intro space-y-2">
              <span className="section-kicker">01 · Creative setup</span>
              <h2 className="animated-heading text-3xl md:text-4xl font-serif font-medium text-brand-900">Image Generation</h2>
              <p className="text-brand-600 leading-relaxed">
                Upload your model and bra, then select the exact camera angle or pose for your e-commerce image.
              </p>
            </div>

            <div className="asset-grid grid grid-cols-2 gap-4">
              <ImageUploader
                label="1. Model"
                image={modelImage}
                onImageUpload={setModelImage}
                onClear={() => setModelImage(null)}
              />
              <ImageUploader
                label="2. Bra"
                image={productImage}
                onImageUpload={setProductImage}
                onClear={() => setProductImage(null)}
              />
            </div>

            <div className="control-card p-5 md:p-6 space-y-5 relative overflow-hidden">

              {/* Camera Angle Selector */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-brand-800 uppercase tracking-wide">Camera Angle / Pose</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {angles.map((a) => (
                    <button
                      key={a}
                      onClick={() => handlePoseChange(a)}
                      className={`
                        py-3 px-2 text-sm font-medium rounded-lg border transition-all duration-200 flex items-center justify-center gap-2
                        ${viewAngle === a
                          ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                          : 'bg-white text-brand-600 border-brand-200 hover:border-brand-400 hover:bg-brand-50'
                        }
                      `}
                    >
                      {/* Simple SVG icons for angles */}
                      {a === 'Front' && (
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
                      )}
                      {a === 'Side' && (
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                      )}
                      {a === 'Back' && (
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 21v-8a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v8" /><path d="M21 21v-8a2 2 0 0 0-2-2h-2.18" /><path d="M3 21v-8a2 2 0 0 1 2-2h2.18" /><circle cx="12" cy="6" r="4" /></svg>
                      )}
                      {(a === 'Mood' || a === 'Push-Up Mood') && (
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0-6 6c0 4.5-2 6-2 6h16s-2-1.5-2-6a6 6 0 0 0-6-6Z" /><path d="M9 19h6" /><path d="M10 9h.01" /><path d="M14 9h.01" /><path d="M9.5 12.5c1.5 1 3.5 1 5 0" /></svg>
                      )}
                      {a === 'Push-Up Front' && (
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v18" /><path d="m8 7 4-4 4 4" /><path d="M5 13c2.5-2 4.5-2 7 0 2.5-2 4.5-2 7 0" /></svg>
                      )}
                      {a === 'Push-Up Side' && (
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 21V9a5 5 0 0 1 5-5" /><path d="M12 4c4 0 6 3 6 6s-2 5-5 5H7" /><path d="m15 8 3 2-3 2" /></svg>
                      )}
                      {getPoseLabel(a)}
                    </button>
                  ))}
                </div>
              </div>


              {/* Brand / Background Selector */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-brand-800 uppercase tracking-wide">Background & Lighting</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {brands.map((brand) => (
                    <button
                      key={brand.id}
                      onClick={() => setSelectedBrand(brand.id)}
                      className={`
                        py-2 px-2 text-xs font-medium rounded-lg border transition-all duration-200 flex items-center gap-2
                        ${selectedBrand === brand.id
                          ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                          : 'bg-white text-brand-600 border-brand-200 hover:border-brand-400 hover:bg-brand-50'
                        }
                      `}
                    >
                      <span className="w-3 h-3 rounded-full border border-black/10" style={{ backgroundColor: brand.color }}></span>
                      {brand.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Aspect Ratio Selector */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-brand-800 uppercase tracking-wide">Aspect Ratio</label>
                <div className="grid grid-cols-5 gap-2">
                  {ratios.map((r) => (
                    <button
                      key={r.value}
                      onClick={() => setAspectRatio(r.value)}
                      className={`
                        py-2 px-1 text-xs font-medium rounded-lg border transition-all duration-200
                        ${aspectRatio === r.value
                          ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                          : 'bg-white text-brand-600 border-brand-200 hover:border-brand-400 hover:bg-brand-50'
                        }
                      `}
                    >
                      {r.label}
                      <span className="block text-[10px] opacity-80">{r.value === '21:9' ? '1470x600' : r.value}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* AI Model Selector */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-brand-800 uppercase tracking-wide">AI Generation Model</label>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    onClick={() => setSelectedAiModel("gemini-nano-banana-3")}
                    className={`
                      py-3 px-2 text-sm font-medium rounded-lg border transition-all duration-200
                      ${selectedAiModel === "gemini-nano-banana-3"
                        ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                        : 'bg-white text-brand-600 border-brand-200 hover:border-brand-400 hover:bg-brand-50'
                      }
                    `}
                  >
                    Nano Banana 3
                  </button>
                </div>
              </div>

              {/* Optional precision retouch */}
              <div className="precision-option flex items-center justify-between gap-4 rounded-xl border border-brand-100 p-3">
                <div>
                  <p className="text-sm font-semibold text-brand-800">Precision Skin Match</p>
                  <p className="text-[11px] leading-relaxed text-brand-500">Optional second correction pass. More accurate, but slower.</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={precisionSkinMatch}
                  onClick={() => setPrecisionSkinMatch((enabled) => !enabled)}
                  className={`precision-switch shrink-0 ${precisionSkinMatch ? 'is-enabled' : ''}`}
                >
                  <span></span>
                </button>
              </div>

              {/* Prompt Input */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-brand-800 uppercase tracking-wide">Creative Direction (Optional)</label>
                <textarea
                  className="creative-textarea w-full border border-brand-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none resize-none h-24"
                  placeholder="E.g., Soft morning light, linen curtains in background, minimalist aesthetic..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
              </div>

              <div className="pt-2">
                <Button
                  onClick={handleGenerate}
                  disabled={!modelImage || !productImage || !apiKey.trim()}
                  isLoading={status === GenerationStatus.GENERATING}
                  className="w-full generate-action"
                >
                  {status === GenerationStatus.GENERATING
                    ? 'Generating...'
                    : `Generate ${getPoseLabel(viewAngle)}`}
                </Button>

                {status === GenerationStatus.ERROR && (
                  <p className="error-message mt-3 text-red-600 text-sm text-center bg-red-50 p-3 rounded-xl border border-red-100">
                    {errorMsg}
                  </p>
                )}
                {status === GenerationStatus.IDLE && (!modelImage || !productImage) && (
                  <p className="mt-2 text-brand-400 text-xs text-center">
                    Please upload a model image and bra image to start.
                  </p>
                )}
                {!apiKey.trim() && (
                  <p className="mt-2 text-amber-600 text-xs text-center">
                    Add your Gemini API key in the header to enable generation.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Output */}
          <div className="result-column reveal-up reveal-delay lg:col-span-7 flex flex-col">
            <div className="result-heading flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
              <div>
                <span className="section-kicker">02 · Studio output</span>
                <div className="flex items-center gap-3 mt-1">
                  <h2 className="animated-heading text-3xl md:text-4xl font-serif font-medium text-brand-900">
                    {generatedImage ? `${viewAngle} Result` : "The Result"}
                  </h2>
                  <span className={`status-pill status-${status.toLowerCase()}`}>
                    {status === GenerationStatus.GENERATING ? 'Creating' : status === GenerationStatus.COMPLETE ? 'Ready' : status === GenerationStatus.ERROR ? 'Needs attention' : 'Waiting'}
                  </span>
                </div>
              </div>
              {generatedImage && (
                <div className="flex flex-wrap justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={handleGenerate}
                    isLoading={status === GenerationStatus.GENERATING}
                    className="py-2 text-sm"
                  >
                    Regenerate Image
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => handleDownload('1K')}
                    disabled={downloadingResolution !== null}
                    className="py-2 px-4 text-sm"
                  >
                    Download 1K
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => handleDownload('2K')}
                    disabled={downloadingResolution !== null}
                    className="py-2 px-4 text-sm"
                  >
                    Download 2K
                  </Button>
                </div>
              )}
            </div>

            <div className={`result-stage
              flex-grow overflow-hidden relative min-h-[540px] flex items-center justify-center
              ${generatedImage ? 'p-4' : ''}
            `}>
              <div className="result-grid" aria-hidden="true"></div>
              <div className="result-aurora" aria-hidden="true"></div>
              <div className="result-scanline" aria-hidden="true"></div>
              <span className="frame-corner frame-corner-tl" aria-hidden="true"></span>
              <span className="frame-corner frame-corner-tr" aria-hidden="true"></span>
              <span className="frame-corner frame-corner-bl" aria-hidden="true"></span>
              <span className="frame-corner frame-corner-br" aria-hidden="true"></span>
              {generatedImage ? (
                <>
                  <img
                    src={generatedImage}
                    alt="Generated Shoot"
                    className={`generated-artwork relative z-[1] w-full h-full object-contain max-h-[800px] rounded-xl ${status === GenerationStatus.GENERATING ? 'opacity-40' : ''}`}
                  />
                  {status === GenerationStatus.GENERATING && (
                    <div className="generation-overlay absolute inset-0 z-[2] flex flex-col items-center justify-center gap-3">
                      <GenerationAnimation
                        title="Reimagining the shoot..."
                        detail="Preserving your composition while refining the result."
                      />
                    </div>
                  )}
                </>
              ) : (
                <div className="empty-state relative z-[1] text-center p-8 md:p-12 max-w-md mx-auto">
                  {status === GenerationStatus.GENERATING ? (
                    <GenerationAnimation
                      title="Orchestrating the shoot..."
                      detail={`Creating the ${viewAngle.toLowerCase()} view with balanced lighting and composition.`}
                    />
                  ) : (
                    <div className="space-y-4">
                      <div className="empty-icon empty-photo-stack w-24 h-24 flex items-center justify-center mx-auto text-brand-500" aria-hidden="true">
                        <span className="photo-card photo-card-back"></span>
                        <span className="photo-card photo-card-front">
                          <span className="photo-sun"></span>
                          <span className="photo-mountain"></span>
                        </span>
                        <span className="photo-sparkle photo-sparkle-one">✦</span>
                        <span className="photo-sparkle photo-sparkle-two">✦</span>
                      </div>
                      <p className="text-brand-900 font-medium">No images generated yet</p>
                      <p className="text-sm">Upload your assets and select a camera angle or pose to start.</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Disclaimer */}
            <div className="studio-disclaimer mt-4 text-center">
              <p className="text-xs text-brand-400 max-w-2xl mx-auto">
                Powered by Gemini Vision Model. This tool uses generative AI to composite images. Results may vary.
                Ensure you have the rights to use the uploaded model and product images.
              </p>
            </div>
          </div>

        </div>
      </main >
    </div >
  );
};

export default App;
