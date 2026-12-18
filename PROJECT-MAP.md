# Northstar — Proje dizini haritası

Bu harita, Northstar deposunun 18 Aralık 2026 tarihindeki açık kaynak yapısını gösterir. Northstar’ın paket sürümü `4.3.0`.

## Ana dizin

```text
project-os/
├── PROJECT-MAP.md       # Bu dizin haritası
├── README.md            # Ürün özeti, özellikler ve kurulum komutları
├── MAINTENANCE.md       # Otonom bakım, Grokbot yayın kuralları ve üye erişimi
├── SKILL.md             # Ajanın giriş noktası ve okuyacağı çalışma akışı
├── VERSION              # Northstar sürümü
├── CHANGELOG.md         # Yayımlanan ve sıradaki değişiklikler
├── package.json         # Node gereksinimi, CLI giriş noktası ve paket kapsamı
├── LICENSE              # MIT lisansı
├── CONTRIBUTING.md      # Katkı ve doğrulama süreci
├── CODE_OF_CONDUCT.md   # Topluluk davranış kuralları
├── SECURITY.md          # Güvenlik sorunu bildirim yolu
├── owner.example.json # Bakımcı yapılandırması örneği
├── .gitattributes     # Git dosya ve satır sonu ayarları
├── .claude-plugin/    # Claude Code eklentisi ve marketplace tanımları
├── .github/           # CI ve katkı şablonları
├── catalog/           # Harici ajan skill kaynakları ve öneri paketleri
├── commands/          # Claude Code kullanıcı komutları
├── design/            # Tasarım seçimi rehberi ve UI kütüphanesi
├── hooks/             # Claude Code oturum başlangıcı kontrolü
├── models/            # Tarihli model profilleri ve kısa oturum kuralları
├── modules/           # Çalışma kuralları, araştırma ve açık benchmark vitrini
├── references/        # Northstar çalışma protokolünün konu rehberleri
├── scripts/           # Node tabanlı kurulum ve doğrulama aracı
├── security/          # Proje güvenlik rehberi ve denetim listesi
├── skills/            # Northstar’ın kendi skill’leri (appshot: mağaza, README, sosyal medya ve reklam görselleri)
├── stacks/            # Teknoloji yığınına göre mimari rehberler
├── templates/         # Kurulumda projelere yazılan dosyaların kaynakları
└── workflows/         # Kurulum, günlük çalışma ve güncelleme akışları
```

## Çalışan Northstar çekirdeği

```text
references/
├── 01-operating-model.md           # Oturum düzeni, ajan yetkisi ve görev devri
├── 02-architecture-performance.md # Mimari, performans ve LLM maliyet kuralları
├── 03-security.md                  # Veri sınıfları ve orantılı güvenlik seviyeleri
├── 04-git-showcase.md              # Git geçmişi, yerel dosyalar ve commit düzeni
├── 05-writing-voice.md             # Ürün metni, dokümantasyon ve yorum dili
├── 06-hygiene-lifecycle.md         # Proje düzeni, planlar, kayıtlar ve temizlik
├── 07-quality-gates.md             # Test, inceleme ve tamamlanma kanıtı
├── 08-design.md                    # Tasarım kurallarını projeye uygulama
├── 09-migrations.md                # Veritabanı geçişi öncesi ve sonrası kontroller
├── 10-self-update.md               # Ana kopya, proje kopyası ve güncelleme
├── 11-skills.md                    # Harici skill seçimi, onayı ve kurulumu
├── 12-owner-layer.md               # Proje özeti, otonomi ve kullanıcıya raporlama
├── 13-phases.md                    # Fikirden bakıma aşamalar ve lansman kontrolleri
└── 14-model-routing.md             # Göreve göre model seçimi ve açık benchmark özeti
workflows/
├── install.md                       # Projeyi keşfet, uyumla ve kurulumu doğrula
├── operate.md                       # Oturum başlangıcı, iş döngüsü ve teslim
└── update.md                        # Kurulu proje kopyasını yeni sürüme taşı
scripts/
└── cli.mjs                          # init, repair, link-skills, untrack, verify, session-check
security/
├── CHECKLIST.md                     # Yaygın güvenlik boşlukları için kontrol listesi
└── SECURITY-REFERENCE.md           # Güvenlik kuralları, risk alanları ve denetim yöntemi
stacks/
├── electron.md                      # Electron masaüstü uygulamaları
├── next-supabase-vercel.md          # Next.js, Supabase ve Vercel web uygulamaları
├── python-scripts.md                # Python betikleri ve veri araçları
└── vite-react-spa.md                # Vite ve React tek sayfa uygulamaları
```

