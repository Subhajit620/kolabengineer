import { useRef, useState } from 'react';
import { Image as ImageIcon, Loader2, Upload, X } from 'lucide-react';
import { api } from '../utils/api';
import { useApp } from '../context/AppContext';

export default function ImageUploadField({
  id,
  label = 'Cover Image',
  value = '',
  onChange,
  placeholder = 'https://... or upload an image',
}) {
  const { showToast } = useApp();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  async function processFile(file) {
    if (!file) return;
    if (!/^image\/(png|jpeg|webp|gif)$/i.test(file.type)) {
      showToast('Please select a PNG, JPG, WebP, or GIF image.', 'error');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      showToast('Image must be smaller than 4 MB.', 'error');
      return;
    }

    setUploading(true);
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Could not read file.'));
        reader.readAsDataURL(file);
      });
      const res = await api.uploadImage({ dataUrl, filename: file.name });
      onChange?.(res.url);
      showToast('Image uploaded!');
    } catch (err) {
      showToast(err.message || 'Image upload failed.', 'error');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1 flex items-center gap-1.5 text-xs font-bold text-slate-700">
        <ImageIcon className="h-3.5 w-3.5 text-emerald-600" />
        {label} <span className="font-normal text-slate-400">(drag &amp; drop or URL)</span>
      </label>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          processFile(e.dataTransfer.files?.[0]);
        }}
        className={`flex items-center gap-2 rounded-xl border p-1.5 transition ${
          dragOver ? 'border-sky-400 bg-sky-50/70' : 'border-slate-200 bg-white'
        }`}
      >
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent px-2 py-1 font-mono text-xs text-slate-800 outline-none"
        />

        {value && (
          <button
            type="button"
            aria-label="Clear image"
            onClick={() => onChange?.('')}
            className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={(e) => processFile(e.target.files?.[0])}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-sky-50 px-2.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-100 disabled:opacity-50"
        >
          {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
          {uploading ? 'Uploading…' : 'Upload'}
        </button>
      </div>

      {value && (
        <div className="mt-2 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50">
          <img
            src={value}
            alt="Uploaded preview"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className="h-24 w-full object-cover"
          />
        </div>
      )}
    </div>
  );
}
