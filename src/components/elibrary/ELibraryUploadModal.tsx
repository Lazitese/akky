import React, { useState } from 'react';
import { X, Upload, CheckCircle2, FileText } from 'lucide-react';
import { LibraryCategory, LibraryItem, MediaType } from '../../types/elibrary';
import { User } from '../../types/auth';

interface ELibraryUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onAddItem: (item: LibraryItem) => void;
}

const CATEGORIES: LibraryCategory[] = [
  'የፓርቲው ሰነዶች',
  'የተለያዩ ጥናቶች ዶክመንት',
  'የስልጠና ዶክመንት',
  'የመፅሄት ህትመቶች',
  'ቪዲዮዎች',
  'ኦዲዮዎች እና ምስሎች',
];

export const ELibraryUploadModal: React.FC<ELibraryUploadModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onAddItem,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<LibraryCategory>('የፓርቲው ሰነዶች');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  if (!isOpen) return null;

  const inferMediaType = (cat: LibraryCategory, fileName?: string): MediaType => {
    if (cat === 'ቪዲዮዎች') return 'video';
    if (cat === 'ኦዲዮዎች እና ምስሎች') {
      if (fileName && /\.(jpg|jpeg|png|webp)$/i.test(fileName)) return 'image';
      return 'audio';
    }
    return 'pdf';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const sizeMb = selectedFile
      ? `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB`
      : '1.5 MB';

    const newItem: LibraryItem = {
      id: `lib-${Date.now()}`,
      code: `LIB-${Math.floor(1000 + Math.random() * 9000)}`,
      title: title.trim(),
      category,
      mediaType: inferMediaType(category, selectedFile?.name),
      description: `${category} — በ${currentUser.name} የተጫነ ሰነድ`,
      authorOrPublisher: currentUser.name,
      publishDate: new Date().toISOString().split('T')[0],
      fileSize: sizeMb,
      tags: [category],
      downloadsCount: 0,
      viewsCount: 0,
      isAvailableOffline: true,
    };

    onAddItem(newItem);
    setTitle('');
    setSelectedFile(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full shadow-lg overflow-hidden animate-fadeIn">
        <div className="px-5 py-4 bg-[#22177a] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Upload className="w-4 h-4 text-amber-300" />
            <span>ወደ ዲጂታል ቤተ-መጽሐፍት ፋይል ጫን</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-white"
            aria-label="ዝጋ"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">ርዕስ (Title) *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="የሰነዱ ወይም ፋይሉ ርዕስ"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#22177a]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">ምድብ (Category) *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as LibraryCategory)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs focus:outline-none focus:border-[#22177a]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              ፋይል ይምረጡ (File Upload) *
            </label>
            <label className="flex flex-col items-center justify-center gap-2 p-5 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 hover:border-[#22177a] cursor-pointer transition-colors">
              <FileText className="w-6 h-6 text-[#22177a]" />
              <span className="text-xs font-medium text-slate-700 text-center">
                {selectedFile ? selectedFile.name : 'PDF, Word, Video, Audio ወይም ምስል ይምረጡ'}
              </span>
              <input
                type="file"
                className="hidden"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600"
            >
              ሰርዝ
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-medium inline-flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4 text-amber-300" />
              <span>ፋይል ጫን</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
