
/* MOODLY — Daily Mood Tracker
   LocalStorage multi-profile edition.
   Profiles are local to this browser and are not password-protected.
*/
"use strict";

const USERS_KEY = "moodly_users";
const ACTIVE_USER_KEY = "moodly_active_user";
const LEGACY_ENTRIES_KEY = "dailyMoodTracker_v2_entries";
const THEME_KEY = "dailyMoodTracker_theme";

let users = [];
let activeUser = null;
let allEntries = [];
let selectedMood = null;
let selectedIntensity = 2;
let activeCategory = "Positive";
let moodSearchQuery = "";
let editingEntryId = null;
let toastTimer = null;

const moodLibrary = [
  {name:"Happy",emoji:"😊",category:"Positive"},
  {name:"Loved",emoji:"🥰",category:"Positive"},
  {name:"Grateful",emoji:"🙏",category:"Positive"},
  {name:"Peaceful",emoji:"😌",category:"Positive"},
  {name:"Excited",emoji:"🤩",category:"Positive"},
  {name:"Confident",emoji:"💪",category:"Positive"},
  {name:"Proud",emoji:"🌟",category:"Positive"},
  {name:"Joyful",emoji:"🥳",category:"Positive"},
  {name:"Hopeful",emoji:"🌈",category:"Positive"},
  {name:"Inspired",emoji:"✨",category:"Positive"},

  {name:"Sad",emoji:"😢",category:"Difficult"},
  {name:"Lonely",emoji:"🥺",category:"Difficult"},
  {name:"Disappointed",emoji:"😞",category:"Difficult"},
  {name:"Guilty",emoji:"😔",category:"Difficult"},
  {name:"Frustrated",emoji:"😣",category:"Difficult"},
  {name:"Worried",emoji:"😟",category:"Difficult"},
  {name:"Anxious",emoji:"😰",category:"Difficult"},
  {name:"Angry",emoji:"😤",category:"Difficult"},
  {name:"Jealous",emoji:"😒",category:"Difficult"},
  {name:"Heartbroken",emoji:"💔",category:"Difficult"},
  {name:"Overwhelmed",emoji:"😵‍💫",category:"Difficult"},

  {name:"Confused",emoji:"🤔",category:"Mental & Energy"},
  {name:"Numb",emoji:"😶",category:"Mental & Energy"},
  {name:"Tired",emoji:"🥱",category:"Mental & Energy"},
  {name:"Exhausted",emoji:"😴",category:"Mental & Energy"},
  {name:"Motivated",emoji:"🔥",category:"Mental & Energy"},
  {name:"Burnt out",emoji:"🫠",category:"Mental & Energy"},
  {name:"Relaxed",emoji:"🧘",category:"Mental & Energy"},
  {name:"Restless",emoji:"🌀",category:"Mental & Energy"},
  {name:"Focused",emoji:"🎯",category:"Mental & Energy"},
  {name:"Bored",emoji:"😑",category:"Mental & Energy"}
];

const categories = ["Positive","Difficult","Mental & Energy","Custom"];

