import { Router } from 'express'

const router = Router()

router.post('/login', (req, res) => {
  const { username, password } = req.body
  
  if (!username || !password) {
    res.status(400).json({
      message: 'Username and password are required',
    })
  }

  if (username !== 'admin' || password !== '123456') {
    res.status(401).json({
      message: 'Invalid username or password',
    })
  }

  res.status(200).json({
    message: 'Login successful',
  })
})

export default router
