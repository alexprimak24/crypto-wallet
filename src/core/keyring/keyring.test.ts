import { describe, expect, it } from "vitest";
import { Keyring } from "./keyring";
import { parseEther, parseTransaction, recoverTransactionAddress } from "viem";

const TEST_MNEMONIC = "test test test test test test test test test test test junk";

describe("Keyring", () => {
  it("generates a valid 12-word mnemonic", () => {
    const mnemonic = Keyring.generateMnemonic();

    expect(mnemonic.split(" ")).toHaveLength(12);

    expect(() => new Keyring(mnemonic)).not.toThrow();
  });

  it("rejects an invalid mnemonic", () => {
    expect(() => new Keyring("invalid mnemonic")).toThrow("Invalid mnemonic");
  });

  it("derives the expected Ethereum address", () => {
    const keyring = new Keyring(TEST_MNEMONIC);

    expect(keyring.getAddress(0).toLowerCase()).toBe("0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266");
  });

  it("derives accounts deterministically", () => {
    const first = new Keyring(TEST_MNEMONIC);
    const second = new Keyring(TEST_MNEMONIC);

    expect(first.getAddress(0)).toBe(second.getAddress(0));
  });
  it("derives different addresses for different indexes", () => {
    const keyring = new Keyring(TEST_MNEMONIC);

    expect(keyring.getAddress(0)).not.toBe(keyring.getAddress(1));
  });
  it.each([-1, 0.5, NaN, 2 ** 31])("rejects invalid account index %s", (index) => {
    const keyring = new Keyring(TEST_MNEMONIC);

    expect(() => keyring.getAddress(index)).toThrow("Invalid account index");
  });

  it("signs a transaction with the correct account", async () => {
    const keyring = new Keyring(TEST_MNEMONIC);
    const receiver = keyring.getAddress(1);

    const signed = await keyring.signTransaction(0, {
      type: "eip1559",
      chainId: 11155111,
      to: receiver,
      value: parseEther("0.001"),
      nonce: 0,
      gas: 21000n,
      maxFeePerGas: 2000000000n,
      maxPriorityFeePerGas: 1000000000n,
    });

    const recovered = await recoverTransactionAddress({
      serializedTransaction: signed,
    });

    const decoded = parseTransaction(signed);

    expect(recovered).toBe(keyring.getAddress(0));
    expect(signed.startsWith("0x02")).toBe(true);
    expect(decoded.to?.toLowerCase()).toBe(receiver.toLowerCase());
    expect(decoded.value).toBe(parseEther("0.001"));
    expect(decoded.chainId).toBe(11155111);
  });
});
