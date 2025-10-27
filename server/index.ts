import express, { type Request, type Response } from 'express'
import dotenv from 'dotenv'
import cors from 'cors'

import authRouter from './routes/auth'
import chatRouter from './routes/chat'

// load env
dotenv.config()

const app: express.Application = express()
const baseUrl = process.env.VITE_API_BASE_URL || 'http://localhost'
const port = process.env.VITE_API_BASE_PORT || 3001

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ limit: '10mb', extended: true }))

/*
 * Root Route
 */
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'WELCOME TO EXPRESS',
    success: true,
  })
})

/*
 * API Routes
 */
app.use('/api/auth', authRouter)
app.use('/api/chat', chatRouter)

/**
 * error handler
 */
app.use((req: Request, res: Response) => {
  res.status(500).json({
    message: 'Server internal error',
    success: false,
  })
})

/**
 * 404 handler
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({
    message: '404 Not Found',
  })
})

const server = app.listen(port, () => {
  console.log(`Server is running on port: ${port}`)
})

/**
 * close server
 */
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

export default app
