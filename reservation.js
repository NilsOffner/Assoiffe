(function(){
  const $=id=>document.getElementById(id);

  const CITIES={
    paris:{
      name:'Paris',
      start:'2026-07-27', end:'2026-08-16',
      address:'48 Quai de Valmy, 75010 Paris',
      hours:'Tous les jours · 11h – minuit',
      open:11, close:24
    },
    lyon:{
      name:'Lyon',
      start:'2026-08-24', end:'2026-09-13',
      address:'14 Quai Victor Augagneur, 69003 Lyon',
      hours:'Tous les jours · 11h – minuit',
      open:11, close:24
    },
    strasbourg:{
      name:'Strasbourg',
      start:'2026-09-21', end:'2026-10-11',
      address:'1 A Rue Thiergarten, 67000 Strasbourg',
      hours:'Tous les jours · 11h – minuit',
      open:11, close:24
    }
  };

  const cdCity=$('cdCity'), cdAddress=$('cdAddress'), cdHours=$('cdHours');
  const fDate=$('fDate'), fTime=$('fTime');
  const cityCards=[...document.querySelectorAll('.city-card')];
  const mapPins=[...document.querySelectorAll('.map-pin')];
  let currentCity='paris';

  function fillTimeOptions(city){
    const c=CITIES[city];
    fTime.innerHTML='';
    for(let h=c.open; h<c.close; h++){
      const label=String(h).padStart(2,'0')+'h00';
      fTime.appendChild(new Option(label,label));
    }
  }

  function selectCity(key){
    if(!CITIES[key]) return;
    currentCity=key;
    const c=CITIES[key];

    cdCity.textContent=c.name;
    cdAddress.textContent=c.address;
    cdHours.textContent=c.hours;

    fDate.min=c.start; fDate.max=c.end; fDate.value=c.start;
    fillTimeOptions(key);

    cityCards.forEach(card=>card.classList.toggle('active',card.dataset.city===key));
    mapPins.forEach(pin=>pin.classList.toggle('active',pin.dataset.city===key));
  }

  cityCards.forEach(card=>{
    card.addEventListener('click',()=>{
      selectCity(card.dataset.city);
      $('resaFormSection').scrollIntoView({behavior:'smooth',block:'start'});
    });
  });
  mapPins.forEach(pin=>{
    pin.addEventListener('click',()=>selectCity(pin.dataset.city));
    pin.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); selectCity(pin.dataset.city); } });
  });

  selectCity('paris');

  // Stepper nombre de personnes
  const stepValue=$('stepValue'); let people=2;
  const PEOPLE_MIN=1, PEOPLE_MAX=12;
  function syncStepper(){ stepValue.textContent=people; }
  $('stepMinus').addEventListener('click',()=>{ people=Math.max(PEOPLE_MIN,people-1); syncStepper(); });
  $('stepPlus').addEventListener('click',()=>{ people=Math.min(PEOPLE_MAX,people+1); syncStepper(); });

  // Soumission (démo front, pas de backend branché pour l'instant)
  const form=$('resaForm'), confirm=$('resaConfirm'), confirmText=$('confirmText');
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const c=CITIES[currentCity];
    const dateObj=new Date(fDate.value+'T00:00:00');
    const dateLabel=dateObj.toLocaleDateString('fr-FR',{day:'2-digit',month:'long',year:'numeric'});
    const name=$('fName').value.trim();
    confirmText.textContent=`${name||'Toi'}, ${people} personne${people>1?'s':''} à ${c.name} le ${dateLabel} à ${fTime.value}. Un mail de confirmation arrive à ${$('fEmail').value}.`;
    form.classList.add('hidden');
    confirm.classList.add('show');
  });
})();
