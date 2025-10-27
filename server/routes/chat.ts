import { Router } from 'express'
import { ChatMessage } from '../services/doubaoService'
import chatAgent from '../agents/ChatAgent'

const router = Router()

router.post('/nonflowing', async (req, res) => {
  const { newMessage } = req.body
  
  if (!chatAgent.validateMessage(newMessage)) {
    res.status(400).json({
      message: 'Invalid request body',
    })
    return
  }

  try {
    const response = await chatAgent.chat(newMessage)
    
    res.status(200).json({
      message: 'Chat successful',
      response: {
        ...response,
        timestamp: Date.now(),
      },
    })
  } catch (error) {
    console.error('Non-streaming chat error:', error)
    res.status(500).json({
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    })
  }
})

router.post('/streaming', async (req, res) => {
  const { newMessage } = req.body
  
  if (!chatAgent.validateMessage(newMessage)) {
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

  try {
    // 使用 ChatAgent 的流式聊天方法
    const streamGenerator = chatAgent.streamChat(newMessage)
    
    for await (const chunk of streamGenerator) {
      // 发送流式数据
      const sseData = {
        role: chunk.role,
        content: chunk.content,
        timestamp: chunk.timestamp,
        ...(chunk.relatedQuestions && { relatedQuestions: chunk.relatedQuestions })
      }
      
      res.write(`data: ${JSON.stringify(sseData)}\n\n`)
    }
    
    // 发送结束标记
    res.write(`data: [DONE]\n\n`)
    res.end()
    
  } catch (error) {
    console.error('Streaming chat error:', error)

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
