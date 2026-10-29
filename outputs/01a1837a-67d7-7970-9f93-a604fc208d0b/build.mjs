import fs from 'node:fs/promises';
import { SpreadsheetFile, Workbook } from '@oai/artifact-tool';

const outDir = 'D:/Pars Negar/outputs/01a1837a-67d7-7970-9f93-a604fc208d0b';
const root = 'https://kiarangchap.com/';
const links = {
  cards: root + 'category/NTEzMjE%3D/%DA%A9%D8%A7%D8%B1%D8%AA-%D9%88%DB%8C%D8%B2%DB%8C%D8%AA',
  labels: root + 'category/NTEzMjQ%3D/%D8%A8%D8%B1%DA%86%D8%B3%D8%A8',
  letters: root + 'category/NTEzMjg%3D/%D8%B3%D8%B1%D8%A8%D8%B1%DA%AF',
  envelopes: root + 'category/NTgzNzU%3D/%D9%BE%D8%A7%DA%A9%D8%AA-%D9%87%D8%A7',
  invoices: root + 'category/NTgzNzk%3D/%D9%81%D8%A7%DA%A9%D8%AA%D9%88%D8%B1',
  glossy: root + 'category/NTQxODg%3D/%DA%AF%D9%84%D8%A7%D8%B3%D9%87-%D8%B3%D8%A8%DA%A9',
  paper: root + 'category/NTk4OTk%3D/%D8%AA%D8%AD%D8%B1%DB%8C%D8%B1',
  special: root + 'specials/new?id=Mjk2=',
  priceList: root + 'product/price-list',
};
const rows = [];
function add(cat, model, sample, qty, rial, status, lead, source) {
  rows.push([cat, model, sample, qty, rial, null, status, lead, source]);
}
const calc = 'قیمت محاسبه‌شده';
const pending = 'قیمت این مدل هنوز در فرم محاسبه نشده';
const dynamic = 'محاسبه‌پذیر؛ ورود سایز/گزینه لازم است';
const quote = 'قیمت عمومی درج نشده؛ استعلام لازم است';

