جم ویب سائٹ - استعمال کا طریقہ

1) نئے کلائنٹ کے لیے صرف config.js کھولیں اور بدلیں:
   name, address, phone, whatsapp, email, currency, hours, classes, timetable, plans, hero (بڑے الفاظ), gallery
   whatsapp میں نمبر ملک کے کوڈ کے ساتھ لکھیں، بغیر + اور بغیر 0 کے (مثلاً 923001234567)
   index.html میں <title> اور description بھی بدل دیں۔

2) Netlify پر لائیو کریں:
   app.netlify.com/drop کھولیں اور یہ پورا فولڈر کھینچ کر ڈال دیں۔

3) بکنگ Netlify پر بھی محفوظ ہو:
   Netlify میں سائٹ کھولیں > Forms > Enable form detection، پھر سائٹ دوبارہ deploy کریں۔
   اپنا ڈومین لگائیں تو config.js میں sendForms: true لکھ دیں۔

4) کلائنٹ سائٹ خرید لے تو index.html سے یہ لائن مٹا دیں، تاکہ گوگل اسے دکھائے:
   <meta name="robots" content="noindex">
   نوٹ: Owner screen صرف اسی موبائل/کمپیوٹر کی بکنگ دکھاتی ہے۔
   سب کی بکنگ کے لیے لاگ اِن اور ڈیٹا بیس الگ سے لگانا ہوگا۔

5) تصویریں img فولڈر میں ہیں اور AI سے بنی ہیں۔
   کلائنٹ کی اپنی تصویر لگانی ہو تو اسی نام سے رکھ دیں، مثلاً lift.webp یا floor.webp۔
   man، boxer اور coach کے پیچھے کا بیک گراؤنڈ کٹا ہوا (transparent) ہونا چاہیے۔

6) انداز: classic.css کلاسیکل ڈیزائن ہے۔ index.html سے اس کا لنک ہٹا دیں تو پہلے والا جدید انداز آ جائے گا۔
