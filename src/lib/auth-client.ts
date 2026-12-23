import { createAuthClient } from "better-auth/react";

// No baseURL: auth runs on the same domain as the app, locally and in production
export const authClient = createAuthClient();

export const { signIn, signUp, signOut, useSession } = authClient;
