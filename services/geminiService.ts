
import { GoogleGenAI, Type } from "@google/genai";
import { Chapter } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzePDFStructure = async (extractedText: string, totalPages: number): Promise<Chapter[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `You are a high-precision document engineer. 
    
    TASK: Map the structural chapters of this book to PHYSICAL PDF page numbers.
    
    OFFSET VERIFICATION (CRITICAL):
    1. Scan the "Table of Contents" (TOC). Note the page numbers it claims.
    2. Look for the markers like "[PHYSICAL PDF PAGE X]" in the text.
    3. Determine the difference (OFFSET) between the TOC page number and the PHYSICAL page marker.
    4. VERIFY THE END: Books often have extra pages at the end or drift. Check the "FINAL_PAGES_VERIFICATION" sample provided. Ensure the last chapters are correctly mapped to their physical markers at the end of the book.
    
    RULES:
    - Return ONLY the physical page indices (the number in the brackets).
    - Map EVERY chapter. If the TOC says Chapter 1 is page 1, but the text "Chapter 1" appears in "[PHYSICAL PDF PAGE 15]", then Chapter 1's startPage is 15.
    - The endPage of a chapter is the page before the next chapter starts.
    - The final chapter MUST end exactly on page ${totalPages}.
    
    TEXT SAMPLES:
    ${extractedText}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            startPage: { type: Type.NUMBER, description: "Physical PDF page index" },
            endPage: { type: Type.NUMBER, description: "Physical PDF page index" },
          },
          required: ["title", "startPage", "endPage"],
        },
      },
    },
  });

  try {
    const text = response.text || '[]';
    const chapters = JSON.parse(text);
    
    return chapters
      .map((c: any, index: number) => ({
        ...c,
        id: `chap-${index}-${Date.now()}`,
        startPage: Math.max(1, Math.min(Math.round(c.startPage), totalPages)),
        endPage: Math.max(1, Math.min(Math.round(c.endPage), totalPages))
      }))
      .filter((c: any) => c.startPage <= totalPages)
      .sort((a: any, b: any) => a.startPage - b.startPage);
  } catch (e) {
    console.error("AI parse failed", e);
    return [];
  }
};
