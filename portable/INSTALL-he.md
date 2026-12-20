# התקנת Panalume Custom במחשב חדש

חלצו את הקובץ Panalume-Custom.zip ובחרו דרך התקנה אחת. ההתקנה הראשונה דורשת חיבור לאינטרנט להורדת רכיבי התוכנה.

## Home Assistant OS

1. פתחו את תיקיית השיתוף `local_apps` של Home Assistant, למשל באמצעות Samba share.
2. העתיקו לתוכה את התיקייה `panalume` בשלמותה. ודאו שהקובץ נמצא בנתיב `local_apps/panalume/config.yaml`.
3. פתחו **Settings → Apps → App Store** ובחרו **Check for updates** בתפריט ⋮.
4. תחת **Local apps** בחרו **Panalume Custom**, התקינו והפעילו. סמנו **Show in sidebar**.

[מדריך Home Assistant להתקנת יישום מקומי](https://contributors.home-assistant.io/apps/first-app/)

## מחשב עם Docker Compose

1. בתיקייה שבה נמצא `compose.yaml`, העתיקו את `settings.example` לקובץ בשם `.env`.
2. הגדירו את כתובת Home Assistant בשדה `HA_URL`, אסימון גישה ארוך טווח בשדה `HA_TOKEN` וסיסמה נפרדת לדשבורד בשדה `PANALUME_PASSWORD`. שמרו את הקובץ במחשב היעד בלבד.
3. הריצו מתוך אותה תיקייה את הפקודה הבאה.

```sh
docker compose up -d --build
```

פתחו במחשב היעד את [Panalume Custom](http://127.0.0.1:8099). כברירת מחדל הגישה פתוחה רק במחשב הזה. הנתונים נשמרים בכרך Docker נפרד.

## העברת הדשבורד וההגדרות

כל התוספות כלולות בתוכנה. כדי להעביר גם את הכרטיסים שכבר סידרתם, המסכים והגדרות שומר המסך, בצעו את הפעולות הבאות.

1. במערכת הישנה לחצו על **E** ובחרו **Layout → Export**. העבירו את הקובץ `dashboard.json` באופן פרטי.
2. במערכת החדשה בחרו **Layout → Import** ופתחו את הקובץ. הייבוא מחליף את הדשבורד הנוכחי, לכן גבו אותו קודם אם כבר ביצעתם בו שינויים.
3. בדקו שהישויות והמצלמות זמינות ב־Home Assistant באותם מזהים. אם עברתם גם לשרת Home Assistant חדש, יש להעביר אליו בנפרד את האינטגרציות והמכשירים.

לבדיקת ההתקנה חפשו בהוספת כרטיס את **Selected lights**, **Camera with events** ו־**Oven**. תחת **Layout** הגדירו זמן הפעלה לשומר המסך כדי לראות את **Screensaver items**.
