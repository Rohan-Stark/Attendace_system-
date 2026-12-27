import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { uploadMyPhoto, deleteMyPhoto } from '../../services/auth.service';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { ErrorMessage } from '../../components/ui/ErrorMessage';
import { ClipboardList, BarChart3, Camera, Upload, Trash2 } from 'lucide-react';

export function TeacherDashboard() {
  const navigate = useNavigate();
  const { user, photoUrl, refreshUser } = useAuth();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const displayName = user?.full_name?.trim() || user?.email || 'Teacher';
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'T';

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraOpen(false);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  useEffect(() => {
    if (isCameraOpen && videoRef.current && streamRef.current) {
      const video = videoRef.current;
      video.srcObject = streamRef.current;
      video.play().catch(() => {});
    }
  }, [isCameraOpen]);

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setError('Please select a JPG or PNG image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be 5 MB or smaller.');
      return;
    }

    setError('');
    setSuccessMsg('');
    setIsUploading(true);
    try {
      await uploadMyPhoto(file, file.name);
      await refreshUser();
      setSuccessMsg('Profile photo updated.');
    } catch (err: any) {
      setError(err.detail || 'Failed to upload photo.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleStartCamera = async () => {
    setError('');
    setSuccessMsg('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 640 }, facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraOpen(true);
    } catch {
      setError('Could not access camera. Please allow camera permissions and try again.');
    }
  };

  const handleCapturePhoto = async () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.9)
    );
    if (!blob) {
      setError('Failed to capture image from camera.');
      return;
    }

    setError('');
    setSuccessMsg('');
    setIsUploading(true);
    try {
      await uploadMyPhoto(blob, 'live_photo.jpg');
      await refreshUser();
      setSuccessMsg('Profile photo updated.');
      stopCamera();
    } catch (err: any) {
      setError(err.detail || 'Failed to save captured photo.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemovePhoto = async () => {
    setError('');
    setSuccessMsg('');
    setIsUploading(true);
    try {
      await deleteMyPhoto();
      await refreshUser();
      setSuccessMsg('Profile photo removed.');
    } catch (err: any) {
      setError(err.detail || 'Failed to remove photo.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Profile Card */}
      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={displayName}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-slate-200 dark:border-slate-700 shrink-0 shadow-surface-card"
                />
              ) : (
                <div
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center text-xl sm:text-2xl font-bold text-slate-700 dark:text-slate-200 shrink-0"
                  aria-hidden="true"
                >
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Teacher Portal
                </p>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white truncate">
                  {displayName}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 font-data truncate mt-0.5">
                  ID: {user?.email}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png"
                onChange={handleFileSelected}
                className="sr-only"
                aria-label="Upload profile photo"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
              >
                <Upload className="w-4 h-4 mr-1.5" aria-hidden="true" />
                Upload JPG/PNG
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleStartCamera}
                disabled={isUploading}
              >
                <Camera className="w-4 h-4 mr-1.5" aria-hidden="true" />
                Take Photo
              </Button>
              {photoUrl && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRemovePhoto}
                  disabled={isUploading}
                  className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                  aria-label="Remove profile photo"
                >
                  <Trash2 className="w-4 h-4 mr-1" aria-hidden="true" />
                  Remove
                </Button>
              )}
            </div>
          </div>

          {error && (
            <div className="mt-4">
              <ErrorMessage message={error} />
            </div>
          )}
          {successMsg && (
            <p
              role="status"
              className="mt-4 text-sm font-medium text-emerald-700 dark:text-emerald-400"
            >
              {successMsg}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Main Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              Attendance Management
            </CardTitle>
            <CardDescription>
              Create sessions, mark attendance via face recognition or manually, and submit records.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate('/teacher/attendance')}>
              <ClipboardList className="w-4 h-4 mr-2" aria-hidden="true" />
              Open Attendance Portal
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              Class Analytics
            </CardTitle>
            <CardDescription>
              Review student attendance percentages across your classes and export PDF/CSV reports.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={() => navigate('/teacher/analytics')}>
              <BarChart3 className="w-4 h-4 mr-2" aria-hidden="true" />
              View Analytics
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Live Photo Modal */}
      <Modal isOpen={isCameraOpen} onClose={stopCamera} title="Take Profile Photo">
        <div className="space-y-4">
          <div className="relative rounded-xl overflow-hidden bg-slate-950 aspect-video border border-slate-800">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={stopCamera} disabled={isUploading}>
              Cancel
            </Button>
            <Button onClick={handleCapturePhoto} isLoading={isUploading}>
              <Camera className="w-4 h-4 mr-1.5" aria-hidden="true" />
              Capture &amp; Save
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