const quranReminders = {
  gratitude:{
    intro:"When your heart is filled with gratitude...",
    arabic:"لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ",
    english:"If you are grateful, I will surely increase you in favor.",
    reference:"Surah Ibrahim · 14:7",
    translator:"Sahih International",
    reflection:"Take a moment to recognise the blessings already present in your life.",
    url:"https://quran.com/14/7"
  },
  hardship:{
    intro:"When life feels difficult...",
    arabic:"فَإِنَّ مَعَ الْعُسْرِ يُسْرًا",
    english:"For indeed, with hardship [will be] ease.",
    reference:"Surah Ash-Sharh · 94:5",
    translator:"Sahih International",
    reflection:"This verse offers a reminder of ease alongside hardship. Read the surrounding verses for the full context.",
    url:"https://quran.com/94/5"
  },
  patience:{
    intro:"When you need patience and strength...",
    arabic:"إِنَّ اللَّهَ مَعَ الصَّابِرِينَ",
    english:"Indeed, Allah is with those who are patient.",
    reference:"Surah Al-Baqarah · 2:153 (excerpt)",
    translator:"Sahih International",
    reflection:"Patience and prayer are important sources of strength for believers.",
    url:"https://quran.com/2/153"
  },
  anger:{
    intro:"When anger becomes difficult to manage...",
    arabic:"وَالْكَاظِمِينَ الْغَيْظَ وَالْعَافِينَ عَنِ النَّاسِ",
    english:"Those who restrain anger and pardon people.",
    reference:"Surah Ali 'Imran · 3:134 (excerpt)",
    translator:"Sahih International",
    reflection:"The verse praises those who control their anger and forgive others.",
    url:"https://quran.com/3/134"
  },
  hope:{
    intro:"When you feel you have made mistakes...",
    arabic:"لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ",
    english:"Do not despair of the mercy of Allah.",
    reference:"Surah Az-Zumar · 39:53 (excerpt)",
    translator:"Sahih International",
    reflection:"This verse speaks about Allah's vast mercy and the importance of never losing hope in it.",
    url:"https://quran.com/39/53"
  },
  trust:{
    intro:"When uncertainty makes you anxious...",
    arabic:"وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ",
    english:"And whoever relies upon Allah — then He is sufficient for him.",
    reference:"Surah At-Talaq · 65:3 (excerpt)",
    translator:"Sahih International",
    reflection:"Trust in Allah goes alongside taking responsible action.",
    url:"https://quran.com/65/3"
  },
  capacity:{
    intro:"When you feel overwhelmed...",
    arabic:"لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا",
    english:"Allah does not require of any soul more than what it can afford.",
    reference:"Surah Al-Baqarah · 2:286 (excerpt)",
    translator:"Dr. Mustafa Khattab · The Clear Quran",
    reflection:"This verse is part of a prayer asking Allah for pardon, forgiveness and mercy. Read the complete verse in context.",
    url:"https://quran.com/2/286"
  },
  comfort:{
    intro:"When you are seeking calm and reassurance...",
    arabic:"ٱلَّذِينَ ءَامَنُواْ وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ ٱللَّهِ ۗ أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ",
    english:"Those who believe and whose hearts find comfort in the remembrance of Allah. Surely in the remembrance of Allah do hearts find comfort.",
    reference:"Surah Ar-Ra'd · 13:28",
    translator:"Saheeh International",
    reflection:"This ayah speaks about the comfort found in remembering Allah. It is a reminder to turn to dhikr, not a promise that difficult feelings disappear instantly.",
    url:"https://quran.com/13/28"
  },
  grief:{
    intro:"When you are carrying sadness or grief...",
    arabic:"قَالَ إِنَّمَآ أَشْكُواْ بَثِّي وَحُزْنِيٓ إِلَى ٱللَّهِ وَأَعْلَمُ مِنَ ٱللَّهِ مَا لَا تَعْلَمُونَ",
    english:"He said, ‘I only complain of my suffering and my grief to Allah, and I know from Allah that which you do not know.’",
    reference:"Surah Yusuf · 12:86",
    translator:"Saheeh International",
    reflection:"These are the words of Prophet Ya'qub عليه السلام during deep grief. The ayah shows that grief can be expressed to Allah.",
    url:"https://quran.com/12/86"
  },
  supplication:{
    intro:"When you need to turn to Allah with a du'a...",
    arabic:"وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ ٱلدَّاعِ إِذَا دَعَانِ",
    english:"And when My servants ask you, [O Muhammad], concerning Me - indeed I am near. I respond to the invocation of the supplicant when he calls upon Me.",
    reference:"Surah Al-Baqarah · 2:186 (excerpt)",
    translator:"Sahih International",
    reflection:"This ayah reminds believers of Allah's nearness and encourages sincere supplication. Read the full ayah for its complete wording and context.",
    url:"https://quran.com/2/186"
  },
  encouragement:{
    intro:"When you need encouragement to keep going...",
    arabic:"وَلَا تَهِنُواْ وَلَا تَحْزَنُواْ وَأَنتُمُ ٱلْأَعْلَوْنَ إِن كُنتُم مُّؤْمِنِينَ",
    english:"So do not weaken and do not grieve, and you will be superior if you are [true] believers.",
    reference:"Surah Ali 'Imran · 3:139",
    translator:"Sahih International",
    reflection:"This ayah was revealed in the context of the events of Uhud. Take its encouragement with that context in mind; it is not a dismissal of personal sadness.",
    url:"https://quran.com/3/139"
  }
};

