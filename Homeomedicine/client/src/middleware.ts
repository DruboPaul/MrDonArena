import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
    // Check if we are on the root path
    if (request.nextUrl.pathname === '/') {
        // We can't access localStorage here to check for auth token/user efficiently without cookies.
        // However, the default behavior for unauthenticated users is to go to /medicines.
        // Since we don't use cookies for auth (based on useAuthStore using localStorage),
        // we should redirect to /medicines by default.
        // If the user IS authenticated, the client-side check on /medicines or other pages will handle it,
        // or we can let the client-side redirect handle the "logged in" case if we want to be safe.

        // BUT, the user's issue is "blinking".
        // If we redirect to /medicines by default, the root page won't flash.
        return NextResponse.redirect(new URL('/medicines', request.url))
    }

    return NextResponse.next()
}

export const config = {
    matcher: '/',
}
