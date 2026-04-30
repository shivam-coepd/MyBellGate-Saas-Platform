import { Hono } from 'hono'
import { users, sessions, Session } from '../data/store'

const auth = new Hono()

function generateToken(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36) + Math.random().toString(36).substring(2)
}

auth.post('/login', async (c) => {
  const body = await c.req.json()
  const { email, password } = body

  if (!email || !password) {
    return c.json({ error: 'Email and password are required' }, 400)
  }

  const user = users.find(u => u.email === email && u.password === password && u.isActive)

  if (!user) {
    return c.json({ error: 'Invalid credentials. Please check your email and password.' }, 401)
  }

  const token = generateToken()
  const session: Session = {
    token,
    userId: user.id,
    role: user.role,
    expiresAt: Date.now() + 24 * 60 * 60 * 1000 // 24 hours
  }
  sessions.set(token, session)

  return c.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      flatId: user.flatId
    }
  })
})

auth.post('/logout', async (c) => {
  const authHeader = c.req.header('Authorization')
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7)
    sessions.delete(token)
  }
  return c.json({ message: 'Logged out successfully' })
})

auth.get('/me', async (c) => {
  const authHeader = c.req.header('Authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return c.json({ error: 'No token provided' }, 401)
  }
  const token = authHeader.substring(7)
  const session = sessions.get(token)

  if (!session || session.expiresAt < Date.now()) {
    sessions.delete(token)
    return c.json({ error: 'Session expired' }, 401)
  }

  const user = users.find(u => u.id === session.userId)
  if (!user) return c.json({ error: 'User not found' }, 404)

  return c.json({
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    flatId: user.flatId
  })
})

export default auth
