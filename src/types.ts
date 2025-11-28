export interface Player {
  id: string;
  name: string;
  isImpostor: boolean;
  lastSeen?: number;
}
export interface Room {
  code: string;
  players: Player[];
  word: string | null;
  isStarted: boolean;
}
