
const { ethers } = require("hardhat");

async function main() {
  // SON deploy adresi:
  const CONTRACT_ADDRESS = "0x6ecBff7488f799626b965773430862506074a4A4";

  // Kontrat instance
  const contract = await ethers.getContractAt("CertificateRegistry", CONTRACT_ADDRESS);

  // --- 1) Holder hash (KVKK mantığı) ---

  const studentId = "202312345";         // örnek öğrenci no
  const fullName = "Yasin Guzel";        // örnek isim
  const salt = "uni-ktun-2025";          

  const holderString = `${studentId}|${fullName}|${salt}`;
  const holderHash = ethers.keccak256(ethers.toUtf8Bytes(holderString));

  console.log("Holder string:", holderString);
  console.log("Holder hash  :", holderHash);

  // --- 2) Sertifika id---

  const certIdString = "CERT-001"; // sertifika id
  const certId = ethers.keccak256(ethers.toUtf8Bytes(certIdString));

  console.log("Certificate id string:", certIdString);
  console.log("Certificate id hash  :", certId);

  // --- 3) Kontrattaki issue fonksiyonu ---

  const title = "Blockchain 101 Tamamlama Sertifikasi";
  const issuer = "KTUN Dijital Donusum Dersi";
  const expiresAt = 0; // 0 = süresiz

  console.log("\nIssuing certificate on-chain...");
  const tx = await contract.issue(certId, holderHash, title, issuer, expiresAt);
  console.log("Tx hash:", tx.hash);

  const receipt = await tx.wait();
  console.log("Mined in block:", receipt.blockNumber);

  console.log("\n✅ Certificate issued successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Error in issue-sample:", err);
    process.exit(1);
  });
