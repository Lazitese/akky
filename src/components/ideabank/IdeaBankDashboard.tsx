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
} from 'lucide-react';
import { IdeaCategory, IdeaItem } from '../../types/ideabank';
import { User } from '../../types/auth';
import { PageHero } from '../ui/PageHero';
import { StatCard } from '../ui/StatCard';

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
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: 'የፖለቲካ እና ርዕዮተ-ዓለም እሳቤዎች', title: 'የፖለቲካ እና ርዕዮተ-ዓለም እሳቤዎች', icon: BookOpen },
  { key: 'የኢኮኖሚና ልማት ፖሊሲ ሀሳቦች', title: 'የኢኮኖሚና ልማት ፖሊሲ ሀሳቦች', icon: TrendingUp },
  { key: 'የማህበራዊና ህዝብ ግንኙነት ጥናቶች', title: 'የማህበራዊና ህዝብ ግንኙነት ጥናቶች', icon: MessageSquare },
  { key: 'የመልካም አስተዳደርና አመራር ጥበብ', title: 'የመልካም አስተዳደርና አመራር ጥበብ', icon: Layers },
  { key: 'የቴክኖሎጂና አሰራር ፈጠራ', title: 'የቴክኖሎጂና አሰራር ፈጠራ', icon: Cpu },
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
        />
        <StatCard
          label="ጠቅላላ እይታ (Views)"
          value={totalViews}
          meta="በሁሉም ፋይሎች የተመዘገበ"
          tone="success"
        />
        <StatCard
          label="ጠቅላላ ማውረድ (Downloads)"
          value={totalDownloads}
          meta="በሁሉም ፋይሎች የወረዱ"
          tone="default"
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
          className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-white text-xs focus:outline-none focus:border-[#22177a]"
        />
      </div>

      {/* Category Cards with Per-Category Views & Downloads */}
      {!selectedCategory && !searchQuery && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const catItems = ideas.filter((i) => i.category === cat.key);
            const catViews = catItems.reduce((sum, i) => sum + i.viewsCount, 0);
            const catDownloads = catItems.reduce((sum, i) => sum + (i.downloadsCount || 0), 0);

            return (
              <button
                key={cat.key}
                onClick={() => setSelectedCategory(cat.key)}
                className="text-left rounded-xl bg-white border border-slate-200 hover:border-[#22177a] p-5 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-lg bg-slate-100 text-[#22177a] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-mono tabular-nums text-slate-500">
                      {catItems.length} ፋይሎች
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900">{cat.title}</h3>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-mono tabular-nums text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5 text-slate-400" />
                    {catViews} እይታ
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Download className="w-3.5 h-3.5 text-slate-400" />
                    {catDownloads} ማውረድ
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Files List with Per-File Views & Downloads */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-semibold text-slate-900">
            {selectedCategory ? selectedCategory : 'ሁሉም የተጋሩ ሀሳቦች እና ፋይሎች'} ({filteredIdeas.length})
          </h3>
        </div>

        {filteredIdeas.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">ምንም ፋይል አልተገኘም</div>
        ) : (
          <div className="space-y-2.5">
            {filteredIdeas.map((idea) => (
              <div
                key={idea.id}
                className="rounded-xl border border-slate-200 p-4 hover:border-[#22177a] transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[#22177a] text-[11px] font-medium">
                      {idea.category}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">{idea.date}</span>
                  </div>
                  <h4 className="text-sm font-semibold text-slate-900 truncate">{idea.title}</h4>
                  <p className="text-xs text-slate-500 line-clamp-1">
                    {idea.authorName} · {idea.summary}
                  </p>
                </div>

                <div className="flex items-center justify-between lg:justify-end gap-3 shrink-0 border-t lg:border-t-0 pt-2.5 lg:pt-0 border-slate-100">
                  <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5 text-slate-400" />
                      {idea.viewsCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Download className="w-3.5 h-3.5 text-slate-400" />
                      {idea.downloadsCount || 0}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onOpenReader(idea)}
                      className="px-3 py-1.5 rounded-lg bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-medium inline-flex items-center gap-1 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>አንብብ</span>
                    </button>
                    <button
                      onClick={() => onDownloadIdea && onDownloadIdea(idea)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-medium inline-flex items-center gap-1 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>አውርድ</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
