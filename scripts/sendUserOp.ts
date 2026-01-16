import "dotenv/config";
import { createPublicClient, http, parseEther } from "viem";
import { sepolia } from "viem/chains";
import { privateKeyToAccount } from "viem/accounts";

import {toSimpleSmartAccount} from "permissionless/accounts";
import { createSmartAccountClient } from "permissionless";

async function main() {
  // 1. Public client
  const publicClient = createPublicClient({
    chain: sepolia,
    transport: http(process.env.SEPOLIA_RPC!),
  });

  // 2. Owner (EOA signer)
  const owner = privateKeyToAccount(
    process.env.PRIVATE_KEY as `0x${string}`
  );

  // 3. Create Smart Account
  const smartAccount = await toSimpleSmartAccount({
    client: publicClient,
    entryPoint: {
      address: "0x0000000071727De22E5E9d8BAf0edAc6f37da032" as `0x${string}`,
      version: "0.7",
    },
    factoryAddress: process.env.FACTORY_ADDRESS as `0x${string}`,
    owner,
    // salt: 0n,
  });

  console.log("🤖 Smart Account:", smartAccount.address);

  // 4. Check balance
  const balance = await publicClient.getBalance({
    address: smartAccount.address,
  });

  console.log("💰 Balance:", balance.toString());

  if (balance < parseEther("0.002")) {
    console.log("❗ Please fund the smart account before sending UserOp");
    return;
  }

  // 5. Bundler client
  const smartAccountClient = createSmartAccountClient({
    account: smartAccount,
    chain: sepolia,
    bundlerTransport: http(process.env.BUNDLER_RPC!),
    userOperation: {
      estimateFeesPerGas: async () => ({
        maxPriorityFeePerGas: 100_000_000n, 
        maxFeePerGas: 3_000_000_000n,       
      }),
    },
  });

  const amountSend = parseEther("0.001");

  // 6. Send UserOperation
  const userOpHash = await smartAccountClient.sendTransaction({
    to: owner.address,
    value: amountSend,
    data: "0x",
    gas: 100_000n,
  });

  console.log("✅ UserOp Hash:", userOpHash);
  console.log(
    `🔗 Jiffyscan: https://jiffyscan.xyz/userOpHash/${userOpHash}?network=sepolia`
  );
}

main();
