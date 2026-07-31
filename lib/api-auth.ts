import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import type { User } from '@supabase/supabase-js'
import { getSupabase } from '@/services/supabase'

/**
 * Verifies the Supabase access token carried by the Authorization header.
 * Returns either the authenticated user or the response to send back.
 */
export async function requireUser(
  request: NextRequest,
): Promise<{ user: User } | { response: NextResponse }> {
  const supabase = getSupabase()
  if (!supabase) {
    return {
      response: NextResponse.json({ error: 'Supabase client not initialized' }, { status: 500 }),
    }
  }

  const authHeader = request.headers.get('Authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return {
      response: NextResponse.json(
        { error: 'Missing or invalid authorization header' },
        { status: 401 },
      ),
    }
  }

  const token = authHeader.slice('Bearer '.length)
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(token)

  if (error || !user) {
    return { response: NextResponse.json({ error: 'Invalid token' }, { status: 401 }) }
  }

  return { user }
}

const DATASETS_ROOT = path.join(process.cwd(), 'backend', 'datasets')

/**
 * Resolves a client supplied dataset path to an absolute path inside the
 * datasets directory. Returns null when the path escapes that directory,
 * is not a CSV file, or does not exist.
 */
export function resolveDatasetPath(requestedPath: string): string | null {
  const absolutePath = path.resolve(process.cwd(), requestedPath)
  const rootWithSep = DATASETS_ROOT.endsWith(path.sep) ? DATASETS_ROOT : DATASETS_ROOT + path.sep

  if (!absolutePath.startsWith(rootWithSep)) {
    return null
  }

  if (path.extname(absolutePath).toLowerCase() !== '.csv') {
    return null
  }

  if (!fs.existsSync(absolutePath) || !fs.statSync(absolutePath).isFile()) {
    return null
  }

  return absolutePath
}
