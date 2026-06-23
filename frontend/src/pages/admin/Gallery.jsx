import { useState, useRef } from 'react';
import { Upload, Trash2, ImageIcon, X, Search, ExternalLink, Copy } from 'lucide-react';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const MOCK_GALLERY = [
  { id: 'g1', url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&auto=format&fit=crop', name: 'digital-summit-banner.jpg', category: 'events', size: '234 KB' },
  { id: 'g2', url: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=400&auto=format&fit=crop', name: 'climate-forum.jpg', category: 'events', size: '189 KB' },
  { id: 'g3', url: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=400&auto=format&fit=crop', name: 'leadership-workshop.jpg', category: 'events', size: '312 KB' },
  { id: 'g4', url: 'https://images.unsplash.com/photo-1598618443855-232ee0f819f6?w=400&auto=format&fit=crop', name: 'digital-literacy.jpg', category: 'projects', size: '156 KB' },
  { id: 'g5', url: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=400&auto=format&fit=crop', name: 'green-abuja.jpg', category: 'projects', size: '198 KB' },
  { id: 'g6', url: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400&auto=format&fit=crop', name: 'water-access.jpg', category: 'projects', size: '267 KB' },
  { id: 'g7', url: 'https://images.unsplash.com/photo-1556761175-4b46a572b786?w=400&auto=format&fit=crop', name: 'entrepreneurship.jpg', category: 'projects', size: '143 KB' },
  { id: 'g8', url: 'https://images.unsplash.com/photo-1492538368677-f6e0afe31dcc?w=400&auto=format&fit=crop', name: 'annual-showcase.jpg', category: 'events', size: '289 KB' },
];

export default function Gallery() {
  const toast = useToast();
  const [images, setImages] = useState(MOCK_GALLERY);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  const filtered = images.filter((img) => {
    const matchSearch = img.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'all' || img.category === category;
    return matchSearch && matchCat;
  });

  function simulateUpload(files) {
    if (!files?.length) return;
    const newImages = Array.from(files).map((file, i) => ({
      id: `g${Date.now()}-${i}`,
      url: URL.createObjectURL(file),
      name: file.name,
      category: 'general',
      size: `${Math.round(file.size / 1024)} KB`,
    }));
    setImages((prev) => [...newImages, ...prev]);
    toast({ type: 'success', title: `${files.length} image${files.length > 1 ? 's' : ''} uploaded`, message: 'In production these will be sent to Cloudinary.' });
  }

  function handleFileInput(e) { simulateUpload(e.target.files); e.target.value = ''; }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    simulateUpload(e.dataTransfer.files);
  }

  function handleDelete(id) {
    setImages((prev) => prev.filter((img) => img.id !== id));
    toast({ type: 'success', title: 'Image removed' });
  }

  function copyUrl(url) {
    navigator.clipboard.writeText(url).then(() => toast({ type: 'info', title: 'URL copied to clipboard' }));
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gallery & Media</h1>
          <p className="text-sm text-gray-500 mt-0.5">{images.length} images</p>
        </div>
        <button onClick={() => inputRef.current?.click()} className="btn-primary gap-2 text-sm">
          <Upload size={16}/> Upload Images
        </button>
        <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFileInput} />
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`relative mb-6 border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 ${
          dragOver
            ? 'border-[var(--color-ags-primary)] bg-[var(--color-ags-pale)]'
            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
        }`}
      >
        <div className="flex flex-col items-center gap-2">
          <div className="w-12 h-12 rounded-full bg-[var(--color-ags-pale)] flex items-center justify-center">
            <Upload size={20} className="text-[var(--color-ags-primary)]" />
          </div>
          <p className="text-sm font-semibold text-gray-700">
            {dragOver ? 'Drop images here' : 'Click to upload or drag & drop'}
          </p>
          <p className="text-xs text-gray-400">PNG, JPG, WebP up to 10 MB each</p>
          <p className="text-xs text-gray-400 mt-1 italic">
            In production this uploads to Cloudinary and returns a URL
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="form-input pl-9 text-sm" placeholder="Search images…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2">
          {['all','events','projects','general'].map((c) => (
            <button key={c} onClick={() => setCategory(c)}
              className={`px-3 py-2 rounded-full text-sm font-medium transition-colors ${category===c ? 'bg-[var(--color-ags-primary)] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {c.charAt(0).toUpperCase()+c.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {filtered.length === 0 && (
          <div className="col-span-4 text-center py-16 text-gray-400 text-sm">No images found.</div>
        )}
        {filtered.map((img) => (
          <div key={img.id} className="group relative rounded-xl overflow-hidden bg-gray-100 aspect-square border border-gray-200">
            <img src={img.url} alt={img.name} className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105" />
            {/* Hover overlay */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all duration-200 flex flex-col justify-between p-2.5 opacity-0 group-hover:opacity-100">
              <div className="flex justify-end gap-1">
                <button onClick={() => copyUrl(img.url)} className="p-1.5 bg-white/90 rounded-lg text-gray-700 hover:bg-white transition-colors" title="Copy URL">
                  <Copy size={13}/>
                </button>
                <a href={img.url} target="_blank" rel="noopener noreferrer" className="p-1.5 bg-white/90 rounded-lg text-gray-700 hover:bg-white transition-colors" title="Open full size">
                  <ExternalLink size={13}/>
                </a>
                <button onClick={() => setDeleteTarget(img.id)} className="p-1.5 bg-red-500/90 rounded-lg text-white hover:bg-red-600 transition-colors" title="Delete">
                  <X size={13}/>
                </button>
              </div>
              <div className="bg-black/60 rounded-lg px-2 py-1.5">
                <p className="text-white text-[11px] font-medium truncate">{img.name}</p>
                <p className="text-white/60 text-[10px]">{img.size}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)}
        onConfirm={() => handleDelete(deleteTarget)} title="Delete Image"
        message="Are you sure you want to permanently delete this image? This cannot be undone."
      />
    </div>
  );
}
