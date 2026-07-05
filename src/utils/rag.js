import { getKnowledgeData } from './db';

const SEARCH_FILES = [
  'overview.json',
  'timeline.json',
  'khans.json',
  'cities.json',
  'facts.json',
  'glossary.json',
  'lessons.json',
  'persons.json'
];

/**
 * Builds search chunks from all knowledge JSON files
 */
async function buildSearchChunks() {
  const chunks = [];

  for (const file of SEARCH_FILES) {
    try {
      const data = await getKnowledgeData(file);
      
      if (file === 'overview.json') {
        if (data.overview) {
          chunks.push({
            text: `Обзор Золотой Орды: ${data.overview}`,
            source: 'overview.json'
          });
        }
      } else if (file === 'timeline.json') {
        if (Array.isArray(data)) {
          data.forEach(item => {
            chunks.push({
              text: `В ${item.year} году произошло событие: ${item.event}`,
              source: 'timeline.json'
            });
          });
        }
      } else if (file === 'khans.json') {
        if (Array.isArray(data)) {
          data.forEach(khan => {
            const achievementsStr = Array.isArray(khan.achievements) ? khan.achievements.join(', ') : '';
            chunks.push({
              text: `Хан ${khan.name} (Годы жизни: ${khan.years || 'неизвестно'}, годы правления: ${khan.reignYears || 'неизвестно'}). Титул: ${khan.title || ''}. ${khan.summary || ''}. Биография: ${khan.biography || ''} Достижения: ${achievementsStr}. Наследие: ${khan.legacy || ''}`,
              source: 'khans.json'
            });
          });
        }
      } else if (file === 'cities.json') {
        if (Array.isArray(data)) {
          data.forEach(city => {
            chunks.push({
              text: `Исторический город/место: ${city.name} (${city.period || ''}). Значимость: ${city.significance || ''}. Описание: ${city.description || ''} Интересный факт: ${city.historicalFact || ''}`,
              source: 'cities.json'
            });
          });
        }
      } else if (file === 'facts.json') {
        if (Array.isArray(data)) {
          data.forEach(fact => {
            chunks.push({
              text: `Исторический факт: ${fact}`,
              source: 'facts.json'
            });
          });
        }
      } else if (file === 'glossary.json') {
        if (Array.isArray(data)) {
          data.forEach(item => {
            chunks.push({
              text: `Термин: ${item.term}. Определение: ${item.definition}`,
              source: 'glossary.json'
            });
          });
        }
      } else if (file === 'lessons.json') {
        if (Array.isArray(data)) {
          data.forEach(lesson => {
            const factsStr = Array.isArray(lesson.facts) ? lesson.facts.join('; ') : '';
            chunks.push({
              text: `Урок ${lesson.id}: ${lesson.title}. Описание: ${lesson.description}. Содержание урока: ${lesson.content} Дополнительные факты урока: ${factsStr}`,
              source: 'lessons.json'
            });
          });
        }
      } else if (file === 'persons.json') {
        if (Array.isArray(data)) {
          data.forEach(person => {
            chunks.push({
              text: `Историческая личность: ${person.name} (${person.years || ''}). Роль: ${person.role || ''}. Значение: ${person.significance || ''}. Описание: ${person.description || ''}`,
              source: 'persons.json'
            });
          });
        }
      }
    } catch (e) {
      console.error(`RAG error building chunks for ${file}:`, e);
    }
  }

  return chunks;
}

/**
 * Clean and tokenize text for simple RAG keyword matching
 */
function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"']/g, "")
    .split(/\s+/)
    .filter(word => word.length > 2); // filter out short words
}

/**
 * Searches the knowledge chunks and returns the most relevant context
 * @param {string} query - The user question
 * @param {number} topN - Number of chunks to return (default 8)
 * @returns {Promise<string>} - Context block to inject in prompt
 */
export async function getRAGContext(query, topN = 8) {
  const chunks = await buildSearchChunks();
  const queryTokens = tokenize(query);

  if (queryTokens.length === 0) {
    return '';
  }

  // Score chunks by token match frequency
  const scoredChunks = chunks.map(chunk => {
    const chunkTokens = tokenize(chunk.text);
    let score = 0;
    
    queryTokens.forEach(qToken => {
      // Check for exact word matches or substring matches
      chunkTokens.forEach(cToken => {
        if (cToken === qToken) {
          score += 2.0; // exact match
        } else if (cToken.includes(qToken) || qToken.includes(cToken)) {
          score += 0.5; // partial match
        }
      });
    });

    return { ...chunk, score };
  });

  // Filter out chunks with 0 score, sort descending, and take topN
  const relevantChunks = scoredChunks
    .filter(c => c.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topN);

  if (relevantChunks.length === 0) {
    return '';
  }

  // Construct context string
  return relevantChunks
    .map((c, i) => `[Источник Базы Знаний ${i + 1}]:\n${c.text}`)
    .join('\n\n');
}
