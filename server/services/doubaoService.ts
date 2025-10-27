import dotenv from 'dotenv'

dotenv.config()

export interface ChatMessage {
    role: 'user' | 'assistant' | 'system'
    content: string
    timestamp?: number
}

interface DoubaoRequest {
    model: string;
    messages: ChatMessage[];
    stream: boolean;
    temperature?: number;
    max_tokens?: number;
}

class DoubaoService {
    private readonly apiKey: string
    private readonly apiUrl: string
    private readonly modelEndpoint: string

    constructor() {
        console.log('LLM_DOUBAO_API_KEY', process.env.LLM_DOUBAO_API_KEY || 'NO_API_KEY')
        console.log('LLM_DOUBAO_API_URL', process.env.LLM_DOUBAO_API_URL || 'NO_API_URL')
        console.log('LLM_DOUBAO_MODEL_ENDPOINT', process.env.LLM_DOUBAO_MODEL_ENDPOINT || 'NO_MODEL_ENDPOINT')

        this.apiKey = process.env.LLM_DOUBAO_API_KEY || ''
        this.apiUrl = process.env.LLM_DOUBAO_API_URL || ''
        this.modelEndpoint = process.env.LLM_DOUBAO_MODEL_ENDPOINT || ''
    }

    async chat(messages: ChatMessage[]): Promise<ChatMessage> {
        const requestBody: DoubaoRequest = {
            messages,
            model: this.modelEndpoint,
            stream: false,
            temperature: 0.7,
            max_tokens: 1024,
        };

        try {
            const response = await fetch(`${this.apiUrl}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody),
            })

            // 检查响应状态
            if (!response.ok) {
                console.error('API response not ok:', response.status, response.statusText)
                throw new Error(`API request failed: ${response.status} ${response.statusText}`)
            }

            // 检查响应内容类型
            const contentType = response.headers.get('content-type')
            if (!contentType || !contentType.includes('application/json')) {
                const text = await response.text()
                console.error('Non-JSON response:', text)
                throw new Error('API returned non-JSON response')
            }

            const data = await response.json()
            console.log("data========", data);

            // 检查响应数据结构
            if (!data.choices || !data.choices[0] || !data.choices[0].message) {
                console.error('Invalid response structure:', data)
                throw new Error('Invalid API response structure')
            }

            return data.choices[0].message
        } catch (error) {
            console.error('DoubaoService chat error:', error)
            // 返回一个错误消息而不是抛出异常
            return {
                role: 'assistant',
                content: '抱歉，服务暂时不可用，请稍后再试。',
                timestamp: Date.now()
            }
        }
    }

    async *streamChat(messages: ChatMessage[]): AsyncGenerator<ChatMessage, void, unknown> {
        const requestBody: DoubaoRequest = {
            messages,
            model: this.modelEndpoint,
            stream: true,
            temperature: 0.7,
            max_tokens: 1024,
        };

        try {
            const response = await fetch(`${this.apiUrl}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody),
            })

            if (!response.ok) {
                throw new Error(`API request failed: ${response.status} ${response.statusText}`)
            }

            if (!response.body) {
                throw new Error('No response body')
            }

            const reader = response.body.getReader()
            const decoder = new TextDecoder()
            let buffer = ''

            try {
                while (true) {
                    const { done, value } = await reader.read()
                    if (done) break

                    buffer += decoder.decode(value, { stream: true })
                    const lines = buffer.split('\n')
                    buffer = lines.pop() || '' // 保留最后一个不完整的行

                    for (const line of lines) {
                        const trimmedLine = line.trim()
                        if (!trimmedLine || !trimmedLine.startsWith('data: ')) continue
                        
                        const dataStr = trimmedLine.slice(6) // 移除 'data: ' 前缀
                        if (dataStr === '[DONE]') return

                        try {
                            const data = JSON.parse(dataStr)
                            if (data.choices && data.choices[0] && data.choices[0].delta) {
                                const delta = data.choices[0].delta
                                if (delta.content) {
                                    yield {
                                        role: 'assistant',
                                        content: delta.content,
                                        timestamp: Date.now()
                                    }
                                }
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
            console.error('DoubaoService streamChat error:', error)
            yield {
                role: 'assistant',
                content: '抱歉，服务暂时不可用，请稍后再试。',
                timestamp: Date.now()
            }
        }
    }
}

export default new DoubaoService()