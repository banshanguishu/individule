import doubao, { ChatMessage } from '../services/doubaoService'
import relatedQuestionsAgent, { RelatedQuestion } from './RelatedQuestionsAgent'

export interface StreamChunk {
  role: 'assistant'
  content: string
  timestamp: number
  relatedQuestions?: RelatedQuestion[]
}

export class ChatAgent {
  private messages: ChatMessage[] = [
    { role: 'system', content: '你是一个智能助手，你的回答以中文为主，回复内容简洁，不超过200字' },
  ]

  // 上下文限制配置
  private readonly MAX_CONTEXT_MESSAGES = 11 // 最大保留消息数量（包括系统消息）

  /**
   * 限制上下文消息数量，保持消息原始顺序
   * @param messages 所有消息
   * @returns 限制后的消息数组
   */
  private limitContextMessages(messages: ChatMessage[]): ChatMessage[] {
    if (messages.length <= this.MAX_CONTEXT_MESSAGES) {
      return messages
    }

    // 找到第一个非系统消息的位置
    const firstNonSystemIndex = messages.findIndex(msg => msg.role !== 'system')
    
    if (firstNonSystemIndex === -1) {
      // 如果全是系统消息，直接截取最后的消息
      return messages.slice(-this.MAX_CONTEXT_MESSAGES)
    }
    
    // 保留所有开头的系统消息
    const initialSystemMessages = messages.slice(0, firstNonSystemIndex)
    
    // 计算剩余可用的消息槽位
    const remainingSlots = this.MAX_CONTEXT_MESSAGES - initialSystemMessages.length
    
    if (remainingSlots <= 0) {
      // 如果开头系统消息过多，保留最重要的系统消息和最少的对话
      const minConversationSlots = 2 // 至少保留最后一轮对话（user + assistant）
      const maxSystemSlots = this.MAX_CONTEXT_MESSAGES - minConversationSlots
      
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
  private updateGlobalMessages(newMessage: ChatMessage, response?: ChatMessage) {
    // 添加用户消息
    this.messages.push(newMessage)
    
    // 添加AI回复（如果有）
    if (response) {
      this.messages.push(response)
    }
    
    // 更智能的内存管理：当消息数量超过限制的1.5倍时进行清理
    // 这样既避免了频繁清理，又不会让内存占用过大
    const cleanupThreshold = Math.floor(this.MAX_CONTEXT_MESSAGES * 1.5)
    
    if (this.messages.length > cleanupThreshold) {
      // 保留系统消息和最近的对话
      const limitedMessages = this.limitContextMessages(this.messages)
      this.messages.length = 0 // 清空数组
      this.messages.push(...limitedMessages) // 重新填充
      
      console.log(`消息数组已清理：从 ${this.messages.length + limitedMessages.length} 条减少到 ${limitedMessages.length} 条`)
    }
  }

  /**
   * 处理流式聊天请求
   * @param newMessage 新消息
   * @returns AsyncGenerator 返回流式数据
   */
  async *streamChat(newMessage: ChatMessage): AsyncGenerator<StreamChunk, string, unknown> {
    // 添加新消息到对话历史
    const streamMessages = [...this.messages, newMessage]
    
    // 限制上下文消息数量
    const limitedStreamMessages = this.limitContextMessages(streamMessages)

    try {
      // 使用流式聊天方法
      const streamGenerator = doubao.streamChat(limitedStreamMessages)
      
      let fullContent = ''
      
      for await (const chunk of streamGenerator) {
        // 累积完整内容
        fullContent += chunk.content
        
        // 返回流式数据
        yield {
          role: 'assistant',
          content: chunk.content,
          timestamp: chunk.timestamp || Date.now()
        }
      }
      
      // 流式传输完成后，将完整的助手回复添加到消息历史
      const assistantResponse = {
        role: 'assistant' as const,
        content: fullContent,
        timestamp: Date.now()
      }
      
      // 使用消息管理函数
      this.updateGlobalMessages(newMessage, assistantResponse)
      
      // 生成相关问题
      try {
        const relatedQuestions = await relatedQuestionsAgent.generateRelatedQuestions(
          newMessage.content,
          fullContent
        )
        
        // 发送包含相关问题的最终消息
        if (relatedQuestions.length > 0) {
          yield {
            role: 'assistant',
            content: '', // 空内容，只用于传递相关问题
            timestamp: Date.now(),
            relatedQuestions
          }
        }
      } catch (relatedQuestionsError) {
        console.error('生成相关问题时出错:', relatedQuestionsError)
        // 相关问题生成失败不影响主要功能，继续执行
      }
      
      return fullContent
      
    } catch (error) {
      console.error('ChatAgent streaming error:', error)
      
      // 错误情况下也要保存用户消息
      this.updateGlobalMessages(newMessage)
      
      // 返回错误消息
      yield {
        role: 'assistant',
        content: '抱歉，服务暂时不可用，请稍后再试。',
        timestamp: Date.now()
      }
      
      throw error
    }
  }

  /**
   * 处理非流式聊天请求
   * @param newMessage 新消息
   * @returns 助手回复
   */
  async chat(newMessage: ChatMessage): Promise<ChatMessage> {
    // 限制上下文消息数量（包含新消息）
    const contextMessages = [...this.messages, newMessage]
    const limitedMessages = this.limitContextMessages(contextMessages)
    
    try {
      const response = await doubao.chat(limitedMessages)
      const assistantResponse = {
        ...response,
        timestamp: Date.now()
      }
      
      // 使用消息管理函数
      this.updateGlobalMessages(newMessage, assistantResponse)
      
      return assistantResponse
    } catch (error) {
      console.error('ChatAgent non-streaming error:', error)
      
      // 错误情况下也要保存用户消息
      this.updateGlobalMessages(newMessage)
      
      throw error
    }
  }

  /**
   * 验证消息格式
   * @param message 要验证的消息
   * @returns 是否有效
   */
  validateMessage(message: any): message is ChatMessage {
    return message && 
           typeof message.role === 'string' && 
           ['user', 'assistant', 'system'].includes(message.role) &&
           typeof message.content === 'string' &&
           message.content.trim().length > 0
  }

  /**
   * 获取当前消息历史
   * @returns 消息数组的副本
   */
  getMessages(): ChatMessage[] {
    return [...this.messages]
  }

  /**
   * 清空消息历史（保留系统消息）
   */
  clearMessages(): void {
    const systemMessages = this.messages.filter(msg => msg.role === 'system')
    this.messages = systemMessages
  }
}

export default new ChatAgent()