// Business cards: every leaf model shown in the shop navigation.
add('کارت ویزیت','گلاسه ۳۰۰ گرم براق، یکرو','۹×۶ سانتی‌متر، ۱۰۰۰ عدد',1000,13972000,calc,'۳ روز کاری',root+'product/MjA0MjQx=/%DA%AF%D9%84%D8%A7%D8%B3%D9%87-300-%DA%AF%D8%B1%D9%85-%D8%A8%D8%B1%D8%A7%D9%82');
add('کارت ویزیت','گلاسه ۳۰۰ گرم براق، دورو','۹×۶ سانتی‌متر، ۱۰۰۰ عدد',1000,19872000,calc,'۳ روز کاری',links.cards);
add('کارت ویزیت','گلاسه ۳۰۰ گرم مات، یکرو','۹×۶ سانتی‌متر، ۱۰۰۰ عدد',1000,13972000,calc,'۷ روز کاری',root+'product/MjA0MjQ2=/%DA%AF%D9%84%D8%A7%D8%B3%D9%87-300-%DA%AF%D8%B1%D9%85-%D9%85%D8%A7%D8%AA-%DB%8C%DA%A9%D8%B1%D9%88');
add('کارت ویزیت','گلاسه ۳۰۰ گرم مات، دورو','۹×۶ سانتی‌متر، ۱۰۰۰ عدد',1000,19872000,calc,'۳ روز کاری',links.cards);
add('کارت ویزیت','گلاسه ۳۰۰ گرم بدون روکش، یکرو','۹×۶ سانتی‌متر، ۱۰۰۰ عدد',1000,13972000,calc,'۱۰ تا ۱۵ روز کاری',links.cards);
add('کارت ویزیت','گلاسه ۳۰۰ گرم بدون روکش، دورو','۹×۶ سانتی‌متر، ۱۰۰۰ عدد',1000,19872000,calc,'۱۰ تا ۱۵ روز کاری',root+'product/MTcwODAw=/%DA%AF%D9%84%D8%A7%D8%B3%D9%87-%D8%A8%D8%AF%D9%88%D9%86-%D8%B1%D9%88%DA%A9%D8%B4-%D8%AF%D9%88%D8%B1%D9%88');
add('کارت ویزیت','استخوانی ۹×۶ با یووی','۹×۶ سانتی‌متر، ۱۰۰۰ عدد',1000,43470000,calc,'۷ تا ۱۰ روز کاری',links.cards);
add('کارت ویزیت','استخوانی ۹×۶ با یووی و طلاکوب','۹×۶ سانتی‌متر، ۱۰۰۰ عدد',1000,74750000,calc,'۱۰ تا ۱۵ روز کاری',links.cards);
add('کارت ویزیت','استخوانی مربع با یووی','۶×۶ سانتی‌متر، ۱۰۰۰ عدد',1000,34155000,calc,'۱۰ تا ۱۲ روز کاری',links.cards);
add('کارت ویزیت','استخوانی مربع با یووی و طلاکوب','۶×۶ سانتی‌متر، ۱۰۰۰ عدد',1000,null,pending,'۱۵ روز کاری',links.cards);
add('کارت ویزیت','لمینت براق','۹×۶ سانتی‌متر، ۱۰۰۰ عدد',1000,44620000,calc,'۶ روز کاری',links.cards);
add('کارت ویزیت','لمینت براق، دو گوشه گرد','۹×۶ سانتی‌متر، ۱۰۰۰ عدد',1000,null,pending,'۱۲ روز کاری',links.cards);
add('کارت ویزیت','لمینت براق مربع','۶×۶ سانتی‌متر، ۱۰۰۰ عدد',1000,null,pending,'۱۲ روز کاری',links.cards);
add('کارت ویزیت','لمینت مات','۹×۶ سانتی‌متر، ۱۰۰۰ عدد',1000,58650000,calc,'۱۰ روز کاری',links.cards);
add('کارت ویزیت','کتان امباس و دورگرد','۹×۶ سانتی‌متر، ۱۰۰۰ عدد',1000,36800000,calc,'۱۰ روز کاری',root+'product/MjA1NDEz=/%D9%88%DB%8C%D8%B2%DB%8C%D8%AA-%DA%A9%D8%AA%D8%A7%D9%86-9*5-');
add('کارت ویزیت','مخملی ساده','۹×۶ سانتی‌متر، ۱۰۰۰ عدد',1000,43700000,calc,'۱۵ روز کاری',links.cards);
add('کارت ویزیت','مخملی طلاکوب','۹×۶ سانتی‌متر، ۱۰۰۰ عدد',1000,67850000,calc,'۱۷ روز کاری',links.cards);
add('کارت ویزیت','استخوانی ۸٫۵×۴٫۸ با یووی','۸٫۵×۴٫۸ سانتی‌متر، ۱۰۰۰ عدد',1000,null,pending,'۱۰ روز کاری',links.cards);

// Labels.
add('برچسب','سلفون براق','۹×۶ سانتی‌متر، ۱۰۰۰ عدد',1000,17947000,calc,'۲ روز کاری',root+'product/MTQ3ODQ1=/%D8%A8%D8%A7--%D9%88%DA%A9%D8%B4-%D8%B3%D9%84%D9%81%D9%88%D9%86-%D8%A8%D8%B1%D8%A7%D9%82');
add('برچسب','بدون روکش','۹×۶ سانتی‌متر، ۱۰۰۰ عدد',1000,17947000,calc,'۱۰ روز کاری',root+'product/MTU1NjUx=/%D8%A8%D8%B1%DA%86%D8%B3%D8%A8-%D8%A8%D8%AF%D9%88%D9%86-%D8%B1%D9%88%DA%A9%D8%B4');
for (const model of ['برچسب اموال','برچسب هولوگرام','برچسب شیشه‌ای']) add('برچسب',model,'سایز و تیراژ نمونه در صفحه عمومی مشخص نیست',null,null,quote,'استعلام از چاپخانه',links.labels);

// Letterhead.
add('سربرگ','سربرگ (مدل/جنس در فهرست عمومی تفکیک نشده)','A4، ۱۰۰۰ برگ، یکرو',1000,null,dynamic,'در صفحه مشخص نشده',links.letters);

