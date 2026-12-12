(() => {
 const {$,Store,toast}=window.Noor;
 const names={Fajr:'الفجر',Sunrise:'الشروق',Dhuhr:'الظهر',Asr:'العصر',Maghrib:'المغرب',Isha:'العشاء'};
 const order=['Fajr','Dhuhr','Asr','Maghrib','Isha'];
 async function load(){
  const city=$('cityInput').value.trim();if(!city){toast('اكتب اسم المدينة');return;}
  Store.set('city',city);$('settingsCity').value=city;$('prayerTimes').innerHTML='<div class="empty-state">جارٍ تحميل المواقيت…</div>';
  try{
   const url=`https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=Egypt&method=5`;
   const r=await fetch(url);if(!r.ok)throw new Error('تعذر جلب المواقيت');const j=await r.json();if(j.code!==200)throw new Error('لم يتم العثور على مواقيت لهذه المدينة');
   const timings=j.data.timings;
   $('prayerTimes').innerHTML=order.map(k=>`<div class="prayer-time"><span>${names[k]}</span><strong>${timings[k]}</strong></div>`).join('');
   const now=new Date();const current=order.map(k=>({key:k,time:timings[k]})).find(x=>{const [h,m]=x.time.split(':').map(Number);const d=new Date();d.setHours(h,m,0,0);return d>now;});
   const next=current||{key:'Fajr',time:timings.Fajr};
   $('nextPrayerName').textContent=names[next.key];$('nextPrayerTime').textContent=next.time;
   $('prayerCountdown').textContent='تم تحديث المواقيت';
   toast('تم تحديث مواقيت الصلاة');
  }catch(e){$('prayerTimes').innerHTML='<div class="empty-state">تعذر تحميل المواقيت. تحقق من اسم المدينة والاتصال بالإنترنت.</div>';toast(e.message);}
 }
 $('loadPrayer').addEventListener('click',load);
 $('findQibla').addEventListener('click',()=>{
  if(!navigator.geolocation){toast('تحديد الموقع غير مدعوم');return;}
  $('qiblaResult').textContent='جارٍ تحديد الموقع…';
  navigator.geolocation.getCurrentPosition(pos=>{
   const lat=pos.coords.latitude,lon=pos.coords.longitude;
   const kaabaLat=21.4225*Math.PI/180,kaabaLon=39.8262*Math.PI/180;
   const p1=lat*Math.PI/180,p2=kaabaLat,dl=(kaabaLon-lon*Math.PI/180);
   const y=Math.sin(dl),x=Math.cos(p1)*Math.tan(p2)-Math.sin(p1)*Math.cos(dl);
   const bearing=(Math.atan2(y,x)*180/Math.PI+360)%360;
   $('qiblaResult').textContent=`اتجاه القبلة: ${bearing.toFixed(1)}° من الشمال`;
   $('qiblaCompass').querySelector('.compass-needle').style.transform=`rotate(${bearing}deg)`;
  },()=>{$('qiblaResult').textContent='تعذر تحديد الموقع. اسمح للمتصفح بالوصول إلى موقعك.';},{enableHighAccuracy:true,timeout:12000});
 });
 $('cityInput').value=Store.get('city','المنصورة');
})();