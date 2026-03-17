import { NextRequest, NextResponse } from 'next/server'
import { createHash } from 'crypto'

const attempts = new Map<string, { count: number; resetTime: number }>()

function checkLoginLimit(ip: string): boolean {
  const now = Date.now()
  const windowMs = 15 * 60 * 1000
  const maxAttempts = 10
  const record = attempts.get(ip)
  if (!record || now > record.resetTime) {
    attempts.set(ip, { count: 1, resetTime: now + windowMs })
    return true
  }
  if (record.count >= maxAttempts) return false
  record.count++
  return true
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'

  if (!checkLoginLimit(ip)) {
    return NextResponse.json({ error: 'Trop de tentatives. Réessayez dans 15 minutes.' }, { status: 429 })
  }

  const { password, pin } = await request.json()

  const hashedPassword = createHash('sha256').update(password).digest('hex')
  const hashedPin = createHash('sha256').update(pin).digest('hex')

  if (hashedPassword !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: 'Mot de passe incorrect' }, { status: 401 })
  }

  if (hashedPin !== process.env.ADMIN_PIN) {
    return NextResponse.json({ error: 'Code PIN incorrect' }, { status: 401 })
  }

  const response = NextResponse.json({ success: true })
  response.cookies.set('admin_auth', process.env.ADMIN_PASSWORD!, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 24,
    path: '/',
  })
  return response
}
