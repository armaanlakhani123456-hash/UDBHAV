// Vercel Node function. Credentials remain server-side.
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ok:false});
  const origin = req.headers.origin;
  if (origin) {
    try { if (new URL(origin).host !== req.headers.host) return res.status(403).json({ok:false}); }
    catch { return res.status(403).json({ok:false}); }
  }
  let data;
  try { data = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; }
  catch { return res.status(400).json({ok:false}); }
  if (!data || typeof data !== 'object' || JSON.stringify(data).length > 20000) return res.status(400).json({ok:false});
  if (data.website_url) return res.status(400).json({ok:false});
  const limits={name:100,email:200,phone:50,business:200,message:4000,goals:2000,current:2000,timing:100,investment:100};
  for(const [field,max] of Object.entries(limits)) {
    if(data[field] !== undefined && (typeof data[field] !== 'string' || data[field].length > max)) return res.status(400).json({ok:false});
  }
  if (!['name','email','phone','message','goals','timing'].every(k=>typeof data[k]==='string' && data[k].trim()) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || /[\r\n]/.test(data.email)) return res.status(400).json({ok:false});
  if (!Array.isArray(data.service) || data.service.length>10 || data.service.some(v=>typeof v!=='string'||v.length>100)) return res.status(400).json({ok:false});
  if (!process.env.RESEND_API_KEY || !process.env.ENQUIRY_FROM) return res.status(503).json({ok:false});
  const labels={name:'Name',email:'Email',phone:'Phone',business:'Business',message:'Business and challenge',goals:'Three-month goals',current:'Work tried so far',timing:'Start timeframe',investment:'Expected investment (AED)'};
  const text=Object.entries(labels).map(([key,label])=>label+': '+(data[key]||'Not provided')).join('\n\n')+'\n\nServices: '+(data.service.join(', ')||'To discuss');
  try {
    const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:process.env.ENQUIRY_FROM,to:['team@udbhav.co'],reply_to:data.email,subject:'New UDBHAV website enquiry',text}),signal:AbortSignal.timeout(12000)});
    const result=await response.json();
    if(!response.ok || !result.id) return res.status(502).json({ok:false});
    return res.status(200).json({ok:true});
  } catch { return res.status(502).json({ok:false}); }
};
