import dayjs from 'dayjs'
import React, { useState, useEffect, useRef } from 'react'
import UserAvatar from '../assets/svg/UserAvatar'
import SystemAvatar from '../assets/svg/SystemAvatar'
import LoadingDots from '../components/LoadingDots'
import request from '@/request'
import { v4 as uuidv4 } from 'uuid'

interface RelatedQuestion {
  id: string
  question: string
  category: string
}

interface ChatMessage {
  key: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp?: number
  isStreaming?: boolean // 标记是否正在流式输出
  relatedQuestions?: RelatedQuestion[] // 相关问题
}

const Chat: React.FC = () => {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      key: '1',
      role: 'assistant',
      content: 'Hello! How can I help you today?',
      timestamp: dayjs().valueOf(),
    },
  ])

  // 自动滚动到底部
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  // 当消息更新时自动滚动
  useEffect(() => {
    scrollToBottom()
  }, [chatMessages])

  // 普通调用
  const handleSend = async () => {
    if (inputRef.current) {
      const value = inputRef.current.value.trim()

      inputRef.current.blur()
      inputRef.current.value = ''

      if (value) {
        const newMessage: ChatMessage = {
          key: uuidv4(),
          role: 'user',
          content: value,
          timestamp: dayjs().valueOf(),
        }
        setChatMessages(prevMessages => [...prevMessages, newMessage])

        const res = await request.post('chat/nonflowing', { newMessage })
        if (res.code === 200) {
          const assistantMessage: ChatMessage = res.data?.response
          if (assistantMessage) {
            setChatMessages(prevMessages => [...prevMessages, assistantMessage])
          }
        }
      }
    }
  }

  // 流式调用
  const handleStreamSend = async () => {
    if (inputRef.current) {
      const value = inputRef.current.value.trim()
      if (value) {
        const newMessage: ChatMessage = {
          key: uuidv4(),
          role: 'user',
          content: value,
          timestamp: dayjs().valueOf(),
        }

        // 添加用户消息到界面
        setChatMessages(prevMessages => [...prevMessages, newMessage])

        // 清空输入框
        inputRef.current.value = ''
        inputRef.current.blur()

        // 创建一个临时的助手消息用于流式更新
        const tempAssistantMessage: ChatMessage = {
          key: uuidv4(),
          role: 'assistant',
          content: '',
          timestamp: dayjs().valueOf(),
          isStreaming: true, // 标记为正在流式输出
        }

        setChatMessages(prevMessages => [...prevMessages, tempAssistantMessage])

        try {
          const response = await fetch('http://localhost:3001/api/chat/streaming', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ newMessage }),
          })

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`)
          }

          if (!response.body) {
            throw new Error('No response body')
          }

          const reader = response.body.getReader()
          const decoder = new TextDecoder()
          let buffer = ''
          let fullContent = ''

          try {
            while (true) {
              const { done, value } = await reader.read()
              if (done) break

              buffer += decoder.decode(value, { stream: true })
              const lines = buffer.split('\n')
              buffer = lines.pop() || ''

              for (const line of lines) {
                const trimmedLine = line.trim()
                if (!trimmedLine || !trimmedLine.startsWith('data: ')) continue

                const dataStr = trimmedLine.slice(6)
                if (dataStr === '[DONE]') {
                  // 流式输出完成，移除isStreaming标记
                  setChatMessages(prevMessages => {
                    const newMessages = [...prevMessages]
                    const lastMessage = newMessages[newMessages.length - 1]
                    if (lastMessage && lastMessage.role === 'assistant') {
                      lastMessage.isStreaming = false
                    }
                    return newMessages
                  })
                  return
                }

                try {
                  const data = JSON.parse(dataStr)
                  
                  // 处理相关问题数据
                  if (data.relatedQuestions && Array.isArray(data.relatedQuestions)) {
                    setChatMessages(prevMessages => {
                      const newMessages = [...prevMessages]
                      const lastMessage = newMessages[newMessages.length - 1]
                      if (lastMessage && lastMessage.role === 'assistant') {
                        lastMessage.relatedQuestions = data.relatedQuestions
                        lastMessage.isStreaming = false
                      }
                      return newMessages
                    })
                  }
                  
                  // 处理流式内容
                  if (data.content) {
                    fullContent += data.content

                    // 更新最后一条助手消息的内容
                    setChatMessages(prevMessages => {
                      const newMessages = [...prevMessages]
                      const lastMessage = newMessages[newMessages.length - 1]
                      if (lastMessage && lastMessage.role === 'assistant') {
                        lastMessage.content = fullContent
                      }
                      return newMessages
                    })
                  }
                } catch (parseError) {
                  console.warn('Failed to parse SSE data:', dataStr)
                }
              }
            }
          } finally {
            reader.releaseLock()
          }
        } catch (error) {
          console.error('Stream chat error:', error)

          // 更新最后一条消息为错误信息
          setChatMessages(prevMessages => {
            const newMessages = [...prevMessages]
            const lastMessage = newMessages[newMessages.length - 1]
            if (lastMessage && lastMessage.role === 'assistant') {
              lastMessage.content = '抱歉，服务暂时不可用，请稍后再试。'
              lastMessage.isStreaming = false // 出错时也要移除loading状态
            }
            return newMessages
          })
        }
      }
    }
  }

  // 处理相关问题点击
  const handleRelatedQuestionClick = (question: string) => {
    if (inputRef.current) {
      inputRef.current.value = question
      handleStreamSend()
    }
  }

  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex-1">
        {chatMessages.length === 0 && <p>It seems like something is missing...</p>}
        <div className="flex flex-col">
          {chatMessages.map((msg: ChatMessage, idx) => {
            const isUser = msg.role === 'user'
            const ts = msg.timestamp ? dayjs(msg.timestamp).format('YYYY-MM-DD HH:mm:ss') : 'Just Now'
            return (
              <div
                key={msg.key ?? idx}
                className={`flex items-start gap-3 py-3 max-w-[50%] ${isUser ? 'ml-auto flex-row-reverse' : ''}`}
              >
                <div
                  className={`${isUser ? 'bg-blue-100 ring-2 ring-blue-300' : 'bg-gray-100 ring-2 ring-gray-300'} w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0`}
                >
                  {isUser ? (
                    <UserAvatar className="w-5 h-5 text-blue-600" />
                  ) : (
                    <SystemAvatar className="w-5 h-5 text-gray-700" />
                  )}
                </div>
                <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} min-w-0 flex-1`}>
                  <div className={`text-xs text-gray-500 ${isUser ? 'text-right' : ''}`}>{ts}</div>
                  <div
                    className={`${isUser ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50 border border-gray-200'} mt-1 rounded-lg px-3 py-2 whitespace-pre-wrap break-words text-gray-800 inline-block max-w-full`}
                  >
                    {msg.content}
                    {msg.isStreaming && (
                      <LoadingDots className="ml-2" />
                    )}
                  </div>
                  
                  {/* 渲染相关问题 */}
                  {!isUser && msg.relatedQuestions && msg.relatedQuestions.length > 0 && (
                    <div className="mt-3 w-full">
                      <div className="text-xs text-gray-600 mb-2 font-medium">相关问题：</div>
                      <div className="flex flex-col gap-2">
                        {msg.relatedQuestions.map((question, qIdx) => (
                          <button
                            key={question.id || qIdx}
                            onClick={() => handleRelatedQuestionClick(question.question)}
                            className="text-left text-sm bg-white border border-gray-300 rounded-lg px-3 py-2 hover:bg-gray-50 hover:border-blue-300 transition-colors duration-200 text-gray-700 hover:text-blue-600"
                          >
                            <span className="inline-block w-2 h-2 bg-blue-400 rounded-full mr-2"></span>
                            {question.question}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
        {/* 用于自动滚动的锚点 */}
        <div ref={messagesEndRef} />
      </div>

      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          className="w-full border p-2 pr-24 rounded-sm border-gray-400"
          placeholder="Everything has a result..."
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault()
              handleStreamSend()
            }
          }}
        />
        <div className="absolute top-1/2 right-2 transform -translate-y-1/2 flex gap-1">
          <button
            className="px-2 py-1 text-xs bg-blue-500 text-white rounded cursor-pointer hover:bg-blue-600"
            onClick={handleStreamSend}
            title="流式发送"
          >
            Stream
          </button>
          <button
            className="px-2 py-1 text-xs bg-gray-500 text-white rounded cursor-pointer hover:bg-gray-600"
            onClick={handleSend}
            title="普通发送"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  )
}

export default Chat
