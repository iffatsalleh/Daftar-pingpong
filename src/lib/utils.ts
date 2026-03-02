import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const CATEGORIES = [
  "Perseorangan lelaki under 12",
  "Perseorangan perempuan under 12",
  "Perseorangan lelaki under 18",
  "Perseorangan perempuan under 18",
  "Beregu lelaki under 12",
  "Beregu perempuan under 12",
  "Beregu lelaki under 18",
  "Beregu perempuan under 18",
  "Berpasukan lelaki under 12",
  "Berpasukan perempuan under 12",
  "Berpasukan lelaki under 18",
  "Berpasukan perempuan under 18"
];

export const MSSM_CATEGORIES = [
  "Perseorangan lelaki u12",
  "Perseorangan perempuan u12",
  "Perseorangan lelaki u18",
  "Perseorangan perempuan u18"
];

export interface Registration {
  id: number;
  timestamp: string;
  category: string;
  manager_name: string;
  manager_phone: string;
  school_name: string;
  player1_name?: string;
  player1_ic?: string;
  player2_name?: string;
  player2_ic?: string;
  player3_name?: string;
  player3_ic?: string;
  player4_name?: string;
  player4_ic?: string;
  player5_name?: string;
  player5_ic?: string;
}
