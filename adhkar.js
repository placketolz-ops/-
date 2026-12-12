(() => {
 const {$,Store,toast}=window.Noor;
 const data={
  morning:[['أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ','ذكر الصباح'],['اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا','ذكر الصباح'],['سُبْحَانَ اللَّهِ وَبِحَمْدِهِ','يُكرر وفق الوارد في مصدر الذكر']],
  evening:[['أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ','ذكر المساء'],['اللَّهُمَّ بِكَ أَمْسَيْنَا وَبِكَ أَصْبَحْنَا','ذكر المساء'],['أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ','استغفار']],
  after:[['أَسْتَغْفِرُ اللَّهَ','بعد الصلاة'],['اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ','بعد الصلاة'],['سُبْحَانَ اللَّهِ','تسبيح']],
  sleep:[['بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا','ذكر النوم'],['آية الكرسي','سورة البقرة، الآية 255']],
  general:[['لَا إِلَهَ إِلَّا اللَّهُ','ذكر عام'],['الْحَمْدُ لِلَّهِ','ذكر عام'],['اللَّهُ أَكْبَرُ','ذكر عام']]
 };
 const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function render(){const list=data[$('dhikrCategory').value]||[];$('dhikrList').innerHTML=list.map((x,i)=>`<article class="dhikr-item"><p>${safe(x[0])}</p><small>${safe(x[1])}</small><button class="link-button" data-copy="${i}">نسخ الذكر</button></article>`).join('');$('dhikrList').querySelectorAll('[data-copy]').forEach((b,i)=>b.addEventListener('click',()=>navigator.clipboard?.writeText(list[i][0]).then(()=>toast('تم نسخ الذكر')).catch(()=>toast('تعذر النسخ'))));}
 $('dhikrCategory').addEventListener('change',render);render();
 let count=Store.get('tasbeeh-count',0)||0;let current=Store.get('tasbeeh-current','سُبْحَانَ اللَّهِ');let customs=Store.get('custom-dhikr',[]);
 const fmt=n=>new Intl.NumberFormat('ar-EG').format(n);
 function update(){$('tasbeehCount').textContent=fmt(count);$('currentDhikr').textContent=current;}
 function renderCustom(){$('customDhikrList').innerHTML=customs.map((v,i)=>`<button class="custom-chip" data-custom="${i}">${safe(v)}</button>`).join('');$('customDhikrList').querySelectorAll('[data-custom]').forEach(b=>b.addEventListener('click',()=>{current=customs[Number(b.dataset.custom)];Store.set('tasbeeh-current',current);update();}));}
 $('tasbeehButton').addEventListener('click',()=>{count++;Store.set('tasbeeh-count',count);update();});
 $('resetTasbeeh').addEventListener('click',()=>{count=0;Store.set('tasbeeh-count',0);update();});
 $('changeDhikr').addEventListener('click',()=>{current='الْحَمْدُ لِلَّهِ';Store.set('tasbeeh-current',current);update();});
 $('addCustomDhikr').addEventListener('click',()=>{const v=$('customDhikrInput').value.trim();if(!v)return;if(!customs.includes(v)){customs.push(v);Store.set('custom-dhikr',customs);} $('customDhikrInput').value='';renderCustom();toast('تمت إضافة الذكر');});
 update();renderCustom();
})();