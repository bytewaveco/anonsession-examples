import * as ExpoCrypto from "expo-crypto";

// The AnonSession client uses Web Crypto. React Native has none, so expo-crypto supplies it.
if (!globalThis.crypto?.subtle) {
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
