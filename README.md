# مغز قهرمان / Brain Hero

بازی معما و طنز دوبعدی ۶۰۰ مرحله‌ای — کاملاً آفلاین، سبک و بهینه برای موبایل‌های رده پایین (سامسونگ سری A و مشابه).
A 600-level 2D cartoon puzzle & humor game — fully offline, lightweight and optimized for low-end Android phones.

## دانلود APK / Download APK (v1.7.0)

| نسخه / Version | حجم / Size | لینک / Link |
|---|---|---|
| فارسی (فقط فارسی + تومان) | 17.2 MB | [apk/brain-hero-fa.apk](public/apk/brain-hero-fa.apk) |
| English (English-only + USD) | 17.2 MB | [apk/brain-hero-en.apk](public/apk/brain-hero-en.apk) |

- هر APK فقط زبان خودش را دارد؛ در نسخه فارسی همه ارزها تومان و در نسخه انگلیسی دلار است.
- Each APK ships exactly one language; the Persian build bills in Toman, the English build in USD.
- بسته راهنما: ۶۹٬۰۰۰ / ۲۹۹٬۰۰۰ / ۵۴۹٬۰۰۰ تومان — Packs: $0.99 / $3.99 / $7.99.
- پاداش هر مرحله: ۵ سکه — هزینه رد کردن مرحله: ۱۰۰ سکه.
- Level reward: 5 coins — skip cost: 100 coins.

## تغییرات مهم v1.7.0 / What changed

- نام بازی در لانچر، منو و تایتل به «مغز قهرمان / Brain Hero» تغییر کرد.
- مرحله ۶۰۰: رفع کامل خرابی گیم‌پلی (انیمیشن pop-in با fill-mode both ترنسفورم درگ را بازنویسی می‌کرد) — کلمه «هوش» حالا کشیده می‌شود و به استاد داده می‌شود؛ چیدمان ۴ صندوق واکنش‌گرا شد و کادر کرمِ باز شدن صندوق‌ها همیشه جلوی استاد رندر می‌شود.
- مرحله ۴۲۰: سه کادر سفید شمارنده (پنجره‌ها/ساعت‌ها/تابلوها) حذف شد.
- مرحله ۲۷۳: نردبان دقیقاً عمودی و روبه‌روی پنجره از پنجره تا زمین کشیده می‌شود و گربه روی نردبان پایین می‌آید.
- مرحله ۱۸۶: گچ داخل جعبه در کشو به‌صورت مستقیم (بدون svg تودرتو) رندر می‌شود — روی WebView قدیمی هم درست دیده می‌شود.
- مرحله ۷۸: کادر زرد «تکانش بده!» کاملاً داخل صحنه و زیر بطری دیده می‌شود.
- درباره ما: وب‌سایت نسخه فارسی candystudio.ir و نسخه انگلیسی candygame.bond، ایمیل support@candygame.bond، اینستاگرام و یوتیوب @candystudiogame با لوگوی اختصاصی و لینک‌های فعال.
- فونت‌های Vazirmatn و Fredoka داخل خود APK قرار گرفتند (آفلاین واقعی).

## ساخت APK / Build the APKs

```bash
# 1) static export (per language)
APK_EXPORT=1 NEXT_PUBLIC_DEFAULT_LANG=fa NEXT_PUBLIC_LANG_LOCK=fa bunx next build
rm -rf apk-build/out-fa && cp -r .next-export apk-build/out-fa
APK_EXPORT=1 NEXT_PUBLIC_DEFAULT_LANG=en NEXT_PUBLIC_LANG_LOCK=en bunx next build
rm -rf apk-build/out-en && cp -r .next-export apk-build/out-en

# 2) package, sign (needs Android build-tools 34 + android-34 platform + JDK 17)
bash apk-android/build.sh fa
bash apk-android/build.sh en
```

ساخت APK بدون Gradle انجام می‌شود (aapt2 + javac + d8 + apksigner) تا خروجی کوچک و سریع بماند.
APKs are built without Gradle (aapt2 + javac + d8 + apksigner) to keep the output small and fast.

## اجرای وب / Web

```bash
bun install
bun run dev   # http://localhost:3000
```

## معماری / Tech

- Next.js 16 + React + Tailwind + Framer Motion (باندل ۶۰۰ مرحله به‌صورت کامپوننت‌های مستقل در `src/components/game/levels/`)
- WebView آفلاین با بازیابی خودکار بعد از کرش رندرر (بهینه برای گوشی‌های ۳–۴ گیگ رم)
- ذخیره‌سازی محلی کامل — هیچ داده‌ای به سرور ارسال نمی‌شود.

## ارتباط با ما / Contact

- وب‌سایت فارسی: [candystudio.ir](https://candystudio.ir)
- English site: [candygame.bond](https://candygame.bond)
- ایمیل / Email: [support@candygame.bond](mailto:support@candygame.bond)
- Instagram: [@candystudiogame](https://www.instagram.com/candystudiogame)
- YouTube: [@candystudiogame](https://www.youtube.com/@candystudiogame)
