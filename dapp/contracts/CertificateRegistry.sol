// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract CertificateRegistry {
    address public owner;

    struct Certificate {
        bytes32 id;         // UUID/benzersiz kimlik (32 byte)
        bytes32 holderHash; // (ogrNo + adSoyad + salt) -> keccak256
        string  title;      // sertifika/rozet adı
        string  issuer;     // veren kurum/birim adı
        uint64  issuedAt;   // unix epoch (saniye)
        uint64  expiresAt;  // 0 ise süresiz
        bool    revoked;    // iptal durumu
    }

    mapping(bytes32 => Certificate) public certificates;

    event CertificateIssued(
        bytes32 indexed id,
        bytes32 indexed holderHash,
        string title,
        string issuer,
        uint64 issuedAt,
        uint64 expiresAt
    );

    event CertificateRevoked(
        bytes32 indexed id,
        uint64 revokedAt
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "not owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    // Yeni sertifika üretme
    function issue(
        bytes32 id,
        bytes32 holderHash,
        string calldata title,
        string calldata issuer,
        uint64 expiresAt
    ) external onlyOwner {
        require(id != bytes32(0), "id zero");
        require(holderHash != bytes32(0), "holderHash zero");
        require(bytes(title).length > 0, "title empty");
        require(bytes(issuer).length > 0, "issuer empty");

        Certificate storage c = certificates[id];
        require(c.issuedAt == 0, "already exists");

        c.id = id;
        c.holderHash = holderHash;
        c.title = title;
        c.issuer = issuer;
        c.issuedAt = uint64(block.timestamp);
        c.expiresAt = expiresAt;
        c.revoked = false;

        emit CertificateIssued(id, holderHash, title, issuer, c.issuedAt, expiresAt);
    }

    // Sertifikayı iptal etme
    function revoke(bytes32 id) external onlyOwner {
        Certificate storage c = certificates[id];
        require(c.issuedAt != 0, "not found");
        require(!c.revoked, "already revoked");

        c.revoked = true;
        emit CertificateRevoked(id, uint64(block.timestamp));
    }

    // Zincirdeki kayda bakarak doğrulama
    function verify(bytes32 id, bytes32 holderHash)
        external
        view
        returns (
            bool valid,
            bool isRevoked,
            uint64 issuedAt,
            uint64 expiresAt,
            string memory title,
            string memory issuer
        )
    {
        Certificate memory c = certificates[id];
        if (c.issuedAt == 0) {
            // kayıt yok
            return (false, false, 0, 0, "", "");
        }

        bool ok = !c.revoked
            && c.holderHash == holderHash
            && (c.expiresAt == 0 || c.expiresAt >= block.timestamp);

        return (ok, c.revoked, c.issuedAt, c.expiresAt, c.title, c.issuer);
    }
}
