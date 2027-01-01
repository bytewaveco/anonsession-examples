import * as ExpoCrypto from "expo-crypto";
import { Platform } from "react-native";

// The AnonSession client uses Web Crypto. React Native has none, so expo-crypto supplies it.
// On the web, expo-crypto calls the browser's own crypto, so leave that in place.
if (Platform.OS !== "web" && !globalThis.crypto?.subtle) {
  Object.defineProperty(globalThis, "crypto", {
    configurable: true,
    value: {
      getRandomValues: ExpoCrypto.getRandomValues,
      randomUUID: ExpoCrypto.randomUUID,
      subtle: {
        digest: (_algorithm: "SHA-256", data: BufferSource) =>
          ExpoCrypto.digest(ExpoCrypto.CryptoDigestAlgorithm.SHA256, data),
      },
    },
  });
}
