import { useState, useEffect, useCallback } from 'react';
import heic2any from 'heic2any';
import Cropper from 'react-easy-crop';
import { db, auth } from '../../firebase';
import { ref, get, update } from 'firebase/database';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  FiUser,
  FiInfo,
  FiFolder,
  FiClock,
  FiImage,
  FiAward,
  FiZap,
  FiShield,
  FiLock,
  FiMail,
  FiEye,
  FiEyeOff,
  FiUploadCloud,
  FiLogOut,
  FiX,
  FiPlus,
  FiTrash2,
  FiCheckCircle,
  FiAlertCircle,
  FiLoader,
  FiMenu,
  FiChevronUp,
  FiFileText,
  FiCheck,
  FiArrowUp,
  FiArrowDown,
} from 'react-icons/fi';


// Admin UID for Firebase Authentication
const ADMIN_UID = 'LUciupuE57aOBMgNQ7f7NjBm4kw1';

// Convert a File/Blob to a base64 data URL
const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
};

const uploadResumeToDatabase = (file) => fileToBase64(file);

// Live icon preview helper for social links (preserves existing FontAwesome classes in database)
const getLiveIcon = (url) => {
  if (!url) return 'fa-link text-slate-500';
  const link = url.toLowerCase();
  if (link.includes('github.com')) return 'fa-github text-white';
  if (link.includes('linkedin.com')) return 'fa-linkedin-in text-cyan-400';
  if (link.includes('instagram.com')) return 'fa-instagram text-pink-500';
  if (link.includes('twitter.com') || link.includes('x.com')) return 'fa-x-twitter text-white';
  if (link.includes('facebook.com')) return 'fa-facebook-f text-blue-500';
  if (link.includes('threads.net')) return 'fa-threads text-white';
  if (link.includes('whatsapp.com') || link.includes('wa.me')) return 'fa-whatsapp text-emerald-400';
  if (link.includes('youtube.com')) return 'fa-youtube text-red-500';
  return 'fa-link text-cyan-400';
};

