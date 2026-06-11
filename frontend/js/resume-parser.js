// Client-side resume parsing.
// waitForParsers / readAnyFile come from resume-reader.js (window globals).

export function parseProgressLoading(filename){return `<div class="parse-progress"><div class="parse-step active"><div class="parse-step-icon"><div class="spinner"></div></div>Reading <strong style="color:var(--text)">${filename}</strong>…</div><div class="parse-step pending"><div class="parse-step-icon">2</div>Extract text content</div><div class="parse-step pending"><div class="parse-step-icon">3</div>Parse resume data</div></div>`;}

export function errBox(msg){return `<div style="background:var(--red-bg);border:1px solid rgba(255,79,114,0.2);border-radius:var(--r-sm);padding:10px 14px;font-size:12px;color:var(--red)">✕ ${msg}</div>`;}

export function warnBox(msg){return `<div style="background:var(--amber-bg);border:1px solid rgba(245,158,11,0.2);border-radius:var(--r-sm);padding:10px 14px;font-size:12px;color:var(--amber)">⚠ ${msg}</div>`;}

export function extractInfo(text){
      const lines=text.split('\n').map(l=>l.trim()).filter(Boolean);
      const emailM=text.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
      const phoneM=text.match(/(\+?\d[\d\s\-()+]{7,15}\d)/);
      let name=lines[0]||'Unknown';
      if(name.length>60||name.includes('@')||name.match(/^\d/))name='Unknown';
      const expM=text.match(/(\d+)\s*\+?\s*(?:years?|yrs?)\s*(?:of\s+)?(?:experience|exp)/i)||text.match(/(?:experience|exp)[:\s]+(\d+)/i);
      const experience=expM?parseInt(expM[1]||expM[2]):0;
      let ctcCurrent='',ctcExpected='',noticePeriod='';
      const ctcPatterns=[/current\s*(?:ctc|salary|package)[:\s]*(?:rs\.?|inr|₹)?\s*(\d+(?:\.\d+)?)\s*(?:lpa|lakhs?|lac)/i,/(\d+(?:\.\d+)?)\s*(?:lpa|lakhs?\s*per\s*annum|l\.p\.a)/i];
      for(const p of ctcPatterns){const m=text.match(p);if(m){ctcCurrent=m[1];break;}}
      const em=text.match(/expected\s*(?:ctc|salary|package)[:\s]*(?:rs\.?|inr|₹)?\s*(\d+(?:\.\d+)?)\s*(?:lpa|lakhs?|l)/i);if(em)ctcExpected=em[1];
      const noticeM=text.match(/notice\s*period[:\s]*(\d+)\s*(?:days?|months?)/i)||text.match(/(\d+)\s*(?:days?|months?)\s*notice/i);
      if(noticeM){const days=noticeM[0].toLowerCase().includes('month')?parseInt(noticeM[1])*30:parseInt(noticeM[1]);noticePeriod=String(days);}
      if(/immediate|immediately|no notice/i.test(text))noticePeriod='0';
      const skillLib=['React','Angular','Vue','Next.js','Node.js','Python','Java','C++','C#','Go','Swift','Kotlin','Flutter','TypeScript','JavaScript','HTML','CSS','AWS','Azure','GCP','Docker','Kubernetes','Terraform','CI/CD','Git','SQL','MySQL','PostgreSQL','MongoDB','Redis','GraphQL','REST','Agile','Scrum','Jira','Figma','Machine Learning','AI','Data Science','TensorFlow','Power BI','Tableau','SAP','Salesforce','HRBP','Talent Acquisition','B2B Sales','CRM'];
      const skills=skillLib.filter(s=>new RegExp('\\b'+s.replace(/[+.]/g,'\\$&')+'\\b','i').test(text)).slice(0,12);
      const deptKw={Tech:['developer','engineer','devops','data scientist','software','python','java','react','node','machine learning','frontend','backend','fullstack'],HR:['hr','human resource','talent','recruitment','hrbp'],Sales:['sales','business development'],Finance:['finance','accounting','financial'],Operations:['operations','supply chain'],Marketing:['marketing','seo','content']};
      let department='Tech';for(const[dept,kws]of Object.entries(deptKw)){if(kws.some(k=>text.toLowerCase().includes(k))){department=dept;break;}}
      const desigTerms=['Manager','Director','Lead','Senior','Junior','Engineer','Analyst','Developer','Designer','Consultant','Executive','Coordinator','Specialist'];
      let designation='Professional';for(const d of desigTerms){const m=text.match(new RegExp('[\\w\\s]{0,20}'+d+'[\\w\\s]{0,20}','i'));if(m){designation=m[0].trim().replace(/\s+/g,' ').slice(0,50);break;}}
      let filled=0;
      if(name!=='Unknown')filled++;if(emailM)filled++;if(phoneM)filled++;if(experience)filled++;if(skills.length)filled++;if(ctcCurrent)filled++;if(noticePeriod)filled++;
      return{name,email:emailM?emailM[0]:'',phone:phoneM?phoneM[0]:'',experience,designation,department,skills,ctcCurrent,ctcExpected,noticePeriod,role:designation,_filled:filled};
    }

