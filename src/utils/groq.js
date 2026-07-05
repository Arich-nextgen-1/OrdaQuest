import { getRAGContext } from './rag';
import { getKnowledgeData } from './db';

const DEFAULT_MODEL = 'llama-3.1-8b-instant';

/**
 * Calls the Groq API with the user's question, applying RAG context and the system prompt.
 * Supports standard responses.
 * @param {string} userMessage - The question or statement from the user
 * @param {Array} chatHistory - Previous messages in the conversation (format: [{ role: 'user'|'assistant', content: string }])
 * @returns {Promise<string>} - The assistant's response
 */
export async function askAiHistorian(userMessage, chatHistory = []) {
  const apiKey = import.meta.env.GROQ_API_KEY || import.meta.env.VITE_GROQ_API_KEY;
  if (!apiKey) {
    console.error("GROQ_API_KEY is not defined in the environment.");
    return "Системная ошибка: Ключ API (GROQ_API_KEY) не найден. Пожалуйста, добавьте его в файл .env в корне проекта.";
  }

  // 1. Load System Prompt from ai_context.json
  let systemPrompt = "Ты — ИИ-историк OrdaQuest. Отвечай только на основе предоставленной базы знаний.";
  try {
    const aiContext = await getKnowledgeData('ai_context.json');
    if (aiContext && aiContext.system_prompt) {
      systemPrompt = aiContext.system_prompt;
    }
  } catch (e) {
    console.error("Could not load ai_context.json:", e);
  }

  // 2. Perform RAG Search over all knowledge files
  const ragContext = await getRAGContext(userMessage, 8);

  // 3. Construct System Prompt with RAG Context
  let finalSystemPrompt = systemPrompt;
  if (ragContext) {
    finalSystemPrompt += `\n\nБаза знаний (используй ТОЛЬКО эти данные для ответа):\n${ragContext}`;
  }

  // Extra guardrails to ensure model strictly follows database but permits friendly greetings
  finalSystemPrompt += `\n\nВнимание:
1. Если пользователь приветствует тебя (например, говорит "привет", "здравствуйте", "салам", "hi" и т.д.) или спрашивает "кто ты" / "как дела", ответь дружелюбно в 1-2 предложениях, представься как ИИ-историк OrdaQuest и вежливо предложи задать вопрос по истории Золотой Орды или Казахского ханства.
2. Если пользователь задает вопрос по истории Золотой Орды, отвечай СТРОГО на основе предоставленной выше базы знаний. Если в базе знаний нет прямого ответа на этот вопрос, ответь строго фразой: "К сожалению, в моей исторической базе знаний нет информации по этому вопросу."
3. Не выдумывай никаких дат, имен или фактов, которых нет в базе знаний.`;

  // 4. Build messages array (system prompt + history + current message)
  const messages = [
    { role: 'system', content: finalSystemPrompt }
  ];

  // Map history to OpenAI roles, limiting to last 6 messages to preserve token window
  const historyWindow = chatHistory.slice(-6);
  historyWindow.forEach(msg => {
    messages.push({
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content: msg.content
    });
  });

  messages.push({ role: 'user', content: userMessage });

  // 5. Fetch from Groq
  try {
    const response = await fetch('/api-groq/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        messages: messages,
        temperature: 0.1, // low temperature for high fidelity to database
        max_tokens: 800,
        stream: false
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Groq API returned ${response.status}: ${errText}`);
    }

    const resData = await response.json();
    return resData.choices[0].message.content;
  } catch (error) {
    console.error("Groq API Call Failed:", error);
    return "Извините, произошла ошибка подключения к серверу ИИ-историка. Пожалуйста, попробуйте позже.";
  }
}

/**
 * Streams the response from Groq API for a typing animation effect.
 * @param {string} userMessage - User query
 * @param {Array} chatHistory - Previous chat messages
 * @param {Function} onChunk - Callback called with incremental chunks of text
 * @returns {Promise<string>} - Complete finished response text
 */
export async function streamAiHistorian(userMessage, chatHistory = [], onChunk) {
  const apiKey = import.meta.env.GROQ_API_KEY || import.meta.env.VITE_GROQ_API_KEY;
  if (!apiKey) {
    const errMsg = "Системная ошибка: Ключ API (GROQ_API_KEY) не найден. Пожалуйста, добавьте его в файл .env в корне проекта.";
    onChunk(errMsg);
    return errMsg;
  }

  let systemPrompt = "Ты — ИИ-историк OrdaQuest. Отвечай только на основе предоставленной базы знаний.";
  try {
    const aiContext = await getKnowledgeData('ai_context.json');
    if (aiContext && aiContext.system_prompt) {
      systemPrompt = aiContext.system_prompt;
    }
  } catch (e) {
    console.error("Could not load ai_context.json:", e);
  }

  const ragContext = await getRAGContext(userMessage, 8);

  let finalSystemPrompt = systemPrompt;
  if (ragContext) {
    finalSystemPrompt += `\n\nБаза знаний (используй ТОЛЬКО эти данные для ответа):\n${ragContext}`;
  }

  // Extra guardrails to ensure model strictly follows database but permits friendly greetings
  finalSystemPrompt += `\n\nВнимание:
1. Если пользователь приветствует тебя (например, говорит "привет", "здравствуйте", "салам", "hi" и т.д.) или спрашивает "кто ты" / "как дела", ответь дружелюбно в 1-2 предложениях, представься как ИИ-историк OrdaQuest и вежливо предложи задать вопрос по истории Золотой Орды или Казахского ханства.
2. Если пользователь задает вопрос по истории Золотой Орды, отвечай СТРОГО на основе предоставленной выше базы знаний. Если в базе знаний нет прямого ответа на этот вопрос, ответь строго фразой: "К сожалению, в моей исторической базе знаний нет информации по этому вопросу."
3. Не выдумывай никаких дат, имен или фактов, которых нет в базе знаний.`;

  const messages = [
    { role: 'system', content: finalSystemPrompt }
  ];

  const historyWindow = chatHistory.slice(-6);
  historyWindow.forEach(msg => {
    messages.push({
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content: msg.content
    });
  });

  messages.push({ role: 'user', content: userMessage });

  try {
    const response = await fetch('/api-groq/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        messages: messages,
        temperature: 0.1,
        max_tokens: 800,
        stream: true
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Groq API returned ${response.status}: ${errText}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let fullText = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop(); // keep last incomplete line

      for (const line of lines) {
        const cleanLine = line.trim();
        if (!cleanLine || cleanLine === 'data: [DONE]') continue;

        if (cleanLine.startsWith('data: ')) {
          try {
            const parsed = JSON.parse(cleanLine.substring(6));
            const content = parsed.choices[0]?.delta?.content || '';
            if (content) {
              fullText += content;
              onChunk(fullText);
            }
          } catch (e) {
            // Ignore incomplete JSON chunks
          }
        }
      }
    }

    return fullText;
  } catch (error) {
    console.error("Groq API Stream Failed:", error);
    const errMsg = "Извините, произошла ошибка подключения к серверу ИИ-историка. Пожалуйста, попробуйте позже.";
    onChunk(errMsg);
    return errMsg;
  }
}
