import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  Search,
  Eye,
  Download,
  ArrowLeft,
  TrendingUp,
  Layers,
  Cpu,
  MessageSquare,
  Compass,
  type LucideIcon,
} from 'lucide-react';
import { IdeaCategory, IdeaItem } from '../../types/ideabank';
import { User } from '../../types/auth';
import { PageHero } from '../ui/PageHero';
import { StatCard } from '../ui/StatCard';
import { ProsperityCardShell } from '../ui/ProsperityCardShell';
import { ProsperityBrandCategoryCard } from '../brand/ProsperityBrandCategoryCard';

interface IdeaBankDashboardProps {
  currentUser: User;
  ideas: IdeaItem[];
  onOpenShareModal: () => void;
  onOpenReader: (idea: IdeaItem) => void;
  onDownloadIdea?: (idea: IdeaItem) => void;
}

const CATEGORIES: {
  key: IdeaCategory;
  title: string;
  tag: string;
  icon: LucideIcon;
}[] = [
  { key: 'የፖለቲካ እና ርዕዮተ-ዓለም እሳቤዎች', title: 'የፖለቲካ እና ርዕዮተ-ዓለም እሳቤዎች', tag: 'ርዕዮተ-ዓለም', icon: BookOpen },
  { key: 'የኢኮኖሚና ልማት ፖሊሲ ሀሳቦች', title: 'የኢኮኖሚና ልማት ፖሊሲ ሀሳቦች', tag: 'ኢኮኖሚ', icon: TrendingUp },
  { key: 'የማህበራዊና ህዝብ ግንኙነት ጥናቶች', title: 'የማህበራዊና ህዝብ ግንኙነት ጥናቶች', tag: 'ማህበራዊ', icon: MessageSquare },
  { key: 'የመልካም አስተዳደርና አመራር ጥበብ', title: 'የመልካም አስተዳደርና አመራር ጥበብ', tag: 'አመራር', icon: Layers },
  { key: 'የቴክኖሎጂና አሰራር ፈጠራ', title: 'የቴክኖሎጂና አሰራር ፈጠራ', tag: 'ፈጠራ', icon: Cpu },
];

export const IdeaBankDashboard: React.FC<IdeaBankDashboardProps> = ({
  ideas,
  onOpenShareModal,
  onOpenReader,
  onDownloadIdea,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<IdeaCategory | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const totalViews = ideas.reduce((acc, i) => acc + i.viewsCount, 0);
  const totalDownloads = ideas.reduce((acc, i) => acc + (i.downloadsCount || 0), 0);

  const filteredIdeas = ideas.filter((idea) => {
    const matchesCat = !selectedCategory || idea.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQ =
      !q ||
      idea.title.toLowerCase().includes(q) ||
      idea.authorName.toLowerCase().includes(q) ||
      idea.summary.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHero
        icon={Compass}
        meta="ሞጁል 2.4 · የእውቀትና ሀሳብ ባንክ"
        title="የእውቀትና ሀሳብ ባንክ"
        subtitle="የአመራሮችና አባላት የፖሊሲ፣ ኢኮኖሚና ማህበራዊ ሀሳቦች መጋሪያ"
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
              onClick={onOpenShareModal}
              className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>አዲስ ሀሳብ አጋራ</span>
            </button>
          </>
        }
      />

      {/* Live Totals: Files, Views, Downloads */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="ጠቅላላ ሀሳቦች / ፋይሎች"
          value={ideas.length}
          meta="በ5 ምድቦች የተደራጁ"
          tone="brand"
          icon={Compass}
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
          placeholder="በርዕስ ወይም በፀሐፊ ፈልግ"
          className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:border-[#1E3A8A]"
        />
      </div>

      {/* Category Cards with Prosperity Brand Backdrop */}
      {!selectedCategory && !searchQuery && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {CATEGORIES.map((cat, idx) => {
            const catItems = ideas.filter((i) => i.category === cat.key);
            const catViews = catItems.reduce((sum, i) => sum + i.viewsCount, 0);
            const catDownloads = catItems.reduce((sum, i) => sum + (i.downloadsCount || 0), 0);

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
                idPrefix="idea"
                countLabel="ሀሳቦች"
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
            {selectedCategory ? selectedCategory : 'ሁሉም የተጋሩ ሀሳቦች እና ፋይሎች'} ({filteredIdeas.length})
          </h3>
        </div>

        {filteredIdeas.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">ምንም ፋይል አልተገኘም</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredIdeas.map((idea, idx) => (
              <ProsperityCardShell key={idea.id} index={idx}>
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="max-w-[70%] truncate rounded-md border border-[#1E3A8A]/15 bg-[#1E3A8A]/[0.06] px-2 py-0.5 text-[11px] font-medium text-[#1E3A8A]">
                      {idea.category}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-slate-400 shrink-0">
                      {idea.date}
                    </span>
                  </div>

                  <h4 className="text-sm font-semibold text-slate-900 leading-snug line-clamp-2">
                    {idea.title}
                  </h4>

                  <p className="text-xs text-slate-500 truncate">
                    አቅራቢ: {idea.authorName}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-3 font-mono text-xs tabular-nums text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Eye className="size-3.5 text-[#0284C7]" />
                      {idea.viewsCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Download className="size-3.5 text-[#1E3A8A]" />
                      {idea.downloadsCount || 0}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenReader(idea)}
                      className="px-3 py-1.5 rounded-lg bg-[#1E3A8A] hover:bg-[#172E6E] text-white text-xs font-medium inline-flex items-center gap-1 transition-colors active:scale-[0.97]"
                    >
                      <Eye className="size-3.5 text-[#FACC15]" />
                      <span>አንብብ</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDownloadIdea && onDownloadIdea(idea)}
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
