'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { Camera, Upload, Image, X, Loader2, CheckCircle } from 'lucide-react';

interface PhotoUploadProps {
  bookingId: string;
  type: 'BEFORE' | 'AFTER';
  onUploadComplete?: (photo: { s3Key: string; cdnUrl: string }) => void;
}

export default function PhotoUpload({ bookingId, type, onUploadComplete }: PhotoUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [preview, setPreview] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [fileName, setFileName] = useState('');

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setFileName(file.name);
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    setProgress(0);
    setDone(false);

    try {
      setProgress(10);
      const { data: presignData } = await api.post('/photos/presign', {
        bookingId,
        type,
      });

      setProgress(30);
      await fetch(presignData.uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type },
        body: file,
      });

      setProgress(70);
      await api.post('/photos/confirm', {
        bookingId,
        type,
        s3Key: presignData.s3Key,
        cdnUrl: presignData.cdnUrl,
      });

      setProgress(100);
      setDone(true);
      toast.success(`${type.toLowerCase()} photo uploaded`);
      onUploadComplete?.({ s3Key: presignData.s3Key, cdnUrl: presignData.cdnUrl });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Upload failed');
      setPreview(null);
      setFileName('');
    } finally {
      setUploading(false);
    }
  }, [bookingId, type, onUploadComplete]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.webp'] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
    disabled: uploading,
  });

  const reset = () => {
    setPreview(null);
    setFileName('');
    setDone(false);
    setProgress(0);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-sm font-semibold text-navy dark:text-white">
          {type === 'BEFORE' ? 'Before' : 'After'} Photo
        </span>
        {done && <CheckCircle className="w-4 h-4 text-success" />}
      </div>

      {preview ? (
        <div className="glass rounded-2xl p-3 relative group">
          <div className="relative rounded-xl overflow-hidden aspect-video bg-gray-100 dark:bg-gray-800">
            <img
              src={preview}
              alt={`${type} preview`}
              className="w-full h-full object-cover"
            />
            {uploading && (
              <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-8 h-8 text-cyan animate-spin" />
                <div className="w-3/4 h-2 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-cyan rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="text-xs text-white/80">{progress}%</span>
              </div>
            )}
            {done && (
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <CheckCircle className="w-12 h-12 text-success drop-shadow-lg" />
              </div>
            )}
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-gray-400 truncate max-w-[70%]">{fileName}</span>
            {!uploading && (
              <button onClick={reset} className="text-gray-400 hover:text-red-500 transition-colors p-1">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={`
            glass rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition-all duration-200
            ${isDragActive
              ? 'border-cyan bg-cyan/5 scale-[1.02]'
              : 'border-gray-200 dark:border-gray-700 hover:border-cyan/50 hover:bg-cyan/[0.02]'
            }
          `}
        >
          <input {...getInputProps()} />
          <div className={`
            w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-colors
            ${isDragActive ? 'bg-cyan/15' : 'bg-gray-100 dark:bg-gray-800'}
          `}>
            {isDragActive ? (
              <Upload className="w-6 h-6 text-cyan" />
            ) : (
              <Camera className="w-6 h-6 text-gray-400" />
            )}
          </div>
          <p className="text-sm font-medium text-navy dark:text-white mb-1">
            {isDragActive ? 'Drop your photo here' : 'Drag & drop or click to upload'}
          </p>
          <p className="text-xs text-gray-400">
            JPEG, PNG or WebP · Max 10MB
          </p>
        </div>
      )}
    </div>
  );
}
