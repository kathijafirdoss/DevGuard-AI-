import { useState } from 'react';
import { Code2, Plus, Search, PanelLeftClose, Sparkles, Bug, BookOpen, WandSparkles, GraduationCap, Settings2, Send, Copy, Check, Menu, ChevronDown, Terminal, Languages, ShieldCheck } from 'lucide-react';

type Mode = 'Explain Code' | 'Analyze Code' | 'Generate Code' | 'Fix Code' | 'AI Tutor';
const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
const modes: {name: Mode; icon: any; desc: string}[] = [
  {name:'Explain Code',icon:BookOpen,desc:'Learn every line from the basics'},
  {name:'Analyze Code',icon:ShieldCheck,desc:'Find common code issues'},
  {name:'Generate Code',icon:WandSparkles,desc:'Turn an idea into code'},
  {name:'Fix Code',icon:Bug,desc:'Understand and correct errors'},
  {name:'AI Tutor',icon:GraduationCap,desc:'Ask any programming question'}
];
const languages = ['English','Telugu','Hindi','Tamil','Kannada','Malayalam','Urdu','Bengali','Marathi'];
const starters = [
  {title:'Explain a code snippet',text:'Paste code and learn what every line means.'},
  {title:'Understand a concept',text:'Ask about variables, loops, functions and more.'},
  {title:'Find a coding issue',text:'Check your code and understand possible problems.'}
];

