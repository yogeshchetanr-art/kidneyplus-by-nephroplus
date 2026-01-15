import { KBChunk } from '../types';
import { KB_CSV_DATA } from './kb_data';

let parsedKB: KBChunk[] | null = null;

// This is a simplified CSV parser that handles fields with commas if they are quoted.
const parseKB = (): KBChunk[] => {
    if (parsedKB) {
        return parsedKB;
    }

    const parseCsvLine = (line: string): string[] => {
        const fields: string[] = [];
        let currentField = '';
        let inQuotes = false;

        for (let i = 0; i < line.length; i++) {
            const char = line[i];

            if (inQuotes) {
                if (char === '"') {
                    // Check for escaped quote ""
                    if (i + 1 < line.length && line[i + 1] === '"') {
                        currentField += '"';
                        i++; // Skip next quote
                    } else {
                        inQuotes = false;
                    }
                } else {
                    currentField += char;
                }
            } else {
                if (char === '"') {
                    inQuotes = true;
                } else if (char === ',') {
                    fields.push(currentField);
                    currentField = '';
                } else {
                    currentField += char;
                }
            }
        }
        fields.push(currentField);
        return fields;
    };

    const lines = KB_CSV_DATA.trim().split('\n');
    const headers = lines[0].split(','); // Headers are simple
    const data: KBChunk[] = [];

    const colIndices: Record<string, number> = {};
    headers.forEach((h, i) => colIndices[h.trim()] = i);

    for (let i = 1; i < lines.length; i++) {
        const values = parseCsvLine(lines[i]);
        
        if (values.length !== headers.length) {
            console.warn("CSV parsing error: mismatched columns for line:", lines[i]);
            continue;
        }

        const chunk: Partial<KBChunk> = {};
        for (const header in colIndices) {
            const value = values[colIndices[header]];
            chunk[header as keyof KBChunk] = value;
        }
        
        if (chunk.doc_id && chunk.question && chunk.answer) {
             data.push(chunk as KBChunk);
        }
    }
    
    parsedKB = data;
    return parsedKB;
};

// A simple text search simulation for RAG
export const searchKB = (query: string, topK = 5): KBChunk[] => {
    const kb = parseKB();
    const queryLower = query.toLowerCase();
    
    // Simple tokenization and stop word removal to find keywords
    const stopWords = new Set(['i', 'a', 'about', 'an', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'how', 'in', 'is', 'it', 'of', 'on', 'or', 'that', 'the', 'this', 'to', 'was', 'what', 'when', 'where', 'who', 'will', 'with', 'the', 'can', 'in', 'this', 'app', 'do', 'my', 'me', 'is']);
    const queryTokens = queryLower.split(/[\s,.\-?]+/).filter(word => !stopWords.has(word) && word.length > 1);

    if (queryTokens.length === 0) {
        return [];
    }

    // A simple scoring mechanism: +3 for entity match, +2 for question, +1 for other content
    const scoredChunks = kb.map(chunk => {
        let score = 0;
        const questionContent = chunk.question?.toLowerCase() || '';
        const answerContent = chunk.answer?.toLowerCase() || '';
        const entitiesContent = chunk.entities?.toLowerCase() || '';
        const tagsContent = chunk.tags?.toLowerCase() || '';

        queryTokens.forEach(token => {
            if (questionContent.includes(token)) {
                score += 2;
            }
            if (answerContent.includes(token)) {
                score += 1;
            }
            if (entitiesContent.includes(token)) {
                score += 3; // Highest weight for entity match
            }
            if (tagsContent.includes(token)) {
                score += 1;
            }
        });

        // Boost score for chunks where multiple tokens match
        if (score > 0) {
            const uniqueMatches = new Set(queryTokens.filter(token => 
                questionContent.includes(token) || 
                answerContent.includes(token) || 
                entitiesContent.includes(token) || 
                tagsContent.includes(token)
            ));
            score += uniqueMatches.size * 2; // Add bonus for each unique matching keyword
        }

        return { chunk, score };
    });

    const sorted = scoredChunks.filter(item => item.score > 0)
                               .sort((a, b) => b.score - a.score);

    return sorted.slice(0, topK).map(item => item.chunk);
};