(() => {
  const { $, Store, toast } = window.Noor;
  const API='https://api.alquran.cloud/v1';
  let surahs=[], current=null;
  const reciters = { 'ar.alafasy':'مشاري العفاسي','ar.abdulbasitmurattal':'عبد الباسط عبد الصمد – مرتل','ar.husary':'محمود خليل الحصري','ar.minshawi':'محمد صديق المنشاوي','ar.mahermuaiqly':'ماهر المعيقلي','ar.saoodshuraym':'سعود الشريم','ar.abdurrahmaansudais':'عبد الرحمن السديس' };
  const safeText = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  async function getJSON(url){const r=await fetch(url);if(!r.ok)throw new Error('فشل الاتصال بمصدر القرآن');const j=await r.json();if(j.code!==200)throw new Error(j.status||'تعذر تحميل البيانات');return j.data;}
  async function loadSurahList(){
    const select=$('surahSelect');
    try{
      surahs=Store.get('surah-list',[]);
      if(!surahs.length){surahs=await getJSON(API+'/surah');Store.set('surah-list',surahs);}
      select.innerHTML=surahs.map(s=>`<option value="${s.number}">${s.number}. ${safeText(s.name)} — ${safeText(s.englishName)}</option>`).join('');
      const saved=Store.get('last-surah',1);select.value=String(saved);await loadSurah(Number(select.value));
    }catch(e){$('quranStatus').textContent='تعذر الاتصال';select.innerHTML='<option value="">تعذر تحميل قائمة السور</option>';toast(e.message+'؛ تحقق من اتصال الإنترنت.');}
  }
  async function loadSurah(number){
    if(!number)return;
    $('ayahList').innerHTML='<div class="empty-state">جارٍ تحميل السورة…</div>';
    try{
      const data=await getJSON(`${API}/surah/${number}/quran-uthmani`);
      current=data;Store.set('surah:'+number,data);Store.set('last-surah',number);
      renderAyahs(data.ayahs);$('surahName').textContent=data.name;$('surahInfo').textContent=`${data.numberOfAyahs} آية · ${data.revelationType==='Meccan'?'مكية':'مدنية'}`;$('quranStatus').textContent='تم تحميل النص';
      $('audioTitle').textContent=data.name;$('audioSubtitle').textContent='اختر القارئ واضغط تشغيل';
    }catch(e){
      const cached=Store.get('surah:'+number);
      if(cached){current=cached;renderAyahs(cached.ayahs);$('surahName').textContent=cached.name;$('surahInfo').textContent='نسخة محفوظة على الجهاز';$('quranStatus').textContent='دون اتصال';}
      else{$('ayahList').innerHTML='<div class="empty-state">لم تتوفر السورة على الجهاز. اتصل بالإنترنت لتحميلها أول مرة.</div>';toast(e.message);}
    }
  }
  function renderAyahs(ayahs){
    $('ayahList').innerHTML=ayahs.map(a=>`<div class="ayah" data-ayah="${a.numberInSurah}">${safeText(a.text)} <span class="ayah-number">${a.numberInSurah}</span></div>`).join('');
    $('ayahList').scrollTop=0;
  }
  $('surahSelect').addEventListener('change',e=>loadSurah(Number(e.target.value)));
  $('quranSearch').addEventListener('input',e=>{
    if(!current)return;const q=e.target.value.trim();
    if(!q){renderAyahs(current.ayahs);return;}
    const matches=current.ayahs.filter(a=>a.text.includes(q));
    $('ayahList').innerHTML=matches.length?matches.map(a=>`<div class="ayah">${safeText(a.text)} <span class="ayah-number">${a.numberInSurah}</span></div>`).join(''):'<div class="empty-state">لا توجد نتائج في السورة الحالية.</div>';
  });
  $('reciterSelect').addEventListener('change',()=>{if(current)playSurah();});
  function playSurah(){
    if(!current)return;
    const edition=$('reciterSelect').value;
    $('audioTitle').textContent=current.name;$('audioSubtitle').textContent=reciters[edition]||'القارئ المختار';
    // Endpoint provides the selected recitation edition when available.
    getJSON(`${API}/surah/${current.number}/${edition}`).then(data=>{
      const first=data.ayahs?.[0]?.audio;
      if(!first)throw new Error('لا يتوفر رابط صوتي لهذه السورة بهذا الإصدار');
      $('quranAudio').src=first;$('quranAudio').play().catch(()=>toast('اضغط تشغيل من مشغل الصوت للسماح بالتشغيل.'));
    }).catch(e=>toast(e.message));
  }
  $('quranAudio').addEventListener('ended',()=>{});
  $('saveBookmark').addEventListener('click',()=>{if(!current){toast('اختر سورة أولًا');return;}const ayah=1;Store.set('bookmark',{surah:current.number,ayah});toast('تم حفظ موضع القراءة');});
  $('resumeBookmark').addEventListener('click',async()=>{const b=Store.get('bookmark');if(!b){toast('لا يوجد موضع محفوظ');return;}$('surahSelect').value=String(b.surah);await loadSurah(b.surah);toast('تم فتح آخر سورة محفوظة');});
  $('downloadSurah').addEventListener('click',()=>{if(!current){toast('اختر سورة أولًا');return;}Store.set('surah:'+current.number,current);toast('تم حفظ نص السورة على هذا الجهاز');});
  $('audioTitle').addEventListener('click',playSurah);
  window.NoorQuran={loadSurah,playSurah};
  loadSurahList();
})();