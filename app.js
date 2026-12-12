(() => {
  const $ = id => document.getElementById(id);
  const Store = {
    get(key, fallback=null) { try { const raw=localStorage.getItem('noor:'+key); return raw===null?fallback:JSON.parse(raw); } catch { return fallback; } },
    set(key,value) { try { localStorage.setItem('noor:'+key,JSON.stringify(value)); return true; } catch { return false; } },
    removeAll() { Object.keys(localStorage).filter(k=>k.startsWith('noor:')).forEach(k=>localStorage.removeItem(k)); }
  };
  window.Noor = { $, Store, toast(message) { const el=$('toast'); if(!el)return; el.textContent=message; el.classList.add('show'); clearTimeout(window.__noorToast); window.__noorToast=setTimeout(()=>el.classList.remove('show'),2600); } };
  const setTheme = theme => { document.body.classList.toggle('light',theme==='light'); Store.set('theme',theme); };
  setTheme(Store.get('theme','dark'));
  $('themeToggle')?.addEventListener('click',()=>setTheme(document.body.classList.contains('light')?'dark':'light'));
  $('settingsTheme')?.addEventListener('click',()=>{setTheme(document.body.classList.contains('light')?'dark':'light');Noor.toast('تم تغيير المظهر');});
  $('todayDate').textContent = new Intl.DateTimeFormat('ar-EG',{weekday:'long',year:'numeric',month:'long',day:'numeric'}).format(new Date());
  const online = () => { $('networkStatus').textContent=navigator.onLine?'متصل بالإنترنت':'دون اتصال'; $('networkStatus').classList.toggle('offline',!navigator.onLine); };
  window.addEventListener('online',online); window.addEventListener('offline',online); online();
  document.querySelectorAll('[data-go]').forEach(btn=>btn.addEventListener('click',()=>location.hash=btn.dataset.go));
  $('menuToggle')?.addEventListener('click',()=>document.querySelector('.bottom-nav').classList.toggle('nav-open'));
  $('enableNotifications')?.addEventListener('click',async()=>{if(!('Notification'in window)){Noor.toast('متصفحك لا يدعم التنبيهات');return;}const p=await Notification.requestPermission();$('settingsMessage').textContent=p==='granted'?'تم السماح بالتنبيهات.':'لم يتم السماح بالتنبيهات.';});
  const city=Store.get('city','المنصورة'); $('cityInput').value=city; $('settingsCity').value=city;
  $('settingsCity').addEventListener('change',()=>{$('cityInput').value=$('settingsCity').value;Store.set('city',$('settingsCity').value);});
  $('clearData')?.addEventListener('click',()=>{if(confirm('هل تريد حذف إعداداتك والعدادات المحفوظة على هذا الجهاز؟')){Store.removeAll();location.reload();}});
  if('serviceWorker'in navigator && /^https?:$/.test(location.protocol)) window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(()=>Noor.toast('تعذر تفعيل التخزين دون اتصال')));
  window.Noor.Store=Store;
})();