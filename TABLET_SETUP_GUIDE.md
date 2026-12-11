# מדריך התקנה ועדכונים לטאבלט Lenovo Tab P11 (2nd Gen)
> **One-Time GitHub Setup → Install `FamilyMathStudio.apk` (incl. Family Link / Kids Space) → 30-Second OTA Updates Forever**

---

## 1. מה נבנה עבור הטאבלט?

אפליקציית אנדרואיד משולבת אחת (**"מתמטיקה ליאו ורומי"** / `FamilyMathStudio.apk`) שמותאמת במיוחד למסך ה-11.5" **120Hz** של **Lenovo Tab P11 (2nd Gen)**:

- **מסך בית ייעודי לשני הילדים (`index.html`):** שני כרטיסים ענקיים — **ליאו (✈️ טייס פסגות השלג)** ו-**רומי (🦉 ממלכת המספרים)** — עם מונה כוכבים חי לכל ילד וכפתור חזרה נוח להחלפת שחקן.
- **100% אופליין + מסך מלא אמיתי:** כל המשחקים ארוזים בתוך ה-APK, מסתירים את סרגלי אנדרואיד ואת הדפדפן, וחוסמים ניווט החוצה כדי שהילדים יישארו בבטחה בתוך המשחק.
- **מותאם ל-120Hz ולמסך מגע:**
  - קצב תנועה מנורמל לזמן (`dt`) כדי שההרים המושלגים והזיקוקים ירוצו חלק ב-120fps ולא במהירות כפולה!
  - כרטיסי זכוכית אופטימליים ל-GPU של ה-Helio G99, עצירה אוטומטית בנעילת מסך לחיסכון בסוללה, ביטול הדגשת טקסט/זום בטעות, ואזורי גרירה מוגדלים (`48px`) בהנדסה של רומי (מתאים גם לאצבע וגם ל-Lenovo Precision Pen 2!).
- **מנגנון עדכונים חכם (OTA) מובנה:** בפינה השמאלית-תחתונה של מסך הבית יש כפתור **`⚙️ הורים ועדכונים`** שמוגן ב**לחיצה ארוכה של 2 שניות** (ילדים לא נכנסים בטעות!).

---

## 2. הקמה חד-פעמית ב-GitHub (5 דקות)

### שלב א׳: יצירת ריפו ב-GitHub והעלאת הקוד
1. צור ריפו חדש ב-GitHub שלך (למשל `family-math-studio`).
   > **טיפ חשוב ל-GitHub Pages חינמי:** בחשבון GitHub חינמי, ריפו **Public** נותן GitHub Pages בחינם (הקוד מכיל רק משחקי מתמטיקה מקוריים בלי שום מידע פרטי!). בחשבון GitHub Pro/Team אפשר גם Private.
2. מהמחשב/Cloudtop, דחף את התיקייה `~/visual-math-studio` לריפו:
   ```bash
   cd ~/visual-math-studio
   git remote add origin https://github.com/<YOUR_GITHUB_USER>/family-math-studio.git
   git push -u origin main
   ```

### שלב ב׳: הפעלת GitHub Pages (כפתור אחד!)
1. ב-GitHub היכנס לריפו → **Settings** → **Pages**.
2. תחת **Build and deployment → Source**, בחר: **`GitHub Actions`**.
3. זהו! מעכשיו כל `git push` ל-`main` מריץ אוטומטית את `.github/workflows/build-and-deploy.yml`:
   - מריץ את כל 22 בדיקות היחידה של ליאו ורומי
   - בונה את קובצי האופליין ומפרסם אותם ל-GitHub Pages עם `manifest.json` מאומת SHA-256
   - מקמפל עבורך את **`FamilyMathStudio.apk`** (עם כתובת העדכונים שלך כבר צרובה בפנים!)

### שלב ג׳ (מומלץ, חד-פעמי): מפתח חתימה קבוע ל-APK
בפעם הראשונה GitHub Actions יבנה APK חתום עם מפתח Debug (עובד מיד!). כדי שתוכל בעתיד לעדכן גם את מעטפת ה-APK בלי לאבד התקדמות, צור פעם אחת מפתח קבוע והוסף 4 Secrets ב-GitHub (**Settings → Secrets and variables → Actions**):

```bash
keytool -genkey -v -keystore family-math.jks -keyalg RSA -keysize 2048 -validity 10000 -alias familymath
base64 -w 0 family-math.jks
```
הוסף ב-GitHub Secrets:
- `ANDROID_KEYSTORE_BASE64` — הפלט של `base64`
- `ANDROID_KEYSTORE_PASSWORD` — סיסמת ה-keystore
- `ANDROID_KEY_ALIAS` — `familymath`
- `ANDROID_KEY_PASSWORD` — סיסמת ה-alias

*(שמור את הקובץ `family-math.jks` במקום בטוח אצלך — לעולם אל תעשה לו `git add`!)*

---

## 3. התקנה חד-פעמית על Lenovo Tab P11 (כולל Family Link!)

1. ב-GitHub היכנס ללשונית **Actions** → לחץ על הריצה הירוקה האחרונה → תחת **Artifacts** הורד את **`FamilyMathStudio-APK`** וחלץ את `FamilyMathStudio.apk`.
2. העבר את `FamilyMathStudio.apk` לטאבלט (דרך Google Drive / כבל USB).
3. **אם מתקינים בחשבון המפוקח (Family Link / Google Kids Space):**
   - פתח את אפליקציית **Family Link** בטלפון שלך (ההורה) → בחר את פרופיל הילד → **הגדרות מכשיר / Device settings** → הפעל זמנית **"אפליקציות ממקורות לא מוכרים" (Apps from unknown sources)**.
   - בטאבלט, לחץ על `FamilyMathStudio.apk` והתקן (אם Google Play Protect שואל, בחר **"התקן בכל זאת"** כי זו אפליקציה פרטית שבנית בעצמך).
   - ב-Family Link / הגדרות Kids Space: אשר את האפליקציה **"מתמטיקה ליאו ורומי"** כך שתופיע ישירות על המסך של הילדים!
   - חזור ל-Family Link וכבה בחזרה את **"אפליקציות ממקורות לא מוכרים"**.

---

## 4. איך מעדכנים משחקים ותכנים מעכשיו? (30 שניות — בלי להתקין APK שוב!)

1. עושים את השינויים שביקשת (רמות חדשות, תיקוני עברית, מטוסים חדשים לליאו, בעיות מילוליות לרומי...) ועושים `git push` ל-`main`.
2. תוך ~90 שניות GitHub Actions מפרסם את הגרסה החדשה ל-GitHub Pages.
3. **בטאבלט:**
   - **אוטומטי:** בפעם הבאה שהטאבלט מחובר ל-Wi-Fi, האפליקציה בודקת בשקט ברקע, מורידה ומאמתת SHA-256 — ובכניסה הבאה הגרסה החדשה כבר שם!
   - **או מיידי (1 לחיצה):** במסך הבית של האפליקציה, החזק את **`⚙️ הורים ועדכונים`** 2 שניות → לחץ **`🔄 בדוק ועדכן עכשיו`**!
   - **כל הכוכבים, המטוסים, המדליות והאביזרים של ליאו ורומי נשמרים 100%** (וגם יש כפתור **`↩️ איפוס לגרסת מקור`** למקרה חירום).
