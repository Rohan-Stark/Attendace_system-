import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ErrorMessage } from '../../components/ui/ErrorMessage';
import { testRecognition } from '../../services/face.service';
import type { RecognizedFace } from '../../types/api';

export function FaceRecognitionTest() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [results, setResults] = useState<RecognizedFace[] | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const previewUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
      const url = URL.createObjectURL(file);
      previewUrlRef.current = url;
      setSelectedFile(file);
      setImagePreview(url);
      setResults(null);
      setError('');

      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    }
  };

  const drawResults = (faces: RecognizedFace[]) => {
    if (!canvasRef.current || !imageRef.current) return;

    const canvas = canvasRef.current;
    const img = imageRef.current;

    canvas.width = img.clientWidth;
    canvas.height = img.clientHeight;

    const scaleX = canvas.width / img.naturalWidth;
    const scaleY = canvas.height / img.naturalHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const successColor = getComputedStyle(document.documentElement).getPropertyValue('--color-success').trim() || '#16a34a';
    const dangerColor = getComputedStyle(document.documentElement).getPropertyValue('--color-danger').trim() || '#dc2626';

    faces.forEach((face) => {
      const [x1, y1, x2, y2] = face.bbox;
      const x = x1 * scaleX;
      const y = y1 * scaleY;
      const width = (x2 - x1) * scaleX;
      const height = (y2 - y1) * scaleY;
      const accent = face.recognized ? successColor : dangerColor;

      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, width, height);

      ctx.fillStyle = accent;
      ctx.fillRect(x, Math.max(0, y - 24), width, 24);

      ctx.fillStyle = '#ffffff';
      ctx.font = '600 12px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';

      const label = face.recognized
        ? `${face.name || face.usn} (${((face.match_score ?? 0) * 100).toFixed(1)}%)`
        : 'Unknown';

      ctx.fillText(label, x + width / 2, Math.max(16, y - 7), Math.max(width - 6, 10));
    });
  };

  const handleTest = async () => {
    if (!selectedFile) return;
    setIsProcessing(true);
    setError('');

    try {
      const res = await testRecognition(selectedFile);
      setResults(res.faces);
      drawResults(res.faces);
    } catch (err: any) {
      setError(err.detail || 'Recognition failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
        Face Recognition Benchmark
      </h1>

      <Card>
        <CardHeader>
          <CardTitle>Test Recognition Pipeline</CardTitle>
          <CardDescription>
            Upload a JPEG or PNG classroom photo to inspect face detections and similarity scores.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
            <div className="flex-1">
              <label
                htmlFor="benchmark-image-input"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Classroom Image
              </label>
              <input
                id="benchmark-image-input"
                type="file"
                accept="image/jpeg,image/png"
                onChange={handleFileChange}
                className="block w-full text-sm text-slate-600 dark:text-slate-300
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-lg file:border-0
                  file:text-sm file:font-semibold
                  file:bg-blue-50 dark:file:bg-blue-950/60
                  file:text-blue-700 dark:file:text-blue-300
                  hover:file:bg-blue-100 dark:hover:file:bg-blue-900/60"
              />
            </div>
            <Button
              onClick={handleTest}
              disabled={!selectedFile || isProcessing}
              isLoading={isProcessing}
            >
              Run Recognition
            </Button>
          </div>

          <ErrorMessage message={error} />

          {imagePreview && (
            <div className="relative border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-950 inline-block max-w-full">
              <img
                ref={imageRef}
                src={imagePreview}
                alt="Uploaded classroom frame for face recognition preview"
                className="max-h-[600px] max-w-full object-contain block"
                onLoad={() => {
                  if (results) drawResults(results);
                }}
              />
              <canvas
                ref={canvasRef}
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
              />
            </div>
          )}

          {results && (
            <div className="pt-2 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 font-data">
                Results: {results.length} face(s) detected
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {results.map((r, i) => (
                  <div
                    key={`${r.student_id ?? 'unknown'}-${i}`}
                    className={`p-3 rounded-lg border ${
                      r.recognized
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800'
                        : 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800'
                    }`}
                  >
                    <div className="font-medium text-sm text-slate-900 dark:text-slate-100">
                      {r.recognized ? r.name || r.usn : 'Unknown'}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 font-data mt-0.5">
                      Score: {r.match_score !== null ? r.match_score.toFixed(3) : 'N/A'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
