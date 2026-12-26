import { useRef, useState, useCallback } from 'react';
import { Upload, FileText, Image, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { useFileUpload } from '@hooks/useFileUpload';
import { Button } from './Button';

/**
 * Drag-and-drop file upload zone with progress bar.
 * Wraps the useFileUpload hook and provides the full UI.
 *
 * @param {(result: object) => void} onUploaded - Called with { url, path, name, size, type }
 * @param {() => void} onClear
 */
export function FileUploadZone({ onUploaded, onClear }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const {
    file, preview, progress, uploading, uploaded, error,
    hasFile, isUploaded, fileSizeLabel,
    selectFile, upload, clear,
  } = useFileUpload();

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) selectFile(dropped);
  }, [selectFile]);

  const handleDragOver = (e) => { e.preventDefault(); setDragging(true); };
  const handleDragLeave = () => setDragging(false);

  const handleInputChange = (e) => {
    const f = e.target.files[0];
    if (f) selectFile(f);
    e.target.value = '';
  };

  const handleUpload = async () => {
    const result = await upload();
    if (result && onUploaded) onUploaded(result);
  };

  const handleClear = () => {
    clear();
    if (onClear) onClear();
  };

  const fileIcon = file?.type?.startsWith('image/')
    ? <Image size={40} className="text-primary-400" />
    : <FileText size={40} className="text-primary-400" />;

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      {!hasFile && (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          aria-label="Upload file"
          onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
          className={[
            'border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center gap-4 cursor-pointer transition-all duration-200',
            dragging
              ? 'border-primary-500 bg-primary-50 scale-[1.01]'
              : 'border-slate-200 hover:border-primary-400 hover:bg-slate-50',
          ].join(' ')}
        >
          <div className="w-16 h-16 rounded-2xl bg-primary-50 flex items-center justify-center">
            <Upload size={28} className="text-primary-500" />
          </div>
          <div className="text-center">
            <p className="font-semibold text-slate-700">
              Drop your file here or <span className="text-primary-600">browse</span>
            </p>
            <p className="text-sm text-slate-400 mt-1">PDF, JPG, PNG — up to 20MB</p>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleInputChange}
            className="hidden"
            aria-hidden="true"
          />
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2.5 p-3.5 bg-danger-50 border border-danger-200 rounded-xl text-sm text-danger-700">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          {error}
        </div>
      )}

      {/* Selected file preview */}
      {hasFile && !isUploaded && (
        <div className="card flex items-start gap-4">
          {preview ? (
            <img
              src={preview}
              alt="Preview"
              className="w-16 h-16 rounded-xl object-cover border border-slate-100 shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-xl bg-primary-50 flex items-center justify-center shrink-0">
              {fileIcon}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="font-medium text-slate-800 truncate">{file.name}</p>
            <p className="text-sm text-slate-400 mt-0.5">
              {file.type.split('/')[1]?.toUpperCase()} · {fileSizeLabel}
            </p>

            {/* Progress bar */}
            {uploading && (
              <div className="mt-3 space-y-1">
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Uploading…</span>
                  <span>{progress}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary-500 rounded-full transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
          <button
            onClick={handleClear}
            aria-label="Remove file"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors shrink-0"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Success state */}
      {isUploaded && (
        <div className="flex items-center gap-3 p-4 bg-success-50 border border-success-200 rounded-xl">
          <CheckCircle2 size={22} className="text-success-600 shrink-0" />
          <div className="flex-1">
            <p className="font-medium text-success-700">Upload complete</p>
            <p className="text-sm text-success-600 truncate">{uploaded.name}</p>
          </div>
          <button
            onClick={handleClear}
            aria-label="Remove uploaded file"
            className="p-1 rounded-lg text-success-400 hover:text-success-600 hover:bg-success-100 transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Upload button */}
      {hasFile && !isUploaded && (
        <Button
          onClick={handleUpload}
          loading={uploading}
          disabled={uploading}
          fullWidth
          leftIcon={<Upload size={16} />}
        >
          {uploading ? `Uploading… ${progress}%` : 'Upload Document'}
        </Button>
      )}
    </div>
  );
}

export default FileUploadZone;
