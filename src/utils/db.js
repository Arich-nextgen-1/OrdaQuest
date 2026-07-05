// Cache for loaded knowledge files
const cache = {};

/**
 * Dynamically fetches a knowledge JSON file from public/knowledge/
 * @param {string} fileName - The name of the file to load (e.g. 'lessons.json')
 * @returns {Promise<any>} - The parsed JSON data
 */
export async function getKnowledgeData(fileName) {
  if (cache[fileName]) {
    return cache[fileName];
  }
  
  // Strip .json if it was passed without it, and normalize
  const normalizedName = fileName.endsWith('.json') ? fileName : `${fileName}.json`;
  
  try {
    const response = await fetch(`/knowledge/${normalizedName}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch /knowledge/${normalizedName}: ${response.statusText}`);
    }
    const data = await response.json();
    cache[fileName] = data;
    return data;
  } catch (error) {
    console.error(`Error loading knowledge file ${normalizedName}:`, error);
    throw error;
  }
}

/**
 * Preloads critical knowledge files into the cache
 */
export async function preloadKnowledge() {
  const criticalFiles = ['lessons.json', 'achievements.json', 'quizzes.json'];
  await Promise.all(criticalFiles.map(file => getKnowledgeData(file).catch(() => null)));
}
