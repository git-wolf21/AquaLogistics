import { useState, useEffect } from 'react';
import { User } from './types';

// Mock "Current Location" - roughly in the center of our mock users
export const CURRENT_LOCATION = { lat: 40.7128, lon: -74.0060 };

export const initialUsers: User[] = [
  { id: "10001", name: "John Doe", lat: 40.7128, lon: -74.0060 }, // 0m away
  { id: "10002", name: "Jane Smith", lat: 40.7130, lon: -74.0065 }, // ~50m away
  { id: "10003", name: "Bob Johnson", lat: 40.7150, lon: -74.0090 }, // ~300m away
  { id: "10004", name: "Alice Brown", lat: 40.7200, lon: -74.0100 }, // ~1km away
  { id: "10005", name: "Charlie Davis", lat: 40.7000, lon: -74.0200 }, // Far away
];

// Simple Haversine formula for distance in meters
export function getDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // metres
  const φ1 = lat1 * Math.PI/180; // φ, λ in radians
  const φ2 = lat2 * Math.PI/180;
  const Δφ = (lat2-lat1) * Math.PI/180;
  const Δλ = (lon2-lon1) * Math.PI/180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  return Math.round(R * c); // Distance in meters
}

export function useSortedUsers(users: User[]) {
  const [sorted, setSorted] = useState<User[]>(users);

  useEffect(() => {
    // Sort by distance to "current location"
    const sortedList = [...users].sort((a, b) => {
      const distA = getDistance(CURRENT_LOCATION.lat, CURRENT_LOCATION.lon, a.lat, a.lon);
      const distB = getDistance(CURRENT_LOCATION.lat, CURRENT_LOCATION.lon, b.lat, b.lon);
      return distA - distB;
    });
    setSorted(sortedList);
  }, [users]);

  return sorted;
}
