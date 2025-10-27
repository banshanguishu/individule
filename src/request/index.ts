class fetchRequest {
  private readonly baseOrigin = import.meta.env.VITE_API_BASE_URL
  private readonly basePort = import.meta.env.VITE_API_BASE_PORT
  private baseUrl: string

  constructor() {
    this.baseUrl = `${this.baseOrigin}:${this.basePort}/api`
  }

  private async request(endpoint: string, method: string, data?: Record<string, any>) {
    const response = await fetch(`${this.baseUrl}/${endpoint}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })
    const { status: code, statusText: message } = response
    const res = await response.json()
    return {
      code,
      message,
      data: res,
    }
  }

  get(endpoint: string, params: Record<string, any>) {
    const searchParams = new URLSearchParams(params).toString()
    console.log("searchParams", searchParams);
    return this.request(`${endpoint}?${searchParams}`, 'GET')
  }

  post(endpoint: string, data: Record<string, any>) {
    return this.request(endpoint, 'POST', data)
  }
}

export default new fetchRequest()