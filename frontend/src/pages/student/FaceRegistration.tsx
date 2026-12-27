import { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ErrorMessage } from '../../components/ui/ErrorMessage';
import { registerFace, reregisterFace } from '../../services/face.service';
import { Camera, CheckCircle2, Loader2 } from 'lucide-react';

export function FaceRegistration() {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  }, []);

  // Ensure webcam stops cleanly on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  // Attach active MediaStream once the <video> element mounts
  useEffect(() => {
    if (isCameraActive && videoRef.current && streamRef.current) {
      const video = videoRef.current;
      video.srcObject = streamRef.current;
      video.play().catch(() => {});
    }
  }, [isCameraActive]);

  const startCamera = async () => {
    try {
      setError('');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraActive(true);
    } catch {
      setError('Could not access camera. Please allow camera permissions and try again.');
    }
  };

  const captureFrames = async () => {
    if (!videoRef.current || !isCameraActive) return;
    setIsCapturing(true);
    setError('');

    const frames: Blob[] = [];
    const numFrames = 5;

    try {
      for (let i = 0; i < numFrames; i++) {
        setProgress((i / numFrames) * 100);
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
          const blob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob(
              (b) => {
                if (b) resolve(b);
                else reject(new Error('Failed to capture frame'));
              },
              'image/jpeg',
              0.9
            );
          });
          frames.push(blob);
        }
        await new Promise((r) => window.setTimeout(r, 400));
      }
      setProgress(100);

      try {
        await registerFace(frames);
      } catch (regErr: any) {
        if (regErr.status === 400 && regErr.detail?.includes('already registered')) {
          await reregisterFace(frames);
        } else {
          throw regErr;
        }
      }

      setSuccess(true);
      stopCamera();
    } catch (err: any) {
      setError(err.detail || 'Failed to register face. Please ensure good lighting and try again.');
      setProgress(0);
    } finally {
      setIsCapturing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Face Registration</h1>
        <Button variant="outline" onClick={() => navigate('/student')}>
          Back to Dashboard
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Register Your Face</CardTitle>
          <CardDescription>
            Your biometric embedding is securely stored and used exclusively for automated attendance.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {success ? (
            <div className="flex flex-col items-center justify-center py-8 space-y-4 text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 size={56} aria-hidden="true" />
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                Registration Successful
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 text-center max-w-md">
                Your face has been securely registered in the system.
              </p>
              <Button onClick={() => navigate('/student')} className="mt-2">
                Return to Dashboard
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              <ErrorMessage message={error} />

              {!isCameraActive ? (
                <div className="flex flex-col items-center p-6 sm:p-8 bg-slate-50 dark:bg-slate-950/60 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl">
                  <Camera size={44} className="text-slate-400 dark:text-slate-500 mb-4" aria-hidden="true" />
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 text-center max-w-md">
                    Ensure you are in a well-lit area, looking directly at the camera, with your face clearly visible.
                  </p>
                  <Button onClick={startCamera}>Start Camera</Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="relative rounded-xl overflow-hidden bg-slate-950 aspect-video flex items-center justify-center border border-slate-800">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className={`h-full w-full object-cover transition-opacity duration-150 ${isCapturing ? 'opacity-80' : 'opacity-100'}`}
                    />

                    {/* Face Guide Overlay */}
                    <div
                      className="absolute inset-0 border-4 border-slate-950/30 flex items-center justify-center pointer-events-none"
                      aria-hidden="true"
                    >
                      <div className="w-1/3 h-2/3 border-4 border-dashed border-white/70 rounded-full" />
                    </div>

                    {isCapturing && (
                      <div
                        className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/55 fade-group"
                        role="status"
                        aria-live="polite"
                      >
                        <Loader2 className="animate-spin text-white w-10 h-10 mb-3" aria-hidden="true" />
                        <span className="text-white font-medium text-base font-data">
                          Capturing... {Math.round(progress)}%
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 p-4 rounded-lg text-blue-900 dark:text-blue-200 text-sm">
                    <ul className="list-disc list-inside space-y-1">
                      <li>Center your face in the oval guide</li>
                      <li>Look directly at the camera</li>
                      <li>Hold still during capture</li>
                    </ul>
                  </div>

                  <div className="flex flex-wrap justify-end gap-3">
                    <Button variant="outline" onClick={stopCamera} disabled={isCapturing}>
                      Cancel
                    </Button>
                    <Button onClick={captureFrames} isLoading={isCapturing} disabled={isCapturing}>
                      Capture &amp; Register
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