const moodReminderMap = {
  Happy:"gratitude",
  Loved:"gratitude",
  Grateful:"gratitude",
  Peaceful:"comfort",
  Excited:"gratitude",
  Confident:"encouragement",
  Proud:"gratitude",
  Joyful:"gratitude",
  Hopeful:"hope",
  Inspired:"encouragement",

  Sad:"grief",
  Lonely:"supplication",
  Disappointed:"hardship",
  Guilty:"hope",
  Frustrated:"patience",
  Worried:"supplication",
  Anxious:"supplication",
  Angry:"anger",
  Jealous:"patience",
  Heartbroken:"grief",
  Overwhelmed:"capacity",

  Confused:"supplication",
  Numb:"comfort",
  Tired:"capacity",
  Exhausted:"capacity",
  Motivated:"encouragement",
  "Burnt out":"capacity",
  Relaxed:"comfort",
  Restless:"comfort",
  Focused:"gratitude",
  Bored:"encouragement"
};

function $(id){
  return document.getElementById(id);
}

function escapeHTML(value){
  return String(value ?? "").replace(/[&<>"']/g,c=>({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  }[c]));
}

function localDateString(date=new Date()){
  const y=date.getFullYear();
  const m=String(date.getMonth()+1).padStart(2,"0");
  const d=String(date.getDate()).padStart(2,"0");
  return `${y}-${m}-${d}`;
}

function formatDate(value){
  const p=String(value).split("-").map(Number);

  if(p.length!==3||p.some(n=>!Number.isFinite(n))){
    return "Unknown date";
  }

  return new Date(p[0],p[1]-1,p[2]).toLocaleDateString("en-IN",{
    day:"numeric",
    month:"short",
    year:"numeric"
  });
}

function showToast(message){
  const el=$("toast");
  if(!el)return;

  el.textContent=message;
  el.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.classList.remove("show"),2600);
}

function userEntriesKey(id){
  return `moodly_entries_${id}`;
}

function createId(){
  return crypto?.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function safeRead(key,fallback){
  try{
    const value=JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  }catch{
    return fallback;
  }
}

function saveUsers(){
  localStorage.setItem(USERS_KEY,JSON.stringify(users));
}

function loadEntriesFor(id){
  const data=safeRead(userEntriesKey(id),[]);
  return Array.isArray(data)?data:[];
}

function persistEntries(){
  try{
    if(!activeUser)return false;

    localStorage.setItem(
      userEntriesKey(activeUser.id),
      JSON.stringify(allEntries)
    );

    return true;
  }catch(error){
    console.error(error);
    showToast("Storage is full. This entry could not be saved.");
    return false;
  }
}

function initializeProfiles(){
  users=safeRead(USERS_KEY,[]);

  if(!Array.isArray(users))users=[];

  let activeId=localStorage.getItem(ACTIVE_USER_KEY);

  if(!users.length){
    let name=prompt("Welcome to Moodly! What should we call you?")?.trim();

    if(!name)name="Guest";

    activeUser={
      id:createId(),
      name:name.slice(0,30)
    };

    users=[activeUser];
    saveUsers();

    const old=safeRead(LEGACY_ENTRIES_KEY,[]);

    if(Array.isArray(old)&&old.length){
      localStorage.setItem(
        userEntriesKey(activeUser.id),
        JSON.stringify(old)
      );
    }

    localStorage.setItem(ACTIVE_USER_KEY,activeUser.id);
  }else{
    activeUser=users.find(u=>u.id===activeId)||users[0];
    localStorage.setItem(ACTIVE_USER_KEY,activeUser.id);
  }

  allEntries=loadEntriesFor(activeUser.id);
  updateProfileDisplay();
}

function updateProfileDisplay(){
  if(!activeUser)return;

  $("profileName").textContent=activeUser.name;
  $("profileAvatar").textContent=activeUser.name.charAt(0).toUpperCase();
}

function createProfile(){
  const name=prompt("Enter a name for the new profile:")?.trim();

  if(!name)return;

  if(name.length>30){
    showToast("Please keep the name under 30 characters.");
    return;
  }

  if(users.some(u=>u.name.toLowerCase()===name.toLowerCase())){
    showToast("That profile name already exists.");
    return;
  }

  const user={id:createId(),name};

  users.push(user);
  saveUsers();
  switchUser(user.id);
}

function switchUser(id){
  const user=users.find(u=>u.id===id);

  if(!user)return;

  activeUser=user;
  localStorage.setItem(ACTIVE_USER_KEY,id);
  allEntries=loadEntriesFor(id);

  editingEntryId=null;

  resetMoodForm();
  updateProfileDisplay();
  refreshDashboard();
  renderJournal();
  renderHistory();
  renderAnalytics();
  showPage("dashboard");

  showToast(`Welcome, ${user.name}!`);
}

function openProfileSwitcher(){
  const lines=users.map((u,i)=>
    `${i+1}. ${u.name}${u.id===activeUser.id?" (current)":""}`
  ).join("\n");

  const answer=prompt(
    `MOODLY PROFILES\n\n${lines}\n\nType a profile number to switch.\nType N to create a profile.\nType D to delete a profile.`
  );

  if(!answer)return;

  const choice=answer.trim().toLowerCase();

  if(choice==="n"){
    createProfile();
    return;
  }

  if(choice==="d"){
    deleteProfile();
    return;
  }

  const index=Number(choice)-1;

  if(!Number.isInteger(index)||!users[index]){
    showToast("Invalid selection.");
    return;
  }

  switchUser(users[index].id);
}

function deleteProfile(){
  if(users.length<=1){
    showToast("At least one profile must remain.");
    return;
  }

  const list=users.map((u,i)=>`${i+1}. ${u.name}`).join("\n");
  const answer=prompt(`Choose the profile to delete:\n\n${list}`);

  if(!answer)return;

  const index=Number(answer)-1;
  const user=users[index];

  if(!Number.isInteger(index)||!user){
    showToast("Invalid selection.");
    return;
  }

  if(!confirm(`Permanently delete ${user.name} and all of their mood entries?`)){
    return;
  }

  localStorage.removeItem(userEntriesKey(user.id));
  users=users.filter(u=>u.id!==user.id);
  saveUsers();

  const next=users[0];

  switchUser(next.id);
  showToast("Profile deleted.");
}

function initializeDate(){
  $("entryDate").value=localDateString();
  $("entryDate").max=localDateString();

  $("currentDate").textContent=new Date().toLocaleDateString("en-IN",{
    weekday:"long",
    day:"numeric",
    month:"long",
    year:"numeric"
  });
}

function renderCategories(){
  $("moodCategories").innerHTML=categories
    .filter(c=>c!=="Custom"||moodLibrary.some(m=>m.category==="Custom"))
    .map(c=>`
      <button
        type="button"
        class="category-button ${activeCategory===c?"active":""}"
        data-category="${escapeHTML(c)}"
      >${escapeHTML(c)}</button>
    `).join("");
}

function renderMoods(){
  const filtered=moodLibrary.filter(m=>
    m.category===activeCategory&&
    m.name.toLowerCase().includes(moodSearchQuery.toLowerCase())
  );

  $("moodGrid").innerHTML=filtered.length
    ?filtered.map(m=>`
      <button
        type="button"
        class="mood-option ${selectedMood?.name===m.name?"selected":""}"
        data-mood="${escapeHTML(m.name)}"
        aria-pressed="${selectedMood?.name===m.name}"
      >
        <span class="mood-emoji">${escapeHTML(m.emoji)}</span>
        <span class="mood-name">${escapeHTML(m.name)}</span>
      </button>
    `).join("")
    :`
      <div class="empty-state">
        <span>⌕</span>
        <p>No moods found in this category.</p>
      </div>
    `;
}

function selectMood(mood){
  selectedMood=mood;

  $("selectedMoodMessage").textContent=
    `${mood.emoji} You're feeling ${mood.name}. Add more details below.`;

  $("customMood").value="";

  renderMoods();
  renderQuranReminder();
}

function addCustomMood(){
  const name=$("customMood").value.trim();

  if(!name){
    showToast("Enter a mood first.");
    return;
  }

  if(name.length>40){
    showToast("Keep your mood under 40 characters.");
    return;
  }

  let mood=moodLibrary.find(m=>
    m.name.toLowerCase()===name.toLowerCase()
  );

  if(!mood){
    mood={
      name,
      emoji:"💭",
      category:"Custom"
    };

    moodLibrary.push(mood);
  }

  if(!categories.includes("Custom")){
    categories.push("Custom");
  }

  activeCategory="Custom";
  moodSearchQuery="";
  $("moodSearch").value="";

  renderCategories();
  renderMoods();
  selectMood(mood);

  showToast("Custom mood added.");
}

function getReminderKey(name){
  return moodReminderMap[name]||"patience";
}

/* FIXED: safely update the Qur'an source link */
function renderQuranReminder(){
  if(!selectedMood)return;

  const r=quranReminders[getReminderKey(selectedMood.name)];

  if(!r)return;

  $("quranIntro").textContent=r.intro;
  $("quranArabic").textContent=r.arabic;
  $("quranEnglish").textContent=`“${r.english}”`;
  $("quranReference").textContent=`${r.reference} · ${r.translator}`;

  $("quranReflection").innerHTML=
    `<strong>Reflect</strong><p>${escapeHTML(r.reflection)}</p>`;

  const sourceLink=$("quranSourceLink");

  if(sourceLink){
    sourceLink.href=r.url;
  }
}

/* FIXED: safely reset the Qur'an source link */
function resetMoodForm(){
  selectedMood=null;
  selectedIntensity=2;
  editingEntryId=null;

  $("moodNotes").value="";
  $("customMood").value="";
  $("entryDate").value=localDateString();
  $("moodSearch").value="";
  moodSearchQuery="";

  $("selectedMoodMessage").textContent="Select a mood to continue.";

  document.querySelectorAll(".intensity-option").forEach(b=>
    b.classList.toggle("active",Number(b.dataset.intensity)===2)
  );

  $("saveMood").innerHTML='Save mood entry <span>→</span>';

  const heading=document.querySelector(".mood-details .section-heading h2");

  if(heading){
    heading.textContent="Tell us a little more";
  }

  activeCategory="Positive";

  renderCategories();
  renderMoods();

  $("quranIntro").textContent="A thoughtful reminder for your day.";
  $("quranArabic").textContent="Select a mood to discover a reminder.";
  $("quranEnglish").textContent="Your Quranic reminder will appear here.";
  $("quranReference").textContent="Quranic reference";

  $("quranReflection").innerHTML=
    "<strong>Reflect</strong><p>A moment to pause and reflect on the message.</p>";

  const sourceLink=$("quranSourceLink");

  if(sourceLink){
    sourceLink.href="https://quran.com";
  }
}

function saveMoodEntry(){
  if(!selectedMood){
    showToast("Please select a mood first.");
    return;
  }

  const date=$("entryDate").value;
  const notes=$("moodNotes").value.trim();

  if(!date){
    showToast("Select a date.");
    return;
  }

  if(date>localDateString()){
    showToast("Future dates are not allowed.");
    return;
  }

  const old=editingEntryId
    ?allEntries.find(e=>e.id===editingEntryId)
    :null;

  const entry={
    id:editingEntryId||createId(),
    mood:selectedMood.name,
    emoji:selectedMood.emoji,
    category:selectedMood.category,
    intensity:selectedIntensity,
    notes,
    date,
    reminderKey:getReminderKey(selectedMood.name),
    createdAt:old?.createdAt||new Date().toISOString(),
    updatedAt:new Date().toISOString()
  };

  const before=[...allEntries];

  if(editingEntryId){
    allEntries=allEntries.map(e=>
      e.id===editingEntryId?entry:e
    );
  }else{
    allEntries.push(entry);
  }

  if(!persistEntries()){
    allEntries=before;
    return;
  }

  showToast(editingEntryId?"Entry updated!":"Mood saved!");

  resetMoodForm();
  refreshDashboard();
  renderJournal();
  renderHistory();
  renderAnalytics();
}

function getMoodEmoji(name){
  return moodLibrary.find(m=>m.name===name)?.emoji||"💭";
}

function intensityLabel(n){
  return ({
    1:"Mild",
    2:"Moderate",
    3:"Strong"
  })[n]||"Moderate";
}

function entryHTML(entry,actions=true){
  return `
    <article class="entry-item">
      <div class="entry-emoji">
        ${escapeHTML(entry.emoji||getMoodEmoji(entry.mood))}
      </div>

      <div class="entry-info">
        <h3>${escapeHTML(entry.mood)} · ${intensityLabel(entry.intensity)}</h3>
        <p>${escapeHTML(entry.notes||"No notes added.")}</p>
      </div>

      <span class="entry-date">${formatDate(entry.date)}</span>

      ${actions?`
        <div class="entry-actions">
          <button data-view="${escapeHTML(entry.id)}">View</button>
          <button data-edit="${escapeHTML(entry.id)}">Edit</button>
          <button data-delete="${escapeHTML(entry.id)}">Delete</button>
        </div>
      `:""}
    </article>
  `;
}

function sortedEntries(){
  return [...allEntries].sort((a,b)=>
    (b.createdAt||"").localeCompare(a.createdAt||"")
  );
}

function renderRecentEntries(){
  const entries=sortedEntries().slice(0,4);

  $("recentEntries").innerHTML=entries.length
    ?entries.map(e=>entryHTML(e,false)).join("")
    :`
      <div class="empty-state">
        <span>📝</span>
        <p>Your mood journey starts here.</p>
      </div>
    `;
}

function renderJournal(){
  $("journalEntries").innerHTML=allEntries.length
    ?sortedEntries().map(e=>entryHTML(e)).join("")
    :`
      <div class="empty-state">
        <span>📖</span>
        <p>No journal entries yet.</p>
      </div>
    `;
}

function renderHistory(){
  const filter=$("historyFilter").value;
  const query=$("historySearch").value.trim().toLowerCase();
  const now=new Date();

  let entries=[...allEntries];

  if(filter==="week"||filter==="month"){
    const days=filter==="week"?7:30;
    const cutoff=new Date(now);

    cutoff.setDate(now.getDate()-(days-1));
    cutoff.setHours(0,0,0,0);

    entries=entries.filter(e=>{
      const d=new Date(`${e.date}T00:00:00`);
      return d>=cutoff&&d<=now;
    });
  }

  if(query){
    entries=entries.filter(e=>
      e.mood.toLowerCase().includes(query)||
      (e.notes||"").toLowerCase().includes(query)
    );
  }

  entries.sort((a,b)=>
    (b.createdAt||"").localeCompare(a.createdAt||"")
  );

  $("historyEntries").innerHTML=entries.length
    ?entries.map(e=>entryHTML(e)).join("")
    :`
      <div class="empty-state">
        <span>⌕</span>
        <p>No matching entries found.</p>
      </div>
    `;
}

function refreshDashboard(){
  $("totalEntries").textContent=allEntries.length;

  const cutoff=new Date();

  cutoff.setDate(cutoff.getDate()-6);
  cutoff.setHours(0,0,0,0);

  $("weeklyEntries").textContent=allEntries.filter(e=>{
    const d=new Date(`${e.date}T00:00:00`);
    return d>=cutoff&&d<=new Date();
  }).length;

  const counts={};

  allEntries.forEach(e=>{
    counts[e.mood]=(counts[e.mood]||0)+1;
  });

  const top=Object.entries(counts).sort((a,b)=>b[1]-a[1])[0];

  $("topMood").textContent=top
    ?`${getMoodEmoji(top[0])} ${top[0]}`
    :"—";

  renderRecentEntries();
}

function viewEntry(id){
  const e=allEntries.find(x=>x.id===id);

  if(!e)return;

  const r=quranReminders[e.reminderKey]||quranReminders.patience;

  $("entryModalContent").innerHTML=`
    <p class="eyebrow">YOUR JOURNAL ENTRY</p>

    <h2>${escapeHTML(e.emoji||getMoodEmoji(e.mood))} ${escapeHTML(e.mood)}</h2>

    <p class="muted">
      ${formatDate(e.date)} · ${intensityLabel(e.intensity)}
    </p>

    <h3>Your notes</h3>

    <p>${escapeHTML(e.notes||"No notes added.")}</p>

    <div class="quran-card">
      <p class="eyebrow">QURANIC REMINDER</p>

      <div class="quran-verse" dir="rtl" lang="ar">
        ${escapeHTML(r.arabic)}
      </div>

      <p class="quran-translation">
        “${escapeHTML(r.english)}”
      </p>

      <p class="quran-reference">
        ${escapeHTML(r.reference)}
      </p>

      <a
        class="quran-source-link"
        href="${escapeHTML(r.url)}"
        target="_blank"
        rel="noopener noreferrer"
      >Read verse in context ↗</a>
    </div>
  `;

  $("entryModal").classList.add("active");
}

function editEntry(id){
  const e=allEntries.find(x=>x.id===id);

  if(!e)return;

  let mood=moodLibrary.find(m=>m.name===e.mood);

  if(!mood){
    mood={
      name:e.mood,
      emoji:e.emoji||"💭",
      category:e.category||"Custom"
    };

    moodLibrary.push(mood);

    if(!categories.includes("Custom")){
      categories.push("Custom");
    }
  }

  selectedMood=mood;
  selectedIntensity=e.intensity||2;
  editingEntryId=id;
  activeCategory=mood.category;
  moodSearchQuery="";

  $("moodSearch").value="";
  $("moodNotes").value=e.notes||"";
  $("entryDate").value=e.date;

  $("selectedMoodMessage").textContent=
    `${mood.emoji} Editing your ${mood.name} entry.`;

  const heading=document.querySelector(".mood-details .section-heading h2");

  if(heading){
    heading.textContent="Edit your entry";
  }

  $("saveMood").innerHTML='Update mood entry <span>→</span>';

  document.querySelectorAll(".intensity-option").forEach(b=>
    b.classList.toggle(
      "active",
      Number(b.dataset.intensity)===selectedIntensity
    )
  );

  renderCategories();
  renderMoods();
  renderQuranReminder();

  $("entryModal").classList.remove("active");

  showPage("dashboard");

  $("moodDetails").scrollIntoView({
    behavior:"smooth",
    block:"start"
  });
}

function deleteEntry(id){
  if(!confirm("Delete this mood entry?"))return;

  const before=[...allEntries];

  allEntries=allEntries.filter(e=>e.id!==id);

  if(!persistEntries()){
    allEntries=before;
    return;
  }

  $("entryModal").classList.remove("active");

  refreshDashboard();
  renderJournal();
  renderHistory();
  renderAnalytics();

  showToast("Entry deleted.");
}

function renderAnalytics(){
  renderMoodDistribution();
  renderWeeklyChart();
}

function renderMoodDistribution(){
  const counts={};

  allEntries.forEach(e=>{
    counts[e.mood]=(counts[e.mood]||0)+1;
  });

  const sorted=Object.entries(counts).sort((a,b)=>b[1]-a[1]);

  if(!sorted.length){
    $("moodDistribution").innerHTML=
      '<p class="muted">Add mood entries to see your statistics.</p>';
    return;
  }

  const max=sorted[0][1];

  $("moodDistribution").innerHTML=sorted.map(([name,count])=>`
    <div class="bar-row">
      <div class="bar-label">
        <span>${escapeHTML(getMoodEmoji(name))} ${escapeHTML(name)}</span>
        <strong>${count}</strong>
      </div>

      <div class="bar-track">
        <div
          class="bar-fill"
          style="width:${count/max*100}%"
        ></div>
      </div>
    </div>
  `).join("");
}

function renderWeeklyChart(){
  const days=[];

  for(let i=6;i>=0;i--){
    const d=new Date();

    d.setDate(d.getDate()-i);

    const key=localDateString(d);

    days.push({
      label:d.toLocaleDateString("en-IN",{weekday:"short"}),
      count:allEntries.filter(e=>e.date===key).length
    });
  }

  const max=Math.max(...days.map(d=>d.count),1);

  $("weeklyChart").innerHTML=`
    <div class="week-chart">
      ${days.map(d=>`
        <div class="week-day">
          <small>${d.count}</small>
          <div
            class="week-bar"
            style="height:${Math.max(d.count/max*140,4)}px"
          ></div>
          <small>${d.label}</small>
        </div>
      `).join("")}
    </div>
  `;
}

function showPage(id){
  if(!$(id))return;

  document.querySelectorAll(".page").forEach(p=>
    p.classList.toggle("active",p.id===id)
  );

  document.querySelectorAll(".nav-link").forEach(b=>
    b.classList.toggle("active",b.dataset.page===id)
  );

  const headings={
    dashboard:"Your Dashboard",
    journal:"Mood Journal",
    history:"Mood History",
    analytics:"Your Analytics"
  };

  $("pageHeading").textContent=headings[id]||"Moodly";

  $("sidebar").classList.remove("open");

  window.scrollTo({
    top:0,
    behavior:"smooth"
  });
}

/* DARK THEME ONLY */
function applyTheme(){
  document.body.classList.remove("light-theme");

  try{
    localStorage.setItem(THEME_KEY,"dark");
  }catch(e){
    console.warn("Theme preference could not be saved",e);
  }
}

function initializeTheme(){
  applyTheme();
}

function initializeEvents(){
  $("moodCategories").addEventListener("click",e=>{
    const b=e.target.closest("[data-category]");

    if(!b)return;

    activeCategory=b.dataset.category;

    renderCategories();
    renderMoods();
  });

  $("moodSearch").addEventListener("input",e=>{
    moodSearchQuery=e.target.value.trim();
    renderMoods();
  });

  $("moodGrid").addEventListener("click",e=>{
    const b=e.target.closest("[data-mood]");

    if(!b)return;

    const m=moodLibrary.find(x=>x.name===b.dataset.mood);

    if(m)selectMood(m);
  });

  $("addCustomMood").addEventListener("click",addCustomMood);

  $("customMood").addEventListener("keydown",e=>{
    if(e.key==="Enter")addCustomMood();
  });

  document.querySelectorAll(".intensity-option").forEach(b=>
    b.addEventListener("click",()=>{
      selectedIntensity=Number(b.dataset.intensity);

      document.querySelectorAll(".intensity-option").forEach(x=>
        x.classList.toggle("active",x===b)
      );
    })
  );

  $("saveMood").addEventListener("click",saveMoodEntry);

  /* Theme toggle event removed: Moodly now uses dark theme only. */

  $("profileSwitch").addEventListener("click",openProfileSwitcher);

  $("mobileMenu").addEventListener("click",()=>
    $("sidebar").classList.toggle("open")
  );

  document.querySelectorAll(".nav-link").forEach(b=>
    b.addEventListener("click",()=>showPage(b.dataset.page))
  );

  document.querySelectorAll("[data-go]").forEach(b=>
    b.addEventListener("click",()=>showPage(b.dataset.go))
  );

  document.addEventListener("click",e=>{
    const view=e.target.closest("[data-view]");
    const edit=e.target.closest("[data-edit]");
    const del=e.target.closest("[data-delete]");

    if(view)viewEntry(view.dataset.view);
    if(edit)editEntry(edit.dataset.edit);
    if(del)deleteEntry(del.dataset.delete);
  });

  $("historyFilter").addEventListener("change",renderHistory);
  $("historySearch").addEventListener("input",renderHistory);

  $("closeEntryModal").addEventListener("click",()=>
    $("entryModal").classList.remove("active")
  );

  $("entryModal").addEventListener("click",e=>{
    if(e.target===$("entryModal")){
      $("entryModal").classList.remove("active");
    }
  });

  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"){
      $("entryModal").classList.remove("active");
      $("sidebar").classList.remove("open");
    }
  });
}

function initializeApp(){
  initializeProfiles();
  initializeDate();
  initializeTheme();

  renderCategories();
  renderMoods();

  initializeEvents();

  refreshDashboard();
  renderJournal();
  renderHistory();
  renderAnalytics();

  console.log("Moodly initialized successfully.");
}

document.addEventListener("DOMContentLoaded",initializeApp);
