
import React from 'react';
import { Chapter } from '../types';

interface AnalysisViewProps {
  chapters: Chapter[];
  setChapters: React.Dispatch<React.SetStateAction<Chapter[]>>;
  fileName: string;
  onSplit: () => void;
  isLoading: boolean;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ chapters, setChapters, fileName, onSplit, isLoading }) => {
  const updateChapterTitle = (id: string, newTitle: string) => {
    setChapters(prev => prev.map(chap => chap.id === id ? { ...chap, title: newTitle } : chap));
  };

  const removeChapter = (id: string) => {
    setChapters(prev => prev.filter(chap => chap.id !== id));
  };

  const mergeChapters = (id: string) => {
    const index = chapters.findIndex(c => c.id === id);
    if (index < chapters.length - 1) {
      const current = chapters[index];
      const next = chapters[index + 1];
      const merged: Chapter = {
        ...current,
        title: `${current.title} & ${next.title}`,
        endPage: next.endPage
      };
      const updated = [...chapters];
      updated.splice(index, 2, merged);
      setChapters(updated);
    }
  };

  return (
    <div className="max-w-5xl mx-auto mt-10 p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Structural Map</h2>
            <span className="bg-indigo-600 text-white px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest">{chapters.length} Chapters</span>
          </div>
          <p className="text-gray-400 font-medium truncate max-w-md">Book: <span className="text-gray-600 font-bold">{fileName}</span></p>
        </div>
        <button 
          onClick={onSplit}
          disabled={isLoading || chapters.length === 0}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-200 text-white px-10 py-5 rounded-[24px] font-black text-xl shadow-2xl shadow-indigo-200 transition-all flex items-center gap-3 active:scale-95"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-6 w-6 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              Slicing...
            </span>
          ) : (
            <>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
              Split & Download ZIP
            </>
          )}
        </button>
      </div>

      <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-4 custom-scrollbar">
        {chapters.length === 0 && (
          <div className="text-center py-20 bg-gray-50 rounded-[32px] border-2 border-dashed border-gray-100 text-gray-400 font-bold">
            No chapters detected. Please add sections manually.
          </div>
        )}
        {chapters.map((chapter, index) => (
          <div key={chapter.id} className="bg-white border border-gray-100 rounded-[28px] p-6 hover:border-indigo-300 transition-all shadow-sm hover:shadow-xl group">
            <div className="flex items-center gap-6">
              <div className="flex-shrink-0 w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center font-black text-xl shadow-inner">
                {index + 1}
              </div>
              
              <div className="flex-grow">
                <input 
                  type="text" 
                  value={chapter.title}
                  onChange={(e) => updateChapterTitle(chapter.id, e.target.value)}
                  className="w-full text-xl font-black text-gray-900 bg-transparent border-b-2 border-transparent focus:border-indigo-500 focus:outline-none py-1 transition-colors"
                  placeholder="Chapter Title"
                />
                <div className="flex items-center gap-6 mt-2 text-sm text-gray-400 font-bold uppercase tracking-wider">
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                    PDF Index: {chapter.startPage} – {chapter.endPage}
                  </span>
                  <div className="w-1.5 h-1.5 rounded-full bg-gray-200"></div>
                  <span className="text-indigo-600">{chapter.endPage - chapter.startPage + 1} pages</span>
                </div>
              </div>

              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => mergeChapters(chapter.id)}
                  title="Merge with next"
                  className="p-3 bg-gray-50 hover:bg-indigo-50 rounded-xl text-gray-400 hover:text-indigo-600 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 13l-7 7-7-7" /></svg>
                </button>
                <button 
                  onClick={() => removeChapter(chapter.id)}
                  title="Remove"
                  className="p-3 bg-gray-50 hover:bg-red-50 rounded-xl text-gray-400 hover:text-red-600 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-8">
        <button 
          className="w-full py-5 border-4 border-dashed border-gray-100 rounded-[32px] text-gray-300 font-black text-xl hover:border-indigo-200 hover:text-indigo-400 transition-all flex items-center justify-center gap-3 group"
          onClick={() => setChapters([...chapters, { id: `manual-${Date.now()}`, title: 'Custom Section', startPage: 1, endPage: 1 }])}
        >
          <div className="w-10 h-10 rounded-full border-2 border-current flex items-center justify-center group-hover:scale-110 transition-transform">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
          </div>
          Add Manual Breakpoint
        </button>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 20px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>
    </div>
  );
};

export default AnalysisView;
