import path from 'path'

export const AUTH_PATHS = {
  DIR: path.join(process.cwd(), '.auth'),
  USER: path.join(process.cwd(), '.auth', 'user.json'),
} as const

export const ROUTES = {
  HOME: '/',
} as const

export const TIMEOUTS = {
  SHORT: 5_000,
  MEDIUM: 10_000,
  LONG: 30_000,
  VERY_LONG: 60_000,
} as const

export const API_HEADERS = {
  Accept: 'application/json',
  'Content-Type': 'application/json',
} as const