export default function App() {
  const [mode,setMode] = useState<Mode>('Explain Code');
  const [code,setCode] = useState('');
  const [question,setQuestion] = useState('');
  const [language,setLanguage] = useState('Python');
  const [explanationLanguage,setExplanationLanguage] = useState('English');
  const [level,setLevel] = useState('Zero knowledge');
  const [result,setResult] = useState('');
  const [findings,setFindings] = useState<any[]>([]);
  const [score,setScore] = useState<number|null>(null);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState('');
  const [copied,setCopied] = useState(false);
  const [sidebar,setSidebar] = useState(true);

  async function submit() {
    setError(''); setResult(''); setFindings([]); setScore(null);
    if (mode === 'AI Tutor' && !question.trim()) { setError('Please type your question first.'); return; }
    if (mode !== 'AI Tutor' && mode !== 'Generate Code' && !code.trim()) { setError('Please paste your code first.'); return; }
    if (mode === 'Generate Code' && !code.trim()) { setError('Please describe what you want to build.'); return; }
    setLoading(true);
    try {
      const endpoint: Record<Mode,string> = {'Explain Code':'/api/explain','Analyze Code':'/api/analyze','Generate Code':'/api/generate','Fix Code':'/api/fix','AI Tutor':'/api/tutor'};
      const body = mode === 'AI Tutor'
        ? {question,explanation_language:explanationLanguage,level}
        : {code,language,explanation_language:explanationLanguage,level,requirement:code};
      const response = await fetch(API+endpoint[mode],{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Something went wrong. Please try again.');
      if (mode === 'Analyze Code') { setFindings(data.findings || []); setScore(data.score ?? null); setResult(data.summary || 'Analysis complete.'); }
      else setResult(data.result || 'No explanation was returned.');
    } catch(e:any) { setError(e.message || 'Could not connect to the backend. Check that it is running.'); }
    finally { setLoading(false); }
  }
  async function copyResult() {
    await navigator.clipboard.writeText(result); setCopied(true); setTimeout(()=>setCopied(false),1500);
  }

  return <div className="app-shell">
    {sidebar && <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Code2 size={20}/></div><div><b>DevGuard AI</b><span>YOUR CODING COMPANION</span></div><button className="icon-btn side-close" onClick={()=>setSidebar(false)} title="Close sidebar"><PanelLeftClose size={17}/></button></div>
      <button className="new-chat" onClick={()=>{setResult('');setCode('');setQuestion('');setFindings([]);setScore(null);}}><Plus size={17}/> New session</button>
      <div className="side-label">WORKSPACE</div>
      <nav>{modes.map(m=><button key={m.name} className={'nav-item '+(mode===m.name?'active':'')} onClick={()=>{setMode(m.name);setResult('');setError('');}}><m.icon size={17}/><span>{m.name}</span>{mode===m.name&&<span className="nav-dot"/>}</button>)}</nav>
      <div className="side-bottom"><div className="side-tip"><Sparkles size={16}/><b>Learn at your pace</b><p>Start with zero knowledge. Build real understanding, one concept at a time.</p></div><button className="nav-item settings"><Settings2 size={17}/> Preferences</button><div className="profile"><div className="avatar">DG</div><div><b>DevGuard Student</b><span>Beginner workspace</span></div></div></div>
    </aside>}
    <main className="main">
      <header className="topbar"><div className="top-left">{!sidebar&&<button className="icon-btn" onClick={()=>setSidebar(true)}><Menu size={19}/></button>}<span className="crumb">Workspace</span><span className="slash">/</span><b>{mode}</b></div><div className="top-right"><span className="status"><i/> API workspace</span><button className="icon-btn"><Settings2 size={18}/></button></div></header>
      <section className="content">
        <div className="welcome"><div className="eyebrow"><Sparkles size={14}/> YOUR PERSONAL CODING GUIDE</div><h1>Understand code.<br/><em>Build confidence.</em></h1><p>From your very first line to advanced concepts, learn programming<br className="desktop-break"/> in simple steps — at your own pace.</p></div>
        <div className="mode-heading"><div className="mode-icon">{mode==='Explain Code'?<BookOpen/>:mode==='Analyze Code'?<ShieldCheck/>:mode==='Generate Code'?<WandSparkles/>:mode==='Fix Code'?<Bug/>:<GraduationCap/>}</div><div><h2>{mode}</h2><p>{modes.find(m=>m.name===mode)?.desc}</p></div><span className="level-pill">● {level}</span></div>
        <div className="controls">
          <label><span><Languages size={14}/> Explanation language</span><div className="select-wrap"><select value={explanationLanguage} onChange={e=>setExplanationLanguage(e.target.value)}>{languages.map(x=><option key={x}>{x}</option>)}</select><ChevronDown size={14}/></div></label>
          <label><span><GraduationCap size={14}/> Teaching level</span><div className="select-wrap"><select value={level} onChange={e=>setLevel(e.target.value)}><option>Zero knowledge</option><option>Beginner</option><option>B.Tech student</option><option>Advanced</option></select><ChevronDown size={14}/></div></label>
          {mode!=='AI Tutor'&&<label><span><Code2 size={14}/> Programming language</span><div className="select-wrap"><select value={language} onChange={e=>setLanguage(e.target.value)}>{['Python','JavaScript','TypeScript','Java','C','C++','Go'].map(x=><option key={x}>{x}</option>)}</select><ChevronDown size={14}/></div></label>}
        </div>
        <div className="editor-card">
          <div className="editor-head"><div><span className="live-dot"/><b>{mode==='AI Tutor'?'Ask your tutor':mode==='Generate Code'?'Describe what you want to create':'Your code'}</b></div><span className="editor-hint">{mode==='AI Tutor'?'Ask in your own words':mode==='Generate Code'?'Describe your idea simply':`${language} · ${code.split('\n').length} lines`}</span></div>
          <textarea value={mode==='AI Tutor'?question:code} onChange={e=>mode==='AI Tutor'?setQuestion(e.target.value):setCode(e.target.value)} placeholder={mode==='AI Tutor'?'For example: What is a variable? Explain with a simple example...':mode==='Generate Code'?'Describe what you want your program to do...':'Paste your code here. No need to understand it yet — we will go through it together.'} spellCheck={false}/>
          <div className="editor-foot"><span><ShieldCheck size={14}/> Your code is analyzed, not executed.</span><button className="send-btn" onClick={submit} disabled={loading}>{loading?'Working...':mode==='Analyze Code'?'Analyze code':mode==='Explain Code'?'Explain step by step':mode==='Generate Code'?'Generate code':mode==='Fix Code'?'Review & fix':'Ask tutor'} <Send size={15}/></button></div>
        </div>
        {error&&<div className="error-box">{error}</div>}
        {loading&&<div className="loading-card"><div className="loader"/><div><b>Preparing your learning guide...</b><p>Breaking the problem into clear, simple steps.</p></div></div>}
        {(result||findings.length>0)&&<section className="result-card"><div className="result-head"><div><span className="result-tag"><Sparkles size={13}/> DEVGUARD RESPONSE</span><h2>{mode==='Analyze Code'?'Code analysis':mode==='Explain Code'?'Your step-by-step lesson':mode==='Fix Code'?'Code review & suggested fix':mode==='Generate Code'?'Generated solution':'Your tutor’s answer'}</h2></div><button className="copy-btn" onClick={copyResult}>{copied?<Check size={15}/>:<Copy size={15}/>} {copied?'Copied':'Copy response'}</button></div>{score!==null&&<div className="score-row"><div className="score"><strong>{score}</strong><span>/100</span></div><div><b>Static analysis score</b><p>Use this as a quick signal, not a guarantee that code is bug-free.</p></div></div>}{findings.map((f,i)=><div className="finding" key={i}><b>{f.title}</b><span className={'severity '+f.severity}>{f.severity}</span><p>{f.message}</p>{f.line&&<small>Line {f.line}</small>}</div>)}{result&&<article className="markdown-like">{result.split('\n').map((line,i)=>line.startsWith('```')?null:<p key={i} className={line.startsWith('#')?'md-heading':line.trim()===''?'spacer':''}>{line.replace(/^#{1,4}\s*/,'').replace(/\*\*/g,'')}</p>)}</article>}</section>}
        {!result&&!loading&&<div className="starter-grid">{starters.map((s,i)=><button key={s.title} className="starter" onClick={()=>{setMode(i===2?'Analyze Code':i===1?'AI Tutor':'Explain Code');if(i===1)setQuestion('What is a variable in programming? Explain from the very beginning.')}}><span>{i===0?<BookOpen size={17}/>:i===1?<GraduationCap size={17}/>:<Bug size={17}/>}</span><b>{s.title}</b><p>{s.text}</p></button>)}</div>}
        <footer>DevGuard AI can make mistakes. Review important code and explanations before using them.</footer>
      </section>
    </main>
  </div>;
}
