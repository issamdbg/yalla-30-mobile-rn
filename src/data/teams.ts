export interface Team {
  id: string;
  nameKey: string; 
  flagUrl: string; 
  region: 'africa' | 'europe' | 'asia' | 'south-america' | 'north-america' | 'oceania';
}

export const teams: Team[] = [
  { id: "mar", nameKey: "Morocco", flagUrl: "MA", region: "africa" },
  { id: "esp", nameKey: "Spain", flagUrl: "ES", region: "europe" },
  { id: "por", nameKey: "Portugal", flagUrl: "PT", region: "europe" },
  { id: "arg", nameKey: "Argentina", flagUrl: "AR", region: "south-america" },
  { id: "fra", nameKey: "France", flagUrl: "FR", region: "europe" },
  { id: "bra", nameKey: "Brazil", flagUrl: "BR", region: "south-america" },
  { id: "eng", nameKey: "England", flagUrl: "GB-ENG", region: "europe" },
  { id: "sen", nameKey: "Senegal", flagUrl: "SN", region: "africa" },
  { id: "usa", nameKey: "USA", flagUrl: "US", region: "north-america" },
  { id: "jpn", nameKey: "Japan", flagUrl: "JP", region: "asia" },
  { id: "ger", nameKey: "Germany", flagUrl: "DE", region: "europe" },
  { id: "ned", nameKey: "Netherlands", flagUrl: "NL", region: "europe" },
  { id: "kor", nameKey: "South Korea", flagUrl: "KR", region: "asia" },
  { id: "can", nameKey: "Canada", flagUrl: "CA", region: "north-america" },
  { id: "mex", nameKey: "Mexico", flagUrl: "MX", region: "north-america" },
  { id: "cro", nameKey: "Croatia", flagUrl: "HR", region: "europe" },
];
