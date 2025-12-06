// test/CertificateRegistry.test.js
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CertificateRegistry", function () {
  let CertificateRegistry;
  let registry;
  let owner;
  let other;

  // Ortak kullanılan test verileri
  const studentId = "202312345";
  const fullName = "Yasin Guzel";
  const salt = "uni-ktun-2025";
  const certIdString = "CERT-001";

  let holderHash;
  let certId;

  before(async function () {
    [owner, other] = await ethers.getSigners();

    const holderString = `${studentId}|${fullName}|${salt}`;
    holderHash = ethers.keccak256(ethers.toUtf8Bytes(holderString));

    certId = ethers.keccak256(ethers.toUtf8Bytes(certIdString));
  });

  beforeEach(async function () {
    CertificateRegistry = await ethers.getContractFactory("CertificateRegistry");
    registry = await CertificateRegistry.deploy();
    await registry.waitForDeployment();
  });

  it("owner doğru şekilde atanmalı", async function () {
    expect(await registry.owner()).to.equal(owner.address);
  });

  it("sadece owner issue çağırabilmeli", async function () {
    const title = "Blockchain 101 Tamamlama Sertifikasi";
    const issuer = "KTUN Dijital Donusum Dersi";
    const expiresAt = 0;

    await expect(
      registry
        .connect(other)
        .issue(certId, holderHash, title, issuer, expiresAt)
    ).to.be.revertedWith("not owner");
  });

  it("yeni sertifika başarıyla oluşturulmalı ve alanlar doğru set edilmeli", async function () {
    const title = "Blockchain 101 Tamamlama Sertifikasi";
    const issuer = "KTUN Dijital Donusum Dersi";
    const expiresAt = 0;

    const tx = await registry.issue(certId, holderHash, title, issuer, expiresAt);
    await tx.wait();

    const cert = await registry.certificates(certId);

    expect(cert.id).to.equal(certId);
    expect(cert.holderHash).to.equal(holderHash);
    expect(cert.title).to.equal(title);
    expect(cert.issuer).to.equal(issuer);
    expect(cert.expiresAt).to.equal(expiresAt);
    expect(cert.revoked).to.equal(false);
    expect(cert.issuedAt).to.be.gt(0);
  });

  it("aynı id ile tekrar issue yapmaya izin vermemeli", async function () {
    const title = "Blockchain 101 Tamamlama Sertifikasi";
    const issuer = "KTUN Dijital Donusum Dersi";
    const expiresAt = 0;

    await registry.issue(certId, holderHash, title, issuer, expiresAt);

    await expect(
      registry.issue(certId, holderHash, title, issuer, expiresAt)
    ).to.be.revertedWith("already exists");
  });

  it("issue sırasında CertificateIssued event'i yaymalı", async function () {
    const title = "Blockchain 101 Tamamlama Sertifikasi";
    const issuer = "KTUN Dijital Donusum Dersi";
    const expiresAt = 0;

    await expect(
      registry.issue(certId, holderHash, title, issuer, expiresAt)
    ).to.emit(registry, "CertificateIssued");
  });

  it("revoke sertifikayı iptal etmeli ve flag'i true yapmalı", async function () {
    const title = "Blockchain 101 Tamamlama Sertifikasi";
    const issuer = "KTUN Dijital Donusum Dersi";
    const expiresAt = 0;

    await registry.issue(certId, holderHash, title, issuer, expiresAt);

    const tx = await registry.revoke(certId);
    await tx.wait();

    const cert = await registry.certificates(certId);
    expect(cert.revoked).to.equal(true);
  });

  it("olmayan sertifikayı revoke etmeye izin vermemeli", async function () {
    await expect(registry.revoke(certId)).to.be.revertedWith("not found");
  });

  it("zaten iptal edilmiş sertifikayı tekrar revoke etmeye izin vermemeli", async function () {
    const title = "Blockchain 101 Tamamlama Sertifikasi";
    const issuer = "KTUN Dijital Donusum Dersi";
    const expiresAt = 0;

    await registry.issue(certId, holderHash, title, issuer, expiresAt);
    await registry.revoke(certId);

    await expect(registry.revoke(certId)).to.be.revertedWith("already revoked");
  });

  it("verify: geçerli sertifika için valid=true dönmeli", async function () {
    const title = "Blockchain 101 Tamamlama Sertifikasi";
    const issuer = "KTUN Dijital Donusum Dersi";
    const expiresAt = 0;

    await registry.issue(certId, holderHash, title, issuer, expiresAt);

    const result = await registry.verify(certId, holderHash);
    const [valid, isRevoked, issuedAt, expires, retTitle, retIssuer] = result;

    expect(valid).to.equal(true);
    expect(isRevoked).to.equal(false);
    expect(issuedAt).to.be.gt(0);
    expect(expires).to.equal(expiresAt);
    expect(retTitle).to.equal(title);
    expect(retIssuer).to.equal(issuer);
  });

  it("verify: holderHash uyuşmazsa valid=false olmalı", async function () {
    const title = "Blockchain 101 Tamamlama Sertifikasi";
    const issuer = "KTUN Dijital Donusum Dersi";
    const expiresAt = 0;

    await registry.issue(certId, holderHash, title, issuer, expiresAt);

    const wrongHolderHash = ethers.keccak256(
      ethers.toUtf8Bytes("farkli|kisi|salt")
    );

    const result = await registry.verify(certId, wrongHolderHash);
    const [valid, isRevoked] = result;

    expect(valid).to.equal(false);
    expect(isRevoked).to.equal(false);
  });

  it("verify: iptal edilmiş sertifikada valid=false, isRevoked=true olmalı", async function () {
    const title = "Blockchain 101 Tamamlama Sertifikasi";
    const issuer = "KTUN Dijital Donusum Dersi";
    const expiresAt = 0;

    await registry.issue(certId, holderHash, title, issuer, expiresAt);
    await registry.revoke(certId);

    const result = await registry.verify(certId, holderHash);
    const [valid, isRevoked] = result;

    expect(valid).to.equal(false);
    expect(isRevoked).to.equal(true);
  });

  it("verify: kayıt yoksa tüm değerler default dönmeli (valid=false vs.)", async function () {
    const result = await registry.verify(certId, holderHash);
    const [valid, isRevoked, issuedAt, expiresAt, title, issuer] = result;

    expect(valid).to.equal(false);
    expect(isRevoked).to.equal(false);
    expect(issuedAt).to.equal(0);
    expect(expiresAt).to.equal(0);
    expect(title).to.equal("");
    expect(issuer).to.equal("");
  });

  it("issue: id ve holderHash zero olamaz", async function () {
    const title = "Test";
    const issuer = "Issuer";
    const expiresAt = 0;

    await expect(
      registry.issue(ethers.ZeroHash, holderHash, title, issuer, expiresAt)
    ).to.be.revertedWith("id zero");

    await expect(
      registry.issue(certId, ethers.ZeroHash, title, issuer, expiresAt)
    ).to.be.revertedWith("holderHash zero");
  });

  it("issue: title ve issuer boş olamaz", async function () {
    const expiresAt = 0;

    await expect(
      registry.issue(certId, holderHash, "", "Issuer", expiresAt)
    ).to.be.revertedWith("title empty");

    await expect(
      registry.issue(certId, holderHash, "Title", "", expiresAt)
    ).to.be.revertedWith("issuer empty");
  });
});
