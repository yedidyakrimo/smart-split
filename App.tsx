
import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import Dropzone from './components/Dropzone';
import AnalysisView from './components/AnalysisView';
import { AppState, Chapter, PDFMetadata } from './types';
import { analyzePDFStructure } from './services/geminiService';
import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';

// PDF.js global
declare const pdfjsLib: any;
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [file, setFile] = useState<File | null>(null);
  const [metadata, setMetadata] = useState<PDFMetadata | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');

  const reset = () => {
    setAppState(AppState.IDLE);
    setFile(null);
    setMetadata(null);
    setChapters([]);
    setResultBlob(null);
    setProcessingProgress(0);
    setStatusMessage('');
  };

  const goBack = () => {
    if (appState === AppState.ANALYZING || appState === AppState.REVIEW) {
      setAppState(AppState.IDLE);
      setFile(null);
    } else if (appState === AppState.COMPLETED) {
      reset();
    }
  };

  const extractMultiSampleText = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const totalPages = pdf.numPages;
    let combinedText = '';

    const ranges = [
      { start: 1, end: Math.min(50, totalPages), label: 'START/TOC' },
      { start: Math.max(1, Math.floor(totalPages / 2) - 5), end: Math.min(totalPages, Math.floor(totalPages / 2) + 5), label: 'MIDDLE' },
      { start: Math.max(1, totalPages - 25), end: totalPages, label: 'FINAL_PAGES_VERIFICATION' }
    ];

    for (const range of ranges) {
      combinedText += `\n\n--- SECTION: ${range.label} ---\n`;
      for (let i = range.start; i <= range.end; i++) {
        try {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const strings = content.items.map((item: any) => item.str);
          combinedText += `\n[PHYSICAL PDF PAGE ${i}]\n`;
          combinedText += strings.join(' ') + '\n';
        } catch (err) {
          console.warn(`Extraction error on page ${i}`);
        }
      }
    }
    return combinedText;
  };

  const handleFileSelect = useCallback(async (selectedFile: File) => {
    setFile(selectedFile);
    setAppState(AppState.ANALYZING);
    setStatusMessage('Calibrating pages and analyzing book structure...');
    
    try {
      const arrayBuffer = await selectedFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const totalPages = pdfDoc.getPageCount();
      
      const multiSampleText = await extractMultiSampleText(selectedFile);

      setMetadata({
        name: selectedFile.name,
        size: selectedFile.size,
        totalPages: totalPages,
        contentSnippet: multiSampleText
      });

      setStatusMessage('AI is identifying chapters and verifying locations...');
      const detected = await analyzePDFStructure(multiSampleText, totalPages);
      setChapters(detected);
      setAppState(AppState.REVIEW);
    } catch (e) {
      console.error(e);
      alert("Error analyzing file. Please ensure it's a valid PDF.");
      setAppState(AppState.IDLE);
    }
  }, []);

  const handleAction = async () => {
    setAppState(AppState.PROCESSING);
    setProcessingProgress(0);
    setStatusMessage('Performing high-precision split...');

    try {
      if (!file) return;
      const arrayBuffer = await file.arrayBuffer();
      const mainPdf = await PDFDocument.load(arrayBuffer);
      const zip = new JSZip();
      
      for (let i = 0; i < chapters.length; i++) {
        const chap = chapters[i];
        setStatusMessage(`Extracting: ${chap.title}`);
        const newPdf = await PDFDocument.create();
        
        const start = Math.max(0, Math.round(chap.startPage) - 1);
        const end = Math.min(mainPdf.getPageCount() - 1, Math.round(chap.endPage) - 1);
        
        if (start <= end) {
          const pageIndices = Array.from({ length: end - start + 1 }, (_, k) => start + k);
          const pages = await newPdf.copyPages(mainPdf, pageIndices);
          pages.forEach(p => newPdf.addPage(p));
          
          const safeTitle = chap.title.replace(/[^\w\s]/gi, '').replace(/\s+/g, '_').substring(0, 50);
          const fileName = `${String(i+1).padStart(3, '0')}_${safeTitle || 'Chapter'}.pdf`;
          zip.file(fileName, await newPdf.save());
        }
        setProcessingProgress(Math.round(((i + 1) / chapters.length) * 100));
      }
      
      const blob = await zip.generateAsync({ type: "blob" });
      setResultBlob(blob);
      setAppState(AppState.COMPLETED);
    } catch (err) {
      console.error(err);
      alert("Action failed. The file might be protected.");
      setAppState(AppState.REVIEW);
    }
  };

  const downloadFile = () => {
    if (!resultBlob) return;
    const url = URL.createObjectURL(resultBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SmartSplit_${file?.name.replace('.pdf', '')}_${Date.now()}.zip`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#FBFBFE] flex flex-col font-sans text-gray-900" dir="ltr">
      <Header onReset={reset} />

      <main className="flex-grow pb-24">
        {appState !== AppState.IDLE && appState !== AppState.PROCESSING && appState !== AppState.ANALYZING && (
          <div className="max-w-6xl mx-auto px-6 pt-8 text-left">
            <button onClick={goBack} className="group flex items-center gap-2 text-gray-400 hover:text-indigo-600 font-bold transition-all">
              <div className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center group-hover:border-indigo-200 group-hover:bg-indigo-50">
                <svg className="w-4 h-4 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
              </div>
              Back
            </button>
          </div>
        )}

        {appState === AppState.IDLE && (
          <div className="pt-20 animate-in fade-in duration-1000">
            <div className="text-center mb-16 px-6">
              <h1 className="text-8xl font-black mb-6 tracking-tight leading-tight text-gray-900">
                Smart Split <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">PDF</span>
              </h1>
              <p className="text-2xl text-gray-500 max-w-2xl mx-auto font-medium leading-relaxed">
                The smartest way to split books into chapters. <br/>
                <span className="text-indigo-600 font-bold">Artificial Intelligence</span> that identifies book structure with perfect precision.
              </p>
            </div>
            
            <div className="max-w-4xl mx-auto px-6">
              <Dropzone onFileSelect={handleFileSelect} />
              
              <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                <div className="p-6">
                  <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <h4 className="font-black text-lg mb-1">Auto Detection</h4>
                  <p className="text-gray-400 text-sm font-medium">AI finds the Table of Contents and builds the chapter list for you.</p>
                </div>
                <div className="p-6">
                  <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  </div>
                  <h4 className="font-black text-lg mb-1">Page Calibration</h4>
                  <p className="text-gray-400 text-sm font-medium">Automatically solves the offset problem between printed numbers and physical locations.</p>
                </div>
                <div className="p-6">
                  <div className="w-12 h-12 bg-pink-50 text-pink-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                  </div>
                  <h4 className="font-black text-lg mb-1">Fast Download</h4>
                  <p className="text-gray-400 text-sm font-medium">Get a clean ZIP file with all chapters as separate high-quality PDFs.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {appState === AppState.ANALYZING && (
          <div className="flex flex-col items-center justify-center mt-40">
            <div className="relative w-56 h-56">
              <div className="absolute inset-0 border-[20px] border-indigo-50 rounded-full"></div>
              <div className="absolute inset-0 border-[20px] border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center flex-col text-center px-6">
                <span className="font-black text-indigo-600 text-xl uppercase tracking-widest">Scanning</span>
                <div className="w-full h-1 bg-indigo-100 rounded-full mt-2 overflow-hidden">
                  <div className="h-full bg-indigo-600 animate-[loading_2s_ease-in-out_infinite]"></div>
                </div>
              </div>
            </div>
            <h2 className="text-4xl font-black mt-12 mb-4 text-gray-900">{statusMessage}</h2>
            <p className="text-gray-400 font-medium text-xl text-center max-w-md italic">
              "We are analyzing the book structure to ensure perfect splitting down to the page level..."
            </p>
          </div>
        )}

        {appState === AppState.REVIEW && (
          <div className="max-w-5xl mx-auto px-6 mt-10">
            <AnalysisView 
              chapters={chapters} 
              setChapters={setChapters} 
              fileName={file?.name || ''} 
              onSplit={handleAction} 
              isLoading={false} 
            />
          </div>
        )}

        {appState === AppState.PROCESSING && (
          <div className="flex flex-col items-center justify-center mt-40 px-6">
             <div className="text-[140px] font-black text-indigo-600 mb-4 tabular-nums tracking-tighter leading-none">{processingProgress}%</div>
             <div className="w-full max-w-2xl h-6 bg-gray-100 rounded-full overflow-hidden mb-10 border border-gray-50 shadow-inner">
                <div className="h-full bg-indigo-600 transition-all duration-300 shadow-[0_0_20px_rgba(79,70,229,0.4)]" style={{ width: `${processingProgress}%` }}></div>
             </div>
             <p className="text-4xl font-black text-gray-900 mb-2">{statusMessage}</p>
          </div>
        )}

        {appState === AppState.COMPLETED && (
          <div className="max-w-3xl mx-auto mt-12 p-24 bg-white rounded-[72px] shadow-2xl text-center border border-gray-50 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-3 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
            <div className="w-32 h-32 bg-green-50 text-green-500 rounded-[40px] flex items-center justify-center mx-auto mb-12 animate-float">
              <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
            </div>
            <h2 className="text-7xl font-black mb-8 tracking-tight">Book Split!</h2>
            <p className="text-xl text-gray-400 mb-12 font-medium leading-relaxed">
              All chapters have been successfully extracted and are ready for download in one ZIP file.
            </p>
            <div className="flex flex-col gap-6">
              <button onClick={downloadFile} className="py-8 bg-indigo-600 text-white rounded-[32px] font-black text-3xl hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-200 hover:scale-[1.02] active:scale-95">Download Files</button>
              <button onClick={reset} className="py-5 text-gray-400 font-black text-xl hover:text-gray-900 transition-colors uppercase tracking-widest">Split Another Book</button>
            </div>
          </div>
        )}
      </main>
      
      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

export default App;
