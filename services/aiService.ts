import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Player, AiMoveResponse, Coordinate } from '../types';
import { BOARD_SIZE } from '../constants';

const API_KEY = process.env.API_KEY || '';

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: API_KEY });

// Use Flash Lite for faster response times as requested
const modelId = "gemini-flash-lite-latest";

/**
 * Converts the board to a string representation for the AI.
 * 0 = Empty, 1 = Opponent (Black), 2 = AI (White)
 */
const serializeBoard = (board: Player[][]): string => {
  return board.map(row => row.join(',')).join('\n');
};

export const getAiMove = async (
  board: Player[][], 
  difficulty: 'easy' | 'hard',
  lastOpponentMove: Coordinate | null
): Promise<AiMoveResponse> => {
  
  if (!API_KEY) {
    console.error("API Key missing");
    throw new Error("API Key is missing. Please configure the environment.");
  }

  const boardString = serializeBoard(board);
  const opponentMoveStr = lastOpponentMove 
    ? `Opponent (Black) move: ${lastOpponentMove.row},${lastOpponentMove.col}.` 
    : "Game start. AI (White) moves.";

  // Optimized system instruction for speed and token efficiency
  const systemInstruction = `
    You are an expert Gomoku (Five-in-a-Row) AI (White/2). Opponent is Black/1.
    Board size: ${BOARD_SIZE}x${BOARD_SIZE}.
    
    PRIORITIES:
    1. WIN: If you have 4-in-a-row, complete it.
    2. BLOCK: If opponent has 3 or 4, block immediately.
    3. STRATEGY: Build connecting lines (open 3s).
    
    ${difficulty === 'hard' ? 'Play aggressively and calculate blocks.' : 'Play casually.'}
    
    CRITICAL: Return JSON only. Keep "thought" under 5 words for speed.
  `;

  const prompt = `
    Board (0=Empty, 1=Black, 2=White):
    ${boardString}
    
    ${opponentMoveStr}
    
    Return valid empty coordinates (row, col).
  `;

  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      row: { type: Type.INTEGER, description: "Row index (0-14)" },
      col: { type: Type.INTEGER, description: "Column index (0-14)" },
      thought: { type: Type.STRING, description: "Max 5 words reasoning" },
    },
    required: ["row", "col"],
  };

  try {
    const result = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        // Higher temperature for creative casual play, lower for hard
        temperature: difficulty === 'hard' ? 0.2 : 0.7, 
      }
    });

    const text = result.text;
    if (!text) throw new Error("No response from AI");

    const moveData = JSON.parse(text) as AiMoveResponse;
    
    // Validate Move
    if (moveData.row < 0 || moveData.row >= BOARD_SIZE || moveData.col < 0 || moveData.col >= BOARD_SIZE) {
       throw new Error(`AI returned out of bounds move: ${moveData.row}, ${moveData.col}`);
    }
    
    if (board[moveData.row][moveData.col] !== Player.None) {
       console.warn("AI tried occupied spot, finding fallback.");
       return findFallbackMove(board);
    }

    return moveData;

  } catch (error) {
    console.error("Gemini AI Error:", error);
    return findFallbackMove(board);
  }
};

const findFallbackMove = (board: Player[][]): AiMoveResponse => {
  const emptyCells: {r: number, c: number}[] = [];
  for(let r=0; r<BOARD_SIZE; r++){
    for(let c=0; c<BOARD_SIZE; c++){
      if(board[r][c] === Player.None) emptyCells.push({r, c});
    }
  }
  
  if(emptyCells.length === 0) return { row: 0, col: 0, thought: "Draw" };
  
  // Try to find a move near the center if possible for better fallback quality
  const center = Math.floor(BOARD_SIZE / 2);
  emptyCells.sort((a, b) => {
    const distA = Math.abs(a.r - center) + Math.abs(a.c - center);
    const distB = Math.abs(b.r - center) + Math.abs(b.c - center);
    return distA - distB + (Math.random() * 4 - 2); // Add some randomness
  });

  const bestFallback = emptyCells[0];
  return { row: bestFallback.r, col: bestFallback.c, thought: "Fast fallback" };
};