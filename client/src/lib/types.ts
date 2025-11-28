export interface User {
  id: string;
  name: string;
  lat: number;
  lon: number;
}

export interface WaterRecord {
  userId: string;
  userName: string;
  amount: number;
  timestamp: string;
}
