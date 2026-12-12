# مغز قهرمان — Brain Hero

بازی معمای دوبعدی ۶۰۰ مرحله‌ای، کاملاً آفلاین، دوزبانه (فارسی / English).

A 600-level bilingual (Persian / English) 2D puzzle game — fully offline.

## ساختار / Structure

```
src/                    سورس کامل بازی (Next.js + TypeScript)
├─ app/                 صفحات و layout
├─ components/game/     موتور بازی: ۶۰۲ مرحله (levels/), صفحات، مودال‌ها
└─ lib/game/            منطق: store.ts (سکه‌ها/پیشرفت), levels.ts (۶۰۰ متا), i18n.ts
public/apk/             APK آمادهٔ نصب (فارسی و انگلیسی)
apk-android/            اسکریپت بیلد APK (build.sh) + MainActivity + keystore
db/, prisma/            پایگاه دادهٔ محلی (Prisma + SQLite)
```

## APK — نصب مستقیم / Direct install

| Build | زبان / Language | Package | فایل / File |
| --- | --- | --- | --- |
| فارسی | فقط فارسی | `com.brainchallenge.fa` | [public/apk/brain-challenge-fa.apk](public/apk/brain-challenge-fa.apk) |
| English | English only | `com.brainchallenge.en` | [public/apk/brain-challenge-en.apk](public/apk/brain-challenge-en.apk) |

- نسخهٔ 1.7.0 (versionCode 7) — minSdk 24 / targetSdk 34 — امضای v1+v2+v3
- هر APK فقط یک زبان دارد (قفل زبان در زمان بیلد: `NEXT_PUBLIC_LANG_LOCK`)
- کاملاً آفلاین: کل بازی داخل `assets/www/` قرار گرفته است

## اجرا از سورس / Run from source

```bash
bun install
bun run dev        # http://localhost:3000
```

## بیلد مجدد APK / Rebuild the APKs

```bash
bash scripts/… # no — the export step:
APK_EXPORT=1 NEXT_PUBLIC_DEFAULT_LANG=fa NEXT_PUBLIC_LANG_LOCK=fa bunx next build
cp -r .next-export/* apk-build/out-fa/
bash apk-android/build.sh fa     # → apk-android/dist/brain-challenge-fa.apk

APK_EXPORT=1 NEXT_PUBLIC_DEFAULT_LANG=en NEXT_PUBLIC_LANG_LOCK=en bunx next build
cp -r .next-export/* apk-build/out-en/
bash apk-android/build.sh en     # → apk-android/dist/brain-challenge-en.apk
```

نیازمندی: JDK 17 + Android build-tools 34.0.0 (aapt2/d8/zipalign/apksigner)

## اقتصاد بازی / Game economy

- عبور از هر مرحله: **+۵ سکه**
- رد کردن (Skip) یک مرحله: **۱۰۰ سکه**
- فروشگاه: بسته‌های سکه (نمایشی) — فارسی: تومان / English: USD

## تماس / Contact

- وب‌سایت فارسی: [candystudio.ir](https://candystudio.ir) · English: [candygame.bond](https://candygame.bond)
- ایمیل: support@candygame.bond
- اینستاگرام / YouTube: @candystudiogame
