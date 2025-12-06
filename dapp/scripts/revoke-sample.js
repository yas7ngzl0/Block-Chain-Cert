const { ethers } = require("hardhat");
const fs = require("fs");

async function main() {
  // --- ADRES OKUMA ---
  let CONTRACT_ADDRESS;
  try {
    CONTRACT_ADDRESS = fs.readFileSync("contract-address.txt", "utf8").trim();
  } catch (err) {
    console.error("❌ HATA: 'contract-address.txt' bulunamadi. Önce 'npm run deploy' yapmalisin.");
    process.exit(1);
  }
  
  console.log("Kullanilan Kontrat Adresi:", CONTRACT_ADDRESS);

  const contract = await ethers.getContractAt("CertificateRegistry", CONTRACT_ADDRESS);

  const certIdString = "CERT-001";
  const certId = ethers.keccak256(ethers.toUtf8Bytes(certIdString));

  console.log("Revoking certificate with id string:", certIdString);
  console.log("Certificate id hash                 :", certId);

  console.log("\nSending revoke transaction...");
  const tx = await contract.revoke(certId);
  console.log("Tx hash:", tx.hash);

  const receipt = await tx.wait();
  console.log("Mined in block:", receipt.blockNumber);

  console.log("\n✅ Certificate revoked successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Error in revoke-sample:", err);
    process.exit(1);
  });