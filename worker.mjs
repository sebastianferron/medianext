const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
const categories=['TV','STREAM','NEWS','CREATOR','AI','FILM','BUSINESS','TECH'];
const states=['hidden','soon','active','closed'];
const clean=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';

async function equal(a,b){
  if(!a||!b)return false;
  const x=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(a));
  const y=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(b));
  let d=0;
  for(let i=0;i<32;i++)d|=new Uint8Array(x)[i]^new Uint8Array(y)[i];
  return d===0;
}

export default {
  async fetch(req,env){
    const u=new URL(req.url);
    const p=u.pathname;
    const m=req.method;

    if(!p.startsWith('/api/'))return env.ASSETS.fetch(req);

    try {
      if(m!=='GET'&&m!=='HEAD'){
        if(req.headers.get('Origin')!==u.origin)return json({error:'Origen no autorizado'},403);
        if(!req.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'Formato no válido'},415);
        if(Number(req.headers.get('Content-Length'))>8192)return json({error:'Solicitud demasiado grande'},413);
      }

      if(p==='/api/courses'&&m==='GET'){
        const {results}=await env.DB.prepare("SELECT id,title,description,category,status,duration,price,start_at,featured,program_by_day,special_guests FROM courses WHERE status IN ('active','soon') ORDER BY featured DESC, title").all();
        return json(results);
      }

      if(p==='/api/leads'&&m==='POST'){
        const raw=await req.text();
        if(raw.length>8192)return json({error:'Solicitud demasiado grande'},413);
        const b=JSON.parse(raw);
        if(b.website)return json({ok:true});
        const name=clean(b.name,100);
        const country=clean(b.country,50);
        const city=clean(b.city,80)||clean(b.department,80);
        const phone=clean(b.phone,25);
        const email=clean(b.email,150);
        const course=clean(b.course,80);
        const birth=clean(b.birth_date,20);
        const age=Number.isFinite(Date.parse(birth))?Math.floor((Date.now()-Date.parse(birth))/31557600000):Number(b.age);
        if(!name||!country||!city||!Number.isInteger(age)||age<18||age>100||!/^\+?[\d\s()-]{7,25}$/.test(phone)||!b.consent||!course||(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))return json({error:'Revisa los datos obligatorios.'},400);
        if(course!=='general'&&!await env.DB.prepare("SELECT id FROM courses WHERE id=? AND status IN ('active','soon')").bind(course).first())return json({error:'Curso no disponible.'},400);
        const ip=req.headers.get('CF-Connecting-IP')||'local';
        const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip+':'+(env.RATE_SALT||env.ADMIN_TOKEN||'dev'))))).map(x=>x.toString(16).padStart(2,'0')).join('');
        const rate=await env.DB.prepare("SELECT COUNT(*) AS n FROM leads WHERE ip_hash=? AND created_at>datetime('now','-1 hour')").bind(hash).first();
        if(rate.n>=5)return json({error:'Demasiadas solicitudes. Intenta más tarde.'},429);
        await env.DB.prepare('INSERT INTO leads(id,name,country,city,age,phone,email,course,ip_hash) VALUES(?,?,?,?,?,?,?,?,?)').bind(crypto.randomUUID(),name,country,city,age,phone,email,course,hash).run();
        return json({ok:true},201);
      }

      if(p.startsWith('/api/admin/')){
        if(!await equal(req.headers.get('Authorization'),env.ADMIN_TOKEN?'Bearer '+env.ADMIN_TOKEN:''))return json({error:'Acceso denegado'},401);

        if(p==='/api/admin/data'&&m==='GET'){
          const courses=await env.DB.prepare('SELECT * FROM courses ORDER BY title').all();
          const leads=await env.DB.prepare('SELECT id,name,country,city,age,phone,email,course,status,created_at FROM leads ORDER BY created_at DESC LIMIT 500').all();
          return json({courses:courses.results,leads:leads.results});
        }

        if(p==='/api/admin/course'&&m==='POST'){
          const raw=await req.text();
          if(raw.length>8192)return json({error:'Solicitud demasiado grande'},413);
          const b=JSON.parse(raw);
          const id=clean(b.id,80)||crypto.randomUUID();
          const title=clean(b.title,150);
          const description=clean(b.description,1500);
          const category=clean(b.category,20);
          const status=clean(b.status,20);
          const duration=clean(b.duration,80);
          const price=Number(b.price);
          const start=clean(b.start_at,40);
          const program=clean(b.program_by_day,5000);
          const guests=clean(b.special_guests,500);
          if(!title||!description||!categories.includes(category)||!states.includes(status)||!Number.isFinite(price)||price<0||price>100000||(start&&!Number.isFinite(Date.parse(start))))return json({error:'Datos del curso no válidos'},400);
          const stmt=env.DB.prepare('INSERT INTO courses(id,title,description,category,status,duration,price,start_at,featured,program_by_day,special_guests) VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,description=excluded.description,category=excluded.category,status=excluded.status,duration=excluded.duration,price=excluded.price,start_at=excluded.start_at,featured=excluded.featured,program_by_day=excluded.program_by_day,special_guests=excluded.special_guests').bind(id,title,description,category,status,duration,price,start?new Date(start).toISOString():null,b.featured?1:0,program,guests);
          if(b.featured)await env.DB.batch([env.DB.prepare('UPDATE courses SET featured=0'),stmt]);
          else await stmt.run();
          return json({ok:true});
        }

        if(p==='/api/admin/lead'&&m==='POST'){
          const b=await req.json();
          if(!['new','contacted','converted','archived'].includes(b.status)||typeof b.id!=='string')return json({error:'Estado inválido'},400);
          await env.DB.prepare('UPDATE leads SET status=? WHERE id=?').bind(b.status,b.id).run();
          return json({ok:true});
        }

        if(p==='/api/admin/settings'&&m==='GET'){
          const {results}=await env.DB.prepare('SELECT key,value FROM settings').all();
          return json(results);
        }

        if(p==='/api/admin/settings'&&m==='POST'){
          const b=await req.json();
          if(typeof b.key!=='string'||typeof b.value!=='string')return json({error:'Datos inválidos'},400);
          await env.DB.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(b.key,b.value).run();
          return json({ok:true});
        }
      }

      if(p==='/api/settings'&&m==='GET'){
        const {results}=await env.DB.prepare('SELECT key,value FROM settings WHERE key IN ("whatsapp","text_terms_title","text_terms","text_privacy_title","text_privacy","text_hero_form_button_text")').all();
        const s={};
        for(const r of results)s[r.key]=r.value;
        return json(s);
      }

      
      return json({error:'Ruta no encontrada'},404);
    }catch(e){
      console.error(e.message);
      return json({error:'Error del servidor. Intenta nuevamente.'},500);
    }
  }
};
