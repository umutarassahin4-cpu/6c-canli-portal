6/C CANLI YÖNETİM PORTALI — VERCEL KURULUMU

Bu proje statik HTML + Vercel Serverless Functions kullanır. Veriler ortak Upstash Redis veritabanında tutulur; Firebase kullanılmaz. Aynı Vercel adresini açan herkes aynı verileri görür.

1) Upstash Redis oluştur
- https://console.upstash.com/ adresinde ücretsiz Redis veritabanı oluştur.
- REST API bölümünden UPSTASH_REDIS_REST_URL ve UPSTASH_REDIS_REST_TOKEN değerlerini al.

2) Vercel'e yükle
- ZIP'i aç. Klasörün içeriğini GitHub deposuna yükle.
- Vercel'de Add New > Project ile depoyu içe aktar ve Deploy de.
- Vercel proje ayarları > Environment Variables bölümünde şu değişkenleri ekle:
  UPSTASH_REDIS_REST_URL = Upstash REST URL
  UPSTASH_REDIS_REST_TOKEN = Upstash REST Token
  SESSION_SECRET = en az 32 karakterlik rastgele, gizli bir değer
  MANAGER_PASSWORD = sınıf başkanı/yönetici parolası (varsayılanı 6CBSK yapabilirsin)
  TEACHER_PASSWORD = öğretmen parolası (varsayılanı 6C07 yapabilirsin)
- Değişkenleri ekledikten sonra Redeploy yap.

3) Siteyi aç
- Vercel'in verdiği https://....vercel.app adresini sınıfla paylaş.
- Herkes aynı URL'yi kullanmalı. Yönetici girişleri ve puan değişiklikleri sunucu üzerinden ortak kaydolur.
- Öğrenci girişinde listedeki numara veya tam ad kullanılır.

ÖNEMLİ
- Upstash ve Vercel hesapları/kurulumu gerekir. Bu proje tek HTML dosyası değildir; canlı ortak kayıt için /api fonksiyonları ve ortak veritabanı zorunludur.
- Gerçek sınıf verilerini yayımlamadan önce okul/veli izni ve erişim paylaşımını kontrol edin. Öğrenci adları kişisel veridir; herkese açık bir siteye koymayın. Vercel deployment'ını korumalı paylaşın.
- Basit demo girişinde öğrenci sadece kendi bilgilerini görür; yönetici parolaları Vercel Environment Variables içinde tutulur.
- Canlı yenileme 3.5 saniyede bir sunucuyu kontrol eder. Aynı anda yapılan değişiklikler ortak Redis verisine kaydedilir.
