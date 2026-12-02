import { mnemonicToAccount } from "viem/accounts";
import { publicClient } from "./client";
import { createWalletClient, formatEther, http, parseEther } from "viem";
import "dotenv/config";
import { sepolia } from "viem/chains";

const env = process.env.ENV;
const mnemonic = process.env.MNEMONIC;

if (!mnemonic) {
  throw new Error("MNEMONIC is missing");
}

const sender = mnemonicToAccount(mnemonic, {
  addressIndex: 0,
});

const receiver = mnemonicToAccount(mnemonic, {
  addressIndex: 1,
});

const walletClient = createWalletClient({
  account: sender,
  chain: sepolia,
  transport: http(),
});

// if (env === "DEV") {
//   console.log("Recovery phrase: ", mnemonic);
//   console.log("Wallet address:", sender.address);
//   console.log("Public key:", sender.publicKey);
// }

async function main() {
  const hash = await walletClient.sendTransaction({
    to: receiver.address,
    value: parseEther("0.001"),
  });

  console.log("TX hash: ", hash);

  const receipt = await publicClient.waitForTransactionReceipt({
    hash,
  });

  console.log("Status: ", receipt.status);

  const balance = await publicClient.getBalance({
    address: receiver.address,
  });

  console.log("Receiver balance: ", formatEther(balance), "ETH");
}
main().catch(console.error);