// Envelopes, by construction and stock.
const envModels = [
 ['پاکت ملخی لبه‌زنی ساده','تحریر ۷۰ گرم'],['پاکت ملخی لبه‌زنی ساده','تحریر ۸۰ گرم'],['پاکت ملخی لبه‌زنی ساده','گلاسه سبک'],
 ['پاکت ملخی عمودی قالب‌زنی','تحریر ۸۰ گرم'],['پاکت ملخی عمودی قالب‌زنی','گلاسه سبک'],
 ['پاکت ملخی طرح کلبه‌ای','تحریر ۸۰ گرم'],['پاکت ملخی طرح کلبه‌ای','گلاسه سبک'],
 ['پاکت ملخی قالب‌زنی دورگرد','تحریر ۸۰ گرم'],['پاکت ملخی قالب‌زنی دورگرد','گلاسه سبک'],
 ['پاکت A5 لبه‌زنی ساده','تحریر ۸۰ گرم'],['پاکت A5 لبه‌زنی ساده','گلاسه سبک'],
 ['پاکت A5 عمودی قالب‌زنی دورگرد','تحریر ۸۰ گرم'],['پاکت A5 عمودی قالب‌زنی دورگرد','گلاسه سبک'],
 ['پاکت A5 افقی قالب‌زنی دورگرد','تحریر ۸۰ گرم'],['پاکت A5 افقی قالب‌زنی دورگرد','گلاسه سبک'],
 ['پاکت A4 لبه‌زنی ساده','تحریر ۸۰ گرم'],['پاکت A4 لبه‌زنی ساده','گلاسه سبک'],
 ['پاکت A4 قالب‌زنی دورگرد','تحریر ۸۰ گرم'],['پاکت A4 قالب‌زنی دورگرد','گلاسه سبک'],
];
const envPrices = [53475000000,57500000,72450000,71300000,90850000,69000000,89700000,60950000,78200000,86825000,112700000,104629000,132756000,97156000,122986000,163300000,212750000,177100000,223675000];
for (let i=0;i<envModels.length;i++) {
  const [design,stock]=envModels[i];
  const suspicious = i===0;
  add('پاکت',`${design}، ${stock}`,'تیراژ پیش‌فرض ۱۰۰۰ عدد؛ ابعاد طبق مدل',1000,envPrices[i],suspicious?'قیمت نهایی سایت ۵۳٬۴۷۵٬۰۰۰٬۰۰۰ ریال است؛ رقم غیرعادی، نیازمند استعلام':calc,'در صفحه مشخص نشده',links.envelopes);
}

// Invoice products.
const invoiceModels = [
 ['فاکتور دو نسخه‌ای ۱۵×۲۱','هر دو برگ تحریر ۸۰ گرم چهاررنگ، ۱۰۰۰ شماره',65550000],
 ['فاکتور دو نسخه‌ای ۱۵×۲۱','هر دو برگ تحریر ۷۰ گرم چهاررنگ، ۱۰۰۰ شماره',62675000],
 ['فاکتور دو نسخه‌ای ۱۵×۲۱','برگ اول گلاسه سبک و برگ دوم تحریر ۸۰ گرم، ۱۰۰۰ شماره',74175000],
 ['فاکتور دو نسخه‌ای ۱۵×۲۱','هر دو برگ گلاسه سبک چهاررنگ، ۱۰۰۰ شماره',82800000],
 ['فاکتور دو نسخه‌ای ۱۷×۲۴','هر دو برگ تحریر ۸۰ گرم چهاررنگ، ۱۰۰۰ شماره',81075000],
 ['فاکتور دو نسخه‌ای ۱۷×۲۴','هر دو برگ تحریر ۷۰ گرم چهاررنگ، ۱۰۰۰ شماره',77280000],
 ['فاکتور دو نسخه‌ای ۲۱×۳۰','هر دو برگ تحریر ۷۰ گرم چهاررنگ، ۱۰۰۰ شماره',115000000],
 ['فاکتور دو نسخه‌ای ۲۱×۳۰','هر دو برگ تحریر ۸۰ گرم چهاررنگ، ۱۰۰۰ شماره',119025000],
 ['فاکتور کاربن‌لس چهاررنگ','دوبرگی، ابعاد نمونه ۲۰×۱۴، ۱۰۰۰ شماره',67620000],
];
for (const [design,stock,price] of invoiceModels) add('فاکتور',`${design}، ${stock}`,'ابعاد/گزینه طبق مدل، تیراژ ۱۰۰۰',1000,price,calc,'در صفحه مشخص نشده',links.invoices);

