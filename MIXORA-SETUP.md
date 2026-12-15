# MIXORA – تشغيل المشروع

## 1) الباك إند
```bash
cd backend
npm install
```
ملف `backend/.env` لازم يحتوي على:
```
PORT=5000
MONGODB_URI=...
JWT_SECRET=...
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```
تجهيز قاعدة البيانات (بالترتيب ده):
```bash
node src/seed/seedBrands.js
node src/seed/seedCategories.js        # لازم يتشغل تاني: فيه 20 تصنيف فرعي جديد
node src/seed/seedCatalogAndPartners.js
npm run dev
```
> بدون تحديث `seedCategories.js` كان 564 منتج من 1,199 بيتجاهلهم الـ seed
> لأن تصنيفاتهم الفرعية (Casual Shirts, Jeans, Suits ...) مكانتش موجودة.

## 2) الفرونت إند
```bash
cd frontend
npm install
npm run dev        # http://localhost:5173  (بيعمل proxy لـ /api على localhost:5000)
npm run build      # للإنتاج، وحدد VITE_API_URL لو الـ API على دومين تاني
```

## 3) حسابات التجربة (من seedCatalogAndPartners)
| الدور | الإيميل | الباسورد |
|---|---|---|
| عميل | customer@mixora.com | MixoraUser2025! |
| براند (VELORA مثلًا) | velora@mixora.com (وكذلك soleva, bage, aurelle, maven, stepup, carryon, vantage) | MixoraBrand2025! |

أكواد الخصم: `ATELIER10` و `WELCOME15` و `MIXORA20`.
غيّر الباسوردات دي قبل أي نشر حقيقي.

## الصفحات
- المتجر: `/` `/women` `/men` `/women/:category/:sub` `/products` `/products/:id` `/style-studio`
- الحساب: `/signin` `/signup` `/cart` `/checkout` `/orders` `/orders/:id` `/saved` `/profile`
- بوابة البراند: `/brand/dashboard` `/brand/products` `/brand/products/:id` `/brand/orders` `/brand/orders/:id` `/brand/coupons`
