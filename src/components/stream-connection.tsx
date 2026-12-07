import { createContext, type PropsWithChildren, useCallback, useContext, useEffect, useRef } from "react";
import { useAuth0 } from "react-native-auth0";
import type { StreamVideoClient } from "@stream-io/video-react-native-sdk";
import { getStreamSession } from "@/lib/stream";
import { createStreamClient } from "@/lib/stream-sdk";

type GetStreamClient = () => Promise<StreamVideoClient>;
const StreamConnectionContext = createContext<GetStreamClient>(() => Promise.reject(new Error("Stream is unavailable.")));

export function useStreamClient() {
  return useContext(StreamConnectionContext);
}

export function StreamConnection({ children }: PropsWithChildren) {
  const { getCredentials, user } = useAuth0();
  const userId = user?.sub;
  const getClientRef = useRef<GetStreamClient | null>(null);
  const disconnecting = useRef(Promise.resolve());

  useEffect(() => {
    if (!userId) return;

    let active = true;
    let client: StreamVideoClient | undefined;
    let pending: Promise<StreamVideoClient> | undefined;
    const fetchSession = async () => {
      if (!active) throw new Error("Sign in again to start an audio call.");
      const { accessToken } = await getCredentials();
      return getStreamSession(accessToken);
    };

    getClientRef.current = () => {
      pending ??= (async () => {
        await disconnecting.current;
        const session = await fetchSession();
        if (!active) throw new Error("Sign in again to start an audio call.");
        let reportConnectionError: (error: Error) => void = () => undefined;
        const connectionFailed = new Promise<never>((_, reject) => {
          reportConnectionError = reject;
        });
        const nextClient = createStreamClient({
          apiKey: session.apiKey,
          user: { id: session.userId },
          token: session.token,
          tokenProvider: async () => {
            const refreshed = await fetchSession();
            if (!active || refreshed.userId !== session.userId || refreshed.apiKey !== session.apiKey) {
              throw new Error("Stream session changed.");
            }
            return refreshed.token;
          },
          options: {
            maxConnectUserRetries: 2,
            persistUserOnConnectionFailure: true,
            onConnectUserError: reportConnectionError,
          },
        });
        client = nextClient;
        if (!nextClient.state.connectedUser) {
          let unsubscribe = () => {};
          const connected = new Promise<void>((resolve) => {
            const subscription = nextClient.state.connectedUser$.subscribe((connectedUser) => {
              if (connectedUser) resolve();
            });
            unsubscribe = () => subscription.unsubscribe();
          });
          try {
            await Promise.race([connected, connectionFailed]);
          } catch (error) {
            if (active) await nextClient.disconnectUser().catch(() => undefined);
            throw error;
          } finally {
            unsubscribe();
          }
        }
        if (!active) throw new Error("Sign in again to start an audio call.");
        return nextClient;
      })().catch((error: unknown) => {
        pending = undefined;
        throw error;
      });
      return pending;
    };

    return () => {
      active = false;
      getClientRef.current = null;
      if (client) disconnecting.current = client.disconnectUser().catch(() => undefined);
    };
  }, [getCredentials, userId]);

  const getClient = useCallback(async () => {
    if (!getClientRef.current) throw new Error("Sign in again to start an audio call.");
    return getClientRef.current();
  }, []);

  return <StreamConnectionContext.Provider value={getClient}>{children}</StreamConnectionContext.Provider>;
}