// Flyers and paper stocks, including quantities exposed in the navigation.
const paperModels = [
 ['گلاسه سبک','یکرو',35500000],['گلاسه سبک','دورو',46005000],
 ['تحریر ۷۰ گرم','یکرو',25357000],['تحریر ۸۰ گرم','یکرو',26806000],
 ['تحریر ۸۰ گرم','دورو',38398000],['تحریر ۱۰۰ گرم','یکرو',42383000],
 ['تحریر ۱۰۰ گرم','دورو',59408000],
];
for (const [stock,sides,price] of paperModels) {
  const url = stock.includes('تحریر')?links.paper:links.glossy;
  add('تراکت و چاپ روی کاغذ',`${stock}، ${sides}، ۱۰۰۰ عدد`,'A5، ۲۱×۱۵ سانتی‌متر',1000,price,calc,'طبق عنوان مدل',url);
}

// Additional stock options listed as print products.
add('چاپ اختصاصی/محصول کاغذی','ایندربرد ۲۳۰ گرم با سلفون براق','A4، ۲۱×۲۹٫۷ سانتی‌متر، تیراژ ۱۰۰۰',1000,147755000,calc,'در صفحه مشخص نشده',root+'product/MTQ1MTcy=/%D8%A7%DB%8C%D9%86%D8%AF%D8%B1%D8%A8%D8%B1%D8%AF-230-%DA%AF%D8%B1%D9%85--%D8%A8%D8%A7-%D8%B3%D9%84%D9%81%D9%88%D9%86-%D8%A8%D8%B1%D8%A7%D9%82');
for (const model of ['گلاسه ۳۰۰ گرم براق','گلاسه ۳۰۰ گرم مات','گلاسه ۳۰۰ گرم بدون روکش']) {
  add('چاپ اختصاصی/محصول کاغذی',model,'A4، تیراژ ۱۰۰۰، یکرو',1000,null,dynamic,'در صفحه مشخص نشده',links.glossy);
}

// Other advertised services/products that do not have a public numeric price.
for (const [cat,model,config,src] of [
 ['چاپ اختصاصی','چاپ اختصاصی','ابعاد، جنس و تیراژ وابسته به سفارش',links.special],
 ['بروشور','بروشور چندلتی','ابعاد، تعداد لت/صفحه، جنس و تیراژ باید مشخص شود',root+'category/NTEzMjk%3D/%D8%A8%D8%B1%D9%88%D8%B4%D9%88%D8%B1-%D9%88-%D8%AA%D8%B1%D8%A7%DA%A9%D8%AA'],
 ['چاپ تک‌رنگ','کپی/پرینت تک‌رنگ','سایز و تعداد برگ باید مشخص شود',root],
 ['تقویم','تقویم دیواری ۱۴۰۵','مدل و تیراژ باید انتخاب شود',root],
 ['تقویم','تقویم رومیزی اختصاصی','مدل و تیراژ باید انتخاب شود',root+'product/MjI5MTgw=/%D8%AA%D9%82%D9%88%DB%8C%D9%85-%D8%B1%D9%88%D9%85%DB%8C%D8%B2%DB%8C-%D8%A7%D8%AE%D8%AA%D8%B5%D8%A7%D8%B5%DB%8C'],
 ['هدایای تبلیغاتی','ساعت، لیوان، خودکار، جاسوئیچی و موارد مشابه','مدل/تعداد/چاپ لوگو لازم است',root],
 ['خدمات لیزر','برش لیزری','جنس، ضخامت، طول برش و فایل طرح لازم است',root],
 ['خدمات لیزر','حکاکی لیزری','جنس، سطح و فایل طرح لازم است',root],
 ['بسته‌بندی','طراحی و چاپ بسته‌بندی','ابعاد، جنس، تیراژ و قالب لازم است',links.special],
 ['قالب','قالب‌های آماده','قیمت عمومی در صفحه قالب‌ها درج نشده',root+'p/Mzk0Mw%3D%3D/%D9%82%D8%A7%D9%84%D8%A8-%D9%87%D8%A7'],
 ['پاکت و بسته‌بندی','ساک دستی کاغذی','ابعاد، جنس، گرماژ و تیراژ باید مشخص شود',links.envelopes],
 ['پاکت و بسته‌بندی','پاکت زعفران','ابعاد، جنس، چاپ و تیراژ باید مشخص شود',links.envelopes],
 ['دفتر و سررسید','دفترچه / دفتر یادداشت','قطع، تعداد برگ، نوع جلد و تیراژ باید مشخص شود',root],
 ['دفتر و سررسید','سررسید','قطع، نوع جلد، صحافی، سال و تیراژ باید مشخص شود',root],
]) add(cat,model,config,null,null,quote,'استعلام از چاپخانه',src);

