import { type NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server' // Use the centralized server client

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createClient()

  // This will refresh the session cookie
  await supabase.auth.getUser()

  return response
}
