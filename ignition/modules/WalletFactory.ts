import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("WalletFactoryModule", (m) => {
  const walletFactory = m.contract("WalletFactory");

  // Add your calls to the WalletFactory contract here

  return { walletFactory };
});