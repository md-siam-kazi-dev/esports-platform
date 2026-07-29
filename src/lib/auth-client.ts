import { createAuthClient } from "better-auth/react"
import { jwtClient } from "better-auth/client/plugins"

export const authClient = createAuthClient({
    /** The base URL of the server (optional if you're using the same domain) */
    baseURL: process.env.BETTER_AUTH_URL,
    plugins: [
    jwtClient() as any,
  ]
})

/**
 * Extend the signUp.email type to accept our custom additional fields.
 * Better Auth sends all unknown fields as part of the request body,
 * which the server picks up via `user.additionalFields`.
 */
type SignUpParams = Parameters<typeof authClient.signUp.email>[0] & {
  ffUid?: string;
  ffIgn?: string;
  ffScreenshotUrl?: string;
  avatarUrl?: string;
};

export const signUp = {
  email: (data: SignUpParams, options?: Parameters<typeof authClient.signUp.email>[1]) =>
    authClient.signUp.email(data as Parameters<typeof authClient.signUp.email>[0], options),
};

export const { signIn, useSession  } = authClient