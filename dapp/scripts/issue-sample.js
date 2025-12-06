const { ethers } = require("hardhat");
const fs = require("fs"); // Dosya okumak için gerekli

async function main() {
  // --- ADRES OKUMA ---
  // Deploy edilen adresi dosyadan çek
  let CONTRACT_ADDRESS;
  try {
    CONTRACT_ADDRESS = fs.readFileSync("contract-address.txt", "utf8").trim();
  } catch (err) {
    console.error("❌ HATA: 'contract-address.txt' bulunamadi. Önce 'npm run deploy' yapmalisin.");
    process.exit(1);
  }
  
  console.log("Kullanilan Kontrat Adresi:", CONTRACT_ADDRESS);

  // Kontrat instance
  const contract = await ethers.getContractAt("CertificateRegistry", CONTRACT_ADDRESS);

  // --- 1) Holder hash ---
  const studentId = "202312345";         
  const fullName = "Yasin Guzel";        
  const salt = "uni-ktun-2025";          

  const holderString = `${studentId}|${fullName}|${salt}`;
  const holderHash = ethers.keccak256(ethers.toUtf8Bytes(holderString));

  console.log("Holder string:", holderString);
  console.log("Holder hash  :", holderHash);

  // --- 2) Sertifika id ---
  const certIdString = "CERT-001";
  const certId = ethers.keccak256(ethers.toUtf8Bytes(certIdString));

  console.log("Certificate id string:", certIdString);
  console.log("Certificate id hash  :", certId);

  // --- 3) Issue ---
  const title = "Blockchain 101 Tamamlama Sertifikasi";
  const issuer = "KTUN Dijital Donusum Dersi";
  const expiresAt = 0; 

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