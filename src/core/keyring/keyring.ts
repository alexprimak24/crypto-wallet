import { english, generateMnemonic, mnemonicToAccount } from "viem/accounts";

import { validateMnemonic } from "@scure/bip39";
import type {
  TransactionSerializable,
  TransactionSerializableEIP1559,
  TransactionSerializedEIP1559,
} from "viem";

export class Keyring {
  #mnemonic: string;

  constructor(mnemonic: string) {
    if (!validateMnemonic(mnemonic, english)) {
      throw new Error("Invalid mnemonic");
    }

    this.#mnemonic = mnemonic;
  }
  // with static method can be called directly on the class
  // const mnemonic = Keyring.generateMnemonic() - this works
  static generateMnemonic(): string {
    return generateMnemonic(english);
  }

  #deriveAccount(index: number) {
    if (!Number.isInteger(index) || index < 0 || index >= 2 ** 31) {
      throw new Error("Invalid account index");
    }

    return mnemonicToAccount(this.#mnemonic, {
      addressIndex: index,
    });
  }

  getAddress(index: number) {
    return this.#deriveAccount(index).address;
  }

  async signTransaction(
    index: number,
    transaction: TransactionSerializableEIP1559,
  ): Promise<TransactionSerializedEIP1559> {
    const account = this.#deriveAccount(index);

    const signed = await account.signTransaction(transaction);
    if (!signed.startsWith("0x02")) {
      throw new Error("Expected an EIP-1559 transaction");
    }

    return signed as TransactionSerializedEIP1559;
  }
}
