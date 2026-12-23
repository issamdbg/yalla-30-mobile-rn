export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  date: string;
  image: string;
  tags: string[];
}

export const news: NewsArticle[] = [
  {
    id: "n1",
    title: "Morocco Unveils Spectacular Opening Ceremony Plans",
    summary: "The 2030 World Cup opening ceremony in Casablanca promises to be a dazzling display of Moroccan heritage and cutting-edge technology.",
    date: "2030-05-15T10:00:00Z",
    image: "https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?q=80&w=800&auto=format&fit=crop",
    tags: ["Ceremony", "Casablanca"]
  },
  {
    id: "n2",
    title: "High-Speed Rail Connects All Host Cities",
    summary: "Fans can now travel seamlessly between all Moroccan host cities using the newly expanded Al Boraq high-speed rail network.",
    date: "2030-05-10T14:30:00Z",
    image: "https://images.unsplash.com/photo-1540340061722-9293d5163008?q=80&w=800&auto=format&fit=crop",
    tags: ["Transport", "Infrastructure"]
  },
  {
    id: "n3",
    title: "Ticket Sales Break All Previous Records",
    summary: "FIFA announces that ticket sales for the Morocco matches have surpassed all previous tournament records.",
    date: "2030-05-01T09:15:00Z",
    image: "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?q=80&w=800&auto=format&fit=crop",
    tags: ["Tickets", "Fans"]
  }
];
