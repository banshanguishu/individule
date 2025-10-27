import doubao, { ChatMessage } from '../services/doubaoService'

export interface RelatedQuestion {
  id: string
  question: string
  category?: string
}

export class RelatedQuestionsAgent {
  private readonly SYSTEM_PROMPT = `你是一个专门生成相关问题的助手。基于用户的原始问题和AI的回答，生成2-3个相关的、有价值的后续问题。

要求：
1. 问题应该与原始问题和回答内容相关
2. 问题应该能够帮助用户深入了解话题或探索相关方面
3. 问题应该简洁明了，易于理解
4. 避免重复用户已经问过的问题
5. 问题应该具有实用性和启发性

请直接返回2-3个问题，每个问题占一行，不需要编号或其他格式。`

  /**
   * 生成相关问题
   * @param userQuestion 用户原始问题
   * @param aiResponse AI的回答
   * @returns 相关问题数组
   */
  async generateRelatedQuestions(userQuestion: string, aiResponse: string): Promise<RelatedQuestion[]> {
    try {
      // 构建提示消息
      const promptMessage = `用户问题：${userQuestion}

AI回答：${aiResponse}

请基于以上内容生成2-3个相关问题：`

      const messages: ChatMessage[] = [
        { role: 'system', content: this.SYSTEM_PROMPT },
        { role: 'user', content: promptMessage }
      ]

      // 调用 LLM 生成相关问题
      const response = await doubao.chat(messages)
      
      // 解析响应，提取问题
      const questions = this.parseQuestionsFromResponse(response.content)
      
      return questions.map((question, index) => ({
        id: `related_${Date.now()}_${index}`,
        question: question.trim(),
        category: this.categorizeQuestion(question)
      }))
      
    } catch (error) {
      console.error('生成相关问题时出错:', error)
      
      // 返回一些通用的相关问题作为后备
      return this.getFallbackQuestions(userQuestion)
    }
  }

  /**
   * 从 LLM 响应中解析问题
   * @param responseContent LLM 的响应内容
   * @returns 问题数组
   */
  private parseQuestionsFromResponse(responseContent: string): string[] {
    // 按行分割，过滤空行和无效内容
    const lines = responseContent
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .filter(line => !line.match(/^[\d\.\-\*\+]\s/)) // 移除编号
      .filter(line => line.includes('?') || line.length > 10) // 确保是问题或有意义的内容
    
    // 如果没有找到合适的问题，尝试其他解析方式
    if (lines.length === 0) {
      // 尝试按句号分割
      const sentences = responseContent
        .split(/[。！？.!?]/)
        .map(s => s.trim())
        .filter(s => s.length > 5)
        .slice(0, 3)
      
      return sentences.map(s => s.endsWith('?') || s.endsWith('？') ? s : s + '？')
    }
    
    // 限制返回2-3个问题
    return lines.slice(0, 3).map(line => {
      // 确保问题以问号结尾
      if (!line.endsWith('?') && !line.endsWith('？')) {
        line += '？'
      }
      return line
    })
  }

  /**
   * 对问题进行分类
   * @param question 问题内容
   * @returns 问题分类
   */
  private categorizeQuestion(question: string): string {
    const lowerQuestion = question.toLowerCase()
    
    if (lowerQuestion.includes('如何') || lowerQuestion.includes('怎么') || lowerQuestion.includes('how')) {
      return '方法指导'
    } else if (lowerQuestion.includes('为什么') || lowerQuestion.includes('原因') || lowerQuestion.includes('why')) {
      return '原理解释'
    } else if (lowerQuestion.includes('什么') || lowerQuestion.includes('哪些') || lowerQuestion.includes('what')) {
      return '概念了解'
    } else if (lowerQuestion.includes('比较') || lowerQuestion.includes('区别') || lowerQuestion.includes('差异')) {
      return '对比分析'
    } else if (lowerQuestion.includes('例子') || lowerQuestion.includes('示例') || lowerQuestion.includes('案例')) {
      return '实例说明'
    } else {
      return '深入探讨'
    }
  }

  /**
   * 获取后备问题（当 LLM 调用失败时使用）
   * @param userQuestion 用户原始问题
   * @returns 后备问题数组
   */
  private getFallbackQuestions(userQuestion: string): RelatedQuestion[] {
    const fallbackQuestions = [
      '能否提供更多相关的例子？',
      '这个话题还有哪些需要注意的地方？',
      '如何在实际中应用这些知识？'
    ]
    
    return fallbackQuestions.map((question, index) => ({
      id: `fallback_${Date.now()}_${index}`,
      question,
      category: '深入探讨'
    }))
  }

  /**
   * 验证问题质量
   * @param questions 问题数组
   * @returns 过滤后的高质量问题
   */
  private validateQuestions(questions: RelatedQuestion[]): RelatedQuestion[] {
    return questions.filter(q => {
      // 过滤太短或太长的问题
      if (q.question.length < 5 || q.question.length > 100) {
        return false
      }
      
      // 过滤不包含问号的内容
      if (!q.question.includes('?') && !q.question.includes('？')) {
        return false
      }
      
      // 过滤重复或相似的问题
      // 这里可以添加更复杂的相似度检测逻辑
      
      return true
    })
  }
}

export default new RelatedQuestionsAgent()