import { Router } from 'express'
import doubao, { ChatMessage } from '../services/doubaoService'

const router = Router()

const messages: ChatMessage[] = [
  { role: 'system', content: '你是一个智能助手，你的回答以中文为主，回复内容简洁，不超过200字' },
]

// 上下文限制配置
const MAX_CONTEXT_MESSAGES = 11 // 最大保留消息数量（包括系统消息）

/**
 * 限制上下文消息数量，保持消息原始顺序
 * @param messages 所有消息
 * @returns 限制后的消息数组
 */
function limitContextMessages(messages: ChatMessage[]): ChatMessage[] {
  if (messages.length <= MAX_CONTEXT_MESSAGES) {
    return messages
  }

  // 找到第一个非系统消息的位置
  const firstNonSystemIndex = messages.findIndex(msg => msg.role !== 'system')
  
  if (firstNonSystemIndex === -1) {
    // 如果全是系统消息，直接截取最后的消息
    return messages.slice(-MAX_CONTEXT_MESSAGES)
  }
  
  // 保留所有开头的系统消息
  const initialSystemMessages = messages.slice(0, firstNonSystemIndex)
  
  // 计算剩余可用的消息槽位
  const remainingSlots = MAX_CONTEXT_MESSAGES - initialSystemMessages.length
  
  if (remainingSlots <= 0) {
    // 如果开头系统消息过多，保留最重要的系统消息和最少的对话
    const minConversationSlots = 2 // 至少保留最后一轮对话（user + assistant）
    const maxSystemSlots = MAX_CONTEXT_MESSAGES - minConversationSlots
    
    if (initialSystemMessages.length > maxSystemSlots) {
      // 保留最后的系统消息 + 最近的对话
      const keptSystemMessages = initialSystemMessages.slice(-maxSystemSlots)
      const conversationMessages = messages.slice(firstNonSystemIndex)
      const recentConversation = conversationMessages.slice(-minConversationSlots)
      return [...keptSystemMessages, ...recentConversation]
    } else {
      // 系统消息不多，但没有剩余槽位，只保留系统消息
      return initialSystemMessages
    }
  }
  
  // 从第一个非系统消息开始，保留最近的对话
  const conversationMessages = messages.slice(firstNonSystemIndex)
  const recentConversation = conversationMessages.slice(-remainingSlots)
  
  // 合并：开头的系统消息 + 最近的对话
  return [...initialSystemMessages, ...recentConversation]
}

/**
 * 管理全局消息状态，防止无限增长
 * @param newMessage 新消息
 * @param response AI回复
 */
function updateGlobalMessages(newMessage: ChatMessage, response?: ChatMessage) {
  // 添加用户消息
  messages.push(newMessage)
  
  // 添加AI回复（如果有）
  if (response) {
    messages.push(response)
  }
  
  // 更智能的内存管理：当消息数量超过限制的1.5倍时进行清理
  // 这样既避免了频繁清理，又不会让内存占用过大
  const cleanupThreshold = Math.floor(MAX_CONTEXT_MESSAGES * 1.5)
  
  if (messages.length > cleanupThreshold) {
    // 保留系统消息和最近的对话
    const limitedMessages = limitContextMessages(messages)
    messages.length = 0 // 清空数组
    messages.push(...limitedMessages) // 重新填充
    
    console.log(`消息数组已清理：从 ${messages.length + limitedMessages.length} 条减少到 ${limitedMessages.length} 条`)
  }
}

router.post('/nonflowing', async (req, res) => {
  const { newMessage } = req.body
  
  if (!newMessage || !newMessage.role || !newMessage.content) {
    res.status(400).json({
      message: 'Invalid request body',
    })
    return
  }

  // 限制上下文消息数量（包含新消息）
  const contextMessages = [...messages, newMessage]
  const limitedMessages = limitContextMessages(contextMessages)
  
  const doubaoResponse = await doubao.chat(limitedMessages)
  
  // 使用新的消息管理函数
  updateGlobalMessages(newMessage, doubaoResponse)

  res.status(200).json({
    message: 'Chat successful',
    response: {
      ...doubaoResponse,
      timestamp: Date.now(),
    },
  })
})

router.post('/streaming', async (req, res) => {
  const { newMessage } = req.body
  
  if (!newMessage || !newMessage.role || !newMessage.content) {
    res.status(400).json({
      message: 'Invalid request body',
    })
    return
  }

  // 设置SSE响应头
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Cache-Control'
  })

  // 添加新消息到对话历史
  const streamMessages = [...messages, newMessage]
  
  // 限制上下文消息数量
  const limitedStreamMessages = limitContextMessages(streamMessages)

  try {
    // 使用流式聊天方法
    const streamGenerator = doubao.streamChat(limitedStreamMessages)
    
    let fullContent = ''
    
    for await (const chunk of streamGenerator) {
      // 累积完整内容
      fullContent += chunk.content
      
      // 发送流式数据
      const sseData = {
        role: chunk.role,
        content: chunk.content,
        timestamp: chunk.timestamp
      }
      
      res.write(`data: ${JSON.stringify(sseData)}\n\n`)
    }
    
    // 流式传输完成后，将完整的助手回复添加到消息历史
    const assistantResponse = {
      role: 'assistant' as const,
      content: fullContent,
      timestamp: Date.now()
    }
    
    // 使用新的消息管理函数
    updateGlobalMessages(newMessage, assistantResponse)
    
    // 发送结束标记
    res.write(`data: [DONE]\n\n`)
    res.end()
    
  } catch (error) {
    console.error('Streaming chat error:', error)
    
    // 错误情况下也要保存用户消息
    updateGlobalMessages(newMessage)
    
    // 发送错误消息
    const errorData = {
      role: 'assistant',
      content: '抱歉，服务暂时不可用，请稍后再试。',
      timestamp: Date.now()
    }
    
    res.write(`data: ${JSON.stringify(errorData)}\n\n`)
    res.write(`data: [DONE]\n\n`)
    res.end()
  }
})

export default router
