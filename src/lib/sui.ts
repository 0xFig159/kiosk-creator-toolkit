import { createNetworkConfig } from "@mysten/dapp-kit"

const { networkConfig, useNetworkVariable, useNetworkVariables } =
  createNetworkConfig({
    testnet: {
      url: "https://fullnode.testnet.sui.io:443",
      packageID: "0x3bf97e6488c976eac1d1438f6f515f59742a78f7c78f43f9cd8470d74db7bb94" as `0x${string}`,
    },
    mainnet: {
      url: "https://fullnode.mainnet.sui.io:443",
      packageID: "0x3bf97e6488c976eac1d1438f6f515f59742a78f7c78f43f9cd8470d74db7bb94" as `0x${string}`,
    },
  })

export { networkConfig, useNetworkVariable, useNetworkVariables }
