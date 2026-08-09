import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  X, 
  CheckCircle2, 
  History, 
  FileText, 
  Image as ImageIcon, 
  Trash2, 
  Download,
  Calendar,
  Database,
  Cloud,
  Layers,
  Sparkles,
  ShieldCheck,
  Search,
  Filter,
  User as UserIcon
} from 'lucide-react';

export default function UserDashboard() {
  const { 
    user, 
    history, 
    isDashboardOpen, 
    setIsDashboardOpen, 
    deleteHistoryItem, 
    clearHistory,
    isCloudSynced 
  } = useAuth();

  const [activeTab, setActiveTab] = useState('history'); // 'history' | 'profile' | 'cloud'
  const [filterType, setFilterType] = useState('all'); // 'all' | 'pdf' | 'image'
  const [searchQuery, setSearchQuery] = useState('');

  if (!isDashboardOpen) return null;

  const filteredHistory = history.filter((item) => {
    const matchesFilter = filterType === 'all' || item.type === filterType;
    const matchesSearch = !searchQuery || item.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const downloadHistoryImage = (item) => {
    if (!item.cleanDataUrl && !item.thumbnailUrl) return;
    const url = item.cleanDataUrl || item.thumbnailUrl;
    const a = document.createElement('a');
    a.href = url;
    a.download = (item.title.replace(/\.[^/.]+$/, '') || 'document') + '_clean.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        className="relative w-full max-w-3xl rounded-3xl bg-white p-4 sm:p-6 lg:p-8 border border-slate-200 shadow-2xl animate-in zoom-in-95 duration-150 max-h-[92dvh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={() => setIsDashboardOpen(false)}
          className="absolute top-4 right-4 sm:top-5 sm:right-5 w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors z-10"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Dashboard Header & User Card */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 sm:pb-5 border-b border-slate-100 gap-3 sm:gap-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            {user?.photoURL ? (
              <img src={user.photoURL} alt="User Avatar" className="w-11 h-11 sm:w-13 sm:h-13 rounded-2xl border border-slate-200 object-cover shadow-xs flex-shrink-0" />
            ) : (
              <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-base sm:text-lg font-bold text-white uppercase shadow-xs flex-shrink-0">
                {user?.name ? user.name[0] : 'U'}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 truncate">{user?.name || 'Registered Member'}</h3>
                <span className="text-[9px] sm:text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1 border border-emerald-200">
                  <CheckCircle2 className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-emerald-600" /> Free Tier
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 truncate">{user?.email}</p>
            </div>
          </div>

          {/* Firebase Backend Sync Badge */}
          <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] sm:text-xs font-semibold text-emerald-800 self-start sm:self-auto">
            <Cloud className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 animate-pulse flex-shrink-0" />
            <span>Cloud Sync Active</span>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 py-3 sm:py-4 border-b border-slate-100 flex-shrink-0">
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-[10px] uppercase font-bold text-slate-500">Processed Files</p>
            <p className="text-base font-extrabold text-slate-900 mt-0.5">{history.length}</p>
            <p className="text-[10px] text-emerald-600 font-semibold mt-0.5">Stored in Cloud</p>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-[10px] uppercase font-bold text-slate-500">Watermarks Removed</p>
            <p className="text-base font-extrabold text-emerald-600 mt-0.5">
              {history.reduce((acc, h) => acc + (h.watermarksRemoved || 1), 0)}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">100% Seamless</p>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-[10px] uppercase font-bold text-slate-500">Backend Storage</p>
            <p className="text-base font-extrabold text-amber-600 mt-0.5">Firebase + IDB</p>
            <p className="text-[10px] text-slate-500 mt-0.5">Cloud Synced</p>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-[10px] uppercase font-bold text-slate-500">Free Tier Limit</p>
            <p className="text-base font-extrabold text-teal-600 mt-0.5">Unlimited</p>
            <p className="text-[10px] text-slate-500 mt-0.5">Original Resolution</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center justify-between pt-4 pb-2">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button
              onClick={() => setActiveTab('history')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'history'
                  ? 'bg-white text-emerald-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Work History ({history.length})
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'profile'
                  ? 'bg-white text-emerald-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Account Details
            </button>
          </div>

          {activeTab === 'history' && history.length > 0 && (
            <button
              onClick={clearHistory}
              className="text-xs font-semibold text-slate-500 hover:text-rose-600 transition-colors"
            >
              Clear History
            </button>
          )}
        </div>

        {/* Tab 1: Work History Gallery */}
        {activeTab === 'history' && (
          <div className="flex-1 min-h-0 flex flex-col pt-2">
            {/* Filter & Search Toolbar */}
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search processed documents..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8.5 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 focus:outline-none text-xs text-slate-800 transition-colors"
                />
              </div>

              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 border border-slate-200 text-xs">
                <button
                  onClick={() => setFilterType('all')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                    filterType === 'all' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilterType('pdf')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                    filterType === 'pdf' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  PDF
                </button>
                <button
                  onClick={() => setFilterType('image')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                    filterType === 'image' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  JPG
                </button>
              </div>
            </div>

            {/* History List */}
            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {filteredHistory.length === 0 ? (
                <div className="p-12 text-center border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center">
                  <History className="w-8 h-8 text-slate-300 mb-2" />
                  <p className="text-xs font-bold text-slate-700">No projects found.</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Watermarks removed will be safely saved in your Firebase database.</p>
                </div>
              ) : (
                filteredHistory.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200 hover:border-emerald-300 transition-all flex items-center justify-between gap-3 shadow-sm group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {item.thumbnailUrl ? (
                        <img 
                          src={item.thumbnailUrl} 
                          alt="Thumbnail" 
                          className="w-12 h-10 rounded-lg object-cover border border-slate-200 bg-white shadow-xs" 
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 border border-emerald-200 flex items-center justify-center flex-shrink-0">
                          {item.type === 'pdf' ? (
                            <FileText className="w-5 h-5 text-emerald-700" />
                          ) : (
                            <ImageIcon className="w-5 h-5 text-amber-700" />
                          )}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate max-w-xs">{item.title}</p>
                        <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-500">
                          <span className="capitalize font-semibold text-emerald-700">{item.type}</span>
                          <span>•</span>
                          <span>{item.pagesCount || 1} {item.pagesCount === 1 ? 'page' : 'pages'}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            {new Date(item.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => downloadHistoryImage(item)}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 border border-emerald-200 transition-colors flex items-center gap-1.5 shadow-xs"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                      <button
                        onClick={() => deleteHistoryItem(item.id)}
                        className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Delete record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Account Details */}
        {activeTab === 'profile' && (
          <div className="flex-1 min-h-0 overflow-y-auto pt-3 space-y-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Account Credentials</h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 text-[11px] block">Full Name</span>
                  <span className="font-semibold text-slate-800">{user?.name || 'Registered Member'}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">Email Address</span>
                  <span className="font-semibold text-slate-800">{user?.email || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">Authentication Provider</span>
                  <span className="font-semibold text-slate-800 capitalize">{user?.authProvider || 'Firebase Email / Google'}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">Member Since</span>
                  <span className="font-semibold text-slate-800">
                    {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Active'}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <h5 className="text-xs font-bold text-emerald-900">Free Forever Benefits</h5>
                <p className="text-[11px] text-emerald-700 mt-0.5 leading-relaxed">
                  Your account has unlimited access to high-resolution watermark inpainting, multi-page PDF reconstruction, and cloud history synchronization.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
