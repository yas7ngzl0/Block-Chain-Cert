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

  // --- Veri Hazırlığı ---
  const studentId = "202312345";
  const fullName = "Yasin Guzel";
  const salt = "uni-ktun-2025";

  const holderString = `${studentId}|${fullName}|${salt}`;
  const holderHash = ethers.keccak256(ethers.toUtf8Bytes(holderString));

  console.log("Holder string:", holderString);
  console.log("Holder hash  :", holderHash);

  const certIdString = "CERT-001";
  const certId = ethers.keccak256(ethers.toUtf8Bytes(certIdString));

  console.log("Certificate id string:", certIdString);
  console.log("Certificate id hash  :", certId);

  // --- Doğrulama ---
  console.log("\nVerifying on-chain...");
  const result = await contract.verify(certId, holderHash);

  const [
    valid,
    isRevoked,
    issuedAt,
    expiresAt,
    title,
    issuer,
  ] = result;

  console.log("Valid    :", valid);
  console.log("Revoked  :", isRevoked);
  console.log("IssuedAt :", issuedAt.toString());
  console.log("ExpiresAt:", expiresAt.toString());
  console.log("Title    :", title);
  console.log("Issuer   :", issuer);

  if (valid) {
    console.log("\n✅ Certificate is VALID for this holder.");
  } else {
    console.log("\n❌ Certificate is NOT valid for this holder.");
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Error in verify-sample:", err);
    process.exit(1);
  });