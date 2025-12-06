# 🚀 Blockchain Tabanlı Sertifika Doğrulama Sistemi  
**Konya Teknik Üniversitesi – Dijital Dönüşüme Giriş Projesi**

Bu proje, ders kapsamında geliştirilen **blokzincir tabanlı sertifika üretme, iptal etme ve doğrulama** sistemidir.  
Sistem; Hardhat, Ethers.js, Docker Compose ve local blockchain (Ganache/Hardhat node) kullanarak tamamen uçtan uca bir örnek sunar.

---

# 1️⃣ Proje Özeti

Amaç:

- Sertifika/rozet gibi çıktıları **blokzincir üzerinde değiştirilemez** şekilde saklamak.  
- Öğrenci bilgilerini zincire yazmak yerine **hash** ile gizlilik korumak.  
- CLI scriptleri ile aşağıdaki işlemleri göstermek:
  - ✔ Sertifika verme (`issue`)
  - ✔ Sertifika iptal etme (`revoke`)
  - ✔ Sertifika doğrulama (`verify`)

Her sertifika zincirde şu bilgilerle tutulur:

- `id` → Benzersiz sertifika kimliği (örn: `"CERT-001"`’in keccak256 hash’i)  
- `holderHash` → `(ogrNo + adSoyad + salt)` → keccak256 hash  
- `title` → Sertifika adı  
- `issuer` → Veren kurum/birim  
- `issuedAt` → Oluşturma zamanı (unix epoch)  
- `expiresAt` → Son geçerlilik tarihi (0 = süresiz)  
- `revoked` → İptal durumu  

---

# 2️⃣ Mimari & Klasör Yapısı

```
.
├── docker-compose.yml
├── README.md
|
└── dapp/
    ├── contracts/
    │   └── CertificateRegistry.sol
    ├── scripts/
    │   ├── deploy.js
    │   ├── issue-sample.js
    │   ├── revoke-sample.js
    │   └── verify-sample.js
    ├── test/
    │   └── CertificateRegistry.test.js
    ├── hardhat.config.js
    └── package.json
```

---

# 3️⃣ Kullanılan Teknolojiler

- **Solidity 0.8.x**
- **Hardhat**
- **Ethers.js v6**
- **Node.js**
- **Docker Compose**
- Local blockchain (Hardhat Node)
- (Opsiyonel) Ganache

---

# 4️⃣ Kurulum

## 4.1. Repoyu klonla

```bash
git clone https://github.com/yas7ngzl0/Block-Chain-Cert.git
cd blockchain-cert
```

## 4.2. Hardhat bağımlılıklarını yükle

```bash
cd dapp
npm install
```

veya:

```bash
npm ci
```

---

# 5️⃣ Docker ile Çalıştırma

Sistem genel olarak şu servislerden oluşur:

- **ganache** → local blockchain node  
- **hardhat** → geliştirme/test container'ı  
- **client** → (opsiyonel) ayrı arayüz  

## 5.1. Servisleri başlat

```bash
docker compose up -d
```

## 5.2. Hardhat container’ına gir

```bash
docker compose exec hardhat bash
cd /workspace
```

---

# 6️⃣ Akıllı Kontrat: CertificateRegistry

Kontrat dosyası:

```
dapp/contracts/CertificateRegistry.sol
```

## Temel Fonksiyonlar

| Fonksiyon | Açıklama |
|----------|----------|
| `issue()` | Sertifika üretir |
| `revoke()` | Sertifikayı iptal eder |
| `verify()` | Sertifika doğrulama yapar |

## 6.1. Derleme

```bash
npx hardhat compile
```

---

# 7️⃣ Deploy & Kullanım Senaryoları

## 7.1. Deploy

```bash
npx hardhat run scripts/deploy.js --network localhost
```

## 7.2. Issue

```bash
node scripts/issue-sample.js
```

## 7.3. Revoke

```bash
node scripts/revoke-sample.js
```

## 7.4. Verify

```bash
node scripts/verify-sample.js
```

---

# 8️⃣ Testler

Test dosyası:

```
dapp/test/CertificateRegistry.test.js
```

### Çalıştırma:

```bash
npx hardhat test
```

---

# 9️⃣ Veri Gizliliği (KVKK Uyumlu Tasarım)

Sertifika sahibinin gerçek kimlik bilgileri **zincire yazılmaz**. Sadece şu yazılır:

```
holderHash = keccak256(ogrNo + adSoyad + salt)
```

Avantajlar:

- Kişisel veriler ifşa olmaz  
- Dictionary attack zorlaşır  
- Doğrulama off-chain yapılır  

---




