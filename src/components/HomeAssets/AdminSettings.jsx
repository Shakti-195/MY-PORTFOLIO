import { useState, useEffect, useCallback } from 'react';
import heic2any from 'heic2any';
import Cropper from 'react-easy-crop';
import { db } from '../../firebase'; // 👈 Storage hata diya
import { ref, set, get, update } from "firebase/database";

// --- HELPER FOR LIVE ICON PREVIEW (Original) ---
const getLiveIcon = (url) => {
    if (!url) return 'fa-link text-slate-700';
    const link = url.toLowerCase();
    if (link.includes('github.com')) return 'fa-github text-white';
    if (link.includes('linkedin.com')) return 'fa-linkedin-in text-cyan-400';
    if (link.includes('instagram.com')) return 'fa-instagram text-pink-500';
    if (link.includes('twitter.com') || link.includes('x.com')) return 'fa-x-twitter text-white';
    if (link.includes('facebook.com')) return 'fa-facebook-f text-blue-600';
    if (link.includes('threads.net')) return 'fa-threads text-white';
    if (link.includes('whatsapp.com') || link.includes('wa.me')) return 'fa-whatsapp text-emerald-500';
    if (link.includes('youtube.com')) return 'fa-youtube text-red-600';
    return 'fa-link text-cyan-400';
};

