import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  Search,
  Eye,
  Download,
  ArrowLeft,
  FileText,
  GraduationCap,
  Newspaper,
  Video,
  Headphones,
  Layers,
  BookMarked,
  type LucideIcon,
} from 'lucide-react';
import { LibraryCategory, LibraryItem } from '../../types/elibrary';
import { User } from '../../types/auth';
import { PageHero } from '../ui/PageHero';
import { StatCard } from '../ui/StatCard';
import { ProsperityCardShell } from '../ui/ProsperityCardShell';
import { ProsperityBrandCategoryCard } from '../brand/ProsperityBrandCategoryCard';

interface ELibraryDashboardProps {
  currentUser: User;
  items: LibraryItem[];
  onOpenUploadModal: () => void;
  onOpenReader: (item: LibraryItem) => void;
  onOpenMedia: (item: LibraryItem) => void;
  onDownloadItem?: (item: LibraryItem) => void;
}

const CATEGORIES: {
  key: LibraryCategory;
  title: string;
  tag: string;
  icon: LucideIcon;
}[] = [
  { key: 'የፓርቲው ሰነዶች', title: 'የፓርቲው ሰነዶች', tag: 'ሰነዶች', icon: FileText },
  { key: 'የተለያዩ ጥናቶች ዶክመንት', title: 'የተለያዩ ጥናቶች ዶክመንት', tag: 'ጥናት', icon: Layers },
  { key: 'የስልጠና ዶክመንት', title: 'የስልጠና ዶክመንት', tag: 'ስልጠና', icon: GraduationCap },
  { key: 'የመፅሄት ህትመቶች', title: 'የመፅሄት ህትመቶች', tag: 'ህትመት', icon: Newspaper },
  { key: 'ቪዲዮዎች', title: 'ቪዲዮዎች', tag: 'ቪዲዮ', icon: Video },
  { key: 'ኦዲዮዎች እና ምስሎች', title: 'ኦዲዮዎች እና ምስሎች', tag: 'ኦዲዮና ምስል', icon: Headphones },
];

export const ELibraryDashboard: React.FC<ELibraryDashboardProps> = ({
  items,
  onOpenUploadModal,
  onOpenReader,
  onOpenMedia,
  onDownloadItem,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<LibraryCategory | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const totalViews = items.reduce((acc, i) => acc + i.viewsCount, 0);
  const totalDownloads = items.reduce((acc, i) => acc + i.downloadsCount, 0);

  const filteredItems = items.filter((item) => {
    const matchesCat = !selectedCategory || item.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQ =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.authorOrPublisher.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  const handleOpenItem = (item: LibraryItem) => {
    if (item.mediaType === 'video' || item.mediaType === 'audio' || item.mediaType === 'image') {
      onOpenMedia(item);
    } else {
      onOpenReader(item);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHero
        icon={BookMarked}
        meta="ሞጁል 2.5 · ዲጂታል ቤተ-መጽሐፍት"
        title="ዲጂታል ቤተ-መጽሐፍት"
        subtitle="የፓርቲ ሰነዶች፣ ጥናቶች፣ የስልጠና ዶክመንቶች፣ መጽሄቶች፣ ቪዲዮና ኦዲዮ ማደራጃ"
        actions={
          <>
            {selectedCategory && (
              <button
                onClick={() => setSelectedCategory(null)}
                className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>ወደ ምድቦች</span>
              </button>
            )}
            <button
              onClick={onOpenUploadModal}
              className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>አዲስ ፋይል ጫን</span>
            </button>
          </>
        }
      />

      {/* Live Totals */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="ጠቅላላ ፋይሎች"
          value={items.length}
          meta="በ6 ምድቦች የተደራጁ"
          tone="brand"
          icon={BookMarked}
          sparkVariant="rise"
          index={0}
        />
        <StatCard
          label="ጠቅላላ እይታ (Views)"
          value={totalViews}
          meta="በሁሉም ፋይሎች የተመዘገበ"
          tone="sky"
          icon={Eye}
          sparkVariant="climb"
          index={1}
        />
        <StatCard
          label="ጠቅላላ ማውረድ (Downloads)"
          value={totalDownloads}
          meta="በሁሉም ፋይሎች የወረዱ"
          tone="brand"
          icon={Download}
          sparkVariant="surge"
          index={2}
        />
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="በርዕስ ወይም በምድብ ፈልግ"
          className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:border-[#1E3A8A]"
        />
      </div>

      {/* 6 Unique Prosperity Branded Category Shelf Cards */}
      {!selectedCategory && !searchQuery && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {CATEGORIES.map((cat, idx) => {
            const catItems = items.filter((i) => i.category === cat.key);
            const catViews = catItems.reduce((sum, i) => sum + i.viewsCount, 0);
            const catDownloads = catItems.reduce((sum, i) => sum + i.downloadsCount, 0);

            return (
              <ProsperityBrandCategoryCard
                key={cat.key}
                title={cat.title}
                tag={cat.tag}
                icon={cat.icon}
                fileCount={catItems.length}
                viewsCount={catViews}
                downloadsCount={catDownloads}
                index={idx}
                onClick={() => setSelectedCategory(cat.key)}
              />
            );
          })}
        </div>
      )}

      {/* 3-Column Files Grid with Per-File Views & Downloads */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-semibold text-slate-900">
            {selectedCategory ? selectedCategory : 'ሁሉም የቤተ-መጽሐፍት ፋይሎች'} ({filteredItems.length})
          </h3>
        </div>

        {filteredItems.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">ምንም ፋይል አልተገኘም</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredItems.map((item, idx) => (
              <ProsperityCardShell key={item.id} index={idx}>
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="max-w-[65%] truncate rounded-md border border-[#1E3A8A]/15 bg-[#1E3A8A]/[0.06] px-2 py-0.5 text-[11px] font-medium text-[#1E3A8A]">
                      {item.category}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-slate-400 shrink-0">
                      {item.fileSize} · {item.publishDate}
                    </span>
                  </div>
                  <h4 className="text-sm font-semibold text-slate-900 leading-snug line-clamp-2">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-500 truncate">{item.authorOrPublisher}</p>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-3 font-mono text-xs tabular-nums text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Eye className="size-3.5 text-[#0284C7]" />
                      {item.viewsCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Download className="size-3.5 text-[#1E3A8A]" />
                      {item.downloadsCount}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenItem(item)}
                      className="px-3 py-1.5 rounded-lg bg-[#1E3A8A] hover:bg-[#172E6E] text-white text-xs font-medium inline-flex items-center gap-1 transition-colors active:scale-[0.97]"
                    >
                      <BookOpen className="size-3.5 text-[#FACC15]" />
                      <span>ክፈት</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDownloadItem && onDownloadItem(item)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-medium inline-flex items-center gap-1 transition-colors active:scale-[0.97]"
                    >
                      <Download className="size-3.5" />
                      <span>አውርድ</span>
                    </button>
                  </div>
                </div>
              </ProsperityCardShell>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
