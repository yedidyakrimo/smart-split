
import React, { useRef, useState } from 'react';

interface DropzoneProps {
  onFileSelect: (file: File) => void;
}

const Dropzone: React.FC<DropzoneProps> = ({ onFileSelect }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type === 'application/pdf') {
        onFileSelect(file);
      } else {
        alert("Please upload PDF files only.");
      }
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div 
      className={`relative group cursor-pointer transition-all duration-500 ${isDragging ? 'scale-[1.02]' : 'scale-100'}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <div className={`absolute -inset-1 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-[44px] blur opacity-25 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 ${isDragging ? 'opacity-100 animate-pulse' : ''}`}></div>
      
      <div className="relative bg-white rounded-[40px] flex flex-col items-center justify-center p-16 md:p-28 border-2 border-dashed border-gray-100 group-hover:border-indigo-200 transition-colors">
        <div className="mb-10 w-24 h-24 bg-indigo-50 text-indigo-600 rounded-[32px] flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
          <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>
        
        <h2 className="text-4xl font-black text-gray-900 mb-4 text-center">Drag your book here</h2>
        <p className="text-gray-500 text-xl mb-12 text-center max-w-md leading-relaxed font-medium">
          Upload a full book PDF, and our AI will perform an instant X-ray of the chapter structure.
        </p>
        
        <div className="px-12 py-5 bg-gray-900 text-white rounded-3xl font-black text-2xl shadow-2xl group-hover:bg-indigo-600 transition-all">
          Choose file from computer
        </div>

        <div className="mt-12 flex items-center gap-3 text-gray-400 font-bold uppercase tracking-widest text-xs">
          <div className="w-8 h-px bg-gray-100"></div>
          Supports scanned PDF and source files
          <div className="w-8 h-px bg-gray-100"></div>
        </div>

        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="application/pdf"
          onChange={handleFileInput}
        />
      </div>
    </div>
  );
};

export default Dropzone;