function AdminSettings({ isOpen, onClose }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');

  const [imageToCrop, setImageToCrop] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const ADMIN_PASSWORD = 'Shakti9453@';

  const THEME_MAP = {
    "from-cyan-400 to-blue-500": "shadow-cyan-500/20",
    "from-blue-500 to-indigo-500": "shadow-blue-500/20",
    "from-indigo-500 to-purple-500": "shadow-purple-500/20",
    "from-purple-500 to-pink-500": "shadow-pink-500/20",
    "from-orange-400 to-red-500": "shadow-orange-500/20",
    "from-emerald-400 to-teal-500": "shadow-emerald-500/20"
  };

  // --- ORIGINAL DATA OBJECTS ---
  const [profileData, setProfileData] = useState({
    name: 'Shakti Singh',
    tagline: 'B.Tech Student | Coding Enthusiast',
    college: 'BBDU, Lucknow',
    specialization: 'IOTBC',
    location: 'Lucknow, India',
    currentYear: '3rd Year',
    currentSemester: '6th Sem',
    latestSGPA: 8.42,
    totalProjects: 2,
    totalSkills: '10+',
    contactNumbers: [{ label: 'Primary', number: '+91 63872298335' }],
    socialLinks: [
        { name: 'GitHub', url: 'https://github.com/Shakti-195' },
        { name: 'LinkedIn', url: 'https://www.linkedin.com/in/shakti-singh-b9b6ba2a6/' }
    ],
    description: 'Pursuing B.Tech in Computer Science with specialization in IOTBC...',
    techStack: [],
    currentlyLearning: [],
    yearData: [],
    semesterData: []
  });
  const [educationData, setEducationData] = useState([]);
  const [profilePic, setProfilePic] = useState(null);
  const [resumePdf, setResumePdf] = useState(null);

  // --- ABOUT DATA ---
  const [aboutData, setAboutData] = useState({
    highlights: [
      { icon: 'fa-solid fa-code', title: 'Web Development', desc: 'Building modern, responsive apps with React, Tailwind, and Firebase.', gradient: 'from-cyan-500 to-blue-600' },
      { icon: 'fa-solid fa-database', title: 'Backend & Databases', desc: 'Working with Firebase Realtime DB, MySQL, and cloud storage solutions.', gradient: 'from-indigo-500 to-purple-600' },
      { icon: 'fa-solid fa-brain', title: 'Problem Solving', desc: 'Sharpening logical thinking through DSA and competitive coding.', gradient: 'from-pink-500 to-rose-600' },
      { icon: 'fa-solid fa-rocket', title: 'Always Learning', desc: 'Exploring new technologies, frameworks, and best practices every day.', gradient: 'from-amber-500 to-orange-600' }
    ]
  });

  // --- PROJECTS DATA ---
  const [projectsData, setProjectsData] = useState([]);

  // --- ONE-TIME DATA LOAD (was onValue live listener — caused overwrite bugs) ---
  useEffect(() => {
    if (isOpen) {
      let cancelled = false;
      const loadData = async () => {
        try {
          const snapshot = await get(ref(db, 'portfolioData'));
          if (cancelled) return;
          const data = snapshot.val();
          if (data) {
            if (data.profileData) setProfileData(data.profileData);
            if (data.educationData) setEducationData(data.educationData);
            if (data.profilePic) setProfilePic(data.profilePic);
            if (data.resumePdf) setResumePdf(data.resumePdf);
            if (data.aboutData) setAboutData(data.aboutData);
            if (data.projectsData) setProjectsData(data.projectsData);
          }
        } catch (err) {
          console.error('Failed to load admin data:', err);
        }
      };
      loadData();
      return () => { cancelled = true; };
    }
  }, [isOpen]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) { setIsAuthenticated(true); setError(''); }
    else { setError('Matrix Error: Unauthorized'); setPassword(''); }
  };

  // --- ARRAY HELPERS (Original) ---
  const addItem = (arrName, newItem) => {
    setProfileData(prev => ({ ...prev, [arrName]: prev[arrName] ? [...prev[arrName], newItem] : [newItem] }));
  };
  const removeItem = (arrName, idx) => {
    setProfileData(prev => ({ ...prev, [arrName]: (prev[arrName] || []).filter((_, i) => i !== idx) }));
  };
  const updateArray = (arrName, idx, val, key) => {
    setProfileData(prev => ({ 
        ...prev, 
        [arrName]: (prev[arrName] || []).map((item, i) => i === idx ? (key ? { ...item, [key]: val } : val) : item) 
    }));
  };

  // --- SAVE: Each field saved individually to handle large Base64 payloads ---
  const saveAllData = async () => {
    try {
      setUploading(true);
      setError('');
      
      // Save text data first (small payload)
      await update(ref(db, 'portfolioData'), {
        profileData,
        educationData: educationData || null,
        aboutData,
        projectsData: projectsData || null,
      });

      // Save large binary data separately to avoid timeout
      if (profilePic) {
        await set(ref(db, 'portfolioData/profilePic'), profilePic);
      }
      if (resumePdf) {
        await set(ref(db, 'portfolioData/resumePdf'), resumePdf);
      }

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) { 
      console.error('Save failed:', err);
      setError('Sync Interrupted: ' + (err.message || 'Unknown error')); 
    } finally { setUploading(false); }
  };

  // --- IMAGE & FILE LOGIC ---
  const onCropComplete = useCallback((_, pixels) => { setCroppedAreaPixels(pixels); }, []);
  const createCroppedImage = async () => {
    try {
      setUploading(true);
      const image = new Image(); image.src = imageToCrop;
      await new Promise((resolve) => (image.onload = resolve));
      const canvas = document.createElement('canvas'); const ctx = canvas.getContext('2d');
      canvas.width = 400; canvas.height = 400;
      ctx.drawImage(image, croppedAreaPixels.x, croppedAreaPixels.y, croppedAreaPixels.width, croppedAreaPixels.height, 0, 0, 400, 400);
      setProfilePic(canvas.toDataURL('image/jpeg', 0.8));
      setImageToCrop(null);
    } catch (e) { setError("Crop Failed"); } finally { setUploading(false); }
  };

  const handleProfilePicChange = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { setImageToCrop(reader.result); };
    reader.readAsDataURL(file);
  };

  // --- RESUME UPLOAD (FIXED: Base64 Mode - No Storage Required) ---
  const handleResumeChange = (e) => {
    const file = e.target.files[0];
    if (!file || file.type !== "application/pdf") {
      setError("Please select a valid PDF");
      return;
    }
    // Limit: 500KB for Database stability
    if (file.size > 512000) {
      setError("File too large! Compress PDF to < 500KB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setResumePdf(reader.result); // local state update
      setError('');
    };
    reader.readAsDataURL(file);
  };

  // --- EDUCATION HELPERS (Original) ---
  const addEducation = () => {
    const newItem = { id: Date.now(), title: "", institution: "", period: "", score: "", color: "from-cyan-400 to-blue-500", glow: THEME_MAP["from-cyan-400 to-blue-500"] };
    setEducationData([newItem, ...educationData]);
  };
  const updateEducation = (id, field, value) => {
    setEducationData(educationData.map(item => item.id === id ? { ...item, [field]: value, ...(field === 'color' && { glow: THEME_MAP[value] }) } : item));
  };

  if (!isOpen) return null;

  // --- ABOUT HIGHLIGHT HELPERS ---
  const addHighlight = () => {
    setAboutData(prev => ({
      ...prev,
      highlights: [...(prev.highlights || []), { icon: 'fa-solid fa-star', title: '', desc: '', gradient: 'from-cyan-500 to-blue-600' }]
    }));
  };
  const updateHighlight = (idx, field, value) => {
    setAboutData(prev => ({
      ...prev,
      highlights: (prev.highlights || []).map((h, i) => i === idx ? { ...h, [field]: value } : h)
    }));
  };
  const removeHighlight = (idx) => {
    setAboutData(prev => ({
      ...prev,
      highlights: (prev.highlights || []).filter((_, i) => i !== idx)
    }));
  };

  // --- PROJECT HELPERS ---
  const addProject = () => {
    const newProject = {
      id: Date.now(),
      title: '',
      subtitle: '',
      description: '',
      techStack: [],
      category: 'Web App',
      status: 'In Progress',
      image: null,
      links: { live: '', github: '' },
      highlights: []
    };
    setProjectsData(prev => [newProject, ...(prev || [])]);
  };
  const updateProject = (id, field, value) => {
    setProjectsData(prev => (prev || []).map(p => p.id === id ? { ...p, [field]: value } : p));
  };
  const removeProject = (id) => {
    setProjectsData(prev => (prev || []).filter(p => p.id !== id));
  };
  const addProjectTech = (id) => {
    setProjectsData(prev => (prev || []).map(p => p.id === id ? { ...p, techStack: [...(p.techStack || []), ''] } : p));
  };
  const updateProjectTech = (id, idx, value) => {
    setProjectsData(prev => (prev || []).map(p => p.id === id ? { ...p, techStack: (p.techStack || []).map((t, i) => i === idx ? value : t) } : p));
  };
  const removeProjectTech = (id, idx) => {
    setProjectsData(prev => (prev || []).map(p => p.id === id ? { ...p, techStack: (p.techStack || []).filter((_, i) => i !== idx) } : p));
  };
  const addProjectHighlight = (id) => {
    setProjectsData(prev => (prev || []).map(p => p.id === id ? { ...p, highlights: [...(p.highlights || []), ''] } : p));
  };
  const updateProjectHighlight = (id, idx, value) => {
    setProjectsData(prev => (prev || []).map(p => p.id === id ? { ...p, highlights: (p.highlights || []).map((h, i) => i === idx ? value : h) } : p));
  };
  const removeProjectHighlight = (id, idx) => {
    setProjectsData(prev => (prev || []).map(p => p.id === id ? { ...p, highlights: (p.highlights || []).filter((_, i) => i !== idx) } : p));
  };

  const GRADIENT_OPTIONS = [
    'from-cyan-500 to-blue-600',
    'from-indigo-500 to-purple-600',
    'from-pink-500 to-rose-600',
    'from-amber-500 to-orange-600',
    'from-emerald-500 to-teal-600',
    'from-violet-500 to-purple-600',
    'from-red-500 to-pink-600',
    'from-teal-500 to-cyan-600'
  ];

  const CATEGORY_OPTIONS = ['Web App', 'Automation', 'Learning', 'Mobile', 'AI/ML', 'Other'];
  const STATUS_OPTIONS = ['Live', 'In Progress', 'Ongoing', 'Completed', 'Archived'];

  const tabs = [
    { id: 'personal', label: 'Identity', icon: '👤' },
    { id: 'about', label: 'About', icon: '🧑‍💻' },
    { id: 'projects', label: 'Projects', icon: '🚀' },
    { id: 'journey', label: 'Timeline', icon: '📜' },
    { id: 'media', label: 'Assets', icon: '📸' },
    { id: 'academic', label: 'Grades', icon: '🎓' },
    { id: 'skills', label: 'Arsenal', icon: '⚡' }
  ];

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[999] flex items-center justify-center p-0 md:p-10 font-sans text-white">
      <div className="relative w-full max-w-7xl h-full md:h-[90vh] flex flex-col md:flex-row bg-[#020617]/80 md:rounded-[3rem] overflow-hidden border border-white/10 shadow-2xl animate-fade-in">
        
        {/* --- SIDEBAR --- */}
        <div className="w-full md:w-80 bg-black/40 border-r border-white/5 flex flex-col shrink-0 overflow-y-auto">
          <div className="p-10">
            <h2 className="text-2xl font-black text-white tracking-tighter uppercase italic">Console V3</h2>
            <div className={`h-1 w-20 mt-2 ${isAuthenticated ? 'bg-emerald-500' : 'bg-red-500 animate-pulse'}`}></div>
          </div>

          {isAuthenticated && (
            <div className="flex md:flex-col px-4 gap-2 pb-10">
              {tabs.map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-4 px-6 py-4 rounded-2xl text-sm font-black transition-all duration-500 ${activeTab === tab.id ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30' : 'text-slate-500 hover:text-white'}`}>
                  <span className="text-xl">{tab.icon}</span>{tab.label}
                </button>
              ))}
            </div>
          )}

          <div className="mt-auto p-8">
            <button onClick={saveAllData} disabled={!isAuthenticated || uploading} className="w-full py-5 bg-white text-black rounded-[2rem] font-black text-xs uppercase tracking-widest hover:bg-cyan-400 transition-all disabled:opacity-20">
              {uploading ? '📡 Syncing...' : '💾 Save to Cloud'}
            </button>
          </div>
        </div>

        {/* --- MAIN CONTENT --- */}
        <div className="flex-1 flex flex-col relative overflow-hidden">
          <button onClick={onClose} className="absolute top-8 right-8 z-[50] text-slate-500 hover:text-white transition-all text-2xl">✕</button>

          <div className="flex-1 overflow-y-auto p-8 md:p-16 custom-scrollbar">
            {!isAuthenticated ? (
                <div className="h-full flex flex-col items-center justify-center animate-fade-in">
                  <div className="w-24 h-24 bg-slate-900 rounded-full flex items-center justify-center text-4xl mb-10 border border-white/10 shadow-inner">🔒</div>
                  <form onSubmit={handleLogin} className="w-full max-w-sm space-y-6">
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="ENTER MASTER KEY" className="w-full p-6 bg-white/5 border border-white/10 rounded-3xl text-white font-black tracking-[0.5em] text-center outline-none focus:border-cyan-500 transition-all" autoFocus />
                    <button className="w-full py-6 bg-cyan-500 text-black font-black rounded-3xl uppercase text-xs tracking-widest hover:scale-[1.02] transition-all">Authorize Access</button>
                  </form>
                  {error && <p className="mt-6 text-red-500 font-black uppercase text-xs animate-bounce">{error}</p>}
                </div>
            ) : (
                <div className="max-w-4xl mx-auto space-y-12 pb-20">
                    
                    {activeTab === 'personal' && (
                        <div className="space-y-12">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 italic font-medium">
                                <Input label="Public Name" val={profileData.name} set={v => setProfileData({...profileData, name: v})} />
                                <Input label="Live Location" val={profileData.location} set={v => setProfileData({...profileData, location: v})} />
                                <Input label="Tagline" val={profileData.tagline} set={v => setProfileData({...profileData, tagline: v})} />
                                <Input label="Institution" val={profileData.college} set={v => setProfileData({...profileData, college: v})} />
                                <Input label="Specialization" val={profileData.specialization} set={v => setProfileData({...profileData, specialization: v})} />
                            </div>

                            {/* Stats & Academic Info */}
                            <div className="space-y-6 border-l-2 border-violet-500 pl-6 bg-white/[0.02] p-8 rounded-3xl">
                                <h4 className="text-xs font-black text-violet-500 uppercase tracking-widest">Hero Stats & Academic</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 italic font-medium">
                                    <Input label="Current Year (e.g. 3rd Year)" val={profileData.currentYear} set={v => setProfileData({...profileData, currentYear: v})} />
                                    <Input label="Current Semester (e.g. 6th Sem)" val={profileData.currentSemester} set={v => setProfileData({...profileData, currentSemester: v})} />
                                    <div className="w-full">
                                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-4 mb-2 block italic">Latest SGPA / CGPA</label>
                                        <input type="number" step="0.01" value={profileData.latestSGPA || ''} onChange={e => setProfileData({...profileData, latestSGPA: parseFloat(e.target.value) || 0})} className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white outline-none focus:border-cyan-500 transition-all italic font-medium" />
                                    </div>
                                    <div className="w-full">
                                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-4 mb-2 block italic">Total Projects</label>
                                        <input type="number" value={profileData.totalProjects || ''} onChange={e => setProfileData({...profileData, totalProjects: parseInt(e.target.value) || 0})} className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white outline-none focus:border-cyan-500 transition-all italic font-medium" />
                                    </div>
                                    <Input label="Total Skills (e.g. 10+)" val={profileData.totalSkills} set={v => setProfileData({...profileData, totalSkills: v})} />
                                </div>
                            </div>

                            <div className="space-y-6 border-l-2 border-emerald-500 pl-6 bg-white/[0.02] p-8 rounded-3xl">
                                <div className="flex justify-between items-center mb-4">
                                    <h4 className="text-xs font-black text-emerald-500 uppercase tracking-widest">Voice Connect</h4>
                                    <button onClick={() => addItem('contactNumbers', { label: '', number: '' })} className="text-[10px] bg-emerald-500/10 text-emerald-400 px-4 py-1 rounded-full">+ Add Number</button>
                                </div>
                                {profileData.contactNumbers?.map((item, idx) => (
                                    <div key={idx} className="flex gap-4 items-end">
                                        <div className="flex-1 grid grid-cols-2 gap-4">
                                            <Input label="Label" val={item.label} set={v => updateArray('contactNumbers', idx, v, 'label')} />
                                            <Input label="Number" val={item.number} set={v => updateArray('contactNumbers', idx, v, 'number')} />
                                        </div>
                                        <button onClick={() => removeItem('contactNumbers', idx)} className="mb-4 text-red-500">✕</button>
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-6 border-l-2 border-cyan-500 pl-6 bg-white/[0.02] p-8 rounded-3xl">
                                <div className="flex justify-between items-center mb-4">
                                    <h4 className="text-xs font-black text-cyan-500 uppercase tracking-widest">Digital Pulse</h4>
                                    <button onClick={() => addItem('socialLinks', { name: '', url: '' })} className="text-[10px] bg-cyan-500/10 text-cyan-400 px-4 py-1 rounded-full">+ Add Social</button>
                                </div>
                                {profileData.socialLinks?.map((item, idx) => (
                                    <div key={idx} className="flex flex-col md:flex-row gap-4 items-end bg-black/20 p-6 rounded-2xl border border-white/5">
                                        <div className="w-14 h-14 bg-slate-900 rounded-xl flex items-center justify-center border border-white/10 shrink-0">
                                            <i className={`fab ${getLiveIcon(item.url)} text-2xl`}></i>
                                        </div>
                                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                                            <Input label="Platform" val={item.name} set={v => updateArray('socialLinks', idx, v, 'name')} />
                                            <Input label="URL" val={item.url} set={v => updateArray('socialLinks', idx, v, 'url')} />
                                        </div>
                                        <button onClick={() => removeItem('socialLinks', idx)} className="mb-4 text-red-500">✕</button>
                                    </div>
                                ))}
                            </div>
                            <div className="italic">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4 mb-2 block tracking-tighter">Narrative Description</label>
                                <textarea className="w-full p-6 bg-white/5 border border-white/10 rounded-[2.5rem] text-white outline-none focus:border-cyan-500 min-h-[150px] resize-none" value={profileData.description} onChange={e => setProfileData({...profileData, description: e.target.value})} />
                            </div>
                        </div>
                    )}

                    {activeTab === 'media' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div className="p-10 border-2 border-dashed border-white/10 rounded-[3rem] text-center space-y-6 bg-white/[0.02]">
                                <div className="w-40 h-40 mx-auto rounded-full overflow-hidden border-4 border-white/10 shadow-2xl">
                                    {profilePic ? <img src={profilePic} className="w-full h-full object-cover" /> : <div className="h-full bg-slate-900 flex items-center justify-center text-5xl font-black italic">👤</div>}
                                </div>
                                <input type="file" id="pic" className="hidden" onChange={handleProfilePicChange} accept="image/*" />
                                <label htmlFor="pic" className="inline-block px-8 py-3 bg-cyan-500 text-black rounded-2xl font-black text-[10px] cursor-pointer tracking-widest uppercase italic">Update Avatar</label>
                            </div>
                            
                            <div className="p-10 border-2 border-dashed border-white/10 rounded-[3rem] text-center space-y-6 bg-white/[0.02] hover:border-blue-500 transition-all group">
                                <div className={`w-40 h-40 mx-auto rounded-[3rem] flex flex-col items-center justify-center text-6xl italic border-4 ${resumePdf ? 'border-emerald-500 bg-emerald-500/10' : 'border-white/10 bg-slate-900'}`}>
                                  📄
                                  {resumePdf && <span className="text-[10px] mt-2 font-black text-emerald-400 uppercase tracking-widest">Ready</span>}
                                </div>
                                <input type="file" id="resume" className="hidden" accept=".pdf" onChange={handleResumeChange} />
                                <label htmlFor="resume" className="inline-block px-8 py-3 bg-blue-600 text-white rounded-2xl font-black text-[10px] cursor-pointer tracking-widest uppercase italic">
                                  {resumePdf ? 'Replace CV' : 'Upload CV'}
                                </label>
                                {resumePdf && <p className="text-[9px] text-emerald-400 font-bold uppercase mt-2">RESUME CACHED LOCALLY. PRESS SAVE TO PUSH.</p>}
                            </div>
                        </div>
                    )}

                    {activeTab === 'journey' && (
                        <div className="space-y-6">
                            <button onClick={addEducation} className="w-full py-4 border-2 border-dashed border-white/10 rounded-3xl text-cyan-400 font-black uppercase text-xs tracking-widest hover:bg-white/5 transition-all">+ Add Milestone</button>
                            {educationData.map((item) => (
                                <div key={item.id} className="p-8 bg-white/5 rounded-[2.5rem] border border-white/5 relative group italic">
                                    <button onClick={() => setEducationData(educationData.filter(ed => ed.id !== item.id))} className="absolute top-8 right-8 text-red-500 opacity-0 group-hover:opacity-100 transition-all">✕</button>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <Input label="Title" val={item.title} set={v => updateEducation(item.id, 'title', v)} />
                                        <Input label="Institution" val={item.institution} set={v => updateEducation(item.id, 'institution', v)} />
                                        <Input label="Period" val={item.period} set={v => updateEducation(item.id, 'period', v)} />
                                        <Input label="Score" val={item.score} set={v => updateEducation(item.id, 'score', v)} />
                                    </div>
                                    {/* Description */}
                                    <div className="mt-4">
                                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-4 mb-2 block italic">Description</label>
                                        <textarea className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white outline-none focus:border-cyan-500 min-h-[80px] resize-none italic font-medium" value={item.desc || ''} onChange={e => updateEducation(item.id, 'desc', e.target.value)} placeholder="Brief description of this milestone..." />
                                    </div>
                                    {/* Color Picker */}
                                    <div className="mt-4">
                                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-4 mb-3 block italic">Accent Color</label>
                                        <div className="flex flex-wrap gap-2">
                                            {Object.keys(THEME_MAP).map(g => (
                                                <button key={g} onClick={() => updateEducation(item.id, 'color', g)} className={`w-10 h-10 rounded-xl bg-gradient-to-r ${g} border-2 transition-all ${item.color === g ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'}`} />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'academic' && (
                        <div className="p-8 bg-white/5 rounded-[2.5rem] border border-white/5">
                            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6 italic">Academic Grade Buffer</h4>
                            {(profileData.yearData || []).map((y, i) => (
                                <div key={i} className="flex gap-4 mb-4 items-center italic">
                                    <input className="flex-1 p-4 bg-black/40 rounded-2xl border border-white/5 text-white outline-none focus:border-cyan-500" value={y.year} placeholder="Year" onChange={e => updateArray('yearData', i, e.target.value, 'year')} />
                                    <input className="w-24 p-4 bg-black/40 rounded-2xl border border-white/5 text-white outline-none focus:border-cyan-500" type="number" placeholder="CGPA" value={y.cgpa} onChange={e => updateArray('yearData', i, e.target.value, 'cgpa')} />
                                    <button onClick={() => removeItem('yearData', i)} className="text-red-500 font-black">✕</button>
                                </div>
                            ))}
                            <button onClick={() => addItem('yearData', { year: '', cgpa: '' })} className="text-cyan-400 font-bold text-xs mt-4 uppercase">+ Append Year</button>
                        </div>
                    )}

                    {activeTab === 'skills' && (
                        <div className="space-y-8">
                            <div className="p-8 bg-white/5 rounded-[2.5rem] border border-white/5">
                                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6 italic">Technical Arsenal</h4>
                                <div className="flex flex-wrap gap-3">
                                    {(profileData.techStack || []).map((t, i) => (
                                        <div key={i} className="flex items-center bg-cyan-500/10 border border-cyan-400/30 px-4 py-2 rounded-xl">
                                            <input className="bg-transparent outline-none text-cyan-400 font-bold w-20 text-xs italic" value={t} onChange={e => updateArray('techStack', i, e.target.value)} />
                                            <button onClick={() => removeItem('techStack', i)} className="ml-2 text-red-500 font-black">✕</button>
                                        </div>
                                    ))}
                                    <button onClick={() => addItem('techStack', '')} className="p-2 bg-white/10 rounded-xl text-white font-black hover:bg-white/20">Add +</button>
                                </div>
                            </div>

                            {/* Currently Learning Section */}
                            <div className="p-8 bg-white/5 rounded-[2.5rem] border border-white/5">
                                <div className="flex justify-between items-center mb-6">
                                    <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-widest italic">Currently Learning / Exploring</h4>
                                    <button onClick={() => addItem('currentlyLearning', '')} className="text-[10px] bg-amber-500/10 text-amber-400 px-4 py-1 rounded-full font-bold">+ Add</button>
                                </div>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-4">These appear in the "Currently Exploring" banner below your tech stack.</p>
                                <div className="flex flex-wrap gap-3">
                                    {(profileData.currentlyLearning || []).map((t, i) => (
                                        <div key={i} className="flex items-center bg-amber-500/10 border border-amber-400/30 px-4 py-2 rounded-xl">
                                            <input className="bg-transparent outline-none text-amber-400 font-bold w-28 text-xs italic" value={t} onChange={e => updateArray('currentlyLearning', i, e.target.value)} placeholder="e.g. Next.js" />
                                            <button onClick={() => removeItem('currentlyLearning', i)} className="ml-2 text-red-500 font-black">✕</button>
                                        </div>
                                    ))}
                                </div>
                                {(!profileData.currentlyLearning || profileData.currentlyLearning.length === 0) && (
                                    <p className="text-[10px] text-slate-600 italic mt-2">No items yet. Click "+ Add" to show what you're currently exploring.</p>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'about' && (
                        <div className="space-y-8">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-black text-white italic tracking-tight">About Section — Highlight Cards</h3>
                                <button onClick={addHighlight} className="text-[10px] bg-indigo-500/10 text-indigo-400 px-5 py-2 rounded-full font-black uppercase tracking-widest hover:bg-indigo-500/20 transition-all">+ Add Card</button>
                            </div>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">These cards appear in the "About Me" section. Each one showcases a skill area or interest.</p>

                            {(aboutData.highlights || []).map((h, idx) => (
                                <div key={idx} className="p-8 bg-white/[0.03] rounded-[2.5rem] border border-white/5 relative group">
                                    <button onClick={() => removeHighlight(idx)} className="absolute top-6 right-6 text-red-500 opacity-0 group-hover:opacity-100 transition-all font-black">✕</button>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 italic">
                                        <Input label="Title" val={h.title} set={v => updateHighlight(idx, 'title', v)} />
                                        <Input label="Icon Class (FontAwesome)" val={h.icon} set={v => updateHighlight(idx, 'icon', v)} />
                                    </div>
                                    <div className="mt-4 italic">
                                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-4 mb-2 block italic">Description</label>
                                        <textarea className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white outline-none focus:border-cyan-500 min-h-[80px] resize-none italic font-medium" value={h.desc || ''} onChange={e => updateHighlight(idx, 'desc', e.target.value)} />
                                    </div>
                                    <div className="mt-4">
                                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-4 mb-3 block italic">Gradient Theme</label>
                                        <div className="flex flex-wrap gap-2">
                                            {GRADIENT_OPTIONS.map(g => (
                                                <button key={g} onClick={() => updateHighlight(idx, 'gradient', g)} className={`w-10 h-10 rounded-xl bg-gradient-to-r ${g} border-2 transition-all ${h.gradient === g ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'}`} />
                                            ))}
                                        </div>
                                    </div>
                                    {/* Live Preview */}
                                    <div className="mt-6 p-5 bg-black/30 rounded-2xl border border-white/5">
                                        <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-3">Live Preview</p>
                                        <div className="flex items-center gap-4">
                                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-r ${h.gradient} flex items-center justify-center shadow-lg shrink-0`}>
                                                <i className={`${h.icon} text-white text-sm`}></i>
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-white">{h.title || 'Untitled'}</p>
                                                <p className="text-[10px] text-slate-400">{h.desc || 'No description yet'}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'projects' && (
                        <div className="space-y-8">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-black text-white italic tracking-tight">Projects Manager</h3>
                                <button onClick={addProject} className="text-[10px] bg-purple-500/10 text-purple-400 px-5 py-2 rounded-full font-black uppercase tracking-widest hover:bg-purple-500/20 transition-all">+ Add Project</button>
                            </div>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Add, edit, and manage your portfolio projects. Each project shows as a card on the site.</p>

                            {(projectsData || []).map((proj) => (
                                <div key={proj.id} className="p-8 bg-white/[0.03] rounded-[2.5rem] border border-white/5 relative group space-y-6">
                                    <button onClick={() => removeProject(proj.id)} className="absolute top-6 right-6 text-red-500 opacity-0 group-hover:opacity-100 transition-all font-black text-lg">✕</button>

                                    {/* Row 1: Title, Subtitle */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 italic">
                                        <Input label="Project Title" val={proj.title} set={v => updateProject(proj.id, 'title', v)} />
                                        <Input label="Subtitle" val={proj.subtitle} set={v => updateProject(proj.id, 'subtitle', v)} />
                                    </div>

                                    {/* Row 2: Category, Status */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-4 mb-2 block italic">Category</label>
                                            <select value={proj.category || ''} onChange={e => updateProject(proj.id, 'category', e.target.value)} className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white outline-none focus:border-cyan-500 italic font-medium appearance-none cursor-pointer">
                                                {CATEGORY_OPTIONS.map(c => <option key={c} value={c} className="bg-slate-900">{c}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-4 mb-2 block italic">Status</label>
                                            <select value={proj.status || ''} onChange={e => updateProject(proj.id, 'status', e.target.value)} className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white outline-none focus:border-cyan-500 italic font-medium appearance-none cursor-pointer">
                                                {STATUS_OPTIONS.map(s => <option key={s} value={s} className="bg-slate-900">{s}</option>)}
                                            </select>
                                        </div>
                                    </div>

                                    {/* Description */}
                                    <div className="italic">
                                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-4 mb-2 block italic">Description</label>
                                        <textarea className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white outline-none focus:border-cyan-500 min-h-[100px] resize-none italic font-medium" value={proj.description || ''} onChange={e => updateProject(proj.id, 'description', e.target.value)} />
                                    </div>

                                    {/* Links */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 italic">
                                        <Input label="Live Demo URL" val={proj.links?.live} set={v => updateProject(proj.id, 'links', { ...proj.links, live: v })} />
                                        <Input label="GitHub URL" val={proj.links?.github} set={v => updateProject(proj.id, 'links', { ...proj.links, github: v })} />
                                    </div>

                                    {/* Image URL */}
                                    <div className="italic">
                                        <Input label="Image URL (optional)" val={proj.image} set={v => updateProject(proj.id, 'image', v)} />
                                    </div>

                                    {/* Tech Stack */}
                                    <div className="space-y-3 border-l-2 border-indigo-500 pl-6 bg-white/[0.02] p-6 rounded-2xl">
                                        <div className="flex justify-between items-center">
                                            <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest italic">Tech Stack</h4>
                                            <button onClick={() => addProjectTech(proj.id)} className="text-[9px] bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full font-bold">+ Add</button>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {(proj.techStack || []).map((t, i) => (
                                                <div key={i} className="flex items-center bg-indigo-500/10 border border-indigo-400/30 px-3 py-2 rounded-xl">
                                                    <input className="bg-transparent outline-none text-indigo-300 font-bold w-20 text-xs italic" value={t} onChange={e => updateProjectTech(proj.id, i, e.target.value)} placeholder="Tech" />
                                                    <button onClick={() => removeProjectTech(proj.id, i)} className="ml-1 text-red-500 text-xs font-black">✕</button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Highlights */}
                                    <div className="space-y-3 border-l-2 border-purple-500 pl-6 bg-white/[0.02] p-6 rounded-2xl">
                                        <div className="flex justify-between items-center">
                                            <h4 className="text-[10px] font-black text-purple-400 uppercase tracking-widest italic">Key Highlights</h4>
                                            <button onClick={() => addProjectHighlight(proj.id)} className="text-[9px] bg-purple-500/10 text-purple-400 px-3 py-1 rounded-full font-bold">+ Add</button>
                                        </div>
                                        <div className="space-y-2">
                                            {(proj.highlights || []).map((h, i) => (
                                                <div key={i} className="flex items-center gap-2">
                                                    <input className="flex-1 p-3 bg-black/30 rounded-xl border border-white/5 text-white outline-none focus:border-purple-500 text-xs italic font-medium" value={h} onChange={e => updateProjectHighlight(proj.id, i, e.target.value)} placeholder="Highlight feature" />
                                                    <button onClick={() => removeProjectHighlight(proj.id, i)} className="text-red-500 text-xs font-black">✕</button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Live Preview Mini */}
                                    <div className="p-5 bg-black/30 rounded-2xl border border-white/5">
                                        <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-3">Card Preview</p>
                                        <div className="flex items-start gap-4">
                                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center text-2xl font-black text-white italic shrink-0">
                                                {(proj.title || '?').split(' ').map(w => w[0]).join('').slice(0, 2)}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-black text-white truncate">{proj.title || 'Untitled Project'}</p>
                                                <p className="text-[10px] text-cyan-400 font-bold">{proj.subtitle || 'No subtitle'}</p>
                                                <div className="flex gap-2 mt-2 flex-wrap">
                                                    <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${proj.status === 'Live' ? 'bg-emerald-500/20 text-emerald-400' : proj.status === 'In Progress' ? 'bg-amber-500/20 text-amber-400' : 'bg-cyan-500/20 text-cyan-400'}`}>{proj.status}</span>
                                                    <span className="text-[8px] font-bold text-slate-500 uppercase">{proj.category}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {(!projectsData || projectsData.length === 0) && (
                                <div className="text-center py-16 bg-white/[0.02] rounded-[2.5rem] border border-dashed border-white/10">
                                    <p className="text-4xl mb-4">🚀</p>
                                    <p className="text-sm font-black text-slate-400 italic">No projects yet</p>
                                    <p className="text-[10px] text-slate-600 mt-2">Click "+ Add Project" to showcase your work</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
          </div>
        </div>
      </div>

      {showSuccess && (
        <div className="fixed bottom-12 right-12 bg-emerald-500 text-black px-10 py-5 rounded-full font-black uppercase text-[10px] shadow-2xl animate-bounce italic z-[1000]">
          ✨ Sync Successful
        </div>
      )}

      {imageToCrop && (
        <div className="absolute inset-0 z-[1000] bg-black flex flex-col p-10">
          <div className="relative flex-1"><Cropper image={imageToCrop} crop={crop} zoom={zoom} aspect={1} onCropChange={setCrop} onCropComplete={onCropComplete} onZoomChange={setZoom} /></div>
          <button onClick={createCroppedImage} className="mt-10 py-5 bg-indigo-600 text-white font-black rounded-2xl uppercase tracking-widest">Crop Avatar</button>
        </div>
      )}
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
        .animate-fade-in { animation: fadeIn 0.5s ease-out forwards; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}

const Input = ({ label, val, set }) => (
  <div className="w-full">
    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-4 mb-2 block italic">{label}</label>
    <input type="text" value={val || ''} onChange={e => set(e.target.value)} className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white outline-none focus:border-cyan-500 transition-all italic font-medium" />
  </div>
);

export default AdminSettings;