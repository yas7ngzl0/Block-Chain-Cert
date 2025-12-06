const { ethers } = require("hardhat");
const fs = require("fs"); // Dosya yazmak için gerekli

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying CertificateRegistry with account:", deployer.address);

  const CertificateRegistry = await ethers.getContractFactory("CertificateRegistry");
  const contract = await CertificateRegistry.deploy();

  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("CertificateRegistry deployed to:", address);

  // --- ADRES KAYDETME ---
  // Adresi otomatik olarak bir dosyaya yaz.
  fs.writeFileSync("contract-address.txt", address);
  console.log("✅ Adres 'contract-address.txt' dosyasina kaydedildi.");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Deployment error:", error);
    process.exit(1);
  });