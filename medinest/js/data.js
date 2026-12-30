/* Fictional demonstration data. Edit this file to change doctors, fees or departments. */
const DEPARTMENTS = [
  {name:'General Physician', about:'Fever, infections and routine check-ups', icon:'M6 3v5a4 4 0 0 0 8 0V3M10 12v3a5 5 0 0 0 9 2M19 11a2 2 0 1 0 0 4 2 2 0 0 0 0-4'},
  {name:'Cardiology', about:'Heart health and blood pressure', icon:'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11zM5 12h4l2-3 2 6 2-3h4'},
  {name:'Dermatology', about:'Skin, hair and nail concerns', icon:'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11zM9 14a3 3 0 0 0 3 3'},
  {name:'Neurology', about:'Headaches, nerves and sleep', icon:'M3 12h4l3-8 4 16 3-8h4'},
  {name:'Orthopedics', about:'Bones, joints and sports injuries', icon:'M8 8l8 8M8 8a2.5 2.5 0 1 1-3-3 2.5 2.5 0 1 1 3 3M16 16a2.5 2.5 0 1 0 3 3 2.5 2.5 0 1 0-3-3'},
  {name:'Pediatrics', about:'Care for infants and children', icon:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8.5 14c2 2.500 5 2.500 7 0M9 9.500h.01M15 9.500h.01'},
  {name:'Dentistry', about:'Teeth, gums and oral hygiene', icon:'M7 4C3 4 4 10 6 13c1 2 1 7 3 7s1-5 3-5 1 5 3 5 2-5 3-7c2-3 3-9-1-9-2 0-3 1-5 1S9 4 7 4z'},
  {name:'Ophthalmology', about:'Vision tests and eye care', icon:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6'},
  {name:'Gynecology', about:'Women\u2019s health and pregnancy care', icon:'M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM12 15v7M8.500 18.500h7'}
];

/* days: 0 = Sunday ... 6 = Saturday. The demo clinic is closed on Sundays. */
const ALL = [1,2,3,4,5,6];
const DOCTORS = [
  {id:'d01',name:'Dr. Ananya Raman',dept:'General Physician',exp:11,fee:500,days:ALL,qual:'MBBS, MD (General Medicine)',lang:'English, Tamil, Hindi',bio:'Focuses on clear explanations and long-term care for everyday illnesses and chronic conditions.',look:[1,0,'long']},
  {id:'d02',name:'Dr. Vikram Iyer',dept:'Cardiology',exp:18,fee:1200,days:[1,3,5],qual:'MBBS, MD, DM (Cardiology)',lang:'English, Tamil',bio:'Works on preventive heart care, hypertension and follow-up after cardiac events.',look:[2,1,'short']},
  {id:'d03',name:'Dr. Meera Nair',dept:'Dermatology',exp:9,fee:800,days:[2,4,6],qual:'MBBS, MD (Dermatology)',lang:'English, Malayalam, Tamil',bio:'Treats acne, eczema, pigmentation and hair loss with simple, realistic routines.',look:[0,2,'bun']},
  {id:'d04',name:'Dr. Arjun Menon',dept:'Neurology',exp:15,fee:1100,days:[1,2,4,5],qual:'MBBS, MD, DM (Neurology)',lang:'English, Malayalam',bio:'Special interest in migraine, epilepsy and sleep-related complaints.',look:[1,3,'short']},
  {id:'d05',name:'Dr. Karthik Subramanian',dept:'Orthopedics',exp:13,fee:900,days:ALL,qual:'MBBS, MS (Orthopaedics)',lang:'English, Tamil',bio:'Helps with joint pain, fractures and getting active again after sports injuries.',look:[3,4,'short']},
  {id:'d06',name:'Dr. Farah Siddiqui',dept:'Pediatrics',exp:10,fee:700,days:ALL,qual:'MBBS, MD (Paediatrics)',lang:'English, Hindi, Urdu',bio:'Patient with nervous children and happy to talk parents through growth and vaccines.',look:[1,5,'hijab']},
  {id:'d07',name:'Dr. Rohan Das',dept:'Dentistry',exp:6,fee:400,days:[1,2,3,4,5],qual:'BDS, MDS',lang:'English, Hindi, Bengali',bio:'Gentle preventive dentistry, fillings and root canal care.',look:[2,0,'short']},
  {id:'d08',name:'Dr. Priya Venkatesh',dept:'Ophthalmology',exp:14,fee:750,days:[1,3,4,6],qual:'MBBS, MS (Ophthalmology)',lang:'English, Tamil, Telugu',bio:'Covers refraction, dry eye, cataract assessment and diabetic eye checks.',look:[2,2,'long']},
  {id:'d09',name:'Dr. Lakshmi Krishnan',dept:'Gynecology',exp:20,fee:1000,days:[2,3,5,6],qual:'MBBS, MS (Obstetrics and Gynaecology)',lang:'English, Tamil',bio:'Supports women through routine screening, PCOS, pregnancy and menopause.',look:[3,3,'bun']},
  {id:'d10',name:'Dr. Sameer Kulkarni',dept:'General Physician',exp:5,fee:350,days:ALL,qual:'MBBS, DNB (Family Medicine)',lang:'English, Hindi, Marathi',bio:'Family medicine for all ages, including health checks and lifestyle advice.',look:[0,4,'short']},
  {id:'d11',name:'Dr. Neha Thomas',dept:'Cardiology',exp:8,fee:950,days:[2,4,6],onLeave:true,qual:'MBBS, MD, DM (Cardiology)',lang:'English, Malayalam',bio:'Interested in heart health in younger adults and cardiac rehabilitation.',look:[1,1,'long']},
  {id:'d12',name:'Dr. Joseph Mathew',dept:'Pediatrics',exp:22,fee:850,days:[1,3,5],qual:'MBBS, DCH, MD (Paediatrics)',lang:'English, Tamil, Malayalam',bio:'Two decades of child health care, with a focus on asthma and nutrition.',look:[2,5,'bald']}
];

/* Original illustrated portraits, built as SVG. To use real photos, add photo:'images/name.jpg' to a doctor. */
function portrait(d){
  if (d.photo) return d.photo;
  const skin=['#F1C7A3','#DDA87E','#C68B62','#A86F4C'][d.look[0]];
  const bg=['#DCE9FD','#D8F3E8','#FDEBD3','#E9E2FB','#D6EEF6','#FCE1E4'][d.look[1]];
  const hair='#2B2230', style=d.look[2];
  const back = style==='long' ? `<path d="M118 130q0-72 82-72t82 72v96q-30 18-82 18t-82-18z" fill="${hair}"/>`
    : style==='bun' ? `<circle cx="200" cy="55" r="28" fill="${hair}"/>`
    : style==='hijab' ? `<path d="M112 250q-4-192 88-192t88 192z" fill="#3D5A80"/>` : '';
  const front = style==='hijab' ? `<path d="M143 128q4-48 57-48t57 48q-24-24-57-24t-57 24z" fill="#2F4766"/>`
    : style==='bald' ? `<path d="M142 122q0-22 14-32-5 18-5 34zM258 122q0-22-14-32 5 18 5 34z" fill="#8D8794"/>`
    : style==='short' ? `<path d="M141 126q-8-64 59-66 68-2 60 68-14-34-30-38-36 18-89 36z" fill="${hair}"/>`
    : `<path d="M140 130q-4-68 60-68t60 68q-30-8-48-42-22 30-72 42z" fill="${hair}"/>`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="${bg}"/>${back}
  <path d="M84 300q6-82 116-84 110 2 116 84z" fill="#fff"/><path d="M172 218l28 46 28-46z" fill="#2563EB"/>
  <path d="M180 180h40v38q-20 22-40 0z" fill="${skin}"/><ellipse cx="200" cy="140" rx="59" ry="66" fill="${skin}"/>${front}
  <circle cx="178" cy="141" r="5" fill="${hair}"/><circle cx="222" cy="141" r="5" fill="${hair}"/>
  <path d="M182 172q18 14 36 0" fill="none" stroke="#7A3B35" stroke-width="4" stroke-linecap="round"/>
  <path d="M155 224q-14 30-4 52M245 224q10 24 6 40" fill="none" stroke="#33415C" stroke-width="5" stroke-linecap="round"/>
  <circle cx="151" cy="280" r="8" fill="#10B981"/><circle cx="250" cy="266" r="6" fill="#33415C"/></svg>`;
  return 'data:image/svg+xml,'+encodeURIComponent(svg);
}