const wb = Workbook.create();
const ws = wb.worksheets.add('فهرست کامل');
ws.showGridLines = false;
ws.getRange('A1:I1').values = [['فهرست محصولات و خدمات چاپ کیارنگ','','','','','','','','']];
ws.getRange('A2:I2').values = [['تاریخ بررسی: ۱۴۰۵/۰۸/۰۶. مبالغ سایت به ریال‌اند. تومان = ریال ÷ ۱۰. فقط سلول‌های دارای مبلغ عددی در فرم زنده محاسبه و خوانده شده‌اند. قیمت‌های دیگر با عنوان وضعیت مشخص شده‌اند؛ عدد خام ۰/۲۹ ریالی فرم محاسبه‌نشده به‌عنوان قیمت تلقی نشده است.','','','','','','','','']];
ws.getRange('A4:I4').values = [['دسته','مدل / جنس / نوع چاپ','مبنای نمونه برای قیمت','تیراژ','قیمت سایت (ریال)','حدود قیمت (تومان)','وضعیت قیمت','زمان تحویل اعلامی','صفحه منبع']];
const body = rows.map((r,i)=>{const rowNum=5+i; return [...r.slice(0,5), r[4]===null?'':`=IF(E${rowNum}="","",E${rowNum}/10)`,r[6],r[7],r[8]];});
ws.getRange(`A5:I${4+rows.length}`).values = body;
ws.getRange(`F5:F${4+rows.length}`).formulas = rows.map((r,i)=>[`=IF(E${5+i}="","",E${5+i}/10)`]);
ws.getRange(`D5:F${4+rows.length}`).format.numberFormat = '#,##0';
ws.getRange('A1:I1').format.font = {name:'Arial',size:15,bold:true,color:'#17365D'};
ws.getRange('A2:I2').format = {font:{name:'Arial',size:10,italic:true,color:'#555555'},wrapText:true};
ws.getRange('A4:I4').format = {fill:'#1F4E78',font:{name:'Arial',size:10,bold:true,color:'#FFFFFF'},wrapText:true,horizontalAlignment:'center',verticalAlignment:'center'};
ws.getRange(`A5:I${4+rows.length}`).format.font = {name:'Arial',size:10,color:'#202020'};
ws.getRange(`A5:I${4+rows.length}`).format.verticalAlignment = 'center';
ws.getRange(`A5:I${4+rows.length}`).format.wrapText = true;
ws.getRange(`A4:I${4+rows.length}`).format.borders = {insideHorizontal:{style:'thin',color:'#D9E2F3'},bottom:{style:'thin',color:'#D9E2F3'}};
const table = ws.tables.add(`A4:I${4+rows.length}`,true,'KiarangCatalog');
table.style = 'TableStyleMedium2';
ws.getRange('A:A').format.columnWidth = 22;
ws.getRange('B:B').format.columnWidth = 40;
ws.getRange('C:C').format.columnWidth = 36;
ws.getRange('D:D').format.columnWidth = 12;
ws.getRange('E:F').format.columnWidth = 19;
ws.getRange('G:G').format.columnWidth = 36;
ws.getRange('H:H').format.columnWidth = 18;
ws.getRange('I:I').format.columnWidth = 62;
ws.getRange('A1:I1').format.rowHeight = 28;
ws.getRange('A2:I2').format.rowHeight = 36;
ws.getRange('A4:I4').format.rowHeight = 34;
ws.getRange(`A5:I${4+rows.length}`).format.rowHeight = 31;
ws.freezePanes.freezeRows(4);
wb.recalculate();
const preview = await wb.render({sheetName:'فهرست کامل',range:'A1:I18',scale:1,format:'png'});
await fs.writeFile(`${outDir}/preview.png`,new Uint8Array(await preview.arrayBuffer()));
const check = await wb.inspect({kind:'table',sheetId:'فهرست کامل',range:'A1:I18',include:'values,formulas',tableMaxRows:18,tableMaxCols:9,maxChars:5000});
console.log(check.ndjson);
const file = await SpreadsheetFile.exportXlsx(wb);
await file.save(`${outDir}/kiarang_complete_catalog_updated.xlsx`);
