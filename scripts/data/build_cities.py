"""Construit assets/data/cities.json.
Usage : python3 scripts/data/build_cities.py /tmp/all.json assets/data/cities.json
(/tmp/all.json vient de decode_cities.js)."""
import json, sys
src=json.load(open(sys.argv[1]))
TZ={'TN':'Africa/Tunis','FR':'Europe/Paris','DZ':'Africa/Algiers','MA':'Africa/Casablanca','LY':'Africa/Tripoli','EG':'Africa/Cairo',
    'BE':'Europe/Brussels','CH':'Europe/Zurich','DE':'Europe/Berlin','IT':'Europe/Rome','NL':'Europe/Amsterdam','GB':'Europe/London',
    'ES':'Europe/Madrid','LU':'Europe/Luxembourg','SA':'Asia/Riyadh','AE':'Asia/Dubai','QA':'Asia/Qatar','TR':'Europe/Istanbul'}
MINPOP={'TN':1000,'FR':15000}
# Noms GeoNames translittérés -> nom courant en Tunisie
RENAME={'Al Marsá':'La Marsa','Ar Rudayyif':'Redeyef','Dar Chabanne':'Dar Chaabane','Djebeniana':'Jebeniana','Djemmal':'Jemmal',
'Maktar':'Makthar','Mennzel Bou Zelfa':'Menzel Bou Zelfa','Seïada':'Sayada','Al Matlīn':'El Metline','Rafrāf':'Rafraf','Zahānah':'Zahana',
'Tamaghzah':'Tamerza','Harqalah':'Hergla','Banbalah':'Bembla','As Sars':'Es Sers','As Sanad':'Sned','Tabursuq':'Téboursouk',
'Wadi Maliz':'Oued Meliz','Houmt El Souk':'Houmt Souk (Djerba)','Midoun':'Midoun (Djerba)','El Kef':'Le Kef'}
AR={'Tunis':'تونس','Ariana':'أريانة','Ben Arous':'بن عروس','Manouba':'منوبة','Nabeul':'نابل','Zaghouan':'زغوان','Bizerte':'بنزرت','Béja':'باجة',
'Jendouba':'جندوبة','El Kef':'الكاف','Siliana':'سليانة','Sousse':'سوسة','Monastir':'المنستير','Mahdia':'المهدية','Sfax':'صفاقس','Kairouan':'القيروان',
'Kasserine':'القصرين','Sidi Bouzid':'سيدي بوزيد','Gabès':'قابس','Medenine':'مدنين','Tataouine':'تطاوين','Gafsa':'قفصة','Tozeur':'توزر','Kebili':'قبلي',
'Houmt Souk (Djerba)':'حومة السوق (جربة)','Midoun (Djerba)':'ميدون (جربة)','Le Kef':'الكاف','Sahline':'الساحلين','El Metline':'المطلين','Rafraf':'رفراف','Hergla':'هرقلة','Téboursouk':'تبرسق','Makthar':'مكثر','Sayada':'صيادة','Sidi Bou Ali':'سيدي بوعلي','Port el Kantaoui':'القنطاوي','Matmata':'مطماطة','Remada':'رمادة','Sejenane':'سجنان','El Haouaria':'الهوارية','Ksibet el Mediouni':'قصيبة المديوني','Lemta':'لمطة','Bembla':'بنبلة','Ouardenine':'الوردانين','Zouila':'زويلة','Skanes':'سقانص','Erriadh':'الرياض','Degache':'دقاش','Tamerza':'تمغزة','Mezzouna':'المزونة','Haffouz':'حفوز','Sbiba':'سبيبة','Fernana':'فرنانة','Sakiet Sidi Youssef':'ساقية سيدي يوسف','Galaat el Andeless':'قلعة الأندلس','Er Regueb':'الرقاب','Jemna':'جمنة','El Ksour':'القصور','Beni Khalled':'بني خلاد','Zarzis':'جرجيس','Hammamet':'الحمامات','La Marsa':'المرسى','Ben Gardane':'بن قردان','Msaken':'مساكن','Kélibia':'قليبية','La Mohammedia':'المحمدية','El Alia':'العالية','Sbikha':'السبيخة','Chorbane':'شربان','Jilma':'جلمة','Rhar el Melah':'غار الملح','Bir Ali Ben Khalifa':'بئر علي بن خليفة','Beni Kheddache':'بني خداش','Korbous':'قربص','Salakta':'سلقطة','Goubellat':'قبلاط','Sidi el Hani':'سيدي الهاني','Kesra':'كسرى','Chebika':'الشبيكة','Sidi Alouane':'سيدي علوان','Menzel Kamel':'منزل كامل','El Maamoura':'المعمورة','Takelsa':'تاكلسة','Melloulèche':'ملولش','Bir el Hafey':'بئر الحفي','Rohia':'الروحية','Menzel Salem':'منزل سالم','Gafour':'قعفور','Menzel Heurr':'منزل حر','Zahana':'زهانة','El Golaa':'القلعة','Sidi Ben Nour':'سيدي بنور',
'Menzel Bourguiba':'منزل بورقيبة','Hammam-Lif':'حمام الأنف','Ksar Hellal':'قصر هلال','Moknine':'المكنين','Metlaoui':'المتلوي','El Jem':'الجم','Douz':'دوز',
'Nefta':'نفطة','Tabarka':'طبرقة','Korba':'قربة','Dar Chaabane':'دار شعبان','Le Bardo':'باردو','La Goulette':'حلق الوادي','Carthage':'قرطاج',
'Sidi Bou Saïd':'سيدي بوسعيد','Djebeniana':'جبنيانة','Menzel Bou Zelfa':'منزل بوزلفة','Redeyef':'الرديف','La Marsa':'المرسى','Dar Chaabane':'دار شعبان','Jemmal':'جمال','Mateur':'ماطر','Jemmal':'جمال','Akouda':'أكودة','Hammam Sousse':'حمام سوسة','Ras Jebel':'رأس الجبل','Grombalia':'قرمبالية',
'Soliman':'سليمان','Menzel Temime':'منزل تميم','Sbeitla':'سبيطلة','Feriana':'فريانة','Redeyef':'الرديف','Ksour Essaf':'قصور الساف','Chebba':'الشابة',
'Skhira':'الصخيرة','El Hamma':'الحامة','Midoun':'ميدون','Ajim':'أجيم','Mornag':'المرناق','Radès':'رادس','Ezzahra':'الزهراء','Mégrine':'مقرين',
'Tebourba':'طبربة','Menzel Jemil':'منزل جميل','Bou Salem':'بوسالم','Ghardimaou':'غار الدماء','Le Krib':'الكريب','Makthar':'مكثر','Dahmani':'الدهماني',
'Thala':'تالة','Kalaat Sinane':'قلعة سنان','Teboulba':'طبلبة','Sayada':'الساحلين','Bekalta':'البقالطة','Jebeniana':'جبنيانة','Mahres':'المحرس',
'Agareb':'عقارب','Mareth':'مارث','Metouia':'المطوية','Kalaa Kebira':'القلعة الكبرى','Hajeb el Ayoun':'حاجب العيون','Nasrallah':'نصر الله',
'Menzel Bou Zelfa':'منزل بوزلفة','Beni Khiar':'بني خيار','Bou Arada':'بوعرادة','Testour':'تستور','Medjez el Bab':'مجاز الباب','Nefza':'نفزة',
'Oued Lill':'وادي الليل','Ariana City':'أريانة','Tajerouine':'تاجروين','El Fahs':'الفحص','Zaouiet Kontech':'زاوية قنطش','Kasserine City':'القصرين'}
# Altitude DEM (open-meteo) des chefs-lieux, utilisée pour le préréglage TUNISIA (voir tests-engine/v2/fit2.py).
# Kairouan, Sidi Bouzid et Mahdia : 0, comme dans l'ajustement sur meteo.tn.
ELEV={'Le Kef':750,'Tunis':12,'Zaghouan':209,'Siliana':428,'Mahdia':0,'Gabès':8,'Sousse':13,'Ben Arous':6,'Nabeul':11,'Tataouine':236,'Tozeur':40,
'Medenine':89,'Jendouba':145,'Sidi Bouzid':0,'Béja':209,'Kairouan':0,'Ariana':6,'Sfax':4,'Manouba':41,'Bizerte':9,'Kasserine':674,'El Kef':750,
'Monastir':13,'Gafsa':299}
out=[]; seen_ar=set()
for c in src:
    cc=c['country']
    if cc not in TZ: continue
    if cc=='ES' and c['lat']<36: continue  # Canaries : autre fuseau
    if c['pop']<MINPOP.get(cc,50000): continue
    if not c['fc'].startswith('PPL'): continue
    if cc=='TN': c['name']=RENAME.get(c['name'],c['name'])
    ar=AR.get(c['name'],'') if cc=='TN' else ''
    if ar: seen_ar.add(c['name'])
    out.append([c['id'],c['name'],ar,cc,round(c['lat'],4),round(c['lng'],4),ELEV.get(c['name'],0) if cc=='TN' else 0,c['pop']])
out.sort(key=lambda r:-r[7])
missing=[k for k in AR if k not in seen_ar]
print('cities',len(out),'missing ar:',missing,file=sys.stderr)
from collections import Counter; print(Counter(r[3] for r in out),file=sys.stderr)
json.dump({'source':'GeoNames (CC BY 4.0) via all-the-cities, population >= 1000 (TN), 15000 (FR), 50000 (autres)','tz':TZ,
           'fields':['id','name','nameAr','country','lat','lng','elevation','population'],'cities':out},open(sys.argv[2],'w'),ensure_ascii=False,separators=(',',':'))