export function handleModalResume(input){
      const file=input.files[0];if(!file)return;
      const status=document.getElementById('modal-parse-status');
      if(status)status.innerHTML=parseProgressLoading(file.name);
      waitForParsers().then(()=>readAnyFile(file)).then(text=>{
        if(!text||text.trim().length<20){if(status)status.innerHTML=warnBox('Could not extract text. Paste manually.');document.getElementById('modal-paste-area').classList.remove('hidden');document.getElementById('modal-extract-btn').style.display='flex';return;}
        const pa=document.getElementById('modal-paste-area');if(pa)pa.value=text;
        runModalExtract(text);
      }).catch(err=>{if(status)status.innerHTML=errBox('Read error: '+err.message);document.getElementById('modal-paste-area').classList.remove('hidden');document.getElementById('modal-extract-btn').style.display='flex';});
    }

export function extractIntoModal(){const text=document.getElementById('modal-paste-area').value.trim();if(text.length<20){notify('Add resume text first','error');return;}runModalExtract(text);}

export function runModalExtract(text){
      const status=document.getElementById('modal-parse-status');
      if(status)status.innerHTML=`<div class="parse-progress"><div class="parse-step done"><div class="parse-step-icon">✓</div>File read — ${text.length.toLocaleString()} chars</div><div class="parse-step active"><div class="parse-step-icon"><div class="spinner"></div></div>Extracting fields…</div></div>`;
      setTimeout(()=>{
        const ex=extractInfo(text);
        const setField=(id,val,lblId)=>{const el=document.getElementById(id);if(el&&val!==undefined&&val!==''&&val!==null){el.value=val;el.classList.add('filled');if(lblId){const l=document.getElementById(lblId);if(l)l.style.display='inline-flex';}}};
        setField('ac-name',ex.name,'lbl-name'); setField('ac-email',ex.email,'lbl-email'); setField('ac-phone',ex.phone,'lbl-phone');
        setField('ac-role',ex.role,'lbl-role'); setField('ac-designation',ex.designation,'lbl-desig');
        if(ex.experience)setField('ac-exp',String(ex.experience),'lbl-exp');
        setField('ac-skills',ex.skills.join(', '),'lbl-skills');
        const deptEl=document.getElementById('ac-dept');if(deptEl&&ex.department){for(let i=0;i<deptEl.options.length;i++){if(deptEl.options[i].value===ex.department){deptEl.selectedIndex=i;break;}}}
        if(ex.ctcCurrent)setField('ac-ctc-current',ex.ctcCurrent,'lbl-ctc');
        if(ex.ctcExpected)setField('ac-ctc-expected',ex.ctcExpected,'');
        if(ex.noticePeriod){const np=document.getElementById('ac-notice');if(np){for(let i=0;i<np.options.length;i++){if(np.options[i].value===String(ex.noticePeriod)){np.selectedIndex=i;break;}}}}
        if(status)status.innerHTML=`<div style="background:var(--green-bg);border:1px solid rgba(34,211,160,0.2);border-radius:var(--r-sm);padding:10px 14px;font-size:12px;color:var(--green)"><strong>✓ Auto-filled ${ex._filled} fields</strong> — Review and save.</div>`;
        const extractBtn=document.getElementById('modal-extract-btn');if(extractBtn)extractBtn.style.display='none';
      },1400);
    }
