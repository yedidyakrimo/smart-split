
import React from 'react';

interface HeaderProps {
  onReset: () => void;
}

const Header: React.FC<HeaderProps> = ({ onReset }) => {
  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 py-6 px-10 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-4 cursor-pointer group" onClick={onReset}>
        <div className="bg-indigo-600 text-white p-2.5 rounded-2xl shadow-lg shadow-indigo-100 group-hover:rotate-12 transition-transform">
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <span className="text-2xl font-black text-gray-900 tracking-tighter uppercase">Smart Split <span className="text-indigo-600">PDF</span></span>
      </div>
      
      <div className="flex items-center gap-10">
        <div className="hidden lg:flex items-center gap-8 text-sm font-black text-gray-400 uppercase tracking-widest">
          <button onClick={onReset} className="hover:text-indigo-600 transition-colors">Tools</button>
          <a href="#" className="hover:text-indigo-600 transition-colors">Pricing</a>
          <a href="#" className="hover:text-indigo-600 transition-colors">Enterprise</a>
        </div>
        <button className="px-6 py-3 bg-gray-900 text-white rounded-2xl font-bold text-sm hover:bg-indigo-600 transition-all shadow-xl shadow-gray-200">
          Sign In
        </button>
      </div>
    </nav>
  );
};

export default Header;