Normal kurulumda CLI, Northstar’ın proje kopyasını `.agents/skills/northstar/` altına yerleştirir. Ajan kuralları proje kökünde, proje özeti ve çalışma kayıtları o projenin `.work/` dizininde oluşur. [Kurulum akışı](workflows/install.md)

## Model bilgisi

```text
models/
├── README.md                      # Oturumdaki modeli tanıma ve kural seçimi
└── gemini-4-neon/
    ├── profile.md                 # Tarihli testler, görev karşılaştırmaları ve kaynaklar
    └── rules.md                   # Ajanın uygun oturumda okuduğu kısa kurallar
```

## Tasarım ve harici skill kaynakları

```text
design/
├── GUIDE.md                        # Projeye uygun stil ve teknik seçimi
└── library/
    ├── universal-design-principles.md  # Hiyerarşi, tutarlılık ve erişilebilirlik
    ├── ux-laws-reference.md             # Temel UX yasaları
    ├── platform-design.md               # Web ve mobil düzen, gezinme ve giriş
    ├── design-system-architecture.md   # Token ve bileşen mimarisi
    ├── design-system-setup.md          # Tasarım sistemi kurulum adımları
    ├── premium-design-philosophy.md    # Görsel kalite ve sade tasarım ilkeleri
    ├── colours/
    │   ├── 60-30-10-colour-rule.md     # Renk dağılımı
    │   └── best-colour-combos.md       # Palet örnekleri
    ├── typography/
    │   ├── best-font-pairings.md        # Yazı tipi eşleştirmeleri
    │   └── cinematic-fonts-reference.md # Başlık ve vurgu yazı tipleri
    ├── design-styles/                   # Dokuz stilin ayrı tasarım kılavuzları
    │   ├── bento-grid.md
    │   ├── brutalist.md
    │   ├── card-based.md
    │   ├── dark-mode-first.md
    │   ├── editorial.md
    │   ├── glassmorphism.md
    │   ├── neo-brutalism.md
    │   ├── neumorphism.md
    │   └── swiss.md
    ├── design-techniques/
    │   ├── loading-states-process-feedback.md # Yükleme ve durum geri bildirimi
    │   ├── progressive-blur-card-design.md    # Kademeli bulanıklık tekniği
    │   └── scroll-motion-stack.md             # Kaydırma ve animasyon teknikleri
    └── trends/
        └── 2026-design-trends.md       # 2026 tasarım eğilimleri
catalog/
├── README.md                         # Katalog yapısı ve inceleme durumları
├── bundles.md                        # Proje türüne ve aşamasına göre skill paketleri
├── design.md                         # UI, tasarım sistemi ve animasyon kaynakları
├── directories.md                    # Diğer skill dizinleri
├── growth.md                         # Ürün yönetimi, pazarlama, metin ve SEO
├── platforms.md                      # Framework, veritabanı ve servis skill’leri
├── quality.md                        # Tarayıcı testi, erişilebilirlik ve performans
├── security.md                       # Güvenlik inceleme araçları
└── workflow.md                       # Planlama, hata ayıklama ve kod inceleme
```

## Projeye yazılan şablonlar

