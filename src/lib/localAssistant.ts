import { matches } from '../data/matches';
import { teams } from '../data/teams';
import { stadiums } from '../data/stadiums';
import { cities } from '../data/cities';
import { products } from '../data/products';

const teamName = (id: string) => teams.find((team) => team.id === id)?.nameKey ?? id.toUpperCase();
const stadiumName = (id: string) => stadiums.find((stadium) => stadium.id === id)?.name ?? id;

const formatMatchDate = (isoDate: string) =>
  new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(
    new Date(isoDate)
  );

/**
 * Offline, on-device travel guide used when the optional Python AI backend is
 * not reachable. Answers are generated from the same local datasets that power
 * the rest of the app, so every answer is accurate and available offline.
 */
export function getLocalAssistantReply(question: string): string {
  const q = question.toLowerCase();

  if (/(^|\b)(hi|hello|hey|salam|salut|bonjour|marhaba|hola)(\b|$)/.test(q)) {
    return 'Marhaba! Welcome to Yalla 30 — your Morocco 2030 World Cup companion. Ask me about the match schedule, host cities, stadiums, tickets or official merchandise.';
  }

  if (/(ticket|book|match|schedule|game|fixture|score|play|when|group)/.test(q)) {
    const lines = matches.map(
      (match) =>
        `• ${teamName(match.homeTeamId)} vs ${teamName(match.awayTeamId)} — ${formatMatchDate(
          match.date
        )} at ${stadiumName(match.stadiumId)} (${match.status})`
    );
    return `Here is the match schedule:\n${lines.join('\n')}\nOpen the Matches tab for stadium details and tickets.`;
  }

  if (/(city|cities|visit|tourism|travel|tour|hotel|food|restaurant|beach|desert|culture|museum)/.test(q)) {
    const cityList = cities.map((city) => `${city.name} — ${city.subtitle}`).join('\n• ');
    return `Discover Morocco's host cities:\n• ${cityList}\nOpen the Tourism tab to explore hotels, restaurants and attractions by city.`;
  }

  if (/(stadium|arena|capacity|venue)/.test(q)) {
    const lines = stadiums.map(
      (stadium) =>
        `• ${stadium.name} (${stadium.cityId}) — capacity ${stadium.capacity.toLocaleString('en-US')}`
    );
    return `The 2030 World Cup stadiums:\n${lines.join('\n')}`;
  }

  if (/(shop|store|buy|jersey|merch|product|price|scarf|gift|cart|order)/.test(q)) {
    const lines = products
      .slice(0, 5)
      .map((product) => `• ${product.name} — $${product.price.toFixed(2)}`);
    return `Popular items in the official Yalla 30 store:\n${lines.join('\n')}\nVisit the Store tab for the full collection, sizes and checkout.`;
  }

  if (/(money|currency|exchange|dirham|mad|cash|atm)/.test(q)) {
    return 'Prices are shown in USD inside the app. Use the currency switcher in the header to see live exchange rates, and carry Moroccan Dirham (MAD) for local souks and taxis.';
  }

  if (/(admin|dashboard|account|login|sign|profile|password)/.test(q)) {
    return 'You can create an account or log in from the Get Started button, then manage your wishlist, orders and profile from the profile page.';
  }

  return 'I am your Yalla 30 guide. Try asking about:\n• Match schedule\n• Host cities and tourism\n• Stadiums\n• Tickets\n• Official store and merchandise\n• Currency exchange';
}
