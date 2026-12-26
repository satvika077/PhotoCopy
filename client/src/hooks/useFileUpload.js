import { useState, useCallback } from 'react';
import { uploadDocument, validateFile, formatFileSize } from '@services/storage.service';
import { useAuth } from './useAuth';

/**
 * Manages file selection, validation, upload, and progress state.
 * Used by the Document Upload Engine.
 */
export function useFileUpload() {
  const { user } = useAuth();

  const [file, setFile]           = useState(null);   // Selected File object
  const [preview, setPreview]     = useState(null);   // Object URL for preview
  const [progress, setProgress]   = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded]   = useState(null);   // { url, path, name, size, type }
  const [error, setError]         = useState(null);

  /** Called when user selects or drops a file. */
  const selectFile = useCallback((selectedFile) => {
    setError(null);
    setUploaded(null);
    setProgress(0);

    if (!selectedFile) {
      setFile(null);
      setPreview(null);
      return;
    }

    const validation = validateFile(selectedFile);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    setFile(selectedFile);

    // Generate preview URL for images
    if (selectedFile.type.startsWith('image/')) {
      const url = URL.createObjectURL(selectedFile);
      setPreview(url);
    } else {
      setPreview(null); // PDFs don't have an inline preview
    }
  }, []);

  /** Kicks off the Firebase Storage upload. */
  const upload = useCallback(async () => {
    if (!file || !user) return null;

    setUploading(true);
    setError(null);
    setProgress(0);

    try {
      const result = await uploadDocument(file, user.uid, (p) => setProgress(p));
      setUploaded(result);
      return result;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setUploading(false);
    }
  }, [file, user]);

  /** Clears everything back to initial state. */
  const clear = useCallback(() => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
    setProgress(0);
    setUploading(false);
    setUploaded(null);
    setError(null);
  }, [preview]);

  return {
    file,
    preview,
    progress,
    uploading,
    uploaded,
    error,
    hasFile: !!file,
    isUploaded: !!uploaded,
    fileSizeLabel: file ? formatFileSize(file.size) : '',
    selectFile,
    upload,
    clear,
  };
}

export default useFileUpload;
