
const { ethers } = require("hardhat");

async function main() {
  // SON deploy adresi:
  const CONTRACT_ADDRESS = "0x6ecBff7488f799626b965773430862506074a4A4";

  const contract = await ethers.getContractAt("CertificateRegistry", CONTRACT_ADDRESS);

  // Aynı sertifika id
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