function AdminSettings({ isOpen, onClose }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Image cropping states
  const [imageToCrop, setImageToCrop] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const THEME_MAP = {
    'from-cyan-400 to-blue-500': 'shadow-cyan-500/20',
    'from-blue-500 to-indigo-500': 'shadow-blue-500/20',
    'from-indigo-500 to-purple-500': 'shadow-purple-500/20',
    'from-purple-500 to-pink-500': 'shadow-pink-500/20',
    'from-orange-400 to-red-500': 'shadow-orange-500/20',
    'from-emerald-400 to-teal-500': 'shadow-emerald-500/20',
  };

  // Original Data Objects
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
      { name: 'LinkedIn', url: 'https://www.linkedin.com/in/shakti-singh-b9b6ba2a6/' },
    ],
    description: 'Pursuing B.Tech in Computer Science with specialization in IOTBC...',
    techStack: [],
    currentlyLearning: [],
    yearData: [],
    semesterData: [],
  });

  const [educationData, setEducationData] = useState([]);
  const [profilePic, setProfilePic] = useState(null);
  const [resumePdf, setResumePdf] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);

  const [aboutData, setAboutData] = useState({
    highlights: [
      { icon: 'fa-solid fa-code', title: 'Web Development', desc: 'Building modern, responsive apps with React, Tailwind, and Firebase.', gradient: 'from-cyan-500 to-blue-600' },
      { icon: 'fa-solid fa-database', title: 'Backend & Databases', desc: 'Working with Firebase Realtime DB, MySQL, and cloud storage solutions.', gradient: 'from-indigo-500 to-purple-600' },
      { icon: 'fa-solid fa-brain', title: 'Problem Solving', desc: 'Sharpening logical thinking through DSA and competitive coding.', gradient: 'from-pink-500 to-rose-600' },
      { icon: 'fa-solid fa-rocket', title: 'Always Learning', desc: 'Exploring new technologies, frameworks, and best practices every day.', gradient: 'from-amber-500 to-orange-600' },
    ],
  });

  const [projectsData, setProjectsData] = useState([]);

  // Restore Firebase Auth session
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user && user.uid === ADMIN_UID) {
        setIsAuthenticated(true);
        setEmail(user.email || '');
      } else {
        setIsAuthenticated(false);
        if (user) {
          signOut(auth).catch((err) => console.error('Sign-out failed:', err));
        }
      }
      setAuthChecking(false);
    });

    return unsubscribe;
  }, []);

  // One-time data load when opened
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
            if (data.projectsData) {
              const cleaned = (data.projectsData || []).map((p) => {
                let img = p.image || '';
                if (img.includes('Shakti-195/Food-Recipe-Planner/main/')) {
                  img = img.replace('/main/', '/Computer-science/');
                }
                return { ...p, image: img };
              });
              setProjectsData(cleaned);
            }
          }
        } catch (err) {
          console.error('Failed to load admin data:', err);
          setError(`Unable to load portfolio data: ${err?.message || 'Unknown error'}`);
        }
      };
      loadData();
      return () => { cancelled = true; };
    }
  }, [isOpen]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (ADMIN_UID === 'PASTE_YOUR_FIREBASE_USER_UID_HERE') {
      setError('Setup required: add your Firebase Auth UID in AdminSettings.jsx first.');
      return;
    }

    try {
      setUploading(true);
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (credential.user.uid !== ADMIN_UID) {
        await signOut(auth);
        setError('This Firebase account is not authorized for this admin panel.');
        setPassword('');
        return;
      }
      setIsAuthenticated(true);
      setEmail(credential.user.email || email.trim());
      setPassword('');
    } catch (err) {
      console.error('Firebase login failed:', err);
      const messages = {
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/invalid-credential': 'Incorrect email or password.',
        'auth/user-disabled': 'This account has been disabled.',
        'auth/too-many-requests': 'Too many attempts. Please try again later.',
        'auth/network-request-failed': 'Network error. Check your connection and retry.',
      };
      setError(messages[err.code] || err.message || 'Firebase login failed.');
      setPassword('');
    } finally {
      setUploading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsAuthenticated(false);
      setMobileMenuOpen(false);
      setPassword('');
      setError('');
    } catch (err) {
      setError('Logout failed: ' + (err.message || 'Unknown error'));
    }
  };

  // Array helpers
  const addItem = (arrName, newItem) => {
    setProfileData((prev) => ({ ...prev, [arrName]: prev[arrName] ? [...prev[arrName], newItem] : [newItem] }));
  };
  const removeItem = (arrName, idx) => {
    setProfileData((prev) => ({ ...prev, [arrName]: (prev[arrName] || []).filter((_, i) => i !== idx) }));
  };
  const updateArray = (arrName, idx, val, key) => {
    setProfileData((prev) => ({
      ...prev,
      [arrName]: (prev[arrName] || []).map((item, i) => (i === idx ? (key ? { ...item, [key]: val } : val) : item)),
    }));
  };

  // Save portfolio data, avatar and resume
  const saveAllData = async () => {
    try {
      setUploading(true);
      setError('');
      setShowSuccess(false);

      const currentUser = auth.currentUser;
      if (!currentUser || currentUser.uid !== ADMIN_UID) {
        throw new Error('Your admin session is not valid. Sign out and sign in again.');
      }

      let profilePicUrl = profilePic;
      let resumePdfUrl = resumePdf;

      if (typeof profilePic === 'string' && profilePic.startsWith('data:image/')) {
        profilePicUrl = profilePic;
      }

      if (resumeFile) {
        resumePdfUrl = await uploadResumeToDatabase(resumeFile);
      }

      const cleanedProjects = (projectsData || []).map((p) => {
        let live = p.links?.live ? String(p.links.live).trim() : '';
        if (live && !/^https?:\/\//i.test(live)) {
          live = `https://${live}`;
        }
        let github = p.links?.github ? String(p.links.github).trim() : '';
        if (github && !/^https?:\/\//i.test(github)) {
          github = `https://${github}`;
        }
        let img = p.image ? String(p.image).trim() : '';
        if (img.includes('Shakti-195/Food-Recipe-Planner/main/')) {
          img = img.replace('/main/', '/Computer-science/');
        }
        return {
          ...p,
          image: img,
          links: {
            ...p.links,
            live,
            github,
          },
        };
      });

      const payload = {
        profileData,
        educationData: educationData || null,
        aboutData,
        projectsData: cleanedProjects.length > 0 ? cleanedProjects : null,
      };

      if (profilePicUrl) payload.profilePic = profilePicUrl;

      if (resumePdfUrl) {
        await update(ref(db, 'portfolioResume'), { pdf: resumePdfUrl });
        payload.resumePdf = true;
      }

      await update(ref(db, 'portfolioData'), payload);

      if (profilePicUrl) setProfilePic(profilePicUrl);
      if (resumePdfUrl) setResumePdf(resumePdfUrl);
      setResumeFile(null);
      setError('');
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      console.error('Save failed:', err);
      const detail = err?.message || 'Unknown error';
      const code = err?.code ? ` [${err.code}]` : '';
      setError(`Save failed${code}: ${detail}`);
    } finally {
      setUploading(false);
    }
  };

  // Cropping logic
  const onCropComplete = useCallback((_, pixels) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const createCroppedImage = async () => {
    try {
      setUploading(true);
      const image = new Image();
      image.src = imageToCrop;
      await new Promise((resolve) => (image.onload = resolve));
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = 400;
      canvas.height = 400;
      ctx.drawImage(
        image,
        croppedAreaPixels.x,
        croppedAreaPixels.y,
        croppedAreaPixels.width,
        croppedAreaPixels.height,
        0,
        0,
        400,
        400
      );
      setProfilePic(canvas.toDataURL('image/jpeg', 0.85));
      setImageToCrop(null);
    } catch {
      setError('Crop Failed');
    } finally {
      setUploading(false);
    }
  };

  const handleProfilePicChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setError('');
    try {
      let imageFile = file;
      const isHeic = /image\/hei[cf]/i.test(file.type) || /\.(heic|heif)$/i.test(file.name);
      if (isHeic) {
        const converted = await heic2any({
          blob: file,
          toType: 'image/jpeg',
          quality: 0.9,
        });
        imageFile = Array.isArray(converted) ? converted[0] : converted;
      }

      const imageData = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') resolve(reader.result);
          else reject(new Error('Could not read the selected image.'));
        };
        reader.onerror = () => reject(reader.error || new Error('Could not read the selected image.'));
        reader.readAsDataURL(imageFile);
      });
      setImageToCrop(imageData);
    } catch (error) {
      console.error('Image preparation failed:', error);
      setError(`Could not open this image: ${error.message || 'Unsupported format'}`);
    } finally {
      e.target.value = '';
    }
  };

  const handleResumeChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) {
      setError('Please select a valid PDF file.');
      e.target.value = '';
      return;
    }
    const MAX_MB = 2;
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`Resume PDF is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Please compress it to under ${MAX_MB} MB and try again.`);
      e.target.value = '';
      return;
    }
    setResumeFile(file);
    setError('');
  };

  // Education helpers
  const addEducation = () => {
    const newItem = {
      id: Date.now(),
      title: '',
      institution: '',
      period: '',
      score: '',
      color: 'from-cyan-400 to-blue-500',
      glow: THEME_MAP['from-cyan-400 to-blue-500'],
    };
    setEducationData([newItem, ...educationData]);
  };
  const updateEducation = (id, field, value) => {
    setEducationData(
      educationData.map((item) =>
        item.id === id ? { ...item, [field]: value, ...(field === 'color' && { glow: THEME_MAP[value] }) } : item
      )
    );
  };

  const moveEducation = (idx, direction) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= educationData.length) return;
    const updated = [...educationData];
    [updated[idx], updated[targetIdx]] = [updated[targetIdx], updated[idx]];
    setEducationData(updated);
  };

  // About highlight helpers
  const addHighlight = () => {
    setAboutData((prev) => ({
      ...prev,
      highlights: [...(prev.highlights || []), { icon: 'fa-solid fa-star', title: '', desc: '', gradient: 'from-cyan-500 to-blue-600' }],
    }));
  };
  const updateHighlight = (idx, field, value) => {
    setAboutData((prev) => ({
      ...prev,
      highlights: (prev.highlights || []).map((h, i) => (i === idx ? { ...h, [field]: value } : h)),
    }));
  };
  const moveHighlight = (idx, direction) => {
    setAboutData((prev) => {
      const list = [...(prev.highlights || [])];
      const targetIdx = idx + direction;
      if (targetIdx < 0 || targetIdx >= list.length) return prev;
      [list[idx], list[targetIdx]] = [list[targetIdx], list[idx]];
      return { ...prev, highlights: list };
    });
  };
  const removeHighlight = (idx) => {
    setAboutData((prev) => ({
      ...prev,
      highlights: (prev.highlights || []).filter((_, i) => i !== idx),
    }));
  };

  // Project helpers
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
      highlights: [],
    };
    setProjectsData((prev) => [newProject, ...(prev || [])]);
  };
  const updateProject = (id, field, value) => {
    setProjectsData((prev) => (prev || []).map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  };
  const removeProject = (id) => {
    setProjectsData((prev) => (prev || []).filter((p) => p.id !== id));
  };
  const addProjectTech = (id) => {
    setProjectsData((prev) => (prev || []).map((p) => (p.id === id ? { ...p, techStack: [...(p.techStack || []), ''] } : p)));
  };
  const updateProjectTech = (id, idx, value) => {
    setProjectsData((prev) =>
      (prev || []).map((p) => (p.id === id ? { ...p, techStack: (p.techStack || []).map((t, i) => (i === idx ? value : t)) } : p))
    );
  };
  const removeProjectTech = (id, idx) => {
    setProjectsData((prev) =>
      (prev || []).map((p) => (p.id === id ? { ...p, techStack: (p.techStack || []).filter((_, i) => i !== idx) } : p))
    );
  };
  const addProjectHighlight = (id) => {
    setProjectsData((prev) => (prev || []).map((p) => (p.id === id ? { ...p, highlights: [...(p.highlights || []), ''] } : p)));
  };
  const updateProjectHighlight = (id, idx, value) => {
    setProjectsData((prev) =>
      (prev || []).map((p) => (p.id === id ? { ...p, highlights: (p.highlights || []).map((h, i) => (i === idx ? value : h)) } : p))
    );
  };
  const removeProjectHighlight = (id, idx) => {
    setProjectsData((prev) =>
      (prev || []).map((p) => (p.id === id ? { ...p, highlights: (p.highlights || []).filter((_, i) => i !== idx) } : p))
    );
  };

  if (!isOpen) return null;

  const GRADIENT_OPTIONS = [
    'from-cyan-500 to-blue-600',
    'from-indigo-500 to-purple-600',
    'from-pink-500 to-rose-600',
    'from-amber-500 to-orange-600',
    'from-emerald-500 to-teal-600',
    'from-violet-500 to-purple-600',
    'from-red-500 to-pink-600',
    'from-teal-500 to-cyan-600',
  ];

  const CATEGORY_OPTIONS = ['Web App', 'Automation', 'Learning', 'Mobile', 'AI/ML', 'Other'];
  const STATUS_OPTIONS = ['Live', 'In Progress', 'Ongoing', 'Completed', 'Archived'];

  // Tabs configured with tree-shakeable react-icons
  const tabs = [
    { id: 'personal', label: 'Identity', icon: FiUser },
    { id: 'about', label: 'About', icon: FiInfo },
    { id: 'projects', label: 'Projects', icon: FiFolder },
    { id: 'journey', label: 'Timeline', icon: FiClock },
    { id: 'media', label: 'Assets', icon: FiImage },
    { id: 'academic', label: 'Grades', icon: FiAward },
    { id: 'skills', label: 'Arsenal', icon: FiZap },
  ];

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-0 md:p-6 lg:p-8 font-sans text-slate-100 overflow-hidden">
      <div className="relative w-full h-full md:h-[90vh] md:max-w-6xl lg:max-w-7xl flex flex-col md:flex-row bg-[#0B1020] md:rounded-3xl border border-slate-800/80 shadow-2xl overflow-hidden animate-fade-in">

        {/* --- DESKTOP SIDEBAR --- */}
        <aside className="hidden md:flex w-64 lg:w-72 shrink-0 flex-col bg-slate-950/70 border-r border-slate-800/80">
          {/* Header Brand */}
          <div className="p-6 border-b border-slate-800/60">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-slate-950 shadow-md shadow-cyan-500/20">
                <FiShield className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold tracking-tight text-white flex items-center gap-2">
                  Console V3
                  <span className={`w-2 h-2 rounded-full ${isAuthenticated ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} />
                </h2>
                <p className="text-[11px] font-medium text-slate-400">Portfolio Dashboard</p>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          {isAuthenticated && (
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1 custom-scrollbar">
              {tabs.map((tab) => {
                const IconComponent = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 text-left ${
                      isActive
                        ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-sm shadow-cyan-500/5'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'
                    }`}
                  >
                    <IconComponent className={`w-4 h-4 shrink-0 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          )}

          {/* Sidebar Footer: Save and Sign out */}
          <div className="p-4 border-t border-slate-800/60 space-y-2 mt-auto bg-slate-950/40">
            {isAuthenticated && (
              <>
                <button
                  type="button"
                  onClick={saveAllData}
                  disabled={uploading}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md shadow-cyan-500/20 active:scale-[0.99] transition-all disabled:opacity-50 cursor-pointer"
                >
                  {uploading ? (
                    <>
                      <FiLoader className="w-4 h-4 animate-spin text-slate-950" />
                      <span>Syncing...</span>
                    </>
                  ) : (
                    <>
                      <FiUploadCloud className="w-4 h-4" />
                      <span>Save to Cloud</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full py-2 px-3 rounded-lg border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900 text-[11px] font-medium flex items-center justify-center gap-2 transition-all"
                >
                  <FiLogOut className="w-3.5 h-3.5" />
                  <span className="truncate">Sign out {email ? `(${email.split('@')[0]})` : ''}</span>
                </button>
              </>
            )}
          </div>
        </aside>

        {/* --- MOBILE COMPACT HEADER --- */}
        <div className="md:hidden flex items-center justify-between p-4 bg-slate-950/90 border-b border-slate-800/80 shrink-0 z-40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-slate-950 shadow-sm">
              <FiShield className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                Console V3
                <span className={`w-1.5 h-1.5 rounded-full ${isAuthenticated ? 'bg-emerald-400' : 'bg-rose-500'}`} />
              </span>
              {isAuthenticated && (
                <span className="text-[10px] text-cyan-400 uppercase font-semibold">
                  {tabs.find((t) => t.id === activeTab)?.label}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/30 transition-all"
                  aria-label="Sign out"
                  title="Sign out"
                >
                  <FiLogOut className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-all"
                  aria-label="Toggle navigation menu"
                >
                  {mobileMenuOpen ? <FiChevronUp className="w-4 h-4" /> : <FiMenu className="w-4 h-4" />}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-all"
              aria-label="Close admin modal"
            >
              <FiX className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* --- MOBILE COLLAPSIBLE DRAWER / MENU --- */}
        {isAuthenticated && mobileMenuOpen && (
          <div className="md:hidden bg-slate-950/95 border-b border-slate-800 p-3 space-y-1 z-30 animate-fade-in shrink-0">
            <div className="grid grid-cols-2 gap-1.5 mb-3">
              {tabs.map((tab) => {
                const IconComponent = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold ${
                      isActive
                        ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                        : 'text-slate-400 hover:bg-slate-900/60'
                    }`}
                  >
                    <IconComponent className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2 pt-2 border-t border-slate-800/80">
              <button
                type="button"
                onClick={saveAllData}
                disabled={uploading}
                className="flex-1 py-2 px-3 bg-cyan-500 text-slate-950 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5"
              >
                {uploading ? <FiLoader className="w-3.5 h-3.5 animate-spin" /> : <FiUploadCloud className="w-3.5 h-3.5" />}
                <span>Save</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="py-2 px-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <FiLogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}

        {/* --- MOBILE HORIZONTAL TABS BAR (Quick Switching) --- */}
        {isAuthenticated && !mobileMenuOpen && (
          <div className="md:hidden flex overflow-x-auto gap-1.5 p-2 bg-slate-950/60 border-b border-slate-800/80 shrink-0 custom-scrollbar">
            {tabs.map((tab) => {
              const IconComponent = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold shrink-0 transition-all ${
                    isActive
                      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-sm'
                      : 'text-slate-400 bg-slate-900/40 border border-slate-800/60 hover:text-slate-200'
                  }`}
                >
                  <IconComponent className="w-3 h-3" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* --- MAIN CONTENT AREA --- */}
        <main className="flex-1 flex flex-col relative overflow-hidden bg-[#070D1D]/50">
          {/* Top Desktop Close Action */}
          <div className="hidden md:flex items-center justify-between px-8 py-4 border-b border-slate-800/60 shrink-0">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
              <span className="text-slate-500">Dashboard</span>
              <span>/</span>
              <span className="text-cyan-400 font-semibold uppercase tracking-wider">
                {tabs.find((t) => t.id === activeTab)?.label}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 transition-all"
              aria-label="Close dashboard"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Content Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 lg:p-10 custom-scrollbar">
            {authChecking ? (
              <div className="h-full flex flex-col items-center justify-center gap-3 text-slate-400 py-20">
                <FiLoader className="w-6 h-6 animate-spin text-cyan-400" />
                <span className="text-xs font-medium">Verifying Firebase session...</span>
              </div>
            ) : !isAuthenticated ? (
              /* --- LOGIN CARD --- */
              <div className="min-h-[70vh] flex items-center justify-center py-8">
                <div className="w-full max-w-md bg-slate-950/80 border border-slate-800/90 rounded-2xl p-6 sm:p-8 shadow-2xl relative animate-fade-in">
                  {/* Lock Shield Icon */}
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-5 shadow-inner">
                    <FiLock className="w-6 h-6" />
                  </div>

                  <div className="text-center mb-6">
                    <h3 className="text-xl font-bold tracking-tight text-white">Admin Console</h3>
                    <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                      Authorized portfolio management. Sign in with your registered admin credentials.
                    </p>
                  </div>

                  <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300 block mb-1.5">Email Address</label>
                      <div className="relative">
                        <FiMail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="admin@example.com"
                          autoComplete="username"
                          required
                          className="w-full pl-10 pr-4 py-2.5 bg-slate-900/70 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 transition-all font-sans"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-slate-300 block mb-1.5">Password</label>
                      <div className="relative">
                        <FiLock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••••••"
                          autoComplete="current-password"
                          required
                          className="w-full pl-10 pr-10 py-2.5 bg-slate-900/70 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 transition-all font-sans"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-200"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {error && (
                      <div
                        role="alert"
                        className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300 flex items-start gap-2 animate-fade-in"
                      >
                        <FiAlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                        <span>{error}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={uploading}
                      className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 active:scale-[0.99] transition-all disabled:opacity-50 cursor-pointer mt-2"
                    >
                      {uploading ? (
                        <>
                          <FiLoader className="w-4 h-4 animate-spin text-slate-950" />
                          <span>Signing in...</span>
                        </>
                      ) : (
                        <span>Sign in securely</span>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              /* --- AUTHENTICATED TABS CONTENT --- */
              <div className="max-w-4xl mx-auto space-y-6 pb-20">
                {/* Global Error Banner */}
                {error && (
                  <div
                    role="alert"
                    className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-5 py-3 text-xs font-medium text-rose-300 flex items-start gap-2.5 animate-fade-in shadow-sm"
                  >
                    <FiAlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                    <span className="flex-1">{error}</span>
                    <button type="button" onClick={() => setError('')} className="text-rose-400 hover:text-rose-200">
                      <FiX className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* ================= IDENTITY TAB ================= */}
                {activeTab === 'personal' && (
                  <div className="space-y-6">
                    <SectionHeader
                      title="Profile Identity"
                      description="Manage your primary branding, bio, contact details, and public social presence."
                    />

                    {/* Card 1: Core Details */}
                    <AdminCard title="Core Information" icon={FiUser}>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <TextInput label="Public Name" value={profileData.name} onChange={(v) => setProfileData({ ...profileData, name: v })} />
                        <TextInput label="Live Location" value={profileData.location} onChange={(v) => setProfileData({ ...profileData, location: v })} />
                        <TextInput label="Tagline" value={profileData.tagline} onChange={(v) => setProfileData({ ...profileData, tagline: v })} />
                        <TextInput label="Institution / University" value={profileData.college} onChange={(v) => setProfileData({ ...profileData, college: v })} />
                        <div className="sm:col-span-2">
                          <TextInput label="Specialization" value={profileData.specialization} onChange={(v) => setProfileData({ ...profileData, specialization: v })} />
                        </div>
                      </div>
                    </AdminCard>

                    {/* Card 2: Academic & Hero Stats */}
                    <AdminCard title="Academic & Hero Stats" icon={FiAward} badge="Live on Hero">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <TextInput label="Current Year" value={profileData.currentYear} onChange={(v) => setProfileData({ ...profileData, currentYear: v })} placeholder="e.g. 3rd Year" />
                        <TextInput label="Current Semester" value={profileData.currentSemester} onChange={(v) => setProfileData({ ...profileData, currentSemester: v })} placeholder="e.g. 6th Sem" />
                        <TextInput
                          label="Latest SGPA / CGPA"
                          type="number"
                          step="0.01"
                          value={profileData.latestSGPA ?? ''}
                          onChange={(v) => setProfileData({ ...profileData, latestSGPA: parseFloat(v) || 0 })}
                        />
                        <TextInput
                          label="Total Projects"
                          type="number"
                          value={profileData.totalProjects ?? ''}
                          onChange={(v) => setProfileData({ ...profileData, totalProjects: parseInt(v, 10) || 0 })}
                        />
                        <div className="sm:col-span-2 lg:col-span-2">
                          <TextInput label="Total Skills Badge" value={profileData.totalSkills} onChange={(v) => setProfileData({ ...profileData, totalSkills: v })} placeholder="e.g. 10+" />
                        </div>
                      </div>
                    </AdminCard>

                    {/* Card 3: Contact Numbers */}
                    <AdminCard
                      title="Voice & Contact Numbers"
                      icon={FiCheck}
                      action={
                        <button
                          type="button"
                          onClick={() => addItem('contactNumbers', { label: '', number: '' })}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-semibold flex items-center gap-1.5 transition-all"
                        >
                          <FiPlus className="w-3.5 h-3.5" />
                          <span>Add Number</span>
                        </button>
                      }
                    >
                      <div className="space-y-3">
                        {(profileData.contactNumbers || []).map((item, idx) => (
                          <div key={idx} className="flex items-center gap-3 bg-slate-950/40 p-3 rounded-xl border border-slate-800/80">
                            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <TextInput label="Label" value={item.label} onChange={(v) => updateArray('contactNumbers', idx, v, 'label')} placeholder="Primary / Mobile" />
                              <TextInput label="Phone Number" value={item.number} onChange={(v) => updateArray('contactNumbers', idx, v, 'number')} placeholder="+91 ..." />
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem('contactNumbers', idx)}
                              className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all"
                              aria-label="Remove contact number"
                            >
                              <FiTrash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </AdminCard>

                    {/* Card 4: Social Links */}
                    <AdminCard
                      title="Digital Pulse & Social Profiles"
                      icon={FiUser}
                      action={
                        <button
                          type="button"
                          onClick={() => addItem('socialLinks', { name: '', url: '' })}
                          className="px-3 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 text-xs font-semibold flex items-center gap-1.5 transition-all"
                        >
                          <FiPlus className="w-3.5 h-3.5" />
                          <span>Add Link</span>
                        </button>
                      }
                    >
                      <div className="space-y-3">
                        {(profileData.socialLinks || []).map((item, idx) => (
                          <div key={idx} className="flex flex-col sm:flex-row items-start sm:items-center gap-3 bg-slate-950/40 p-3.5 rounded-xl border border-slate-800/80">
                            <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                              <i className={`fab ${getLiveIcon(item.url)} text-lg`} />
                            </div>
                            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                              <TextInput label="Platform Name" value={item.name} onChange={(v) => updateArray('socialLinks', idx, v, 'name')} placeholder="GitHub / LinkedIn" />
                              <TextInput label="Profile URL" value={item.url} onChange={(v) => updateArray('socialLinks', idx, v, 'url')} placeholder="https://..." />
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem('socialLinks', idx)}
                              className="self-end sm:self-center p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all"
                              aria-label="Remove social link"
                            >
                              <FiTrash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </AdminCard>

                    {/* Card 5: Narrative Description */}
                    <AdminCard title="Hero Bio & Narrative Description" icon={FiInfo}>
                      <TextArea
                        label="Description Text"
                        value={profileData.description}
                        onChange={(v) => setProfileData({ ...profileData, description: v })}
                        rows={4}
                        placeholder="Detailed narrative describing your technical focus..."
                      />
                    </AdminCard>
                  </div>
                )}

                {/* ================= ABOUT TAB ================= */}
                {activeTab === 'about' && (
                  <div className="space-y-6">
                    <SectionHeader
                      title="About Highlights"
                      description="Edit and reorganize the feature highlight cards displayed in the About section."
                      action={
                        <button
                          type="button"
                          onClick={addHighlight}
                          className="px-3.5 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 text-xs font-semibold flex items-center gap-1.5 transition-all"
                        >
                          <FiPlus className="w-3.5 h-3.5" />
                          <span>Add Highlight Card</span>
                        </button>
                      }
                    />

                    <div className="space-y-4">
                      {(aboutData.highlights || []).map((h, idx) => (
                        <div key={idx} className="bg-slate-900/50 border border-slate-800/90 rounded-2xl p-5 md:p-6 space-y-4 relative group">
                          {/* Action Controls: Move Up, Move Down, Delete */}
                          <div className="absolute top-4 right-4 flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveHighlight(idx, -1)}
                              disabled={idx === 0}
                              className="p-2 text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 rounded-lg transition-all disabled:opacity-30 disabled:pointer-events-none"
                              aria-label="Move highlight up"
                              title="Move Up"
                            >
                              <FiArrowUp className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveHighlight(idx, 1)}
                              disabled={idx === (aboutData.highlights || []).length - 1}
                              className="p-2 text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 rounded-lg transition-all disabled:opacity-30 disabled:pointer-events-none"
                              aria-label="Move highlight down"
                              title="Move Down"
                            >
                              <FiArrowDown className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeHighlight(idx)}
                              className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all"
                              aria-label="Remove highlight card"
                              title="Delete Highlight"
                            >
                              <FiTrash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pr-24">
                            <TextInput label="Card Title" value={h.title} onChange={(v) => updateHighlight(idx, 'title', v)} placeholder="e.g. Web Development" />
                            <TextInput label="FontAwesome Icon Class" value={h.icon} onChange={(v) => updateHighlight(idx, 'icon', v)} placeholder="fa-solid fa-code" />
                          </div>

                          <TextArea label="Description" value={h.desc || ''} onChange={(v) => updateHighlight(idx, 'desc', v)} rows={2} placeholder="Brief summary of this focus area..." />

                          {/* Gradient Swatches */}
                          <div>
                            <label className="text-[11px] font-semibold text-slate-300 block mb-2">Accent Gradient</label>
                            <div className="flex flex-wrap gap-2">
                              {GRADIENT_OPTIONS.map((g) => (
                                <button
                                  key={g}
                                  type="button"
                                  onClick={() => updateHighlight(idx, 'gradient', g)}
                                  className={`w-8 h-8 rounded-lg bg-gradient-to-r ${g} border-2 transition-all ${
                                    h.gradient === g ? 'border-white scale-110 shadow-md' : 'border-transparent opacity-60 hover:opacity-100'
                                  }`}
                                  aria-label={`Select gradient ${g}`}
                                />
                              ))}
                            </div>
                          </div>

                          {/* Compact Live Preview */}
                          <div className="pt-3 border-t border-slate-800/70">
                            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block mb-2">Live Preview</span>
                            <div className="flex items-center gap-3.5 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
                              <div className={`w-10 h-10 rounded-xl bg-gradient-to-r ${h.gradient} flex items-center justify-center text-white shrink-0 shadow-sm`}>
                                <i className={`${h.icon} text-sm`} />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-white truncate">{h.title || 'Untitled Card'}</p>
                                <p className="text-xs text-slate-400 line-clamp-1">{h.desc || 'No description entered'}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ================= PROJECTS TAB ================= */}
                {activeTab === 'projects' && (
                  <div className="space-y-6">
                    <SectionHeader
                      title="Projects Manager"
                      description="Create and refine portfolio projects with categories, status, links, and highlights."
                      action={
                        <button
                          type="button"
                          onClick={addProject}
                          className="px-3.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 text-xs font-semibold flex items-center gap-1.5 transition-all"
                        >
                          <FiPlus className="w-3.5 h-3.5" />
                          <span>Add Project</span>
                        </button>
                      }
                    />

                    {(!projectsData || projectsData.length === 0) ? (
                      <div className="text-center py-16 bg-slate-900/30 rounded-2xl border border-dashed border-slate-800 p-8">
                        <FiFolder className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                        <p className="text-sm font-bold text-slate-300">No projects added yet</p>
                        <p className="text-xs text-slate-500 mt-1">Click "+ Add Project" to showcase your work.</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {projectsData.map((proj) => (
                          <div key={proj.id} className="bg-slate-900/50 border border-slate-800/90 rounded-2xl p-5 md:p-6 space-y-5 relative">
                            {/* Card Header */}
                            <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
                              <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold text-xs">
                                  {proj.title ? proj.title[0].toUpperCase() : 'P'}
                                </div>
                                <span className="text-sm font-bold text-white truncate max-w-xs">{proj.title || 'New Project'}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeProject(proj.id)}
                                className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all"
                                aria-label="Delete project"
                              >
                                <FiTrash2 className="w-4 h-4" />
                              </button>
                            </div>

                            {/* Core Inputs */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <TextInput label="Project Title" value={proj.title} onChange={(v) => updateProject(proj.id, 'title', v)} placeholder="e.g. RecipeVerse" />
                              <TextInput label="Subtitle" value={proj.subtitle} onChange={(v) => updateProject(proj.id, 'subtitle', v)} placeholder="e.g. Full-Stack Recipe Planner" />
                              <div>
                                <label className="text-[11px] font-semibold text-slate-300 block mb-1.5">Category</label>
                                <select
                                  value={proj.category || 'Web App'}
                                  onChange={(e) => updateProject(proj.id, 'category', e.target.value)}
                                  className="w-full px-3.5 py-2.5 bg-slate-900/70 border border-slate-800 rounded-xl text-sm text-slate-200 outline-none focus:border-cyan-500 transition-all cursor-pointer"
                                >
                                  {CATEGORY_OPTIONS.map((c) => (
                                    <option key={c} value={c} className="bg-slate-900 text-slate-200">{c}</option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="text-[11px] font-semibold text-slate-300 block mb-1.5">Status</label>
                                <select
                                  value={proj.status || 'In Progress'}
                                  onChange={(e) => updateProject(proj.id, 'status', e.target.value)}
                                  className="w-full px-3.5 py-2.5 bg-slate-900/70 border border-slate-800 rounded-xl text-sm text-slate-200 outline-none focus:border-cyan-500 transition-all cursor-pointer"
                                >
                                  {STATUS_OPTIONS.map((s) => (
                                    <option key={s} value={s} className="bg-slate-900 text-slate-200">{s}</option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            {/* Description */}
                            <TextArea label="Description" value={proj.description || ''} onChange={(v) => updateProject(proj.id, 'description', v)} rows={3} placeholder="Comprehensive description of the application..." />

                            {/* URLs */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <TextInput label="Live Demo URL" value={proj.links?.live || ''} onChange={(v) => updateProject(proj.id, 'links', { ...proj.links, live: v })} placeholder="https://..." />
                                {proj.links?.live && (
                                  <a
                                    href={proj.links.live.startsWith('http') ? proj.links.live : `https://${proj.links.live}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 text-[11px] text-cyan-400 hover:text-cyan-300 mt-1 font-medium hover:underline"
                                  >
                                    Test Live Link ↗
                                  </a>
                                )}
                              </div>
                              <div>
                                <TextInput label="GitHub URL" value={proj.links?.github || ''} onChange={(v) => updateProject(proj.id, 'links', { ...proj.links, github: v })} placeholder="https://github.com/..." />
                                {proj.links?.github && (
                                  <a
                                    href={proj.links.github.startsWith('http') ? proj.links.github : `https://${proj.links.github}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-300 mt-1 font-medium hover:underline"
                                  >
                                    Test GitHub Link ↗
                                  </a>
                                )}
                              </div>
                            </div>

                            <div>
                              <TextInput label="Cover Image URL (optional)" value={proj.image || ''} onChange={(v) => updateProject(proj.id, 'image', v)} placeholder="https://..." />
                              {proj.image && (
                                <div className="mt-2 flex items-center gap-3 p-2.5 bg-slate-950/60 rounded-xl border border-slate-800">
                                  <div className="w-16 h-12 rounded-lg bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center shrink-0 relative">
                                    <img
                                      src={proj.image}
                                      alt="Cover preview"
                                      className="w-full h-full object-cover"
                                      onError={(e) => {
                                        e.currentTarget.style.display = 'none';
                                        if (e.currentTarget.nextElementSibling) {
                                          e.currentTarget.nextElementSibling.classList.remove('hidden');
                                        }
                                      }}
                                    />
                                    <span className="hidden text-[10px] text-rose-400 font-semibold text-center px-1">Failed</span>
                                  </div>
                                  <div className="text-[11px] text-slate-400 min-w-0 flex-1">
                                    <p className="text-slate-200 font-medium truncate">{proj.image}</p>
                                    <p className="text-slate-500 text-[10px]">Preview thumbnail</p>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Tech Stack Chips */}
                            <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800/80 space-y-2.5">
                              <div className="flex items-center justify-between">
                                <label className="text-[11px] font-semibold text-indigo-300">Tech Stack Chips</label>
                                <button
                                  type="button"
                                  onClick={() => addProjectTech(proj.id)}
                                  className="text-[11px] px-2.5 py-1 rounded-md bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 font-semibold flex items-center gap-1"
                                >
                                  <FiPlus className="w-3 h-3" /> Add Tech
                                </button>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {(proj.techStack || []).map((t, i) => (
                                  <div key={i} className="flex items-center bg-indigo-500/10 border border-indigo-500/30 px-2.5 py-1 rounded-lg">
                                    <input
                                      type="text"
                                      value={t}
                                      onChange={(e) => updateProjectTech(proj.id, i, e.target.value)}
                                      placeholder="e.g. React"
                                      className="bg-transparent text-indigo-300 font-medium text-xs outline-none w-20"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => removeProjectTech(proj.id, i)}
                                      className="ml-1 text-slate-500 hover:text-rose-400"
                                    >
                                      <FiX className="w-3 h-3" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Highlights Manager */}
                            <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800/80 space-y-2.5">
                              <div className="flex items-center justify-between">
                                <label className="text-[11px] font-semibold text-purple-300">Key Feature Highlights</label>
                                <button
                                  type="button"
                                  onClick={() => addProjectHighlight(proj.id)}
                                  className="text-[11px] px-2.5 py-1 rounded-md bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 font-semibold flex items-center gap-1"
                                >
                                  <FiPlus className="w-3 h-3" /> Add Bullet
                                </button>
                              </div>
                              <div className="space-y-2">
                                {(proj.highlights || []).map((h, i) => (
                                  <div key={i} className="flex items-center gap-2">
                                    <input
                                      type="text"
                                      value={h}
                                      onChange={(e) => updateProjectHighlight(proj.id, i, e.target.value)}
                                      placeholder="e.g. Implemented JWT auth and role-based access"
                                      className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 outline-none focus:border-purple-500"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => removeProjectHighlight(proj.id, i)}
                                      className="p-1.5 text-slate-500 hover:text-rose-400"
                                    >
                                      <FiTrash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* ================= TIMELINE TAB ================= */}
                {activeTab === 'journey' && (
                  <div className="space-y-6">
                    <SectionHeader
                      title="Timeline & Milestones"
                      description="Educational history, internships, and career milestones."
                      action={
                        <button
                          type="button"
                          onClick={addEducation}
                          className="px-3.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 text-xs font-semibold flex items-center gap-1.5 transition-all"
                        >
                          <FiPlus className="w-3.5 h-3.5" />
                          <span>Add Milestone</span>
                        </button>
                      }
                    />

                    <div className="space-y-4">
                      {educationData.map((item) => (
                        <div key={item.id} className="bg-slate-900/50 border border-slate-800/90 rounded-2xl p-5 md:p-6 space-y-4 relative">
                          <button
                            type="button"
                            onClick={() => setEducationData(educationData.filter((ed) => ed.id !== item.id))}
                            className="absolute top-4 right-4 p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all"
                            aria-label="Remove milestone"
                          >
                            <FiTrash2 className="w-4 h-4" />
                          </button>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pr-8">
                            <TextInput label="Milestone Title" value={item.title} onChange={(v) => updateEducation(item.id, 'title', v)} placeholder="e.g. B.Tech in CSE" />
                            <TextInput label="Institution" value={item.institution} onChange={(v) => updateEducation(item.id, 'institution', v)} placeholder="e.g. BBDU, Lucknow" />
                            <TextInput label="Period" value={item.period} onChange={(v) => updateEducation(item.id, 'period', v)} placeholder="2022 - 2026" />
                            <TextInput label="Score / Grade" value={item.score} onChange={(v) => updateEducation(item.id, 'score', v)} placeholder="8.55 CGPA" />
                          </div>

                          <TextArea label="Description" value={item.desc || ''} onChange={(v) => updateEducation(item.id, 'desc', v)} rows={2} placeholder="Key accomplishments or focus during this period..." />

                          {/* Accent Color */}
                          <div>
                            <label className="text-[11px] font-semibold text-slate-300 block mb-2">Accent Gradient</label>
                            <div className="flex flex-wrap gap-2">
                              {Object.keys(THEME_MAP).map((g) => (
                                <button
                                  key={g}
                                  type="button"
                                  onClick={() => updateEducation(item.id, 'color', g)}
                                  className={`w-8 h-8 rounded-lg bg-gradient-to-r ${g} border-2 transition-all ${
                                    item.color === g ? 'border-white scale-110 shadow-md' : 'border-transparent opacity-60 hover:opacity-100'
                                  }`}
                                  aria-label={`Select accent gradient ${g}`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ================= ASSETS TAB ================= */}
                {activeTab === 'media' && (
                  <div className="space-y-6">
                    <SectionHeader
                      title="Media & Document Assets"
                      description="Manage your high-resolution profile photo and curriculum vitae."
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Avatar Card */}
                      <AdminCard title="Profile Avatar" icon={FiImage}>
                        <div className="flex flex-col items-center text-center p-4 space-y-4">
                          <div className="relative w-36 h-36 rounded-full overflow-hidden border-4 border-slate-800 shadow-xl bg-slate-950 flex items-center justify-center">
                            {profilePic ? (
                              <img src={profilePic} alt="Profile preview" className="w-full h-full object-cover" />
                            ) : (
                              <FiUser className="w-16 h-16 text-slate-600" />
                            )}
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-white">Avatar Image</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">Supports JPG, PNG, HEIC (Max 5MB)</p>
                          </div>
                          <input
                            type="file"
                            id="pic-upload"
                            className="hidden"
                            onChange={handleProfilePicChange}
                            accept="image/*,.heic,.heif"
                          />
                          <label
                            htmlFor="pic-upload"
                            className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer shadow-sm transition-all"
                          >
                            Update Avatar
                          </label>
                        </div>
                      </AdminCard>

                      {/* Resume Card */}
                      <AdminCard title="Curriculum Vitae (PDF)" icon={FiFileText}>
                        <div className="flex flex-col items-center text-center p-4 space-y-4">
                          <div
                            className={`w-36 h-36 rounded-2xl flex flex-col items-center justify-center border-2 transition-all ${
                              resumePdf || resumeFile
                                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                                : 'border-slate-800 bg-slate-950/60 text-slate-600'
                            }`}
                          >
                            <FiFileText className="w-12 h-12 mb-1" />
                            <span className="text-[10px] font-bold uppercase tracking-wider">
                              {resumeFile ? 'Selected' : resumePdf ? 'Active PDF' : 'No File'}
                            </span>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-white">Resume Document</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">PDF format only (Max 2MB)</p>
                            {resumeFile && (
                              <p className="text-[11px] text-emerald-400 font-semibold mt-1">
                                Ready to upload: {resumeFile.name}
                              </p>
                            )}
                          </div>
                          <input
                            type="file"
                            id="resume-upload"
                            className="hidden"
                            accept="application/pdf,.pdf"
                            onChange={handleResumeChange}
                          />
                          <label
                            htmlFor="resume-upload"
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer shadow-sm transition-all"
                          >
                            {resumePdf || resumeFile ? 'Replace CV' : 'Upload CV'}
                          </label>
                        </div>
                      </AdminCard>
                    </div>
                  </div>
                )}

                {/* ================= GRADES TAB ================= */}
                {activeTab === 'academic' && (
                  <div className="space-y-6">
                    <SectionHeader
                      title="Academic Grades"
                      description="Semester-wise and year-wise performance metrics."
                      action={
                        <button
                          type="button"
                          onClick={() => addItem('yearData', { year: '', cgpa: '' })}
                          className="px-3.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 text-xs font-semibold flex items-center gap-1.5 transition-all"
                        >
                          <FiPlus className="w-3.5 h-3.5" />
                          <span>Add Year</span>
                        </button>
                      }
                    />

                    <AdminCard title="Yearly CGPA Records" icon={FiAward}>
                      <div className="space-y-3">
                        {(profileData.yearData || []).map((y, i) => (
                          <div key={i} className="flex items-center gap-3 bg-slate-950/40 p-3 rounded-xl border border-slate-800/80">
                            <input
                              type="text"
                              value={y.year}
                              placeholder="Academic Year (e.g. 1st Year)"
                              onChange={(e) => updateArray('yearData', i, e.target.value, 'year')}
                              className="flex-1 px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white outline-none focus:border-cyan-500"
                            />
                            <input
                              type="number"
                              step="0.01"
                              value={y.cgpa}
                              placeholder="CGPA"
                              onChange={(e) => updateArray('yearData', i, e.target.value, 'cgpa')}
                              className="w-28 px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white outline-none focus:border-cyan-500"
                            />
                            <button
                              type="button"
                              onClick={() => removeItem('yearData', i)}
                              className="p-2 text-slate-500 hover:text-rose-400 rounded-lg"
                              aria-label="Remove year record"
                            >
                              <FiTrash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </AdminCard>


<AdminCard
  title="Semester-wise SGPA Records"
  icon={FiAward}
  action={
    <button
      type="button"
      onClick={() =>
        addItem('semesterData', {
          semester: '',
          sgpa: ''
        })
      }
      className="px-3.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 text-xs font-semibold"
    >
      + Add Semester
    </button>
  }
>
  <div className="space-y-3">
    {(profileData.semesterData || []).map((s, i) => (
      <div
        key={i}
        className="flex items-center gap-3 bg-slate-950/40 p-3 rounded-xl border border-slate-800/80"
      >
        <input
          type="text"
          value={s.semester || ''}
          placeholder="e.g. 1st Semester"
          onChange={(e) =>
            updateArray('semesterData', i, e.target.value, 'semester')
          }
          className="flex-1 px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white outline-none focus:border-cyan-500"
        />

        <input
          type="number"
          step="0.01"
          value={s.sgpa ?? ''}
          placeholder="SGPA"
          onChange={(e) =>
            updateArray('semesterData', i, e.target.value, 'sgpa')
          }
          className="w-28 px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white outline-none focus:border-cyan-500"
        />

        <button
          type="button"
          onClick={() => removeItem('semesterData', i)}
          className="p-2 text-slate-500 hover:text-rose-400 rounded-lg"
          aria-label="Remove semester"
        >
          <FiTrash2 className="w-4 h-4" />
        </button>
      </div>
    ))}
  </div>
</AdminCard>

                  </div>
                )}

                {/* ================= ARSENAL / SKILLS TAB ================= */}
                {activeTab === 'skills' && (
                  <div className="space-y-6">
                    <SectionHeader
                      title="Technical Arsenal & Learning"
                      description="Languages, frameworks, database systems, and active study subjects."
                    />

                    {/* Tech Stack Card */}
                    <AdminCard
                      title="Core Tech Stack"
                      icon={FiZap}
                      action={
                        <button
                          type="button"
                          onClick={() => addItem('techStack', '')}
                          className="px-3 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 text-xs font-semibold flex items-center gap-1.5 transition-all"
                        >
                          <FiPlus className="w-3.5 h-3.5" />
                          <span>Add Skill</span>
                        </button>
                      }
                    >
                      <div className="flex flex-wrap gap-2.5">
                        {(profileData.techStack || []).map((t, i) => (
                          <div key={i} className="flex items-center bg-cyan-500/10 border border-cyan-500/30 px-3 py-1.5 rounded-xl">
                            <input
                              type="text"
                              value={t}
                              onChange={(e) => updateArray('techStack', i, e.target.value)}
                              placeholder="Skill name"
                              className="bg-transparent text-cyan-300 font-semibold text-xs outline-none w-24"
                            />
                            <button
                              type="button"
                              onClick={() => removeItem('techStack', i)}
                              className="ml-1.5 text-slate-500 hover:text-rose-400"
                              aria-label="Remove skill"
                            >
                              <FiX className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </AdminCard>

                    {/* Currently Learning Card */}
                    <AdminCard
                      title="Currently Learning & Exploring"
                      icon={FiClock}
                      badge="Exploration"
                      action={
                        <button
                          type="button"
                          onClick={() => addItem('currentlyLearning', '')}
                          className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 text-xs font-semibold flex items-center gap-1.5 transition-all"
                        >
                          <FiPlus className="w-3.5 h-3.5" />
                          <span>Add Item</span>
                        </button>
                      }
                    >
                      <p className="text-[11px] text-slate-400 mb-3">
                        These appear in the active learning badges below your main tech stack.
                      </p>
                      <div className="flex flex-wrap gap-2.5">
                        {(profileData.currentlyLearning || []).map((t, i) => (
                          <div key={i} className="flex items-center bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-xl">
                            <input
                              type="text"
                              value={t}
                              onChange={(e) => updateArray('currentlyLearning', i, e.target.value)}
                              placeholder="e.g. Next.js"
                              className="bg-transparent text-amber-300 font-semibold text-xs outline-none w-28"
                            />
                            <button
                              type="button"
                              onClick={() => removeItem('currentlyLearning', i)}
                              className="ml-1.5 text-slate-500 hover:text-rose-400"
                              aria-label="Remove item"
                            >
                              <FiX className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </AdminCard>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile Bottom Sticky Save Bar */}
          {isAuthenticated && (
            <div className="md:hidden p-3 bg-slate-950/95 border-t border-slate-800/80 flex items-center gap-2 shrink-0 z-40">
              <button
                type="button"
                onClick={saveAllData}
                disabled={uploading}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md shadow-cyan-500/20 active:scale-[0.99] transition-all disabled:opacity-50"
              >
                {uploading ? (
                  <>
                    <FiLoader className="w-4 h-4 animate-spin text-slate-950" />
                    <span>Syncing...</span>
                  </>
                ) : (
                  <>
                    <FiUploadCloud className="w-4 h-4" />
                    <span>Save to Cloud</span>
                  </>
                )}
              </button>
            </div>
          )}
        </main>
      </div>

      {/* --- FLOATING SUCCESS NOTIFICATION TOAST --- */}
      {showSuccess && (
        <div className="fixed bottom-6 right-6 md:bottom-8 md:right-8 bg-emerald-500 text-slate-950 px-5 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider shadow-2xl flex items-center gap-2.5 z-[1050] animate-bounce">
          <FiCheckCircle className="w-4 h-4 text-slate-950" />
          <span>Sync Successful</span>
        </div>
      )}

      {/* --- IMAGE CROPPING MODAL --- */}
      {imageToCrop && (
        <div className="fixed inset-0 z-[1100] bg-slate-950 flex flex-col p-4 sm:p-8 animate-fade-in">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 shrink-0">
            <div>
              <h3 className="text-sm font-bold text-white">Crop Profile Avatar</h3>
              <p className="text-xs text-slate-400">Position and zoom your photo to a square ratio.</p>
            </div>
            <button
              type="button"
              onClick={() => setImageToCrop(null)}
              className="p-2 text-slate-400 hover:text-white"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>
          <div className="relative flex-1 my-4 rounded-2xl overflow-hidden bg-black">
            <Cropper
              image={imageToCrop}
              crop={crop}
              zoom={zoom}
              aspect={1}
              onCropChange={setCrop}
              onCropComplete={onCropComplete}
              onZoomChange={setZoom}
            />
          </div>
          <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => setImageToCrop(null)}
              className="px-5 py-2.5 rounded-xl border border-slate-800 text-slate-300 hover:bg-slate-900 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={createCroppedImage}
              className="px-6 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-cyan-500/20"
            >
              Crop Avatar
            </button>
          </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; height: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 9999px; }
        .animate-fade-in { animation: fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes fadeIn { from { opacity: 0; transform: scale(0.99) translateY(4px); } to { opacity: 1; transform: scale(1) translateY(0); } }
      `}</style>
    </div>
  );
}

// Reusable Presentational Sub-components
function SectionHeader({ title, description, action }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-800/60">
      <div>
        <h3 className="text-lg font-bold tracking-tight text-white">{title}</h3>
        <p className="text-xs text-slate-400 mt-0.5">{description}</p>
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

function AdminCard({ title, icon: Icon, badge, action, children, className = '' }) {
  return (
    <div className={`bg-slate-900/50 border border-slate-800/80 rounded-2xl p-5 md:p-6 shadow-sm space-y-4 ${className}`}>
      <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
        <div className="flex items-center gap-2.5">
          {Icon && (
            <div className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center shrink-0">
              <Icon className="w-4 h-4" />
            </div>
          )}
          <h4 className="text-xs font-bold text-slate-200 tracking-wide uppercase">{title}</h4>
          {badge && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700/60 font-medium">
              {badge}
            </span>
          )}
        </div>
        {action && <div>{action}</div>}
      </div>
      <div>{children}</div>
    </div>
  );
}

function TextInput({ label, value, onChange, placeholder, type = 'text', step }) {
  return (
    <div className="w-full">
      <label className="text-[11px] font-semibold text-slate-400 block mb-1.5">{label}</label>
      <input
        type={type}
        step={step}
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2.5 bg-slate-900/70 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 transition-all font-sans"
      />
    </div>
  );
}

function TextArea({ label, value, onChange, placeholder, rows = 3 }) {
  return (
    <div className="w-full">
      <label className="text-[11px] font-semibold text-slate-400 block mb-1.5">{label}</label>
      <textarea
        rows={rows}
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full p-3.5 bg-slate-900/70 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 transition-all font-sans resize-none custom-scrollbar"
      />
    </div>
  );
}

export default AdminSettings;