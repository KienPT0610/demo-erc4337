import { network } from "hardhat";
const { viem, networkName } = await network.connect();
async function main() {
  // 1. Setup Client
  const publicClient = await viem.getPublicClient();
  const [deployer] = await viem.getWalletClients();
  console.log(`Deploying WalletFactory to ${networkName}...`);

  // --------------------------------------------------------
  // CẤU HÌNH
  // --------------------------------------------------------
  // Địa chỉ EntryPoint v0.7 chuẩn
  const ENTRYPOINT_ADDRESS = process.env.ENTRYPOINT as `0x${string}`;

  // --------------------------------------------------------
  // DEPLOY
  // --------------------------------------------------------
  // Deploy contract với tham số Constructor
  const walletFactory = await viem.deployContract("WalletFactory", [ENTRYPOINT_ADDRESS]);

  console.log("WalletFactory address:", walletFactory.address);

  // --------------------------------------------------------
  // INTERACT (Thử tương tác để test - Giống form mẫu của bạn)
  // --------------------------------------------------------
  // Ví dụ: Gọi hàm createAccount để tạo thử 1 ví ngay sau khi deploy
  
  const salt = 12345n; // Số ngẫu nhiên
  const ownerAddress = deployer.account.address;

  console.log(`Calling walletFactory.createAccount(${ownerAddress}, ${salt})`);
  
  // Gọi hàm Write (tạo transaction)
  const tx = await walletFactory.write.createAccount([ownerAddress, salt]);

  console.log("Waiting for the createAccount tx to confirm...");
  
  // Chờ transaction hoàn tất
  await publicClient.waitForTransactionReceipt({ hash: tx, confirmations: 1 });

  // --------------------------------------------------------
  // VERIFY (Logic phụ: Tính toán địa chỉ ví vừa tạo để kiểm tra)
  // --------------------------------------------------------
  // Gọi hàm Read (getAddress)
  const createdAddress = await walletFactory.read.getAddress([ownerAddress, salt]);
  console.log(`Deployed Smart Wallet Address: ${createdAddress}`);

  console.log("Deployment successful!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});