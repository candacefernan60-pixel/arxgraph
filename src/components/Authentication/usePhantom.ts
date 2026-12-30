// usePhantom.ts
import { useState, useEffect } from "react";

declare global {
  interface Window { solana?: any; }
}

export function usePhantom() {
  const [isPhantomInstalled, setIsPhantomInstalled] = useState<boolean>(false);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [publicKey, setPublicKey] = useState<string | null>(null);

  useEffect(() => {
    const check = !!(window && window.solana && window.solana.isPhantom);
    setIsPhantomInstalled(check);

    if (check) {
      // اگر از قبل کانکت بود
      if (window.solana.isConnected && window.solana.publicKey) {
        setIsConnected(true);
        setPublicKey(window.solana.publicKey.toString());
      }

      // لیسنرها
      window.solana.on?.("connect", (pk: any) => {
        setIsConnected(true);
        setPublicKey(pk?.toString?.() ?? pk?.toString?.());
      });
      window.solana.on?.("disconnect", () => {
        setIsConnected(false);
        setPublicKey(null);
      });
      window.solana.on?.("accountChanged", (pk: any) => {
        if (pk) {
          setPublicKey(pk.toString());
        } else {
          setIsConnected(false);
          setPublicKey(null);
        }
      });
    }
  }, []);

  const connect = async (): Promise<string> => {
    if (!isPhantomInstalled) throw new Error("Phantom not installed");
    const resp = await window.solana.connect();
    const pk = resp.publicKey.toString();
    setIsConnected(true);
    setPublicKey(pk);
    return pk;
  };

  const signMessage = async (message: string) => {
    if (!window.solana) throw new Error("No wallet");
    const encoded = new TextEncoder().encode(message);
    // Phantom returns { signature: Uint8Array, publicKey: PublicKey }
    const signed = await window.solana.signMessage(encoded, "utf8");
    return signed;
  };

  return {
    isPhantomInstalled,
    isConnected,
    publicKey,
    connect,
    signMessage,
  };
}
