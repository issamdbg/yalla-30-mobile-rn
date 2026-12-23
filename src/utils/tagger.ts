import type { TourismItem } from '../types/tourism';

export function addAutoTags(item: TourismItem): TourismItem {
  
  if (item.tags?.tag_source === 'manual') {
    return item;
  }

  const content = `${item.name} ${item.description}`.toLowerCase();
  const tags: string[] = [];

  if (item.category === 'pharmacy') {
    if (content.includes('24h') || content.includes('24/7') || content.includes('nuit')) tags.push('🚨 24/7');
    if (content.includes('livraison') || content.includes('delivery')) tags.push('🛵 Delivery');
    if (content.includes('urgence') || content.includes('emergency')) tags.push('🆘 Emergency');
  } 
  else if (item.category === 'hospital') {
    if (content.includes('chu') || content.includes('public') || content.includes('centre hospitalier') || content.includes('hôpital public')) tags.push('🏛️ Public');
    if (content.includes('clinique') || content.includes('private') || content.includes('polyclinique')) tags.push('🏥 Private');
    if (content.includes('urgence') || content.includes('emergency') || content.includes('24h')) tags.push('🚨 Emergency');
    if (content.includes('dentaire') || content.includes('dental')) tags.push('🦷 Dental');
    if (content.includes('maternité') || content.includes('maternity')) tags.push('🤰 Maternity');
  } 
  else if (item.category === 'school') {
    if (content.includes('private') || content.includes('international') || content.includes('academy')) tags.push('🏛️ Private');
    if (content.includes('public') || content.includes('communal') || content.includes('state')) tags.push('🏫 Public');
    if (content.includes('university') || content.includes('faculté') || content.includes('campus')) tags.push('🎓 University');
    if (content.includes('lycée') || content.includes('high school') || content.includes('secondaire')) tags.push('🎒 High School');
    if (content.includes('primaire') || content.includes('primary') || content.includes('elementary')) tags.push('📚 Primary');
  } 
  else if (item.category === 'restaurant') {
    if (content.includes('halal')) tags.push('🕌 Halal');
    if (content.includes('vegan') || content.includes('végétalien')) tags.push('🌱 Vegan');
    if (content.includes('livraison') || content.includes('delivery')) tags.push('🛵 Delivery');
    if (content.includes('terrasse') || content.includes('rooftop')) tags.push('📸 Rooftop');
  }

  return {
    ...item,
    tags: {
      tag_source: 'auto',
      values: tags
    }
  };
}
