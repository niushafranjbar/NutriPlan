[ReadMeEng.txt](https://github.com/user-attachments/files/36900495/ReadMeEng.txt)
[ReadMeFa.txt](https://github.com/user-attachments/files/36900497/ReadMeFa.txt)# NutriPlan 🥗
### برنامه‌ریز شخصی تغذیه

NutriPlan یک وب‌سایت برنامه‌ریزی تغذیه است که با هدف کمک به کاربران برای مدیریت بهتر عادات غذایی، محاسبه نیاز روزانه کالری و پیگیری تغییرات وزن طراحی شده است.

این پروژه به‌عنوان یک پروژه دانشگاهی و با استفاده از تکنولوژی‌های توسعه وب در دو بخش Frontend و Backend پیاده‌سازی شده است.

🔗 **مخزن پروژه در GitHub:**  
https://github.com/niushafranjbar/NutriPlan

---

## ✨ امکانات اصلی

- **User Authentication:** ثبت‌نام و ورود کاربران با استفاده از ایمیل و رمز عبور.
- **User Profile:** ایجاد و ویرایش پروفایل شامل سن، جنسیت، قد، وزن، سطح فعالیت و هدف تغذیه‌ای.
- **BMI & Calorie Calculator:** محاسبه شاخص توده بدنی (BMI)، متابولیسم پایه (BMR)، کالری مصرفی روزانه (TDEE) و هدف کالری متناسب با هدف کاربر. بخش ماشین حساب از زبان فارسی و انگلیسی پشتیبانی می‌کند.
- **Meal Planner:** جست‌وجو در بانک اطلاعاتی غذاها، مشاهده اطلاعات تغذیه‌ای و ثبت وعده‌های صبحانه، ناهار، شام و میان‌وعده.
- **Nutrition Tracking:** نمایش کالری مصرف‌شده، کالری باقی‌مانده و اهداف روزانه پروتئین، کربوهیدرات و چربی.
- **Healthy Recipes:** دسترسی به مجموعه‌ای از منابع و وب‌سایت‌های معرفی دستورهای غذایی سالم.
- **Restaurant Finder:** جست‌وجوی رستوران‌ها بر اساس موقعیت مکانی و نوع غذا، همراه با نمایش نتایج روی نقشه.
- **Progress Tracker:** ثبت سوابق وزن، مشاهده وزن اولیه و فعلی، بررسی تغییرات وزن و نمایش نمودار پیشرفت.

## 🛠️ تکنولوژی‌های استفاده‌شده

**Frontend**
- HTML5
- CSS3
- JavaScript
- Chart.js
- MapLibre GL JS

**Backend**
- Python
- Django
- Django REST Framework
- Django REST Framework Token Authentication

**Database**
- SQLite (حالت پیش‌فرض)
- پشتیبانی از PostgreSQL از طریق تنظیمات `DATABASE_URL`

**External APIs & Services**
- Foursquare Places API – جست‌وجوی رستوران‌ها
- Open-Meteo Geocoding API – تبدیل نام مکان به مختصات جغرافیایی
- MapToolkit – سبک نقشه

**Deployment**
- GitHub Pages – انتشار Frontend
- Render – میزبانی Backend

## 📁 ساختار پروژه

```text
NutriPlan/
│
├── .github/
│   └── workflows/
│       └── deploy.yml
│
├── backend/
│   ├── accounts/
│   │   ├── migrations/
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── urls.py
│   │   └── views.py
│   │
│   ├── config/
│   │   ├── settings.py
│   │   └── urls.py
│   │
│   ├── manage.py
│   └── requirements.txt
│
└── frontend/
    ├── index.html
    ├── login.html
    ├── profile.html
    ├── calculator.html
    ├── meal-planner.html
    ├── recipes.html
    ├── restaurants.html
    ├── progress.html
    ├── style.css
    └── script.js
```

## ⚙️ راه‌اندازی پروژه

### 1. دریافت پروژه

```bash
git clone https://github.com/niushafranjbar/NutriPlan.git
cd NutriPlan
```

### 2. راه‌اندازی Backend

```bash
cd backend
python -m venv venv
```

فعال‌سازی محیط مجازی:

**Windows**
```bash
venv\Scripts\activate
```

**macOS / Linux**
```bash
source venv/bin/activate
```

نصب وابستگی‌ها:

```bash
pip install -r requirements.txt
```

### 3. تنظیم متغیرهای محیطی

در پوشه اصلی پروژه، یک فایل `.env` ایجاد کنید و متغیرهای موردنیاز را در آن قرار دهید:

```env
SECRET_KEY=your-secret-key
DEBUG=True
FOURSQUARE_API_KEY=your-foursquare-api-key
```

در صورت استفاده از PostgreSQL، مقدار `DATABASE_URL` را نیز تنظیم کنید. در غیر این صورت، پروژه به‌صورت پیش‌فرض از SQLite استفاده می‌کند.

### 4. اجرای Migrationها و سرور

```bash
python manage.py migrate
python manage.py runserver
```

بک‌اند به‌صورت پیش‌فرض روی آدرس زیر اجرا می‌شود:

`http://127.0.0.1:8000/`

### 5. اجرای Frontend

پوشه `frontend` را با ابزارهایی مانند **VS Code Live Server** اجرا کنید.

> نکته: نسخه فعلی فرانت‌اند به آدرس بک‌اند مستقرشده روی Render متصل است. برای اتصال فرانت‌اند به بک‌اند محلی، آدرس‌های API تعریف‌شده در `script.js` را به آدرس سرور محلی تغییر دهید.

## 🔌 API Endpoints

| Endpoint | Method | توضیحات |
|---|---|---|
| `/api/register/` | POST | ثبت‌نام کاربر |
| `/api/login/` | POST | ورود کاربر |
| `/api/profile/` | GET, PUT | دریافت و ویرایش پروفایل |
| `/api/meals/` | GET, POST | دریافت و ثبت وعده‌های غذایی |
| `/api/meals/<id>/` | DELETE | حذف وعده غذایی |
| `/api/weights/` | GET, POST | دریافت و ثبت سوابق وزن |
| `/api/weights/<id>/` | DELETE | حذف سابقه وزن |
| `/api/restaurants/` | GET | جست‌وجوی رستوران‌ها |

برای مسیرهای مربوط به پروفایل، وعده‌های غذایی و سوابق وزن، احراز هویت با Token لازم است. مسیر جست‌وجوی رستوران عمومی است و برای کارکرد آن باید کلید API مربوط به Foursquare تنظیم شده باشد.

## 👥 اعضای تیم

این پروژه توسط چهار دانشجو توسعه داده شده است:

- Niusha Fallah Ranjbar
- Hana Mahlooji
- Avin Samadi
- Sonia Bakhtiari

---

## ⚠️ Disclaimer

NutriPlan یک پروژه آموزشی و ابزار کمکی برای آگاهی از اطلاعات تغذیه‌ای است و جایگزین توصیه‌های پزشکی یا برنامه تغذیه‌ای تخصصی نیست. اطلاعات محاسبه‌شده تقریبی هستند. پیش از استفاده از توصیه‌های تغذیه‌ای، به‌ویژه در صورت داشتن شرایط پزشکی، با متخصص مربوطه مشورت کنید.

---

**© 2026 NutriPlan. All Rights Reserved.**
