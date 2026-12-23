import type { TourismItem } from '../types/tourism';

const SCHOOL_IMG_UNI   = "https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=800&auto=format&fit=crop";
const SCHOOL_IMG_ENG   = "https://images.unsplash.com/photo-1581092795360-fd1ca04f0952?q=80&w=800&auto=format&fit=crop";
const SCHOOL_IMG_PRIV  = "https://images.unsplash.com/photo-1580582932707-520aed937b7b?q=80&w=800&auto=format&fit=crop";
const SCHOOL_IMG_K12   = "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=800&auto=format&fit=crop";

export const topSchools: TourismItem[] = [

  {
    id: "oujda_school_0", name: "Université Mohammed Premier (UMP)",
    cityId: "oujda", category: "school", budget: "low", rating: 4.4,
    image: SCHOOL_IMG_UNI,
    address: "Avenue de l'Université, Oujda",
    description: "The main public university of the Oriental region, home to 10+ faculties covering law, science, arts, medicine, and engineering.",
    coordinates: [34.6881, -1.9190],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Universite+Mohammed+Premier+Oujda"
  },
  {
    id: "oujda_school_1", name: "École Nationale des Sciences Appliquées d'Oujda (ENSAO)",
    cityId: "oujda", category: "school", budget: "low", rating: 4.6,
    image: SCHOOL_IMG_ENG,
    address: "Campus Universitaire, Oujda",
    description: "Public engineering school founded in 1999, offering a 5-year curriculum in computer science, civil engineering, and industrial technology.",
    coordinates: [34.6873, -1.9178],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ENSAO+Oujda"
  },
  {
    id: "oujda_school_2", name: "École Supérieure de Technologie d'Oujda (EST)",
    cityId: "oujda", category: "school", budget: "low", rating: 4.4,
    image: SCHOOL_IMG_ENG,
    address: "Campus UMP, Oujda",
    description: "Public institution focused on training high-level technicians in two years, awarding DUT diplomas in IT, electronics, and business.",
    coordinates: [34.6878, -1.9196],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=EST+Oujda"
  },
  {
    id: "oujda_school_3", name: "École Nationale d'Architecture d'Oujda (ENA)",
    cityId: "oujda", category: "school", budget: "low", rating: 4.5,
    image: SCHOOL_IMG_ENG,
    address: "Oujda, Morocco",
    description: "Public school of architecture established in 2019 under the Ministry of Territorial Planning, focused on architecture and urban design.",
    coordinates: [34.6865, -1.9200],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ENA+Ecole+Architecture+Oujda"
  },
  {
    id: "oujda_school_4", name: "École Nationale de Commerce et de Gestion (ENCG Oujda)",
    cityId: "oujda", category: "school", budget: "low", rating: 4.5,
    image: SCHOOL_IMG_ENG,
    address: "Campus UMP, Oujda",
    description: "Part of Morocco's national ENCG network, providing high-quality business and management education with student housing.",
    coordinates: [34.6870, -1.9185],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ENCG+Oujda"
  },
  {
    id: "oujda_school_5", name: "École Supérieure de l'Éducation et de la Formation (ESEF)",
    cityId: "oujda", category: "school", budget: "low", rating: 4.3,
    image: SCHOOL_IMG_UNI,
    address: "UMP Campus, Oujda",
    description: "University establishment preparing future educators with a License in Education and pedagogy.",
    coordinates: [34.6867, -1.9193],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ESEF+Oujda"
  },
  {
    id: "oujda_school_6", name: "Groupe Scolaire Sandrineo",
    cityId: "oujda", category: "school", budget: "medium", rating: 4.7,
    image: SCHOOL_IMG_K12,
    address: "Oujda, Morocco",
    description: "Highly rated private school group offering preschool through baccalauréat, including the French international curriculum (Mission Laïque Française).",
    coordinates: [34.6841, -1.9095],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Groupe+Scolaire+Sandrineo+Oujda"
  },
  {
    id: "oujda_school_7", name: "École Les Élites",
    cityId: "oujda", category: "school", budget: "medium", rating: 4.6,
    image: SCHOOL_IMG_K12,
    address: "Oujda, Morocco",
    description: "Private institution following the Moroccan Ministry of Education curriculum from maternelle through lycée.",
    coordinates: [34.6838, -1.9082],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Ecole+Les+Elites+Oujda"
  },
  {
    id: "oujda_school_8", name: "Al Bayan & Annajaba Private Schools",
    cityId: "oujda", category: "school", budget: "medium", rating: 4.9,
    image: SCHOOL_IMG_K12,
    address: "Oujda, Morocco",
    description: "Two of Oujda's highest rated private schools, both with 4.9/5 ratings, offering complete K-12 education with modern facilities.",
    coordinates: [34.6820, -1.9060],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Al+Bayan+School+Oujda"
  },
  {
    id: "oujda_school_9", name: "GVSchool",
    cityId: "oujda", category: "school", budget: "medium", rating: 4.5,
    image: SCHOOL_IMG_K12,
    address: "Oujda, Morocco",
    description: "Private institution offering preschool through secondary education with multiple departments and multilingual programs.",
    coordinates: [34.6830, -1.9080],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=GVSchool+Oujda"
  },
  {
    id: "oujda_school_10", name: "École Marocaine d'Informatique de Gestion (EMIG)",
    cityId: "oujda", category: "school", budget: "medium", rating: 4.4,
    image: SCHOOL_IMG_PRIV,
    address: "Oujda, Morocco",
    description: "Private professional training school in IT and management since 1995, approved by the Ministry of Professional Training.",
    coordinates: [34.6845, -1.9070],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=EMIG+Oujda"
  },
  {
    id: "oujda_school_11", name: "Institut des Hautes Études Bancaires et Managériales",
    cityId: "oujda", category: "school", budget: "medium", rating: 4.3,
    image: SCHOOL_IMG_PRIV,
    address: "Oujda, Morocco",
    description: "Private higher education institute specializing in banking, finance, and management for future professionals.",
    coordinates: [34.6850, -1.9088],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Institut+Hautes+Etudes+Bancaires+Oujda"
  },
  {
    id: "oujda_school_12", name: "École Supérieure de Management Informatique et Télécommunications (ESMIT)",
    cityId: "oujda", category: "school", budget: "medium", rating: 4.4,
    image: SCHOOL_IMG_PRIV,
    address: "Oujda, Morocco",
    description: "Private school focused on management, IT, and telecommunications, training tech professionals for the digital economy.",
    coordinates: [34.6848, -1.9078],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ESMIT+Oujda"
  },
  {
    id: "oujda_school_13", name: "Groupe Scolaire Inyas",
    cityId: "oujda", category: "school", budget: "medium", rating: 4.6,
    image: SCHOOL_IMG_K12,
    address: "Oujda, Morocco",
    description: "Well-regarded private school group in Oujda offering a complete curriculum from maternelle to terminal.",
    coordinates: [34.6835, -1.9075],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Groupe+Scolaire+Inyas+Oujda"
  },

  {
    id: "rabat_school_0", name: "Université Mohammed V (UM5)",
    cityId: "rabat", category: "school", budget: "low", rating: 4.6,
    image: SCHOOL_IMG_UNI,
    address: "Avenue des Nations Unies, Agdal, Rabat",
    description: "Morocco's most prestigious public university, home to law, science, humanities, engineering, and medicine faculties since 1957.",
    coordinates: [33.9876, -6.8560],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Universite+Mohammed+V+Rabat"
  },
  {
    id: "rabat_school_1", name: "École Mohammadia d'Ingénieurs (EMI)",
    cityId: "rabat", category: "school", budget: "low", rating: 4.8,
    image: SCHOOL_IMG_ENG,
    address: "Avenue Ibn Sina, Agdal, Rabat",
    description: "Morocco's oldest engineering school (1959), offering 5-year engineering degrees in civil, electrical, industrial, and computer engineering.",
    coordinates: [33.9900, -6.8530],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=EMI+Ecole+Mohammadia+Ingenieurs+Rabat"
  },
  {
    id: "rabat_school_2", name: "ENSIAS — École Nationale Supérieure d'Informatique",
    cityId: "rabat", category: "school", budget: "low", rating: 4.7,
    image: SCHOOL_IMG_ENG,
    address: "Avenue Mohammed Ben Abdallah Regragui, Madinat Al Irfane, Rabat",
    description: "Leading public school in computer science and information systems engineering, part of Mohammed V University.",
    coordinates: [33.9800, -6.8534],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ENSIAS+Rabat"
  },
  {
    id: "rabat_school_3", name: "Institut National des Postes et Télécommunications (INPT)",
    cityId: "rabat", category: "school", budget: "low", rating: 4.7,
    image: SCHOOL_IMG_ENG,
    address: "Avenue Allal Al Fassi, Madinat Al Irfane, Rabat",
    description: "Public engineering school specializing in telecommunications, networks, and information technology.",
    coordinates: [33.9795, -6.8540],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=INPT+Rabat"
  },
  {
    id: "rabat_school_4", name: "Université Internationale de Rabat (UIR)",
    cityId: "rabat", category: "school", budget: "premium", rating: 4.7,
    image: SCHOOL_IMG_PRIV,
    address: "Technopolis, Sala Al Jadida, Rabat",
    description: "Private university with international partnerships offering engineering, business, and social science programs in English and French.",
    coordinates: [34.0190, -6.7890],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=UIR+Universite+Internationale+Rabat"
  },
  {
    id: "rabat_school_5", name: "École Nationale Supérieure des Mines de Rabat (ENIM)",
    cityId: "rabat", category: "school", budget: "low", rating: 4.6,
    image: SCHOOL_IMG_ENG,
    address: "Rue Hadj Ahmed Cherkaoui, Agdal, Rabat",
    description: "Prestigious public school training engineers in mining, geology, materials science, and energy.",
    coordinates: [33.9882, -6.8541],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Ecole+Mines+Rabat"
  },
  {
    id: "rabat_school_6", name: "Sciences Po Paris — Campus de Rabat",
    cityId: "rabat", category: "school", budget: "premium", rating: 4.8,
    image: SCHOOL_IMG_PRIV,
    address: "Rue Jbel Ifrane, Agdal, Rabat",
    description: "International campus of France's renowned Sciences Po, offering political science, economics, and international relations programs.",
    coordinates: [33.9865, -6.8521],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Sciences+Po+Campus+Rabat"
  },
  {
    id: "rabat_school_7", name: "Lycée International Voltaire (Rabat)",
    cityId: "rabat", category: "school", budget: "premium", rating: 4.7,
    image: SCHOOL_IMG_K12,
    address: "Avenue Voltaire, Agdal, Rabat",
    description: "Prestigious French international K-12 school in Rabat offering Baccalauréat International and French national curriculum.",
    coordinates: [33.9840, -6.8560],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Lycee+International+Voltaire+Rabat"
  },

  
  
  
  {
    id: "casablanca_school_0", name: "Université Hassan II Casablanca",
    cityId: "casablanca", category: "school", budget: "low", rating: 4.4,
    image: SCHOOL_IMG_UNI,
    address: "Route d'El Jadida, Casablanca",
    description: "One of Morocco's largest universities with faculties of science, law, medicine, engineering, and arts spread across Casablanca.",
    coordinates: [33.5600, -7.6340],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Universite+Hassan+II+Casablanca"
  },
  {
    id: "casablanca_school_1", name: "École Centrale Casablanca",
    cityId: "casablanca", category: "school", budget: "premium", rating: 4.9,
    image: SCHOOL_IMG_ENG,
    address: "Technopolis, Casablanca",
    description: "Branch of France's École Centrale network in Morocco, offering top-tier engineering degrees in partnership with Centrale Marseille.",
    coordinates: [33.5720, -7.6380],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Ecole+Centrale+Casablanca"
  },
  {
    id: "casablanca_school_2", name: "ISCAE — Institut Supérieur de Commerce et d'Administration",
    cityId: "casablanca", category: "school", budget: "medium", rating: 4.7,
    image: SCHOOL_IMG_ENG,
    address: "Km 9.5 Route de Nouasseur, Casablanca",
    description: "Morocco's top public business school, offering MBA, Grande École, and executive education programs.",
    coordinates: [33.5580, -7.6700],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ISCAE+Casablanca"
  },
  {
    id: "casablanca_school_3", name: "HEM Business School",
    cityId: "casablanca", category: "school", budget: "premium", rating: 4.7,
    image: SCHOOL_IMG_PRIV,
    address: "83 Rue d'Azilal, Casablanca",
    description: "Leading private business school in Morocco with AACSB candidacy, offering Bachelors and Masters in management and finance.",
    coordinates: [33.5895, -7.6110],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=HEM+Business+School+Casablanca"
  },
  {
    id: "casablanca_school_4", name: "Mundiapolis University",
    cityId: "casablanca", category: "school", budget: "premium", rating: 4.5,
    image: SCHOOL_IMG_PRIV,
    address: "Bd du Riad, Casablanca",
    description: "Private university with bilingual programs in communication, journalism, IT, and business with international partnerships.",
    coordinates: [33.5780, -7.5910],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Mundiapolis+University+Casablanca"
  },
  {
    id: "casablanca_school_5", name: "ENSEM Casablanca — École Nationale Supérieure d'Électricité et de Mécanique",
    cityId: "casablanca", category: "school", budget: "low", rating: 4.6,
    image: SCHOOL_IMG_ENG,
    address: "Km 7 Route El Jadida, Casablanca",
    description: "Public engineering school specializing in electrical engineering, mechanical engineering, and industrial energy.",
    coordinates: [33.5615, -7.6370],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ENSEM+Casablanca"
  },
  {
    id: "casablanca_school_6", name: "Lycée Lyautey Casablanca",
    cityId: "casablanca", category: "school", budget: "medium", rating: 4.8,
    image: SCHOOL_IMG_K12,
    address: "6 Avenue d'Amade, Casablanca",
    description: "The largest French overseas school in the world, offering full K-12 French national curriculum with the International Baccalaureate option.",
    coordinates: [33.5896, -7.6312],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Lycee+Lyautey+Casablanca"
  },
  {
    id: "casablanca_school_7", name: "Université Internationale de Casablanca (UIC)",
    cityId: "casablanca", category: "school", budget: "premium", rating: 4.6,
    image: SCHOOL_IMG_PRIV,
    address: "Route de Nouasseur, Casablanca",
    description: "Private university operated in partnership with the University of Liège offering engineering, business, and architecture degrees.",
    coordinates: [33.5570, -7.6720],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=UIC+Universite+Internationale+Casablanca"
  },

  
  
  
  {
    id: "marrakech_school_0", name: "Université Cadi Ayyad (UCA)",
    cityId: "marrakech", category: "school", budget: "low", rating: 4.5,
    image: SCHOOL_IMG_UNI,
    address: "Avenue Abdelkrim El Khattabi, Guéliz, Marrakech",
    description: "The main public university of the Marrakech-Safi region with over 100,000 students across science, law, arts, medicine, and engineering faculties.",
    coordinates: [31.6380, -7.9981],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Universite+Cadi+Ayyad+Marrakech"
  },
  {
    id: "marrakech_school_1", name: "ENSA Marrakech — École Nationale des Sciences Appliquées",
    cityId: "marrakech", category: "school", budget: "low", rating: 4.6,
    image: SCHOOL_IMG_ENG,
    address: "Avenue Abdelkrim El Khattabi, Marrakech",
    description: "Public engineering school within UCA offering 5-year degrees in civil engineering, energy, computer science, and industrial networks.",
    coordinates: [31.6373, -7.9995],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ENSA+Marrakech"
  },
  {
    id: "marrakech_school_2", name: "ENCG Marrakech — École Nationale de Commerce et de Gestion",
    cityId: "marrakech", category: "school", budget: "low", rating: 4.5,
    image: SCHOOL_IMG_ENG,
    address: "Route de Casablanca, Marrakech",
    description: "Public business and management school ranked among Morocco's best, with strong industry partnerships and bilingual programs.",
    coordinates: [31.6420, -8.0010],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ENCG+Marrakech"
  },
  {
    id: "marrakech_school_3", name: "EMSI Marrakech",
    cityId: "marrakech", category: "school", budget: "medium", rating: 4.5,
    image: SCHOOL_IMG_PRIV,
    address: "Guéliz, Marrakech",
    description: "Part of Morocco's leading private engineering network, EMSI Marrakech trains software engineers and IT specialists.",
    coordinates: [31.6355, -7.9995],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=EMSI+Marrakech"
  },
  {
    id: "marrakech_school_4", name: "ISGA Marrakech — Institut Supérieur de Gestion et d'Administration",
    cityId: "marrakech", category: "school", budget: "medium", rating: 4.4,
    image: SCHOOL_IMG_PRIV,
    address: "Guéliz, Marrakech",
    description: "Private higher education institute offering Bachelor and Master degrees in business administration, finance, and human resources.",
    coordinates: [31.6348, -7.9980],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ISGA+Marrakech"
  },
  {
    id: "marrakech_school_5", name: "Lycée Victor Hugo Marrakech",
    cityId: "marrakech", category: "school", budget: "medium", rating: 4.7,
    image: SCHOOL_IMG_K12,
    address: "Avenue Mohammed V, Guéliz, Marrakech",
    description: "French lycée and primary school in the heart of Guéliz, offering French national curriculum from maternelle to terminal.",
    coordinates: [31.6365, -7.9955],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Lycee+Victor+Hugo+Marrakech"
  },
  {
    id: "marrakech_school_6", name: "Al Akhawayn University Extension (Marrakech)",
    cityId: "marrakech", category: "school", budget: "premium", rating: 4.6,
    image: SCHOOL_IMG_PRIV,
    address: "Marrakech, Morocco",
    description: "Extended campus offering English-medium university programs affiliated with Al Akhawayn, Morocco's American-style university.",
    coordinates: [31.6340, -7.9960],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Al+Akhawayn+Extension+Marrakech"
  },

  
  
  
  {
    id: "fez_school_0", name: "Université Sidi Mohammed Ben Abdellah (USMBA)",
    cityId: "fez", category: "school", budget: "low", rating: 4.5,
    image: SCHOOL_IMG_UNI,
    address: "Route d'Imouzzer, Fez",
    description: "Major public university of northern Morocco with faculties of science, law, medicine, letters, and engineering across multiple campuses.",
    coordinates: [34.0400, -5.0200],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Universite+Sidi+Mohammed+Ben+Abdellah+Fez"
  },
  {
    id: "fez_school_1", name: "ENSAM Fès — École Nationale Supérieure d'Arts et Métiers",
    cityId: "fez", category: "school", budget: "low", rating: 4.7,
    image: SCHOOL_IMG_ENG,
    address: "Quartier Adarissa, Fez",
    description: "Prestigious public engineering school offering training in mechanical engineering, industrial production, and materials science.",
    coordinates: [34.0380, -5.0180],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ENSAM+Fez"
  },
  {
    id: "fez_school_2", name: "ENSA Fès — École Nationale des Sciences Appliquées",
    cityId: "fez", category: "school", budget: "low", rating: 4.6,
    image: SCHOOL_IMG_ENG,
    address: "Route d'Imouzzer, Fez",
    description: "Public engineering school training engineers in software, networks, civil engineering, and industrial systems over 5 years.",
    coordinates: [34.0395, -5.0210],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ENSA+Fez"
  },
  {
    id: "fez_school_3", name: "Université Al Quaraouiyine",
    cityId: "fez", category: "school", budget: "low", rating: 5.0,
    image: SCHOOL_IMG_UNI,
    address: "Rue Al Quaraouiyine, Fez Medina",
    description: "Founded in 859 AD — the world's oldest continuously operating university, a UNESCO landmark offering Islamic and Arabic language studies.",
    coordinates: [34.0648, -4.9742],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Universite+Al+Quaraouiyine+Fez"
  },
  {
    id: "fez_school_4", name: "ENCG Fès — École Nationale de Commerce et de Gestion",
    cityId: "fez", category: "school", budget: "low", rating: 4.5,
    image: SCHOOL_IMG_ENG,
    address: "Route d'Imouzzer, Fez",
    description: "Public business school offering national Grande École curriculum in finance, marketing, logistics, and management.",
    coordinates: [34.0385, -5.0205],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ENCG+Fez"
  },
  {
    id: "fez_school_5", name: "ISGA Fès",
    cityId: "fez", category: "school", budget: "medium", rating: 4.4,
    image: SCHOOL_IMG_PRIV,
    address: "Ville Nouvelle, Fez",
    description: "Private management institute in Fez offering accredited Bachelor and Master programs in business and administration.",
    coordinates: [34.0290, -5.0080],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ISGA+Fez"
  },
  {
    id: "fez_school_6", name: "Groupe Scolaire la Résidence (Fez)",
    cityId: "fez", category: "school", budget: "medium", rating: 4.6,
    image: SCHOOL_IMG_K12,
    address: "Ville Nouvelle, Fez",
    description: "Prestigious private K-12 school in Fez following the Moroccan national curriculum with strong academic and extracurricular programs.",
    coordinates: [34.0270, -5.0065],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Groupe+Scolaire+La+Residence+Fez"
  },

  
  
  
  {
    id: "tangier_school_0", name: "Université Abdelmalek Essaâdi (UAE)",
    cityId: "tangier", category: "school", budget: "low", rating: 4.4,
    image: SCHOOL_IMG_UNI,
    address: "Avenue Prince Héritier, Tangier",
    description: "Public university serving the Tangier-Tetouan-Al Hoceima region with faculties of science, law, humanities, and engineering.",
    coordinates: [35.7690, -5.8210],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Universite+Abdelmalek+Essaadi+Tangier"
  },
  {
    id: "tangier_school_1", name: "ENSAT Tanger — École Nationale des Sciences Appliquées",
    cityId: "tangier", category: "school", budget: "low", rating: 4.6,
    image: SCHOOL_IMG_ENG,
    address: "Quartier Administratif, Tangier",
    description: "Public engineering school offering 5-year programs in computer networks, renewable energy, and civil engineering.",
    coordinates: [35.7680, -5.8200],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ENSAT+Tanger"
  },
  {
    id: "tangier_school_2", name: "ENCG Tanger",
    cityId: "tangier", category: "school", budget: "low", rating: 4.5,
    image: SCHOOL_IMG_ENG,
    address: "Avenue Sidi Mohammed Ben Abdellah, Tangier",
    description: "National commerce and management school providing Grande École business education in Tangier's growing economic hub.",
    coordinates: [35.7695, -5.8195],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ENCG+Tanger"
  },
  {
    id: "tangier_school_3", name: "American School of Tangier (TALIM)",
    cityId: "tangier", category: "school", budget: "premium", rating: 4.8,
    image: SCHOOL_IMG_K12,
    address: "Place du 9 Avril 1947, Tangier",
    description: "Historic American international school founded in 1950, offering K-12 education with American curriculum and IB program.",
    coordinates: [35.7825, -5.8126],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=American+School+Tangier+TALIM"
  },
  {
    id: "tangier_school_4", name: "Essex School Tangier",
    cityId: "tangier", category: "school", budget: "premium", rating: 4.7,
    image: SCHOOL_IMG_K12,
    address: "Tangier, Morocco",
    description: "International bilingual school offering Cambridge-accredited programs in English and French from preschool through baccalauréat.",
    coordinates: [35.7710, -5.8160],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Essex+School+Tangier"
  },
  {
    id: "tangier_school_5", name: "EST Tanger — École Supérieure de Technologie",
    cityId: "tangier", category: "school", budget: "low", rating: 4.4,
    image: SCHOOL_IMG_ENG,
    address: "Tangier, Morocco",
    description: "Public two-year DUT program in industrial electronics, networking, and business computing.",
    coordinates: [35.7672, -5.8215],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=EST+Tanger"
  },

  
  
  
  {
    id: "agadir_school_0", name: "Université Ibn Zohr (UIZ)",
    cityId: "agadir", category: "school", budget: "low", rating: 4.4,
    image: SCHOOL_IMG_UNI,
    address: "Avenue du Président Kennedy, Agadir",
    description: "Main public university of the Souss-Massa region with faculties spanning science, law, medicine, agronomy, and economics.",
    coordinates: [30.4269, -9.5948],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Universite+Ibn+Zohr+Agadir"
  },
  {
    id: "agadir_school_1", name: "ENSA Agadir — École Nationale des Sciences Appliquées",
    cityId: "agadir", category: "school", budget: "low", rating: 4.6,
    image: SCHOOL_IMG_ENG,
    address: "Campus Universitaire, Agadir",
    description: "Public engineering school offering 5-year programs in computer engineering, electrical systems, and renewable energy engineering.",
    coordinates: [30.4278, -9.5956],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ENSA+Agadir"
  },
  {
    id: "agadir_school_2", name: "ENCG Agadir",
    cityId: "agadir", category: "school", budget: "low", rating: 4.5,
    image: SCHOOL_IMG_ENG,
    address: "Campus Ibn Zohr, Agadir",
    description: "Public business and management school training future leaders in finance, marketing, and international trade.",
    coordinates: [30.4265, -9.5960],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ENCG+Agadir"
  },
  {
    id: "agadir_school_3", name: "ESTA Agadir — École Supérieure de Technologie",
    cityId: "agadir", category: "school", budget: "low", rating: 4.3,
    image: SCHOOL_IMG_ENG,
    address: "Agadir, Morocco",
    description: "2-year technical school awarding DUT diplomas in industrial maintenance, quality management, and IT support.",
    coordinates: [30.4255, -9.5940],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ESTA+Agadir"
  },
  {
    id: "agadir_school_4", name: "ISGA Agadir",
    cityId: "agadir", category: "school", budget: "medium", rating: 4.4,
    image: SCHOOL_IMG_PRIV,
    address: "Agadir, Morocco",
    description: "Private management institute offering Bachelor and Master programs in business administration and tourism management.",
    coordinates: [30.4230, -9.5920],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ISGA+Agadir"
  },
  {
    id: "agadir_school_5", name: "Lycée Al Khawarizmi (Agadir)",
    cityId: "agadir", category: "school", budget: "medium", rating: 4.6,
    image: SCHOOL_IMG_K12,
    address: "Agadir, Morocco",
    description: "Top-rated private lycée in Agadir preparing students for the national baccalauréat with strong science and literature tracks.",
    coordinates: [30.4220, -9.5930],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Lycee+Al+Khawarizmi+Agadir"
  },
  {
    id: "agadir_school_6", name: "École de Management et de Commerce (EMC Agadir)",
    cityId: "agadir", category: "school", budget: "medium", rating: 4.3,
    image: SCHOOL_IMG_PRIV,
    address: "Agadir, Morocco",
    description: "Private higher education school specializing in commerce, marketing, tourism, and hospitality management.",
    coordinates: [30.4215, -9.5915],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=EMC+Agadir"
  },

  
  
  
  {
    id: "meknes_school_0", name: "Université Moulay Ismail (UMI)",
    cityId: "meknes", category: "school", budget: "low", rating: 4.4,
    image: SCHOOL_IMG_UNI,
    address: "Avenue de la Palestine, Meknes",
    description: "Main public university of the Meknes-Tafilalet region with faculties spanning sciences, law, letters, technology, and engineering.",
    coordinates: [33.8930, -5.5380],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Universite+Moulay+Ismail+Meknes"
  },
  {
    id: "meknes_school_1", name: "École Nationale d'Agriculture de Meknès (ENA)",
    cityId: "meknes", category: "school", budget: "low", rating: 4.7,
    image: SCHOOL_IMG_ENG,
    address: "Route de Marjane, Meknes",
    description: "Morocco's leading public agricultural engineering school, training agronomy engineers and food technology specialists since 1942.",
    coordinates: [33.8890, -5.5300],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Ecole+Nationale+Agriculture+Meknes"
  },
  {
    id: "meknes_school_2", name: "École Nationale Supérieure d'Arts et Métiers de Meknès (ENSAM)",
    cityId: "meknes", category: "school", budget: "low", rating: 4.6,
    image: SCHOOL_IMG_ENG,
    address: "Quartier Marjane, Meknes",
    description: "Public engineering school established in 2011, offering programs in industrial engineering, energy, and mechanical systems.",
    coordinates: [33.8880, -5.5290],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ENSAM+Meknes"
  },
  {
    id: "meknes_school_3", name: "EST Meknès — École Supérieure de Technologie",
    cityId: "meknes", category: "school", budget: "low", rating: 4.3,
    image: SCHOOL_IMG_ENG,
    address: "Complexe Universitaire, Meknes",
    description: "2-year DUT programs in industrial computing, quality management, and electrical network engineering.",
    coordinates: [33.8900, -5.5350],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=EST+Meknes"
  },
  {
    id: "meknes_school_4", name: "ISGA Meknès",
    cityId: "meknes", category: "school", budget: "medium", rating: 4.3,
    image: SCHOOL_IMG_PRIV,
    address: "Meknes, Morocco",
    description: "Private management institute offering accredited programs in business administration and entrepreneurship.",
    coordinates: [33.8920, -5.5360],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ISGA+Meknes"
  },
  {
    id: "meknes_school_5", name: "Lycée Privé Atlas (Meknes)",
    cityId: "meknes", category: "school", budget: "medium", rating: 4.5,
    image: SCHOOL_IMG_K12,
    address: "Meknes, Morocco",
    description: "Highly regarded private high school in Meknes with strong baccalauréat results in science and maths.",
    coordinates: [33.8910, -5.5400],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Lycee+Prive+Atlas+Meknes"
  },

  
  
  
  {
    id: "tetouan_school_0", name: "Faculté des Sciences et Techniques de Tétouan (FST)",
    cityId: "tetouan", category: "school", budget: "low", rating: 4.4,
    image: SCHOOL_IMG_UNI,
    address: "Route de Sebta, Martil, Tetouan",
    description: "Science and technology faculty of UAE university offering degrees in mathematics, physics, chemistry, and earth sciences.",
    coordinates: [35.5830, -5.3590],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Faculte+Sciences+Techniques+Tetouan"
  },
  {
    id: "tetouan_school_1", name: "ENSAT Tétouan — École Nationale des Sciences Appliquées",
    cityId: "tetouan", category: "school", budget: "low", rating: 4.5,
    image: SCHOOL_IMG_ENG,
    address: "Route de Sebta, Tetouan",
    description: "Public engineering school based in Tetouan, training engineers in renewable energy, networks, and industrial computing.",
    coordinates: [35.5820, -5.3600],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ENSAT+Tetouan"
  },
  {
    id: "tetouan_school_2", name: "École Supérieure des Arts Visuels de Tétouan (ESAV)",
    cityId: "tetouan", category: "school", budget: "low", rating: 4.7,
    image: SCHOOL_IMG_ENG,
    address: "Avenue Al Wahda, Tetouan",
    description: "Unique public arts school in Morocco dedicated to cinema, photography, graphic design, and digital art under the University.",
    coordinates: [35.5698, -5.3710],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ESAV+Tetouan"
  },
  {
    id: "tetouan_school_3", name: "École Nationale d'Architecture de Tétouan (ENA)",
    cityId: "tetouan", category: "school", budget: "low", rating: 4.6,
    image: SCHOOL_IMG_ENG,
    address: "Route de Sebta, Tetouan",
    description: "One of Morocco's architecture schools, training future architects and urban planners with an emphasis on the Mediterranean and Andalusian heritage.",
    coordinates: [35.5810, -5.3620],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=ENA+Tetouan"
  },
  {
    id: "tetouan_school_4", name: "EST Tétouan — École Supérieure de Technologie",
    cityId: "tetouan", category: "school", budget: "low", rating: 4.3,
    image: SCHOOL_IMG_ENG,
    address: "Tetouan, Morocco",
    description: "2-year DUT school offering programs in wood and furniture technology, business computing, and electrical engineering.",
    coordinates: [35.5780, -5.3670],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=EST+Tetouan"
  },
  {
    id: "tetouan_school_5", name: "Lycée Español de Tetuán",
    cityId: "tetouan", category: "school", budget: "medium", rating: 4.7,
    image: SCHOOL_IMG_K12,
    address: "Calle Luneta, Tetouan",
    description: "Spanish international school in Tetouan reflecting the city's rich Hispano-Moroccan heritage, offering the Spanish Bachillerato.",
    coordinates: [35.5722, -5.3730],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Lycee+Espanol+Tetouan"
  },
  {
    id: "tetouan_school_6", name: "Groupe Scolaire Ibn Khaldoun (Tetouan)",
    cityId: "tetouan", category: "school", budget: "medium", rating: 4.5,
    image: SCHOOL_IMG_K12,
    address: "Tetouan, Morocco",
    description: "Well-established private school in Tetouan offering the Moroccan national curriculum from kindergarten to high school.",
    coordinates: [35.5730, -5.3700],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Groupe+Scolaire+Ibn+Khaldoun+Tetouan"
  },
];
