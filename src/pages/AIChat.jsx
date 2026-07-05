import { useState, useEffect, useRef } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { streamAiHistorian } from '../utils/groq'
import { useProgress } from '../store/useProgress'
import { User, Compass } from 'lucide-react'
import './AIChat.css'

const SUGGESTED_QUESTIONS = [
  'Кто такой Батый?',
  'Что такое Сарайшық?',
  'Кто такой Берке хан?',
  'Расскажи о Жошы.',
  'Как появилась Золотая Орда?'
]

export default function AIChat() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { recordAiQuestion, checkAchievements } = useProgress()
  
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Приветствую! Я ИИ-историк образовательной платформы OrdaQuest. Задайте мне любой вопрос об истории Золотой Орды (Улуг Улуса), её правителях, культуре, городах или её влиянии на становление Казахского ханства.'
    }
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef(null)

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isTyping])

  // Check if a starting prompt was passed in search params (e.g. from Map page "Спросить ИИ")
  const initialPromptProcessedRef = useRef(false)
  useEffect(() => {
    const promptParam = searchParams.get('prompt')
    if (promptParam && !initialPromptProcessedRef.current) {
      initialPromptProcessedRef.current = true
      // Send the query automatically
      sendMessage(promptParam)
    }
  }, [searchParams])

  const sendMessage = async (textToSend) => {
    if (!textToSend.trim() || isTyping) return

    const userMsg = { role: 'user', content: textToSend }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setIsTyping(true)

    // Update AI interaction counter in progress store
    const count = recordAiQuestion()
    checkAchievements() // check achievements for "ai_friend" (ask AI 5 times)

    const placeholderAssistantMsg = { role: 'assistant', content: '' }
    setMessages(prev => [...prev, placeholderAssistantMsg])

    try {
      // Call streaming API
      await streamAiHistorian(
        textToSend,
        messages, // pass current history (without the new user message to match OpenAI guidelines)
        (updatedText) => {
          setMessages(prev => {
            const list = [...prev]
            if (list.length > 0) {
              list[list.length - 1] = { role: 'assistant', content: updatedText }
            }
            return list
          })
        }
      )
    } catch (e) {
      console.error(e)
    } finally {
      setIsTyping(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    sendMessage(input)
  }

  return (
    <div className="ai-chat-page animate-fade-in">
      <header className="ai-chat-header">
        <div className="ai-chat-header-info">
          <h1 className="ai-chat-title">ИИ-историк OrdaQuest</h1>
          <p className="ai-chat-subtitle">
            Интеллектуальный помощник, отвечающий строго по материалам базы знаний
          </p>
        </div>
        <button className="ghost-button" onClick={() => navigate('/dashboard')}>
          Назад
        </button>
      </header>

      <div className="ai-chat-container glass-card">
        {/* Messages List */}
        <div className="ai-chat-messages">
          {messages.map((msg, index) => (
            <div key={index} className={`ai-message-row ${msg.role === 'user' ? 'ai-message-row--user' : 'ai-message-row--assistant'}`}>
              <div className="ai-message-avatar">
                {msg.role === 'user' ? <User size={18} strokeWidth={1.5} /> : <Compass size={18} strokeWidth={1.5} />}
              </div>
              <div className="ai-message-bubble">
                <p className="ai-message-text">{msg.content || (isTyping && index === messages.length - 1 ? 'Пишет...' : '')}</p>
              </div>
            </div>
          ))}
          {isTyping && messages[messages.length - 1].content === '' && (
            <div className="ai-message-row ai-message-row--assistant">
              <div className="ai-message-avatar">
                <Compass size={18} strokeWidth={1.5} />
              </div>
              <div className="ai-message-bubble">
                <div className="typing-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Questions */}
        {messages.length === 1 && (
          <div className="ai-chat-suggestions animate-fade-in-up stagger-1">
            <span className="suggestions-label">Рекомендуемые вопросы:</span>
            <div className="suggestions-list">
              {SUGGESTED_QUESTIONS.map((q, i) => (
                <button
                  key={i}
                  className="suggestion-btn"
                  onClick={() => sendMessage(q)}
                  disabled={isTyping}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Form */}
        <form className="ai-chat-form" onSubmit={handleSubmit}>
          <input
            type="text"
            className="ai-chat-input"
            placeholder="Спросите ИИ-историка о Золотой Орде..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isTyping}
            maxLength={150}
          />
          <button type="submit" className="accent-button ai-chat-send-btn" disabled={isTyping || !input.trim()}>
            {isTyping ? '...' : 'Отправить'}
          </button>
        </form>
      </div>
    </div>
  )
}
