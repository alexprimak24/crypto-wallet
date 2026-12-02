import { mnemonicToAccount } from "viem/accounts";
import { publicClient } from "./client";
import { formatEther } from "viem";
import "dotenv/config"

const mnemonic = process.env.MNEMONIC
const account = mnemonicToAccount(mnemonic, {
})
console.log("Recovery phrase: ", mnemonic)
console.log("Wallet address:", account.address);
console.log("Public key:", account.publicKey);

async function main() {
  const balance = await publicClient.getBalance({
    address: account.address
  })

  console.log("Balance:", formatEther(balance), "ETH")
}

main()
