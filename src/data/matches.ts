export type MatchStatus = 'upcoming' | 'live' | 'finished';

export interface MatchEvent {
  minute: number;
  type: 'goal' | 'yellow_card' | 'red_card' | 'substitution';
  player: string;
  teamId: string;
}

export interface Match {
  id: string;
  date: string; 
  homeTeamId: string;
  awayTeamId: string;
  stadiumId: string;
  groupId?: string; 
  stage: string; 
  status: MatchStatus;
  homeScore?: number;
  awayScore?: number;
  events?: MatchEvent[];
}

export const matches: Match[] = [
  {
    id: "m1",
    date: "2030-06-08T16:00:00Z",
    homeTeamId: "mar",
    awayTeamId: "eng",
    stadiumId: "hassan-ii",
    groupId: "group-a",
    stage: "Group Stage",
    status: "finished",
    homeScore: 2,
    awayScore: 1,
    events: [
      { minute: 14, type: "goal", player: "En-Nesyri", teamId: "mar" },
      { minute: 45, type: "goal", player: "Kane", teamId: "eng" },
      { minute: 82, type: "goal", player: "Diaz", teamId: "mar" }
    ]
  },
  {
    id: "m2",
    date: "2030-06-08T20:00:00Z",
    homeTeamId: "esp",
    awayTeamId: "fra",
    stadiumId: "moulay-abdellah",
    groupId: "group-b",
    stage: "Group Stage",
    status: "live",
    homeScore: 1,
    awayScore: 0,
    events: [
      { minute: 33, type: "goal", player: "Morata", teamId: "esp" }
    ]
  },
  {
    id: "m3",
    date: "2030-06-09T18:00:00Z",
    homeTeamId: "bra",
    awayTeamId: "jpn",
    stadiumId: "ibn-batouta",
    groupId: "group-c",
    stage: "Group Stage",
    status: "upcoming"
  },
  {
    id: "m4",
    date: "2030-06-10T20:00:00Z",
    homeTeamId: "arg",
    awayTeamId: "sen",
    stadiumId: "marrakech-stadium",
    groupId: "group-b",
    stage: "Group Stage",
    status: "upcoming"
  },
  {
    id: "m5",
    date: "2030-06-09T15:00:00Z",
    homeTeamId: "por",
    awayTeamId: "ger",
    stadiumId: "fez-stadium",
    groupId: "group-c",
    stage: "Group Stage",
    status: "upcoming"
  },
  {
    id: "m6",
    date: "2030-06-10T16:00:00Z",
    homeTeamId: "bra",
    awayTeamId: "ned",
    stadiumId: "adrar",
    groupId: "group-d",
    stage: "Group Stage",
    status: "upcoming"
  },
  {
    id: "m7",
    date: "2030-06-28T18:00:00Z",
    homeTeamId: "mar",
    awayTeamId: "esp",
    stadiumId: "hassan-ii",
    stage: "Round of 16",
    status: "upcoming"
  },
  {
    id: "m8",
    date: "2030-07-01T20:00:00Z",
    homeTeamId: "arg",
    awayTeamId: "ger",
    stadiumId: "moulay-abdellah",
    stage: "Quarter-Finals",
    status: "upcoming"
  },
  {
    id: "m9",
    date: "2030-07-03T20:00:00Z",
    homeTeamId: "fra",
    awayTeamId: "bra",
    stadiumId: "ibn-batouta",
    stage: "Semi-Finals",
    status: "upcoming"
  },
  {
    id: "m10",
    date: "2030-07-05T19:00:00Z",
    homeTeamId: "mar",
    awayTeamId: "arg",
    stadiumId: "hassan-ii",
    stage: "Final",
    status: "upcoming"
  }
];