```text
templates/
├── AGENTS.md                         # Projeye özel ana ajan kuralları
├── CLAUDE.md                         # Claude Code için ana kurallara giriş
├── GEMINI.md                         # Gemini ve Antigravity için yönlendirme
├── pointer.md                        # Diğer istemcilerin kural dosyası örneği
├── state.json                        # Sürüm, proje, kullanıcı ve skill ayarları
├── agents/
│   ├── rules/00-northstar.md         # Antigravity ajan kuralı
│   └── skills/project-design/SKILL.md # Projeye özel tasarım skill’i
├── claude/
│   ├── settings.json                 # Claude Code proje ayarları
│   └── agents/
│       ├── architect.md              # Mimari kararlar ve tasarım
│       ├── critic.md                 # Bağımsız inceleme
│       ├── pm.md                     # Proje özeti ve kabul ölçütleri
│       └── scout.md                  # Depo keşfi ve bulgular
├── git/
│   ├── commit-banned                 # Commit metni için denetlenen ifadeler
│   ├── gitignore                     # Yeni projeler için dışlama örnekleri
│   ├── info-exclude                  # Depoya özel yerel dışlama bloğu
│   └── hooks/
│       ├── commit-msg                # Commit mesajı kontrolü
│       └── pre-commit                # Commit öncesi dosya kontrolü
└── work/
    ├── ARCHITECTURE.md               # Projenin mimari özeti
    ├── BRIEF.md                      # Hedef, kapsam ve kabul koşulları
    ├── DECISIONS.md                  # Alınan kararların kaydı
    ├── OPEN.md                       # Açık sorular ve kullanıcı kararları
    ├── PLAN.md                       # Aktif plan ve sonraki işler
    ├── QUALITY.md                    # Uygulanan kalite kontrolleri
    ├── logs/TEMPLATE.md              # Oturum kaydı
    ├── security/AUDIT.md             # Güvenlik denetimi kaydı
    ├── security/PROFILE.md           # Veri sınıfları ve güvenlik profili
    └── tasks/00-template.md          # Görev tanımı, devir ve kabul ölçütleri
```

## Claude Code eklentisi ve GitHub

```text
.claude-plugin/
├── plugin.json                       # Eklenti kimliği ve sürümü
└── marketplace.json                  # GitHub üzerinden eklenti dağıtımı
commands/
├── install.md                        # Northstar’ı projeye kur
├── status.md                         # Projenin güncel durumunu özetle
├── add.md                            # Yeni bir özelliği tanımla ve işle
├── ship.md                           # Yayın öncesi kontrolleri çalıştır
├── autonomy.md                       # Ajan otonomisini göster veya değiştir
├── skills.md                         # Projeye uygun harici skill öner
├── checkup.md                        # Kurulum ve proje düzenini denetle
└── update.md                         # Proje kopyasını güncelle
hooks/
└── hooks.json                        # Oturum açılışında CLI kontrolünü başlatır
.github/
├── workflows/verify.yml              # Linux, macOS ve Windows üzerinde doğrulama
├── ISSUE_TEMPLATE/
│   ├── bug.yml                       # Hata bildirim formu
│   ├── config.yml                    # GitHub sorun formu ayarları
│   └── skill-suggestion.yml          # Harici skill öneri formu
└── pull_request_template.md          # Değişiklik ve doğrulama özeti
```

## Modüller

Modül README’leri açık kaynak kurallara, araştırma sonuçlarına ve karşılaştırma örneklerine bağlanır. [Modül haritası](modules/README.md)

```text
modules/
├── README.md                         # Modüller ve sorumlulukları
├── design-creator/README.md          # Tasarım yönü, token’lar ve tasarım skill’i
├── text-language-creator/README.md   # Marka sesi ve yazım rehberlerinin kaynakları
├── workflow-creator/README.md        # Ajan kuralları ve proje iş akışlarının kaynakları
├── architecture-vault/README.md     # Mimari, migration, hata çözümü ve güvenlik indeksi
├── benchmark-lab/README.md           # Benchmark kanıtları, model seçimi ve yayın kaynağı
├── skill-registry/README.md          # Harici skill kataloğu ve inceleme düzeni
└── showcase-arena/
    ├── README.md                     # Termostat kıyaslaması ve test koşulları
    └── assets/
        ├── thermostat-gpt-6.2-astra.png # GPT-6.2 Astra test çıktısı
        └── thermostat-opus-5.5.png      # Claude Opus 5.5 test çıktısı
```

Yayınlanacak maddeler için kaynak doğrulaması ve kabul ölçütleri [bakım planında](MAINTENANCE.md) tanımlı. Yayımlanmış model seçim özeti çekirdekte duruyor. [Model yönlendirme rehberi](references/14-model-routing.md)
