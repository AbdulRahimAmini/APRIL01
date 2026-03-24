# راهنمای اتصال MongoDB Atlas

## مرحله ۱: ساخت اکونت MongoDB Atlas (رایگان)
1. به https://www.mongodb.com/atlas رفته و ثبت‌نام کنید
2. یک **Free Cluster** (M0) بسازید
3. Region: هر کدام که نزدیک‌تر است

## مرحله ۲: دسترسی دیتابیس
1. در بخش **Database Access** → Add New Database User
   - Username: `orphan-admin`
   - Password: یک پسورد قوی (ذخیره کنید)
   - Role: `Atlas Admin`

2. در بخش **Network Access** → Add IP Address
   - انتخاب کنید: **Allow Access from Anywhere** (0.0.0.0/0)

## مرحله ۳: گرفتن Connection String
1. روی **Connect** کلیک کنید
2. گزینه **Drivers** را انتخاب کنید
3. Driver: Node.js | Version: 4.1 or later
4. Connection string شبیه این است:
   ```
   mongodb+srv://orphan-admin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. `<password>` را با پسورد واقعی عوض کنید

## مرحله ۴: اضافه کردن به Render.com
1. وارد Render.com شوید
2. به سرویس **orphan-prosperity** بروید
3. **Environment** → **Add Environment Variable**
4. Key: `MONGODB_URI`
5. Value: connection string که کپی کردید
6. **Save Changes**

## مرحله ۵: Deploy مجدد
در Render.com روی **Manual Deploy** کلیک کنید.

---
✅ بعد از این مراحل، داده‌ها برای همیشه در MongoDB ذخیره می‌شوند و حتی بعد از ری‌استارت سرور هم باقی می‌مانند.
