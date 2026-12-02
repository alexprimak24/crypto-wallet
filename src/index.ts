import { mnemonicToAccount } from "viem/accounts";
import { publicClient } from "./client";
import {
  createWalletClient,
  http,
  parseEther,
  parseTransaction,
  recoverTransactionAddress,
} from "viem";
import "dotenv/config";
import { sepolia } from "viem/chains";
import { Keyring } from "./core/keyring/keyring";

const env = process.env.ENV;
const mnemonic = process.env.MNEMONIC;

if (!mnemonic) {
  throw new Error("MNEMONIC is missing");
}

const keyring = new Keyring(mnemonic);

const sender = keyring.getAddress(0);
const receiver = keyring.getAddress(1);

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
  const transaction = await walletClient.prepareTransactionRequest({
    type: "eip1559",
    to: receiver,
    value: parseEther("0.001"),
  });

  console.log("Prepared transaction:", transaction);

  const signedTransaction = await keyring.signTransaction(0, {
    type: "eip1559",
    chainId: sepolia.id,
    to: transaction.to,
    value: transaction.value,
    nonce: transaction.nonce,
    gas: transaction.gas,
    maxFeePerGas: transaction.maxFeePerGas,
    maxPriorityFeePerGas: transaction.maxPriorityFeePerGas,
  });

  const decoded = parseTransaction(signedTransaction);

  const recoveredAddress = await recoverTransactionAddress({
    serializedTransaction: signedTransaction,
  });

  console.log("Decoded transaction: ", decoded);
  console.log("Recovered sender: ", recoveredAddress);
  console.log("Actual sender: ", walletClient.account.address);
  // b
  const hash = await publicClient.sendRawTransaction({
    serializedTransaction: signedTransaction,
  });

  console.log("Transaction hash:", hash);

  const receipt = await publicClient.waitForTransactionReceipt({
    hash,
  });

  console.log("Status: ", receipt.status);
}
main().catch(console.error);
