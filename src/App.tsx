import { useState, useEffect, useRef, useCallback, cloneElement, isValidElement } from 'react';
import { 
  onAuthStateChanged, 
  User, 
  signOut 
} from 'firebase/auth';
import { 
  collection, 
  onSnapshot, 
  query, 
  where, 
  addDoc, 
  serverTimestamp, 
  doc, 
  getDoc 
} from 'firebase/firestore';
import { 
  auth, 
  db, 
  signIn, 
  testConnection, 
  OperationType, 
  handleFirestoreError 
} from './lib/firebase';
import { analyzeCoffeeMaturity, CoffeeAnalysisResult } from './services/geminiService';
import { compressImage } from './lib/imageUtils';
import { logoBase64 } from './assets/logo_base64';
import { 
  Menu,
  TrendingUp,
  Search,
  Layers,
  Camera, 
  Map as MapIcon, 
  History, 
  LayoutDashboard, 
  Thermometer, 
  Droplets, 
  CloudRain, 
  Sun, 
  Moon,
  LogOut, 
  Plus, 
  ChevronRight, 
  Clock,
  LocateFixed, 
  AlertCircle,
  Loader2,
  Bell,
  ShoppingBag,
  Users,
  Cloud,
  Wind,
  User as UserIcon,
  MapPin,
  ShieldCheck,
  Database,
  Coffee,
  X,
  Calendar,
  FileText,
  Store,
  Wrench,
  CreditCard,
  Mic,
  CheckCircle2,
  ChevronDown,
  Trash2,
  Save,
  ArrowRight,
  Image as ImageIcon,
  Briefcase,
  Newspaper,
  Bug,
  Hash,
  Download,
  Shield,
  Phone
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import jsPDF from 'jspdf';

// import { logoBase64 } from './assets/logo_base64';

// console.log("App.tsx: logoBase64 imported, length:", logoBase64?.length || 0);

// --- Types ---
interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'producer' | 'technician' | 'admin';
}

interface Parcel {
  id: string;
  name: string;
  location: { lat: number; lng: number };
  variety: string;
  area: number;
  ownerId: string;
}

interface Observation {
  id: string;
  parcelId: string;
  userId: string;
  type: 'pest' | 'disease' | 'maturity' | 'other';
  notes: string;
  imageUrl?: string;
  location: { lat: number; lng: number };
  timestamp: any;
  analysis?: CoffeeAnalysisResult;
}

// --- Mock Data for Charts ---
const chartData = [
  { name: 'Jul', value: 12 },
  { name: 'Ago', value: 16 },
  { name: 'Sep', value: 18 },
  { name: 'Oct', value: 17 },
  { name: 'Nov', value: 22 },
  { name: 'Dic', value: 12 },
  { name: 'Ene', value: 18 },
];

import { GoogleMap, useJsApiLoader, HeatmapLayer, GroundOverlay } from '@react-google-maps/api';

// --- Constants ---
const GOOGLE_MAPS_API_KEY = (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY;
const WEATHER_API_KEY = (import.meta as any).env?.VITE_WEATHER_API_KEY || "";
const MAP_CENTER = { lat: -6.23, lng: -77.86 }; // Chachapoyas, Amazonas
const MAP_CONTAINER_STYLE = { width: '100%', height: '100%' };

// --- Mock Spectra Data ---
const HEATMAP_DATA = [
  { location: { lat: -6.23, lng: -77.86 }, weight: 3 },
  { location: { lat: -6.235, lng: -77.865 }, weight: 2 },
  { location: { lat: -6.225, lng: -77.855 }, weight: 1 },
  { location: { lat: -6.24, lng: -77.87 }, weight: 4 },
  { location: { lat: -6.22, lng: -77.85 }, weight: 2 },
];

// --- Components ---

const CoffeeSmartLogo = ({ width = 200, className = "" }: { width?: number, className?: string }) => {
  return (
    <img 
      src={logoBase64} 
      alt="CoffeeSmart Logo" 
      width={width}
      className={`object-contain ${className}`}
    />
  );
};

const UniversityLogo = ({ className = "" }: { className?: string }) => (
  <div className={`flex items-center gap-2 ${className}`}>
    <div className="w-8 h-8 bg-[#003366] rounded-full flex items-center justify-center text-white font-bold text-[10px]">U</div>
    <div className="flex flex-col">
      <span className="text-[8px] font-bold text-[#003366] leading-none">UNIVERSIDAD NACIONAL</span>
      <span className="text-[10px] font-extrabold text-[#003366] leading-none tracking-tighter">TORIBIO RODRÍGUEZ DE MENDOZA</span>
    </div>
  </div>
);

const ErrorBoundary = ({ children }: { children: React.ReactNode }) => {
  const [hasError, setHasError] = useState(false);
  const [errorInfo, setErrorInfo] = useState<string | null>(null);

  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      if (event.error?.message?.startsWith('{')) {
        setHasError(true);
        setErrorInfo(event.error.message);
      }
    };
    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  if (hasError) {
    return (
      <div className="min-h-screen bg-[#1A120B] flex items-center justify-center p-6">
        <div className="glass p-8 rounded-[2.5rem] shadow-2xl max-w-md w-full border border-white/10">
          <div className="flex items-center gap-4 text-accent mb-6">
            <div className="w-12 h-12 bg-accent/20 rounded-2xl flex items-center justify-center">
              <AlertCircle size={32} />
            </div>
            <h2 className="text-2xl font-bold font-headline text-white tracking-tight">Error de Permisos</h2>
          </div>
          <p className="text-white/60 mb-8 leading-relaxed">
            Ha ocurrido un error al acceder a los datos. Esto puede deberse a que no tienes los permisos necesarios o tu sesión ha expirado.
          </p>
          <div className="bg-black/20 p-5 rounded-2xl text-[10px] font-mono overflow-auto max-h-48 mb-8 border border-white/5 text-white/40">
            {errorInfo}
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="w-full bg-accent text-white py-4 rounded-2xl font-bold font-headline hover:bg-accent/80 transition-all shadow-lg shadow-accent/20 active:scale-[0.98]"
          >
            Reintentar Acceso
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

const DynamicBackground = ({ weather = 'sunny' }: { weather?: string }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const hour = time.getHours();

  const getTheme = () => {
    let timeTheme = {
      bg: 'from-[#004D40] via-[#00695C] to-[#00796B]',
      blob1: 'bg-[#00897B]',
      blob2: 'bg-[#26A69A]',
      blob3: 'bg-[#4DB6AC]',
      overlay: 'bg-black/20',
      particles: 'bg-white/50',
    };

    if (hour >= 5 && hour < 12) { // Mañana
      if (weather === 'rainy') {
        timeTheme = {
          bg: 'from-[#263238] via-[#37474F] to-[#455A64]',
          blob1: 'bg-[#546E7A]', blob2: 'bg-[#607D8B]', blob3: 'bg-[#78909C]',
          overlay: 'bg-black/40', particles: 'bg-blue-200/40',
        };
      } else if (weather === 'cloudy') {
        timeTheme = {
          bg: 'from-[#37474F] via-[#455A64] to-[#546E7A]',
          blob1: 'bg-[#607D8B]', blob2: 'bg-[#78909C]', blob3: 'bg-[#90A4AE]',
          overlay: 'bg-black/30', particles: 'bg-white/40',
        };
      } else {
        timeTheme = {
          bg: 'from-[#004D40] via-[#00695C] to-[#00796B]',
          blob1: 'bg-[#00897B]', blob2: 'bg-[#26A69A]', blob3: 'bg-[#4DB6AC]',
          overlay: 'bg-black/20', particles: 'bg-white/50',
        };
      }
    } else if (hour >= 12 && hour < 17) { // Tarde
      if (weather === 'rainy') {
        timeTheme = {
          bg: 'from-[#2C3E50] via-[#34495E] to-[#455A64]',
          blob1: 'bg-[#546E7A]', blob2: 'bg-[#607D8B]', blob3: 'bg-[#78909C]',
          overlay: 'bg-black/40', particles: 'bg-blue-200/40',
        };
      } else if (weather === 'cloudy') {
        timeTheme = {
          bg: 'from-[#455A64] via-[#546E7A] to-[#607D8B]',
          blob1: 'bg-[#78909C]', blob2: 'bg-[#90A4AE]', blob3: 'bg-[#B0BEC5]',
          overlay: 'bg-black/30', particles: 'bg-white/40',
        };
      } else {
        timeTheme = {
          bg: 'from-[#0D47A1] via-[#1565C0] to-[#1976D2]',
          blob1: 'bg-[#1E88E5]', blob2: 'bg-[#2196F3]', blob3: 'bg-[#42A5F5]',
          overlay: 'bg-black/20', particles: 'bg-blue-100/50',
        };
      }
    } else if (hour >= 17 && hour < 19) { // Atardecer
      if (weather === 'rainy') {
        timeTheme = {
          bg: 'from-[#3E2723] via-[#4E342E] to-[#5D4037]',
          blob1: 'bg-[#6D4C41]', blob2: 'bg-[#795548]', blob3: 'bg-[#8D6E63]',
          overlay: 'bg-black/50', particles: 'bg-orange-200/30',
        };
      } else if (weather === 'cloudy') {
        timeTheme = {
          bg: 'from-[#4E342E] via-[#5D4037] to-[#6D4C41]',
          blob1: 'bg-[#795548]', blob2: 'bg-[#8D6E63]', blob3: 'bg-[#A1887F]',
          overlay: 'bg-black/40', particles: 'bg-orange-100/40',
        };
      } else {
        timeTheme = {
          bg: 'from-[#b71c1c] via-[#c62828] to-[#d84315]',
          blob1: 'bg-[#e53935]', blob2: 'bg-[#ef5350]', blob3: 'bg-[#ff7043]',
          overlay: 'bg-black/20', particles: 'bg-red-100/50',
        };
      }
    } else { // Noche
      if (weather === 'rainy') {
        timeTheme = {
          bg: 'from-[#1c2833] via-[#273746] to-[#2e4053]',
          blob1: 'bg-[#34495e]', blob2: 'bg-[#566573]', blob3: 'bg-[#2c3e50]',
          overlay: 'bg-black/60', particles: 'bg-indigo-200/30',
        };
      } else if (weather === 'cloudy') {
        timeTheme = {
          bg: 'from-[#263238] via-[#37474F] to-[#455A64]',
          blob1: 'bg-[#546E7A]', blob2: 'bg-[#607D8B]', blob3: 'bg-[#78909C]',
          overlay: 'bg-black/50', particles: 'bg-indigo-100/40',
        };
      } else {
        timeTheme = {
          bg: 'from-[#000000] via-[#1A237E] to-[#000033]',
          blob1: 'bg-[#283593]', blob2: 'bg-[#303F9F]', blob3: 'bg-[#3949AB]',
          overlay: 'bg-black/40', particles: 'bg-indigo-200/50',
        };
      }
    }
    return timeTheme;
  };

  const theme = getTheme();

  return (
    <div className={`fixed inset-0 z-0 bg-gradient-to-br ${theme.bg} transition-all duration-1000 overflow-hidden`}>
      {/* Animated Minimalist Background Blobs */}
      <motion.div 
        className={`absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full blur-[100px] ${theme.blob1} opacity-60`}
        animate={{
          x: [0, 100, 0],
          y: [0, 50, 0],
          scale: [1, 1.2, 1],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div 
        className={`absolute bottom-[-20%] right-[-10%] w-[70%] h-[70%] rounded-full blur-[120px] ${theme.blob2} opacity-50`}
        animate={{
          x: [0, -100, 0],
          y: [0, -50, 0],
          scale: [1, 1.3, 1],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div 
        className={`absolute top-[20%] left-[20%] w-[50%] h-[50%] rounded-full blur-[100px] ${theme.blob3} opacity-50`}
        animate={{
          x: [0, 50, -50, 0],
          y: [0, -50, 50, 0],
          scale: [1, 1.1, 0.9, 1],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className={`absolute inset-0 ${theme.overlay} transition-colors duration-1000 backdrop-blur-[60px]`} />

      {/* Weather Specific Animations */}
      {weather === 'rainy' && (
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
          {[...Array(40)].map((_, i) => (
            <motion.div
              key={`rain-${i}`}
              initial={{ 
                x: Math.random() * 100 + 'vw', 
                y: -20,
                opacity: Math.random() * 0.4 + 0.2,
                scaleY: Math.random() * 1.5 + 0.5
              }}
              animate={{ 
                y: '120vh',
                x: `calc(${Math.random() * 100}vw - 20px)`
              }}
              transition={{ 
                duration: Math.random() * 0.5 + 0.5, 
                repeat: Infinity, 
                ease: "linear",
                delay: Math.random() * 2
              }}
              className="absolute w-[2px] h-[40px] bg-white/40 rounded-full blur-[1px]"
              style={{ transform: 'rotate(10deg)' }}
            />
          ))}
        </div>
      )}

      {weather === 'cloudy' && (
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={`cloud-${i}`}
              initial={{ 
                x: -300, 
                y: Math.random() * 50 + '%',
                opacity: Math.random() * 0.3 + 0.1,
              }}
              animate={{ 
                x: '120vw',
              }}
              transition={{ 
                duration: Math.random() * 40 + 40, 
                repeat: Infinity, 
                ease: "linear",
                delay: Math.random() * 20
              }}
              className="absolute w-[300px] h-[100px] bg-white/20 rounded-full blur-[40px]"
            />
          ))}
        </div>
      )}

      {/* Animated Particles (Dust or Fireflies) - Reduced if raining */}
      {weather !== 'rainy' && (
        <div className="absolute inset-0 pointer-events-none z-10">
          {[...Array(30)].map((_, i) => (
            <motion.div
              key={`particle-${i}`}
              initial={{ 
                x: Math.random() * 100 + '%', 
                y: Math.random() * 100 + '%',
                opacity: Math.random() * 0.5,
                scale: Math.random() * 0.5 + 0.5
              }}
              animate={{ 
                y: [null, (Math.random() - 0.5) * 200 + '%'],
                x: [null, (Math.random() - 0.5) * 200 + '%'],
                opacity: [0.1, 0.6, 0.1],
                scale: [1, 1.2, 1]
              }}
              transition={{ 
                duration: Math.random() * 15 + 15, 
                repeat: Infinity, 
                ease: "linear" 
              }}
              className={`absolute w-1.5 h-1.5 ${theme.particles} rounded-full blur-[1.5px]`}
            />
          ))}
        </div>
      )}

      {/* Dynamic Ambient Glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{ 
            opacity: [0.05, 0.1, 0.05],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 bg-accent/5 blur-[40px]"
        />
        <motion.div 
          animate={{ 
            opacity: [0.03, 0.08, 0.03],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 bg-amber-900/5 blur-[40px]"
        />
      </div>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'analysis' | 'map' | 'history' | 'reports' | 'assistance'>('dashboard');
  const [weather, setWeather] = useState<'sunny' | 'rainy' | 'cloudy'>('sunny');
  const [currentTemp, setCurrentTemp] = useState<number>(22);
  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [observations, setObservations] = useState<Observation[]>([]);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const hour = currentTime.getHours();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  const [analysisResult, setAnalysisResult] = useState<CoffeeAnalysisResult | null>(null);

  const handleAnalyze = useCallback(async (image: string) => {
    if (!image) {
      console.warn("handleAnalyze called with empty image");
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey === "") {
      console.error("GEMINI_API_KEY is missing or invalid");
      alert("Error: La clave API de Gemini no está configurada. Por favor, añádala en los ajustes de la aplicación (Secrets).");
      return;
    }

    console.log("Starting analysis in handleAnalyze, image length:", image.length);
    const sizeInMB = (image.length * (3/4)) / (1024 * 1024);
    console.log(`Estimated image size: ${sizeInMB.toFixed(2)} MB`);
    
    if (sizeInMB > 15) {
      console.warn("Image size is quite large, this might cause issues on some devices.");
    }

    setIsAnalyzing(true);
    try {
      const result = await analyzeCoffeeMaturity(image);
      console.log("Analysis successful:", result);
      setAnalysisResult(result);
    } catch (error: any) {
      console.error('Error analyzing image:', error);
      const errorMsg = error instanceof Error ? error.message : String(error);
      alert(`Error al analizar la imagen: ${errorMsg}. Por favor, verifique su conexión y la clave API.`);
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  const handleSaveReport = async () => {
    if (!user || !analysisResult || !capturedImage) return;
    
    try {
      const observationData = {
        parcelId: parcels[0]?.id || 'default',
        userId: user.uid,
        type: 'maturity' as const,
        notes: `Análisis de madurez: ${analysisResult.maturityLevel}. Confianza: ${Math.round(analysisResult.confidence * 100)}%`,
        imageUrl: capturedImage,
        location: MAP_CENTER,
        timestamp: serverTimestamp(),
        analysis: analysisResult
      };
      
      await addDoc(collection(db, 'observations'), observationData);
      alert('Análisis guardado en el historial exitosamente');
      setCapturedImage(null);
      setAnalysisResult(null);
      setActiveTab('history');
    } catch (error) {
      console.error("Error saving report:", error);
      handleFirestoreError(error, OperationType.WRITE, 'observations');
    }
  };

  const generateCurrentAnalysisPDF = () => {
    if (!user || !analysisResult) return;
    
    const doc = new jsPDF();
    const primaryColor = "#3E2723";
    
    // Header
    doc.setFillColor(primaryColor);
    doc.rect(0, 0, 210, 40, 'F');
    
    // Add Logo
    try {
      doc.addImage(logoBase64, 'PNG', 160, 5, 40, 30);
    } catch (e) {
      console.error("Error adding logo to PDF:", e);
    }

    doc.setTextColor("#FFFFFF");
    doc.setFontSize(24);
    doc.text("REPORTE DE ANÁLISIS", 20, 25);
    doc.setFontSize(10);
    doc.text(`CoffeeSmart AI - ${userLocationName.split(',')[0]}, Perú`, 20, 32);

    // User Info
    doc.setTextColor("#3E2723");
    doc.setFontSize(12);
    doc.text(`Productor: ${user?.displayName}`, 20, 55);
    doc.text(`Finca: ${userLocationName.split(',')[1]?.trim() || userLocationName}`, 20, 62);
    doc.text(`Fecha de Análisis: ${new Date().toLocaleDateString()}`, 20, 69);
    
    // Stats Section
    doc.setDrawColor("#D7CCC8");
    doc.line(20, 75, 190, 75);
    
    doc.setFontSize(14);
    doc.setTextColor(primaryColor);
    doc.text("RESULTADOS DEL ANÁLISIS", 20, 85);
    
    doc.setFontSize(12);
    doc.setTextColor("#5D4037");
    doc.text(`Nivel de Madurez: ${analysisResult.maturityLevel}`, 20, 95);
    doc.text(`Confianza de IA: ${Math.round(analysisResult.confidence * 100)}%`, 20, 102);
    
    doc.setFontSize(10);
    doc.text(`Granos Maduros: ${analysisResult.matureCount}`, 20, 112);
    doc.text(`Granos Pintones: ${analysisResult.semiMatureCount}`, 20, 119);
    doc.text(`Granos Verdes: ${analysisResult.greenCount}`, 20, 126);

    doc.setFontSize(12);
    doc.setTextColor(primaryColor);
    doc.text("RECOMENDACIÓN", 20, 140);
    
    doc.setFontSize(10);
    doc.setTextColor("#5D4037");
    const splitRecommendation = doc.splitTextToSize(analysisResult.recommendation, 170);
    doc.text(splitRecommendation, 20, 150);

    doc.setFontSize(12);
    doc.setTextColor(primaryColor);
    doc.text("DETALLES TÉCNICOS", 20, 170 + (splitRecommendation.length * 5));
    
    doc.setFontSize(10);
    doc.setTextColor("#5D4037");
    const yTech = 180 + (splitRecommendation.length * 5);
    doc.text(`Uniformidad: ${analysisResult.phenotypicTraits.sizeUniformity}`, 20, yTech);
    doc.text(`Color: ${analysisResult.phenotypicTraits.colorIntensity}`, 20, yTech + 7);
    doc.text(`Textura: ${analysisResult.phenotypicTraits.texture}`, 20, yTech + 14);
    doc.text(`Tamaño Est.: ${analysisResult.phenotypicTraits.averageSizeEstimate}`, 20, yTech + 21);

    // Footer
    doc.setFontSize(8);
    doc.setTextColor("#8D6E63");
    doc.text("Este reporte fue generado automáticamente por CoffeeSmart AI.", 105, 285, { align: "center" });

    doc.save(`analisis-coffee-${new Date().getTime()}.pdf`);
  };

  const handleNewAnalysis = () => {
    setCapturedImage(null);
    setAnalysisResult(null);
  };

  const [showObservationForm, setShowObservationForm] = useState(false);
  const [activeSubView, setActiveSubView] = useState<null | 'cronograma' | 'mercado' | 'insumos' | 'comunidad' | 'documentacion' | 'notificaciones' | 'perfil'>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [estimatedLoad, setEstimatedLoad] = useState(500);
  const [productionCost, setProductionCost] = useState(120);
  const [notifications, setNotifications] = useState([
    { id: 1, title: "Alerta de Clima", message: "Se esperan lluvias fuertes en las próximas 24h.", time: "Hace 10 min", type: "warning", read: false },
    { id: 2, title: "Precio del Café", message: "El precio ha subido un 2% en la última hora.", time: "Hace 1h", type: "info", read: false },
    { id: 3, title: "Tarea Pendiente", message: "Recuerda realizar la fertilización hoy.", time: "Hace 3h", type: "task", read: false },
  ]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [marketTrends, setMarketTrends] = useState({
    price: 850.50,
    trend: "+2.4%",
    analysis: "Tendencia alcista por baja producción en Brasil y alta demanda de cafés lavados."
  });
  const [schedule, setSchedule] = useState([
    { id: 1, task: "Fertilización Orgánica", date: "26 Mar", status: "pending" },
    { id: 2, task: "Control de Broca", date: "28 Mar", status: "pending" },
    { id: 3, task: "Poda de Mantenimiento", date: "24 Mar", status: "completed" },
  ]);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(true);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [activeMapLayer, setActiveMapLayer] = useState<'radar' | 'soils' | 'slopes' | 'terrain'>('radar');
  const [mapCenter, setMapCenter] = useState(MAP_CENTER);
  const [userLocationName, setUserLocationName] = useState<string>("Amazonas, Chachapoyas");

  const fetchWeather = async (latitude: number, longitude: number) => {
    try {
      const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code`);
      const weatherData = await weatherResponse.json();
      if (weatherData && weatherData.current) {
        setCurrentTemp(Math.round(weatherData.current.temperature_2m));
        const code = weatherData.current.weather_code;
        if (code === 0 || code === 1) setWeather('sunny');
        else if (code >= 2 && code <= 48) setWeather('cloudy');
        else if (code >= 51) setWeather('rainy');
      }
    } catch (error) {
      console.error("Error fetching weather:", error);
    }
  };

  useEffect(() => {
    // Initial fetch for Chachapoyas
    fetchWeather(-6.2294, -77.8726);

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        const { latitude, longitude } = position.coords;
        setMapCenter({ lat: latitude, lng: longitude });
        fetchWeather(latitude, longitude);
        
        if (GOOGLE_MAPS_API_KEY) {
          try {
            const response = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_MAPS_API_KEY}`);
            const data = await response.json();
            if (data.results && data.results.length > 0) {
              const addressComponents = data.results[0].address_components;
              const city = addressComponents.find((c: any) => c.types.includes("locality"))?.long_name || 
                           addressComponents.find((c: any) => c.types.includes("administrative_area_level_2"))?.long_name;
              const state = addressComponents.find((c: any) => c.types.includes("administrative_area_level_1"))?.long_name;
              
              if (city && state) {
                setUserLocationName(`${state}, ${city}`);
              } else if (city || state) {
                setUserLocationName(city || state);
              }
            }
          } catch (error) {
            console.error("Error geocoding:", error);
          }
        }
      }, (error) => {
        console.error("Geolocation error:", error);
      });
    }
  }, []);

  useEffect(() => {
    testConnection();
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          const profileDoc = await getDoc(doc(db, 'users', currentUser.uid));
          if (profileDoc.exists()) {
            setProfile(profileDoc.data() as UserProfile);
          }
        } catch (error) {
          console.error("Error fetching profile:", error);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    const qParcels = query(collection(db, 'parcels'), where('ownerId', '==', user.uid));
    const unsubscribeParcels = onSnapshot(qParcels, (snapshot) => {
      setParcels(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Parcel)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'parcels'));

    const qObs = query(collection(db, 'observations'), where('userId', '==', user.uid));
    const unsubscribeObs = onSnapshot(qObs, (snapshot) => {
      setObservations(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Observation)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'observations'));

    return () => {
      unsubscribeParcels();
      unsubscribeObs();
    };
  }, [user]);

  useEffect(() => {
    if (activeTab === 'analysis' && !capturedImage) {
      const timer = setTimeout(() => {
        document.getElementById('camera-input')?.click();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [activeTab, capturedImage]);

  const handleSignIn = async () => {
    try {
      await signIn();
    } catch (error) {
      console.error("Sign in failed:", error);
    }
  };

  const formatUserName = (name: string | null | undefined) => {
    if (!name) return "Usuario";
    const parts = name.split(' ');
    if (parts.length <= 2) return name;
    // Get first name and first surname
    // For "Miguel Angel Pachas", parts are ["Miguel", "Angel", "Pachas"]
    // We want "Miguel Pachas"
    return `${parts[0]} ${parts[parts.length - 1]}`;
  };

  const checkApiKey = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey === "") {
      alert("Clave API de Gemini NO detectada o es el valor por defecto. Por favor, configúrela en los ajustes de la aplicación (Secrets).");
    } else {
      alert(`Clave API detectada correctamente (comienza con: ${apiKey.substring(0, 5)}...)`);
    }
  };

  const handleSignOut = () => signOut(auth);

  const handleAddTask = () => {
    if (!newTaskTitle.trim()) return;
    const newTask = {
      id: Date.now(),
      task: newTaskTitle,
      date: new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }),
      status: 'pending' as const
    };
    setSchedule(prev => [newTask, ...prev]);
    setNewTaskTitle('');
    setIsAddingTask(false);
  };

  const markNotificationAsRead = (id: number) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const deleteNotification = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const generateManualPDF = () => {
    const doc = new jsPDF();
    const primaryColor = "#1B5E20"; // Dark Green
    const secondaryColor = "#3E2723"; // Coffee Brown
    
    // Page 1: Title & Introduction
    doc.setFillColor(primaryColor);
    doc.rect(0, 0, 210, 60, 'F');
    
    // Add Logo
    try {
      doc.addImage(logoBase64, 'PNG', 160, 15, 40, 30);
    } catch (e) {
      console.error("Error adding logo to PDF:", e);
    }

    doc.setTextColor("#FFFFFF");
    doc.setFontSize(32);
    doc.text("COFFEESMART AI", 105, 35, { align: "center" });
    doc.setFontSize(14);
    doc.text("MANUAL TÉCNICO DE USUARIO - V2.4.0", 105, 50, { align: "center" });

    doc.setTextColor(secondaryColor);
    doc.setFontSize(18);
    doc.text("1. Introducción", 20, 80);
    doc.setFontSize(12);
    const intro = "CoffeeSmart es un ecosistema digital de precisión diseñado para caficultores. Utiliza Inteligencia Artificial (Gemini 1.5 Flash) para el análisis de madurez y detección de plagas en tiempo real, integrando datos geoespaciales y climáticos para optimizar la cosecha.";
    doc.text(doc.splitTextToSize(intro, 170), 20, 90);

    doc.setFontSize(18);
    doc.text("2. Arquitectura del Sistema", 20, 115);
    doc.setFontSize(12);
    doc.text("• Backend: Firebase Firestore & Authentication", 25, 125);
    doc.text("• IA: Google Gemini API (Visión por Computadora)", 25, 132);
    doc.text("• Mapas: Google Maps Platform (Análisis Territorial)", 25, 139);
    doc.text("• Frontend: React + Tailwind CSS + Framer Motion", 25, 146);

    doc.setFontSize(18);
    doc.text("3. Guía de Navegación", 20, 165);
    doc.setFontSize(12);
    doc.text("A. Dashboard: Resumen de indicadores clave y clima.", 25, 175);
    doc.text("B. Análisis (Cámara): Captura y análisis de granos con IA.", 25, 182);
    doc.text("C. Mapa: Visualización de lotes y análisis de calor.", 25, 189);
    doc.text("D. Historial: Registro cronológico de todas las capturas.", 25, 196);

    // Page 2: Detailed Instructions
    doc.addPage();
    doc.setFillColor(primaryColor);
    doc.rect(0, 0, 210, 20, 'F');
    doc.setTextColor("#FFFFFF");
    doc.setFontSize(14);
    doc.text("INSTRUCCIONES DE OPERACIÓN", 105, 13, { align: "center" });

    doc.setTextColor(secondaryColor);
    doc.setFontSize(16);
    doc.text("4. Proceso de Análisis con IA", 20, 40);
    doc.setFontSize(12);
    doc.text("Paso 1: Diríjase a la pestaña 'Análisis' (Icono de Cámara).", 25, 50);
    doc.text("Paso 2: Apunte a los granos de café (distancia 15-20cm).", 25, 57);
    doc.text("Paso 3: Presione el botón central para capturar.", 25, 64);
    doc.text("Paso 4: Espere el procesamiento de la IA Gemini.", 25, 71);
    doc.text("Paso 5: Revise el porcentaje de madurez y recomendaciones.", 25, 78);

    // Drawing a simple arrow representation
    doc.setDrawColor(primaryColor);
    doc.setLineWidth(0.5);
    doc.line(105, 85, 105, 95); // Arrow line
    doc.line(100, 90, 105, 95); // Arrow head
    doc.line(110, 90, 105, 95); // Arrow head

    doc.setFontSize(16);
    doc.text("5. Análisis Territorial (Mapas)", 20, 110);
    doc.setFontSize(12);
    doc.text("El mapa utiliza capas de calor para identificar zonas de mayor", 25, 120);
    doc.text("productividad. Puede alternar entre vista satelital y terreno.", 25, 127);

    doc.setFontSize(16);
    doc.text("6. Soporte y Asistencia", 20, 145);
    doc.setFontSize(12);
    doc.text("En la pestaña 'Asistencia', puede chatear con nuestro experto", 25, 155);
    doc.text("IA para resolver dudas técnicas sobre su cultivo.", 25, 162);

    // Footer
    doc.setFontSize(8);
    doc.setTextColor("#999999");
    doc.text("© 2026 CoffeeSmart AI - Todos los derechos reservados.", 105, 285, { align: "center" });

    doc.save(`Manual_Tecnico_CoffeeSmart_V2.4.pdf`);
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    const primaryColor = "#3E2723"; // Dark Coffee
    const secondaryColor = "#795548"; // Medium Coffee
    const accentColor = "#D7CCC8"; // Light Coffee
    
    // Header
    doc.setFillColor(primaryColor);
    doc.rect(0, 0, 210, 40, 'F');
    
    // Add Logo
    try {
      doc.addImage(logoBase64, 'PNG', 160, 5, 40, 30);
    } catch (e) {
      console.error("Error adding logo to PDF:", e);
    }

    doc.setTextColor("#FFFFFF");
    doc.setFontSize(24);
    doc.text("COFFEESMART REPORT", 20, 25);
    doc.setFontSize(10);
    doc.text(`Ecosistema Digital de Precisión - ${userLocationName.split(',')[0]}, Perú`, 20, 32);

    // User Info
    doc.setTextColor("#3E2723");
    doc.setFontSize(12);
    doc.text(`Productor: ${user?.displayName}`, 20, 55);
    doc.text(`Finca: ${userLocationName.split(',')[1]?.trim() || userLocationName}`, 20, 62);
    doc.text(`Fecha de Generación: ${new Date().toLocaleDateString()}`, 20, 69);
    
    // Stats Section
    doc.setDrawColor("#D7CCC8");
    doc.line(20, 75, 190, 75);
    
    doc.setFontSize(14);
    doc.setTextColor(primaryColor);
    doc.text("RESUMEN DE ACTIVIDAD", 20, 85);
    
    doc.setFontSize(10);
    doc.setTextColor("#5D4037");
    doc.text(`Total de Observaciones: ${observations.length}`, 20, 95);
    
    const latestAnalysis = observations[0]?.analysis;
    if (latestAnalysis) {
      doc.text(`Último Análisis: ${latestAnalysis.maturityLevel}`, 20, 102);
      doc.text(`Confianza: ${Math.round(latestAnalysis.confidence * 100)}%`, 20, 109);
      doc.text(`Recomendación: ${latestAnalysis.recommendation.substring(0, 80)}...`, 20, 116);
    } else {
      doc.text(`Análisis de Madurez Promedio: 84%`, 20, 102);
      doc.text(`Rendimiento Estimado: 92%`, 20, 109);
    }

    // Table Header
    doc.setFillColor("#EFEBE9");
    doc.rect(20, 130, 170, 10, 'F');
    doc.setTextColor(primaryColor);
    doc.setFontSize(10);
    doc.text("FECHA", 25, 136.5);
    doc.text("TIPO", 60, 136.5);
    doc.text("RESULTADO / NOTAS", 100, 136.5);

    // Table Content
    doc.setTextColor("#4E342E");
    observations.slice(0, 10).forEach((obs, index) => {
      const y = 147 + (index * 10);
      doc.text(obs.timestamp?.toDate().toLocaleDateString() || "N/A", 25, y);
      doc.text(obs.type.toUpperCase(), 60, y);
      const note = obs.notes ? obs.notes.substring(0, 40) : (obs.analysis?.maturityLevel || "Sin notas");
      doc.text(note, 100, y);
      
      doc.setDrawColor("#D7CCC8");
      doc.line(20, y + 3, 190, y + 3);
    });

    // Footer
    doc.setFontSize(8);
    doc.setTextColor("#8D6E63");
    doc.text("Este reporte fue generado automáticamente por CoffeeSmart AI.", 105, 285, { align: "center" });

    doc.save(`reporte-coffee-${new Date().getTime()}.pdf`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fafaf5] flex items-center justify-center">
        <Loader2 className="animate-spin text-[#154212]" size={48} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen landscape-bg flex flex-col items-center justify-center p-6 font-body text-white">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md space-y-12 text-center relative z-10"
        >
          <div className="space-y-6">
            {/* University Logo */}
            <div className="flex justify-center mb-8">
              <div className="glass px-4 py-2 rounded-full flex items-center gap-2">
                <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center text-[#3E2723] font-bold text-[8px]">U</div>
                <span className="text-[8px] font-bold text-white leading-none tracking-widest uppercase">Toribio Rodríguez de Mendoza</span>
              </div>
            </div>

              <div className="flex flex-col items-center gap-6 mb-12">
                <CoffeeSmartLogo width={420} className="drop-shadow-2xl" />
                <p className="text-accent font-bold uppercase tracking-[0.4em] text-[10px] opacity-80">Ecosistema de Precisión</p>
              </div>
            <p className="text-white/60 text-sm max-w-[280px] mx-auto leading-relaxed">
              Monitoreo inteligente y análisis de café con IA para la región {userLocationName.split(',')[0]}.
            </p>
          </div>

          <div className="space-y-4">
            <button 
              onClick={handleSignIn}
              className="w-full glass text-white py-5 rounded-3xl font-bold flex items-center justify-center gap-3 shadow-2xl hover:bg-white/20 active:scale-[0.98] transition-all border border-white/20"
            >
              <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5 brightness-200" />
              Continuar con Google
            </button>
            <p className="text-[10px] text-white/40 font-medium uppercase tracking-widest">
              {userLocationName} • Perú
            </p>
          </div>
        </motion.div>
        
        {/* Decorative Sun/Moon */}
        <div className="absolute top-20 right-10 w-32 h-32 bg-white/10 rounded-full blur-3xl" />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen text-white font-sans pb-32 sm:pb-48 relative overflow-hidden">
        <DynamicBackground weather={weather} />
        
        {/* Sidebar Drawer */}
        <AnimatePresence>
          {isSidebarOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsSidebarOpen(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-md z-[60]"
              />
              <motion.div 
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="fixed top-0 left-0 bottom-0 w-full max-w-[320px] bg-white/5 backdrop-blur-md z-[70] shadow-2xl flex flex-col border-r border-white/10"
              >
                <div className="p-5 sm:p-6 border-b border-white/10 bg-white/5">
                  <div className="flex items-center justify-between mb-5">
                    <CoffeeSmartLogo width={200} />
                    <button 
                      onClick={() => setIsSidebarOpen(false)}
                      className="w-8 h-8 rounded-xl glass flex items-center justify-center text-white/40 hover:text-white transition-colors"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Sidebar Weather Widget */}
                  <div className="w-full mb-4 p-4 sm:p-5 glass rounded-[1.5rem] border border-white/10 relative overflow-hidden group text-left transition-all shadow-xl">
                    <div className="relative z-10 flex items-center justify-between">
                      <div className="text-left">
                        <p className="text-[9px] font-bold text-white/40 uppercase tracking-widest mb-1">
                          {userLocationName.split(',')[0]} • {weather === 'sunny' ? 'Soleado' : weather === 'rainy' ? 'Lluvia' : 'Nublado'}
                        </p>
                        <p className="text-2xl font-black font-headline leading-none">
                          {hour >= 11 && hour < 15 ? `${currentTemp + 2}°C` : hour >= 18 || hour < 6 ? `${currentTemp - 4}°C` : `${currentTemp}°C`}
                        </p>
                        <p className="text-[8px] font-bold text-accent uppercase tracking-tighter mt-1">
                          {hour >= 6 && hour < 18 ? 'Condiciones de Día' : 'Condiciones de Noche'}
                        </p>
                      </div>
                      <motion.div 
                        animate={hour >= 6 && hour < 18 ? { rotate: 360 } : { y: [0, 5, 0] }}
                        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                        className="text-accent"
                      >
                        {hour >= 6 && hour < 18 ? <Sun size={36} strokeWidth={1.5} /> : <Moon size={36} strokeWidth={1.5} />}
                      </motion.div>
                    </div>
                    <motion.div 
                      animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
                      transition={{ duration: 5, repeat: Infinity }}
                      className="absolute -bottom-10 -right-10 w-24 h-24 bg-accent/20 rounded-full blur-3xl" 
                    />
                  </div>

                  <motion.button 
                    whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.05)' }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setActiveSubView('perfil');
                      setIsSidebarOpen(false);
                    }}
                    className="w-full flex items-center gap-3 p-3 glass rounded-2xl border border-white/10 text-left transition-all"
                  >
                    <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center text-accent font-bold text-base border border-accent/20 shrink-0">
                      {user?.displayName?.charAt(0) || 'U'}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">{formatUserName(user?.displayName)}</p>
                      <p className="text-[9px] text-white/40 font-medium uppercase tracking-wider">Editar Perfil</p>
                    </div>
                  </motion.button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-2 sm:space-y-4">
                  {[
                    { icon: <Calendar size={20} />, label: 'Cronograma', view: 'cronograma' },
                    { icon: <TrendingUp size={20} />, label: 'Mercado & Precios', view: 'mercado' },
                    { icon: <ShoppingBag size={20} />, label: 'Insumos', view: 'insumos' },
                    { icon: <Users size={20} />, label: 'Comunidad', view: 'comunidad' },
                    { icon: <FileText size={20} />, label: 'Manual Técnico', onClick: generateManualPDF },
                    { icon: <Database size={20} />, label: 'Documentación', view: 'documentacion' }
                  ].map((item, i) => (
                    <motion.div
                      key={item.label}
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.1 + i * 0.05 }}
                    >
                      <SidebarItem 
                        icon={item.icon} 
                        label={item.label} 
                        onClick={() => {
                          if (item.onClick) {
                            item.onClick();
                          } else {
                            setActiveSubView(item.view as any);
                          }
                          setIsSidebarOpen(false);
                        }} 
                      />
                    </motion.div>
                  ))}
                </div>

                <div className="p-5 sm:p-6 border-t border-white/10 space-y-3">
                  <button 
                    onClick={checkApiKey}
                    className="w-full flex items-center gap-3 p-3 text-white/60 font-bold hover:bg-white/10 rounded-xl transition-all border border-white/5 text-sm"
                  >
                    <AlertCircle size={18} />
                    Verificar IA
                  </button>
                  <button onClick={handleSignOut} className="w-full flex items-center gap-3 p-3 text-white/60 font-bold hover:bg-white/10 rounded-xl transition-all text-sm">
                    <LogOut size={18} />
                    Cerrar Sesión
                  </button>
                  <p className="text-[9px] text-white/20 mt-4 text-center uppercase tracking-widest">v2.4.0 • {userLocationName.split(',')[0]}</p>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Header */}
        <header className={`absolute top-0 left-0 w-full z-50 px-4 sm:px-6 py-4 sm:py-6 flex justify-between items-start transition-all duration-300`}>
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl glass flex items-center justify-center text-white active:scale-90 transition-transform border border-white/10 shadow-xl"
          >
            <Menu size={20} className="sm:w-6 sm:h-6" />
          </button>
          <div className="flex flex-col items-center gap-1 transition-all duration-300 -mt-2">
            {/* Celestial Body (Sun/Moon) & Weather Indicator */}
            {activeTab === 'dashboard' && (() => {
              const isDay = hour >= 6 && hour < 18;
              return (
                <motion.div
                  animate={{ y: [0, -3, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="relative flex items-center justify-center mb-1"
                >
                  {isDay ? (
                    <div className="relative group">
                      <Sun size={22} className="text-amber-300 drop-shadow-[0_0_10px_rgba(252,211,77,0.7)] opacity-90" />
                      <div className="absolute inset-0 bg-amber-400/20 blur-md rounded-full scale-[1.5] animate-pulse" />
                    </div>
                  ) : (
                    <div className="relative group">
                      <Moon size={18} className="text-slate-100 drop-shadow-[0_0_10px_rgba(255,255,255,0.4)] opacity-90" />
                      <div className="absolute inset-0 bg-blue-200/10 blur-md rounded-full scale-[1.5] animate-pulse" />
                    </div>
                  )}
                  
                  {/* Weather Add-on */}
                  {weather === 'rainy' && (
                    <CloudRain size={14} className="absolute -bottom-1.5 -right-1.5 text-blue-300 drop-shadow-[0_0_5px_rgba(147,197,253,0.8)]" />
                  )}
                  {weather === 'cloudy' && (
                    <Cloud size={14} className="absolute -bottom-1.5 -right-1.5 text-slate-300 drop-shadow-[0_0_5px_rgba(203,213,225,0.8)]" />
                  )}
                </motion.div>
              );
            })()}
            <CoffeeSmartLogo width={activeTab === 'dashboard' ? 260 : 120} className="transition-all duration-300 -mt-3" />
          </div>
          <button 
            onClick={() => setActiveSubView('notificaciones')}
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl glass flex items-center justify-center text-white relative active:scale-95 transition-transform"
          >
            <Bell size={20} className="sm:w-6 sm:h-6" />
            {notifications.length > 0 && (
              <div className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 w-2 h-2 sm:w-2.5 sm:h-2.5 bg-accent rounded-full border-2 border-[#4E342E]" />
            )}
          </button>
        </header>

        <main className="pt-24 sm:pt-32 px-4 sm:px-6 max-w-5xl mx-auto space-y-8 sm:space-y-12">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col items-center text-center space-y-12 relative z-10"
              >
                {/* Main Value Display - Enhanced with circular progress feel */}
                <div className="py-8 sm:py-12 space-y-6 sm:space-y-8 relative">
                  <div className="relative inline-flex items-center justify-center">
                    {/* Animated Glow Ring */}
                    <motion.div 
                      animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.6, 0.3] }}
                      transition={{ duration: 4, repeat: Infinity }}
                      className="absolute inset-0 bg-accent/20 rounded-full blur-3xl"
                    />
                    <div className="relative z-10 flex flex-col items-center">
                      <h2 className="text-[64px] sm:text-[140px] font-black font-headline leading-none tracking-tighter text-white drop-shadow-2xl">84%</h2>
                      <div className="flex items-center gap-2 -mt-2 sm:-mt-4 bg-white/10 backdrop-blur-md px-3 sm:px-4 py-1 rounded-full border border-white/10">
                        <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-emerald-400 rounded-full animate-pulse" />
                        <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-[0.2em] text-white/80">Madurez Óptima</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-center gap-3 sm:gap-4">
                    <div className="flex items-center gap-2 sm:gap-3 glass px-4 sm:px-6 py-2 sm:py-3 rounded-2xl border border-white/10">
                      <Sun size={20} className="text-amber-400 animate-spin-slow sm:w-6 sm:h-6" />
                      <span className="text-lg sm:text-xl font-bold">Cosecha Ideal</span>
                    </div>
                    <p className="text-xs sm:text-sm text-white/60 max-w-[280px] sm:max-w-[320px] leading-relaxed font-medium">
                      Las condiciones actuales en <span className="text-white font-bold">{userLocationName.split(',')[1]?.trim() || userLocationName}</span> son perfectas para la recolección de granos maduros.
                    </p>
                  </div>
                </div>

                {/* Details Section - Improved Grid */}
                <div className="w-full space-y-6 sm:space-y-8">
                  <div className="flex items-center justify-between px-2 sm:px-4">
                    <h3 className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.3em] text-white/40">Condiciones Ambientales</h3>
                    <div className="h-px bg-white/10 flex-1 mx-4 sm:mx-6" />
                  </div>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                    <DetailCard label="Humedad" value="84%" icon={<Droplets size={18} className="sm:w-5 sm:h-5" />} />
                    <DetailCard label="Temperatura" value={`${currentTemp}°C`} icon={<Thermometer size={18} className="sm:w-5 sm:h-5" />} />
                    <DetailCard label="Viento" value="12 km/h" icon={<Wind size={18} className="sm:w-5 sm:h-5" />} />
                    <DetailCard label="Precipitación" value="15%" icon={<CloudRain size={18} className="sm:w-5 sm:h-5" />} />
                  </div>
                </div>

                {/* Quick Actions / Stats */}
                <div className="w-full grid grid-cols-2 gap-3 sm:gap-4">
                  <div className="glass p-4 sm:p-6 rounded-[2rem] sm:rounded-[2.5rem] flex flex-col items-center gap-2 sm:gap-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 glass rounded-2xl flex items-center justify-center text-accent">
                      <TrendingUp size={20} className="sm:w-6 sm:h-6" />
                    </div>
                    <div>
                      <p className="text-[8px] sm:text-[10px] font-bold text-white/40 uppercase tracking-widest">Mercado</p>
                      <p className="text-lg sm:text-xl font-bold font-headline">S/{marketTrends.price}</p>
                    </div>
                  </div>
                  <div className="glass p-4 sm:p-6 rounded-[2rem] sm:rounded-[2.5rem] flex flex-col items-center gap-2 sm:gap-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 glass rounded-2xl flex items-center justify-center text-accent">
                      <Camera size={20} className="sm:w-6 sm:h-6" />
                    </div>
                    <div>
                      <p className="text-[8px] sm:text-[10px] font-bold text-white/40 uppercase tracking-widest">Análisis</p>
                      <p className="text-lg sm:text-xl font-bold font-headline">12 Hoy</p>
                    </div>
                  </div>
                </div>

                {/* Market Trends & Calculator */}
                <section className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="glass p-6 rounded-[2rem] border border-white/10 group">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold font-headline flex items-center gap-2">
                        <TrendingUp size={18} className="text-accent" />
                        Mercado Hoy
                      </h3>
                      <span className="text-xs font-bold text-accent bg-white/10 px-2 py-1 rounded-lg">{marketTrends.trend}</span>
                    </div>
                    <div className="flex items-baseline gap-2 mb-4 text-left">
                      <span className="text-4xl font-extrabold text-white font-headline tracking-tighter">S/{marketTrends.price}</span>
                      <span className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Soles / Quintal</span>
                    </div>
                    <div className="h-16 w-full mb-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={[
                          { p: 185 }, { p: 188 }, { p: 182 }, { p: 190 }, { p: 195 }, { p: 192 }, { p: 198 }
                        ]}>
                          <defs>
                            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#D7CCC8" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#D7CCC8" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <Area type="monotone" dataKey="p" stroke="#D7CCC8" fillOpacity={1} fill="url(#colorPrice)" strokeWidth={2} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="p-3 bg-white/5 rounded-xl mb-4 text-left">
                      <p className="text-[10px] text-white/60 leading-relaxed italic font-medium">"{marketTrends.analysis}"</p>
                    </div>
                    <button 
                      onClick={async () => {
                        const btn = document.getElementById('ai-market-btn');
                        if (btn) btn.innerText = "Analizando...";
                        setTimeout(() => {
                          setMarketTrends(prev => ({ ...prev, analysis: "Se proyecta un aumento del 5% por demanda europea en cafés de especialidad." }));
                          if (btn) btn.innerText = "Análisis IA Actualizado";
                        }, 1500);
                      }}
                      id="ai-market-btn"
                      className="w-full py-2.5 bg-accent/20 text-accent rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-accent/30 transition-colors"
                    >
                      Analizar Tendencias con IA
                    </button>
                  </div>

                  <div className="glass p-6 rounded-[2rem] text-white flex flex-col justify-between relative overflow-hidden">
                    <div className="relative z-10 text-left">
                      <h3 className="font-bold font-headline text-accent mb-6 flex items-center gap-2">
                        <ShoppingBag size={18} />
                        Calculadora de Rentabilidad
                      </h3>
                      <div className="space-y-6">
                        <div>
                          <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2">Carga Estimada (kg)</p>
                          <div className="flex items-center gap-3">
                            <input 
                              type="range" 
                              min="100" 
                              max="5000" 
                              step="50"
                              value={estimatedLoad}
                              onChange={(e) => setEstimatedLoad(parseInt(e.target.value))}
                              className="flex-1 accent-accent h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer" 
                            />
                            <span className="text-xl font-bold font-headline min-w-[80px] text-right">{estimatedLoad}kg</span>
                          </div>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2">Costo Prod. (S/ / QQ)</p>
                          <div className="flex items-center gap-3">
                            <input 
                              type="range" 
                              min="50" 
                              max="300" 
                              step="5"
                              value={productionCost}
                              onChange={(e) => setProductionCost(parseInt(e.target.value))}
                              className="flex-1 accent-accent h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer" 
                            />
                            <span className="text-xl font-bold font-headline min-w-[80px] text-right">S/{productionCost}</span>
                          </div>
                        </div>
                        <div className="pt-4 border-t border-white/10">
                          <div className="flex justify-between items-end">
                            <div>
                              <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Utilidad Neta Est.</p>
                              <p className="text-3xl sm:text-4xl font-extrabold font-headline text-white tracking-tighter">
                                S/{(estimatedLoad * ((marketTrends.price - productionCost) / 46)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">ROI</p>
                              <p className="text-xl font-bold text-accent">
                                {(((marketTrends.price - productionCost) / productionCost) * 100).toFixed(1)}%
                              </p>
                            </div>
                          </div>
                          <p className="text-[8px] text-white/20 mt-1 uppercase tracking-widest">* Cálculo basado en precio actual vs costo de producción por quintal</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Personal Schedule */}
                <section className="w-full space-y-4">
                  <div className="flex justify-between items-center px-2">
                    <h3 className="text-lg font-bold font-headline">Cronograma Personal</h3>
                    <button 
                      onClick={() => {
                        setActiveSubView('cronograma');
                        setIsAddingTask(true);
                      }}
                      className="text-[10px] font-bold text-accent uppercase tracking-widest hover:scale-105 transition-transform"
                    >
                      Añadir Tarea
                    </button>
                  </div>
                  <div className="glass rounded-[3rem] border border-white/10 overflow-hidden shadow-2xl">
                    {schedule.map((item, idx) => (
                      <motion.div 
                        whileHover={{ backgroundColor: 'rgba(255,255,255,0.03)' }}
                        key={item.id} 
                        className={`p-6 flex items-center justify-between cursor-pointer transition-colors ${idx !== schedule.length - 1 ? 'border-b border-white/5' : ''}`}
                        onClick={() => setActiveSubView('cronograma')}
                      >
                        <div className="flex items-center gap-5">
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner ${item.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-white/40'}`}>
                            {item.status === 'completed' ? <CheckCircle2 size={24} /> : <Calendar size={24} />}
                          </div>
                          <div className="text-left">
                            <p className={`text-base font-bold transition-all ${item.status === 'completed' ? 'text-white/40 line-through' : 'text-white'}`}>{item.task}</p>
                            <p className="text-xs text-white/30 font-bold uppercase tracking-widest mt-1">{item.date}</p>
                          </div>
                        </div>
                        <div className="w-10 h-10 glass rounded-xl flex items-center justify-center text-white/10 group-hover:text-accent transition-colors">
                          <ChevronRight size={20} />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </section>

                {/* Main Bento Grid */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-bold font-headline">Servicios Digitales</h3>
                    <button className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Ver Todo</button>
                  </div>
                  <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <BentoCard 
                      title="Mi Acopio" 
                      icon={<Store className="text-blue-600" />} 
                      color="bg-blue-50" 
                      onClick={() => setActiveTab('history')}
                      description="Gestión de entregas"
                    />
                    <BentoCard 
                      title="Asistencia" 
                      icon={<Users className="text-emerald-600" />} 
                      color="bg-emerald-50" 
                      onClick={() => setActiveTab('assistance')}
                      description="Soporte técnico"
                    />
                    <BentoCard 
                      title="Insumos" 
                      icon={<ShoppingBag className="text-amber-600" />} 
                      color="bg-amber-50" 
                      onClick={() => {}}
                      description="Catálogo digital"
                    />
                    <BentoCard 
                      title="Maquinaria" 
                      icon={<Wrench className="text-purple-600" />} 
                      color="bg-purple-50" 
                      onClick={() => {}}
                      description="Estado de equipos"
                    />
                    <BentoCard 
                      title="Finanzas" 
                      icon={<CreditCard className="text-rose-600" />} 
                      color="bg-rose-50" 
                      onClick={() => {}}
                      description="Créditos y pagos"
                    />
                    <BentoCard 
                      title="Reportes" 
                      icon={<FileText className="text-indigo-600" />} 
                      color="bg-indigo-50" 
                      onClick={() => setActiveTab('reports')}
                      description="Informes PDF"
                    />
                  </section>
                </div>

                {/* Environmental Monitoring */}
                <section className="space-y-4">
                  <div className="flex justify-between items-end">
                    <h3 className="text-xl font-extrabold font-headline">Monitoreo Ambiental</h3>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{userLocationName}</span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <MetricCard 
                      icon={<Thermometer className="text-orange-500" />} 
                      label="Temperatura" 
                      value={`${currentTemp + 2.5}°C`} 
                      trend="+1.2°" 
                      onClick={() => setWeather('sunny')}
                    />
                    <MetricCard 
                      icon={<Droplets className="text-blue-500" />} 
                      label="Humedad" 
                      value="68%" 
                      trend="-2%" 
                      onClick={() => setWeather('cloudy')}
                    />
                    <MetricCard 
                      icon={<CloudRain className="text-blue-400" />} 
                      label="Precipitación" 
                      value="12mm" 
                      onClick={() => setWeather('rainy')}
                    />
                    <MetricCard 
                      icon={<Sun className="text-yellow-500" />} 
                      label="Radiación" 
                      value="8.4 UV" 
                      status="ALTA" 
                      onClick={() => setWeather('sunny')}
                    />
                  </div>
                </section>

                {/* Chart Section */}
                <section className="bg-white/5 backdrop-blur-md p-6 rounded-[2rem] border border-white/10">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-bold font-headline text-white">Rendimiento Anual</h3>
                    <select className="text-xs font-bold bg-white/10 text-white border-none rounded-lg p-2 focus:ring-0">
                      <option className="bg-gray-900">2025-2026</option>
                    </select>
                  </div>
                  <p className="text-[10px] text-white/40 font-medium mb-6 uppercase tracking-widest">
                    Muestra la tendencia de producción mensual proyectada para el ciclo actual.
                  </p>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#4ade80" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#4ade80" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 600, fill: '#ffffff60'}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 600, fill: '#ffffff60'}} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)' }}
                          itemStyle={{ color: '#fff' }}
                          labelStyle={{ color: '#ffffff60' }}
                        />
                        <Area type="monotone" dataKey="value" stroke="#4ade80" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </section>
              </motion.div>
            )}

            {activeTab === 'analysis' && (
              <motion.div 
                key="analysis"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <section>
                  <h2 className="text-3xl font-extrabold text-[#154212] font-headline mb-1">Análisis IA</h2>
                  <p className="text-gray-500 text-sm">Monitoreo de madurez y fitosanitario.</p>
                </section>

                <div className="max-w-md mx-auto space-y-6">
                  {!capturedImage ? (
                    <div className="aspect-video bg-white rounded-[2rem] border-4 border-dashed border-gray-100 flex flex-col items-center justify-center gap-3 p-6 text-center shadow-sm">
                      {isCompressing ? (
                        <div className="flex flex-col items-center gap-4">
                          <Loader2 className="w-12 h-12 text-accent animate-spin" />
                          <p className="text-gray-500 text-sm font-medium">Procesando imagen...</p>
                        </div>
                      ) : (
                        <>
                          <div className="w-16 h-16 bg-[#fafaf5] rounded-full flex items-center justify-center shadow-inner text-[#154212]">
                            <Camera size={32} />
                          </div>
                          <p className="text-gray-500 text-sm font-medium">Captura una foto de los granos.</p>
                          <input 
                            type="file" 
                            accept="image/*" 
                            capture="environment"
                            onChange={(e) => {
                              console.log("Input change event triggered");
                              const file = e.target.files?.[0];
                              if (file) {
                                console.log("File selected:", file.name, file.type, file.size);
                                const reader = new FileReader();
                                reader.onloadstart = () => console.log("FileReader started reading");
                                reader.onprogress = (ev) => console.log(`FileReader progress: ${ev.loaded}/${ev.total}`);
                                reader.onloadend = async () => {
                                  const base64 = reader.result as string;
                                  console.log("FileReader finished reading, original result length:", base64.length);
                                  
                                  setIsCompressing(true);
                                  try {
                                    // Compress image before setting it
                                    const compressedBase64 = await compressImage(base64);
                                    console.log("Image compressed successfully, new length:", compressedBase64.length);
                                    setCapturedImage(compressedBase64);
                                    handleAnalyze(compressedBase64);
                                  } catch (compressErr) {
                                    console.error("Error compressing image, using original:", compressErr);
                                    setCapturedImage(base64);
                                    handleAnalyze(base64);
                                  } finally {
                                    setIsCompressing(false);
                                  }
                                };
                                reader.onerror = (err) => console.error("FileReader error:", err);
                                reader.readAsDataURL(file);
                              } else {
                                console.warn("No file selected in input change");
                              }
                            }}
                            className="hidden" 
                            id="camera-input" 
                          />
                          <label 
                            htmlFor="camera-input"
                            className="bg-accent text-white px-8 py-4 rounded-2xl font-bold cursor-pointer hover:scale-105 transition-all shadow-xl shadow-accent/20 text-base font-headline"
                          >
                            Abrir Cámara
                          </label>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="relative aspect-square w-full max-w-md mx-auto rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white/10">
                        <img src={capturedImage} className="w-full h-full object-cover" alt="Captured" />
                        <button 
                          onClick={() => {
                            setCapturedImage(null);
                            setAnalysisResult(null);
                          }}
                          className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full backdrop-blur-md transition-colors z-50"
                          title="Eliminar foto"
                        >
                          <X size={20} />
                        </button>
                        {isAnalyzing && (
                          <motion.div 
                            initial={{ top: "-10%" }}
                            animate={{ top: "110%" }}
                            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                            className="absolute left-0 w-full h-2 bg-accent shadow-[0_0_25px_#D7CCC8] z-10"
                          />
                        )}
                        {isAnalyzing && (
                          <div className="absolute inset-0 bg-[#3E2723]/60 backdrop-blur-[4px] flex flex-col items-center justify-center gap-4">
                            <div className="w-16 h-16 glass rounded-full flex items-center justify-center text-accent shadow-2xl border border-white/20">
                              <Loader2 className="animate-spin" size={32} />
                            </div>
                            <span className="font-black text-white text-lg font-headline tracking-tighter uppercase">Escaneando Granos y Planta...</span>
                          </div>
                        )}
                        <button 
                          onClick={() => {
                            setCapturedImage(null);
                            setAnalysisResult(null);
                          }}
                          className="absolute top-6 right-6 w-12 h-12 glass text-white flex items-center justify-center rounded-2xl backdrop-blur-xl z-20 border border-white/20 shadow-2xl active:scale-90 transition-transform"
                        >
                          <X size={24} />
                        </button>
                      </div>

                      {analysisResult && (
                        <motion.div 
                          initial={{ opacity: 0, y: 30, scale: 0.9 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ type: "spring", damping: 20 }}
                          className="space-y-6"
                        >
                          {/* Futuristic Result Header */}
                          <div className="glass p-10 rounded-[4rem] border border-white/20 flex flex-col items-center gap-4 relative overflow-hidden shadow-2xl">
                            <div className="absolute inset-0 bg-gradient-to-b from-accent/10 to-transparent" />
                            <p className="text-[10px] font-bold text-white/40 uppercase tracking-[0.4em] mb-2 relative z-10">Índice de Madurez Granos y Planta</p>
                            <h4 className="text-5xl sm:text-7xl font-black text-white font-headline tracking-tighter relative z-10">{analysisResult.maturityLevel}</h4>
                            <div className="bg-accent/20 text-accent px-6 py-2 rounded-full font-black text-sm border border-accent/30 relative z-10 shadow-lg">
                              {Math.round(analysisResult.confidence * 100)}% CONFIANZA AI
                            </div>
                            <div className="absolute -bottom-20 -right-20 w-48 h-48 bg-accent/10 rounded-full blur-[80px]" />
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div className="p-6 glass rounded-[2.5rem] border border-white/10 flex flex-col items-start gap-4 text-left group hover:border-accent/30 transition-all">
                              <div className="w-12 h-12 glass rounded-2xl flex items-center justify-center text-accent group-hover:scale-110 transition-transform">
                                <Hash size={24} />
                              </div>
                              <div>
                                <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-1">Conteo de Granos</p>
                                <p className="text-3xl font-black text-white tracking-tighter">{analysisResult.beanCount}</p>
                              </div>
                            </div>
                            <div className={`p-6 rounded-[2.5rem] border flex flex-col items-start gap-4 text-left transition-all ${analysisResult.pestDetected ? 'bg-rose-500/20 border-rose-500/30 text-rose-400' : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'}`}>
                              <div className="w-12 h-12 glass rounded-2xl flex items-center justify-center">
                                <Bug size={24} />
                              </div>
                              <div className="min-w-0">
                                <p className="text-[10px] font-bold opacity-50 uppercase tracking-widest mb-1">Estado Fitosanitario</p>
                                <p className="text-xl font-black truncate tracking-tight">{analysisResult.pestDetected ? analysisResult.pestType : 'Cultivo Sano'}</p>
                              </div>
                            </div>
                          </div>

                          {/* Futuristic Maturity Bar */}
                          <div className="glass p-8 rounded-[3rem] border border-white/10 space-y-6 text-left shadow-xl">
                            <div className="flex justify-between items-center">
                              <p className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em]">Distribución de Cosecha</p>
                              <div className="flex gap-1">
                                <div className="w-1 h-1 bg-rose-500 rounded-full" />
                                <div className="w-1 h-1 bg-amber-400 rounded-full" />
                                <div className="w-1 h-1 bg-emerald-500 rounded-full" />
                              </div>
                            </div>
                            <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden flex shadow-inner">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${(analysisResult.matureCount / analysisResult.beanCount) * 100}%` }}
                                transition={{ duration: 1, delay: 0.2 }}
                                className="h-full bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]" 
                              />
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${(analysisResult.semiMatureCount / analysisResult.beanCount) * 100}%` }}
                                transition={{ duration: 1, delay: 0.4 }}
                                className="h-full bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.5)]" 
                              />
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${(analysisResult.greenCount / analysisResult.beanCount) * 100}%` }}
                                transition={{ duration: 1, delay: 0.6 }}
                                className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" 
                              />
                            </div>
                            <div className="flex justify-between text-[9px] font-black uppercase tracking-widest">
                              <span className="text-rose-400">Maduros: {analysisResult.matureCount}</span>
                              <span className="text-amber-400">Pintones: {analysisResult.semiMatureCount}</span>
                              <span className="text-emerald-400">Verdes: {analysisResult.greenCount}</span>
                            </div>
                          </div>

                          {/* Futuristic Recommendation */}
                          <div className="p-8 bg-gradient-to-br from-accent to-[#4E342E] text-white rounded-[3rem] shadow-2xl border border-white/20 text-left relative overflow-hidden group">
                            <div className="relative z-10">
                              <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-white/20 rounded-xl">
                                  <TrendingUp size={20} className="text-white" />
                                </div>
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80">Estrategia de Cosecha AI</p>
                              </div>
                              <p className="text-lg font-bold leading-tight tracking-tight">
                                {analysisResult.recommendation}
                              </p>
                            </div>
                            <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />
                          </div>

                          {/* Action Buttons */}
                          <div className="flex flex-col gap-3 pt-4">
                            <div className="flex gap-3">
                              <button 
                                onClick={handleSaveReport}
                                className="flex-1 bg-emerald-600 text-white py-4 rounded-2xl font-black text-sm shadow-xl shadow-emerald-900/40 active:scale-95 transition-all flex items-center justify-center gap-2 border border-white/20 hover:bg-emerald-500"
                              >
                                <Save size={20} />
                                Guardar en Historial
                              </button>
                              <button 
                                onClick={generateCurrentAnalysisPDF}
                                className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-black text-sm shadow-xl shadow-blue-900/40 active:scale-95 transition-all flex items-center justify-center gap-2 border border-white/20 hover:bg-blue-500"
                              >
                                <Download size={20} />
                                Generar Reporte
                              </button>
                            </div>
                            <button 
                              onClick={handleNewAnalysis}
                              className="w-full bg-rose-600/80 text-white py-3 rounded-2xl font-bold text-sm shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 border border-white/10 hover:bg-rose-500"
                            >
                              <Trash2 size={18} />
                              Descartar Análisis
                            </button>
                          </div>

                          {/* Collapsible Details */}
                          <details className="group glass rounded-2xl border border-white/10 overflow-hidden">
                            <summary className="p-4 flex items-center justify-between cursor-pointer list-none">
                              <span className="text-[9px] font-bold text-white/40 uppercase">Detalles Técnicos</span>
                              <Plus size={14} className="text-white/40 group-open:rotate-45 transition-transform" />
                            </summary>
                            <div className="p-4 pt-0 space-y-4 text-left">
                              <div className="p-3 bg-white/5 rounded-xl">
                                <p className="text-[8px] font-bold text-white/40 uppercase mb-1">Descripción</p>
                                <p className="text-xs text-white/60 leading-relaxed">{analysisResult.description}</p>
                              </div>
                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <p className="text-[8px] font-bold text-white/40 uppercase">Uniformidad</p>
                                  <p className="text-[10px] font-medium text-white">{analysisResult.phenotypicTraits.sizeUniformity}</p>
                                </div>
                                <div>
                                  <p className="text-[8px] font-bold text-white/40 uppercase">Color</p>
                                  <p className="text-[10px] font-medium text-white">{analysisResult.phenotypicTraits.colorIntensity}</p>
                                </div>
                                <div>
                                  <p className="text-[8px] font-bold text-white/40 uppercase">Textura</p>
                                  <p className="text-[10px] font-medium text-white">{analysisResult.phenotypicTraits.texture}</p>
                                </div>
                                <div>
                                  <p className="text-[8px] font-bold text-white/40 uppercase">Tamaño Est.</p>
                                  <p className="text-[10px] font-medium text-white">{analysisResult.phenotypicTraits.averageSizeEstimate}</p>
                                </div>
                              </div>
                            </div>
                          </details>

                          <div className="flex gap-3">
                            <button 
                              onClick={() => setShowObservationForm(true)}
                              className="flex-1 bg-accent text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 text-sm shadow-md active:scale-95 transition-transform"
                            >
                              <Plus size={18} />
                              Guardar
                            </button>
                            <button 
                              onClick={() => setActiveTab('reports')}
                              className="flex-1 glass border border-white/10 text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 text-sm shadow-sm active:scale-95 transition-transform"
                            >
                              <FileText size={18} />
                              Reporte
                            </button>
                            <button 
                              onClick={() => {
                                setCapturedImage(null);
                                setAnalysisResult(null);
                              }}
                              className="px-5 glass text-white/60 rounded-xl font-bold text-sm hover:bg-white/10 transition-colors"
                            >
                              Nuevo
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'map' && (
              <motion.div 
                key="map"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-0 pt-24 pb-20 flex flex-col bg-[#1A120B]"
              >
                {/* Map Container - Top Section */}
                <div className="flex-1 relative overflow-hidden shadow-inner">
                  <div className="absolute inset-0 z-0">
                    <GoogleMapsComponent 
                      onLoadedChange={setIsMapLoaded} 
                      activeLayer={activeMapLayer}
                      onLayerChange={setActiveMapLayer}
                      center={mapCenter}
                    />
                  </div>
                  
                  {/* Futuristic Map Controls Overlay - Only show if map is loaded */}
                  {isMapLoaded && (
                    <div className="absolute inset-0 pointer-events-none z-10">
                      {/* Top Center: Search & Filters */}
                      <div className="absolute top-4 sm:top-6 left-4 right-16 sm:left-1/2 sm:-translate-x-1/2 pointer-events-auto w-auto sm:w-full sm:max-w-md px-0 sm:px-6">
                        <motion.div 
                          initial={{ y: -20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          className="glass p-1.5 sm:p-2.5 rounded-full shadow-2xl border border-white/20 flex items-center gap-2 pr-4 sm:pr-8 w-full backdrop-blur-3xl"
                        >
                          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-accent rounded-full flex items-center justify-center text-white shadow-lg shadow-accent/20 flex-shrink-0">
                            <Search size={16} className="sm:w-[18px] sm:h-[18px]" />
                          </div>
                          <input 
                            type="text" 
                            placeholder="Buscar parcela..." 
                            className="bg-transparent border-none text-white text-xs sm:text-sm font-medium focus:outline-none placeholder:text-white/20 w-full"
                          />
                        </motion.div>
                      </div>

                      {/* Right Side: Map Tools & Weather */}
                      <div className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 flex flex-col gap-3 sm:gap-4 pointer-events-auto items-end">
                        {/* Weather & Status - Hidden on small mobile */}
                        <motion.div 
                          initial={{ x: 20, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          className="hidden md:block glass p-4 rounded-[2rem] shadow-2xl border border-white/20 min-w-[160px] backdrop-blur-2xl"
                        >
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center text-blue-400">
                              <CloudRain size={20} />
                            </div>
                            <div className="text-left">
                              <p className="text-[8px] font-bold text-white/40 uppercase tracking-widest leading-none mb-1">{userLocationName.split(',')[0]}</p>
                              <p className="text-lg font-bold text-white leading-none">{currentTemp}°C</p>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 border-t border-white/5 pt-3">
                            <div className="text-left">
                              <p className="text-[7px] font-bold text-white/40 uppercase tracking-widest leading-none mb-1">Humedad</p>
                              <p className="text-xs font-bold text-blue-400 leading-none">84%</p>
                            </div>
                            <div className="text-right">
                              <p className="text-[7px] font-bold text-white/40 uppercase tracking-widest leading-none mb-1">Viento</p>
                              <p className="text-xs font-bold text-white/60 leading-none">12km/h</p>
                            </div>
                          </div>
                        </motion.div>

                        {/* Map Tools */}
                        <div className="glass p-1.5 sm:p-2 rounded-2xl sm:rounded-3xl border border-white/10 flex flex-col gap-1.5 sm:gap-2 shadow-2xl">
                          {[
                            { 
                              icon: <LocateFixed size={18} className="sm:w-5 sm:h-5" />, 
                              label: 'Mi Ubicación',
                              onClick: () => setMapCenter({ ...MAP_CENTER, lat: MAP_CENTER.lat + (Math.random() * 0.0001) }) // Force re-center
                            },
                            { 
                              icon: <Layers size={18} className="sm:w-5 sm:h-5" />, 
                              label: 'Capas',
                              onClick: () => setActiveMapLayer(prev => prev === 'terrain' ? 'radar' : 'terrain')
                            },
                            { 
                              icon: <Thermometer size={18} className="sm:w-5 sm:h-5" />, 
                              label: 'Térmico',
                              onClick: () => setActiveMapLayer('soils')
                            },
                            { 
                              icon: <Droplets size={18} className="sm:w-5 sm:h-5" />, 
                              label: 'Humedad',
                              onClick: () => setActiveMapLayer('radar')
                            }
                          ].map((tool, i) => (
                            <motion.button 
                              key={i}
                              onClick={tool.onClick}
                              whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,255,255,0.1)' }}
                              whileTap={{ scale: 0.9 }}
                              className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center transition-all ${
                                (tool.label === 'Térmico' && activeMapLayer === 'soils') ||
                                (tool.label === 'Humedad' && activeMapLayer === 'radar') ||
                                (tool.label === 'Capas' && activeMapLayer === 'terrain')
                                ? 'bg-accent text-white shadow-lg shadow-accent/20' 
                                : 'text-white/40 hover:text-white'
                              }`}
                              title={tool.label}
                            >
                              {tool.icon}
                            </motion.button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                {/* Bottom Section: Territorial Analysis - Now below the map */}
                {isMapLoaded && (
                  <div className="h-auto w-full px-4 py-4 sm:px-8 sm:py-6 bg-[#1A120B] border-t border-white/10">
                    <motion.div 
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="glass rounded-[2rem] sm:rounded-[2.5rem] border border-white/10 shadow-2xl overflow-hidden backdrop-blur-xl max-w-4xl mx-auto"
                    >
                      <button 
                        onClick={() => setIsAnalysisOpen(!isAnalysisOpen)}
                        className="w-full p-4 sm:p-5 flex items-center justify-between hover:bg-white/5 transition-colors"
                      >
                        <div className="flex items-center gap-3 sm:gap-4">
                          <div className="w-10 h-10 sm:w-12 sm:h-12 glass rounded-2xl flex items-center justify-center text-accent shadow-inner">
                            <TrendingUp size={20} className="sm:w-6 sm:h-6" />
                          </div>
                          <div className="text-left">
                            <h4 className="text-sm sm:text-base font-bold text-white font-headline">Análisis Territorial</h4>
                            <p className="text-[9px] sm:text-[10px] text-white/40 font-bold uppercase tracking-widest">{userLocationName}</p>
                          </div>
                        </div>
                        <motion.div
                          animate={{ rotate: isAnalysisOpen ? 180 : 0 }}
                          className="w-8 h-8 sm:w-10 sm:h-10 glass rounded-xl flex items-center justify-center text-white/40"
                        >
                          <ChevronDown size={18} className="sm:w-5 sm:h-5" />
                        </motion.div>
                      </button>

                      <AnimatePresence>
                        {isAnalysisOpen && (
                          <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="px-4 pb-5 sm:px-6 sm:pb-6"
                          >
                            <div className="h-px bg-white/10 w-full mb-4 sm:mb-5" />
                            <div className="grid grid-cols-3 gap-3 sm:gap-4">
                              <div className="p-3 sm:p-4 glass rounded-[1.5rem] sm:rounded-[2rem] border border-white/5 flex flex-col items-center">
                                <span className="text-[8px] sm:text-[9px] font-bold text-white/40 uppercase tracking-widest mb-1">Productividad</span>
                                <span className="text-lg sm:text-xl font-black text-accent">+12.4%</span>
                              </div>
                              <div className="p-3 sm:p-4 glass rounded-[1.5rem] sm:rounded-[2rem] border border-white/5 flex flex-col items-center">
                                <span className="text-[8px] sm:text-[9px] font-bold text-white/40 uppercase tracking-widest mb-1">Salud Suelo</span>
                                <span className="text-lg sm:text-xl font-black text-emerald-400">92%</span>
                              </div>
                              <div className="p-3 sm:p-4 glass rounded-[1.5rem] sm:rounded-[2rem] border border-white/5 flex flex-col items-center">
                                <span className="text-[8px] sm:text-[9px] font-bold text-white/40 uppercase tracking-widest mb-1">Madurez</span>
                                <span className="text-lg sm:text-xl font-black text-amber-400">65%</span>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div 
                key="history"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-4">
                  {observations.length > 0 ? observations.sort((a, b) => (b.timestamp?.toMillis() || 0) - (a.timestamp?.toMillis() || 0)).map(obs => (
                    <div key={obs.id} className="glass p-4 sm:p-5 rounded-[2rem] sm:rounded-[2.5rem] border border-white/10 flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5 hover:border-accent/30 transition-all group">
                      <div className="w-full sm:w-24 h-40 sm:h-24 rounded-2xl sm:rounded-3xl overflow-hidden glass flex-shrink-0 border border-white/10 group-hover:scale-105 transition-transform">
                        {obs.imageUrl ? (
                          <img src={obs.imageUrl} className="w-full h-full object-cover" alt="Obs" referrerPolicy="no-referrer" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-white/20">
                            <ImageIcon size={32} />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 text-left w-full">
                        <div className="flex justify-between items-start mb-2">
                          <h5 className="font-bold text-[10px] sm:text-xs text-accent uppercase tracking-widest">{obs.type}</h5>
                          <span className="text-[9px] sm:text-[10px] font-bold text-white/20 uppercase tracking-widest">{obs.timestamp?.toDate().toLocaleDateString()}</span>
                        </div>
                        <p className="text-sm text-white/60 line-clamp-2 font-medium mb-3 leading-relaxed">{obs.notes || "Sin notas adicionales."}</p>
                        <div className="flex flex-wrap gap-2">
                          {obs.analysis && (
                            <>
                              <span className="px-2 sm:px-3 py-1 bg-accent/20 text-accent text-[9px] sm:text-[10px] font-bold rounded-full border border-accent/20">
                                {obs.analysis.maturityLevel}
                              </span>
                              <span className="px-2 sm:px-3 py-1 bg-white/5 text-white/40 text-[9px] sm:text-[10px] font-bold rounded-full border border-white/10">
                                {obs.analysis.beanCount} granos
                              </span>
                              {obs.analysis.pestDetected && (
                                <span className="px-2 sm:px-3 py-1 bg-rose-500/20 text-rose-400 text-[9px] sm:text-[10px] font-bold rounded-full border border-rose-500/20">
                                  {obs.analysis.pestType}
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  )) : (
                    <div className="text-center py-12 sm:py-20 glass rounded-[2.5rem] sm:rounded-[3rem] border border-dashed border-white/10 px-6">
                      <p className="text-white/20 font-medium italic">No hay registros históricos aún.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'reports' && (
              <motion.div 
                key="reports"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-8"
              >
                <section className="text-left">
                  <h2 className="text-4xl font-extrabold text-white font-headline mb-2 tracking-tighter">Reportes</h2>
                  <p className="text-white/40 font-medium">Genera informes detallados de tu campaña.</p>
                </section>

                <div className="glass p-6 sm:p-10 rounded-[2.5rem] sm:rounded-[3rem] border border-white/10 text-center space-y-6 sm:space-y-8 relative overflow-hidden">
                  <div className="relative z-10">
                    <div className="w-16 h-16 sm:w-24 sm:h-24 glass rounded-[1.5rem] sm:rounded-[2rem] flex items-center justify-center mx-auto text-accent mb-4 sm:mb-6">
                      <FileText size={32} className="sm:w-12 sm:h-12" />
                    </div>
                    <div>
                      <h3 className="text-xl sm:text-2xl font-bold font-headline text-white mb-2 sm:mb-3">Informe de Campaña 2025</h3>
                      <p className="text-white/40 max-w-xs mx-auto text-sm sm:text-base font-medium leading-relaxed">Incluye análisis de madurez, clima y rendimiento de parcelas.</p>
                    </div>
                    <div className="pt-6 sm:pt-8">
                      <button 
                        onClick={generatePDF}
                        className="w-full bg-accent text-white py-4 sm:py-5 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-xl shadow-accent/20 hover:bg-accent/80 transition-all hover:scale-[1.02] active:scale-[0.98] text-sm sm:text-base"
                      >
                        <Download size={20} className="sm:w-[22px] sm:h-[22px]" /> Descargar PDF Completo
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'assistance' && (
              <motion.div 
                key="assistance"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 gap-4">
                  {[
                    { name: "Ing. Carlos Mendoza", role: "Especialista en Cafés de Altura", icon: <Users size={20} className="sm:w-6 sm:h-6" />, color: "accent" },
                    { name: "Dra. Elena Ruiz", role: "Fitopatología y Suelos", icon: <Shield size={20} className="sm:w-6 sm:h-6" />, color: "accent" },
                    { name: "Central de Emergencias", role: "Soporte 24/7 Plagas", icon: <Phone size={20} className="sm:w-6 sm:h-6" />, color: "rose" }
                  ].map((expert, idx) => (
                    <div key={idx} className="glass p-4 sm:p-6 rounded-[2rem] sm:rounded-[2.5rem] border border-white/10 flex items-center gap-4 sm:gap-5 hover:border-accent/30 transition-all cursor-pointer group">
                      <div className={`w-12 h-12 sm:w-16 sm:h-16 rounded-2xl sm:rounded-3xl glass flex items-center justify-center text-${expert.color === 'rose' ? 'rose-400' : 'accent'} group-hover:scale-110 transition-transform duration-300 flex-shrink-0`}>
                        {expert.icon}
                      </div>
                      <div className="flex-1 text-left min-w-0">
                        <h4 className="font-bold text-white text-base sm:text-lg truncate">{expert.name}</h4>
                        <p className="text-xs sm:text-sm text-white/40 font-medium truncate">{expert.role}</p>
                      </div>
                      <button 
                        onClick={() => {
                          setNotifications(prev => [{
                            id: Date.now(),
                            title: "Consulta Enviada",
                            message: `Tu solicitud ha sido enviada a ${expert.name}. Se comunicará contigo vía WhatsApp pronto.`,
                            time: "Ahora",
                            type: "info",
                            read: false
                          }, ...prev]);
                          setActiveSubView('notificaciones');
                        }}
                        className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl glass flex items-center justify-center text-white/40 group-hover:text-accent group-hover:bg-accent/10 transition-all flex-shrink-0"
                      >
                        <ChevronRight size={20} className="sm:w-6 sm:h-6" />
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-4 sm:bottom-8 left-4 right-4 sm:left-6 sm:right-6 z-[80] flex justify-center">
          <div className="pill-nav flex items-center gap-1 backdrop-blur-3xl border border-white/10 p-1.5 sm:p-2">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`pill-item flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-full transition-all duration-300 ${activeTab === 'dashboard' ? 'active bg-white/10 text-white shadow-lg' : 'text-white/40 hover:text-white/60'}`}
            >
              <LayoutDashboard size={18} className="sm:w-5 sm:h-5" />
              <span className={`${activeTab === 'dashboard' ? 'block' : 'hidden'} sm:block text-xs sm:text-sm font-bold`}>Hoy</span>
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`pill-item flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-full transition-all duration-300 ${activeTab === 'history' ? 'active bg-white/10 text-white shadow-lg' : 'text-white/40 hover:text-white/60'}`}
            >
              <History size={18} className="sm:w-5 sm:h-5" />
              <span className={`${activeTab === 'history' ? 'block' : 'hidden'} sm:block text-xs sm:text-sm font-bold`}>Historial</span>
            </button>
            
            <div className="px-1 sm:px-2">
              <button 
                onClick={() => setActiveTab('analysis')}
                className="w-10 h-10 sm:w-12 sm:h-12 glass rounded-full flex items-center justify-center text-white shadow-xl border border-white/20 active:scale-90 transition-transform"
              >
                <Camera size={20} className="sm:w-6 sm:h-6" />
              </button>
            </div>

            <button 
              onClick={() => setActiveTab('map')}
              className={`pill-item flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-full transition-all duration-300 ${activeTab === 'map' ? 'active bg-white/10 text-white shadow-lg' : 'text-white/40 hover:text-white/60'}`}
            >
              <MapIcon size={18} className="sm:w-5 sm:h-5" />
              <span className={`${activeTab === 'map' ? 'block' : 'hidden'} sm:block text-xs sm:text-sm font-bold`}>Mapa</span>
            </button>
            <button 
              onClick={() => setActiveTab('assistance')}
              className={`pill-item flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-full transition-all duration-300 ${activeTab === 'assistance' ? 'active bg-white/10 text-white shadow-lg' : 'text-white/40 hover:text-white/60'}`}
            >
              <Users size={18} className="sm:w-5 sm:h-5" />
              <span className={`${activeTab === 'assistance' ? 'block' : 'hidden'} sm:block text-xs sm:text-sm font-bold`}>Soporte</span>
            </button>
          </div>
        </nav>

        {/* Observation Form Modal */}
        <AnimatePresence>
          {activeSubView && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-xl flex items-center justify-center p-4"
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="glass w-full max-w-lg rounded-[3rem] overflow-hidden shadow-2xl flex flex-col max-h-[85vh] border border-white/10"
              >
                <div className="p-8 border-b border-white/10 flex justify-between items-center">
                  <h3 className="text-2xl font-bold font-headline capitalize text-white">{activeSubView.replace('_', ' ')}</h3>
                  <button onClick={() => setActiveSubView(null)} className="w-12 h-12 rounded-2xl glass flex items-center justify-center text-white/40 hover:text-white transition-colors">
                    <X size={24} />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-8 space-y-6">
                  {activeSubView === 'cronograma' && (
                    <div className="space-y-8">
                      <div className="flex items-center justify-between mb-2">
                        <div className="text-left">
                          <h4 className="text-2xl font-black text-white font-headline tracking-tighter">Cronograma Semanal</h4>
                          <p className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em]">Marzo 2026</p>
                        </div>
                        <button 
                          onClick={() => setIsAddingTask(true)}
                          className="w-12 h-12 glass rounded-2xl flex items-center justify-center text-accent hover:scale-110 transition-transform shadow-xl shadow-accent/10"
                        >
                          <Plus size={24} />
                        </button>
                      </div>

                      {/* Calendar Grid */}
                      <div className="grid grid-cols-7 gap-2 mb-8">
                        {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, i) => (
                          <div key={i} className="text-[10px] font-black text-white/20 text-center uppercase py-2">{day}</div>
                        ))}
                        {[...Array(31)].map((_, i) => {
                          const day = i + 1;
                          const hasTask = schedule.some(t => t.date.includes(`${day} MAR`));
                          const isToday = day === 25;
                          return (
                            <div 
                              key={i} 
                              className={`aspect-square rounded-xl flex flex-col items-center justify-center relative transition-all border ${isToday ? 'bg-accent text-white border-transparent shadow-lg shadow-accent/20' : 'glass text-white/40 border-white/5'}`}
                            >
                              <span className="text-xs font-bold">{day}</span>
                              {hasTask && !isToday && <div className="absolute bottom-1.5 w-1 h-1 bg-accent rounded-full" />}
                            </div>
                          );
                        })}
                      </div>

                      <div className="space-y-6">
                        <div className="flex items-center gap-2 text-white/60">
                          <Clock size={16} />
                          <h5 className="text-[10px] font-black uppercase tracking-widest">Actividades Próximas</h5>
                        </div>

                        {isAddingTask && (
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="p-6 glass rounded-[2.5rem] border border-accent/30 space-y-4"
                          >
                            <input 
                              type="text" 
                              placeholder="¿Qué actividad planeas?"
                              value={newTaskTitle}
                              onChange={(e) => setNewTaskTitle(e.target.value)}
                              className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white placeholder:text-white/20 focus:outline-none focus:border-accent/50 transition-colors font-medium"
                              autoFocus
                            />
                            <div className="flex gap-3">
                              <button 
                                onClick={handleAddTask}
                                className="flex-1 bg-accent text-white py-3 rounded-2xl font-bold text-sm shadow-xl shadow-accent/20 active:scale-95 transition-transform"
                              >
                                Agendar Actividad
                              </button>
                              <button 
                                onClick={() => setIsAddingTask(false)}
                                className="px-6 glass text-white/40 py-3 rounded-2xl font-bold text-sm hover:text-white transition-colors"
                              >
                                Cancelar
                              </button>
                            </div>
                          </motion.div>
                        )}

                        <div className="space-y-4">
                          {schedule.sort((a, b) => a.status === 'completed' ? 1 : -1).map(item => (
                            <motion.div 
                              layout
                              key={item.id} 
                              className="p-6 glass rounded-[2.5rem] flex items-center justify-between border border-white/5 group hover:border-white/20 transition-all relative overflow-hidden"
                            >
                              <div className="flex items-center gap-5 relative z-10">
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-inner ${item.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-white/20 group-hover:text-white/60'}`}>
                                  {item.status === 'completed' ? <CheckCircle2 size={24} /> : <Calendar size={24} />}
                                </div>
                                <div className="text-left">
                                  <p className={`text-base font-bold transition-all ${item.status === 'completed' ? 'text-white/30 line-through' : 'text-white'}`}>{item.task}</p>
                                  <div className="flex items-center gap-2 mt-1">
                                    <span className="text-[10px] text-accent font-black uppercase tracking-widest">{item.date}</span>
                                    <span className="w-1 h-1 bg-white/10 rounded-full" />
                                    <span className="text-[10px] text-white/20 font-bold uppercase tracking-widest">Finca El Cedro</span>
                                  </div>
                                </div>
                              </div>
                              <button 
                                onClick={() => {
                                  setSchedule(prev => prev.map(s => s.id === item.id ? { ...s, status: s.status === 'completed' ? 'pending' : 'completed' } : s));
                                }}
                                className={`relative z-10 w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${item.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' : 'glass text-white/20 hover:text-white hover:scale-105'}`}
                              >
                                {item.status === 'completed' ? <CheckCircle2 size={20} /> : <Plus size={20} />}
                              </button>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                  {activeSubView === 'mercado' && (
                    <div className="space-y-8">
                      <div className="p-8 bg-accent text-white rounded-[2.5rem] shadow-xl relative overflow-hidden">
                        <div className="relative z-10 text-left">
                        <p className="text-[10px] font-bold opacity-60 uppercase tracking-[0.2em] mb-2">Precio Referencial {userLocationName.split(',')[0]}</p>
                          <h4 className="text-3xl sm:text-5xl font-extrabold font-headline tracking-tighter mb-4">S/{marketTrends.price} <span className="text-sm font-normal opacity-60">Soles/QQ</span></h4>
                          <div className="flex items-center gap-2 text-white/80 font-bold text-sm">
                            <TrendingUp size={18} />
                            <span>Tendencia Alcista (+2.4%)</span>
                          </div>
                        </div>
                        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
                      </div>
                      <div className="space-y-4 text-left">
                        <h5 className="font-bold text-white text-lg font-headline">Análisis de Mercado AI</h5>
                        <p className="text-sm text-white/60 leading-relaxed font-medium">
                          {marketTrends.analysis}
                        </p>
                        <div className="p-4 glass rounded-2xl border border-white/5">
                          <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest mb-2">Proyección 30 días</p>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                              <div className="h-full bg-accent w-[75%]" />
                            </div>
                            <span className="text-xs font-bold text-accent">+15%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  {activeSubView === 'insumos' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        { name: 'Fertilizante Orgánico', price: 'S/45.00', stock: 'Disponible' },
                        { name: 'Control de Plagas', price: 'S/32.50', stock: 'Bajo Stock' },
                        { name: 'Herramientas', price: 'S/120.00', stock: 'Disponible' },
                        { name: 'Semillas Certificadas', price: 'S/15.00', stock: 'Agotado' }
                      ].map(item => (
                        <div key={item.name} className="p-6 glass rounded-[2rem] border border-white/5 flex flex-col gap-4 text-left group hover:border-accent/30 transition-all">
                          <div className="w-12 h-12 glass rounded-2xl flex items-center justify-center text-accent group-hover:scale-110 transition-transform">
                            <ShoppingBag size={24} />
                          </div>
                          <div>
                            <p className="font-bold text-white mb-1">{item.name}</p>
                            <p className="text-xl font-extrabold text-accent font-headline">{item.price}</p>
                          </div>
                          <div className="flex items-center justify-between mt-2">
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md ${item.stock === 'Disponible' ? 'bg-emerald-500/20 text-emerald-400' : item.stock === 'Agotado' ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'}`}>
                              {item.stock}
                            </span>
                            <button className="text-[10px] font-bold text-white/40 uppercase tracking-widest hover:text-accent transition-colors">Detalles</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {activeSubView === 'comunidad' && (
                    <div className="space-y-8 text-center py-12">
                      <div className="relative inline-block">
                        <div className="w-24 h-24 glass rounded-full flex items-center justify-center text-accent mx-auto mb-6 relative z-10 shadow-2xl">
                          <Users size={48} />
                        </div>
                        <div className="absolute inset-0 bg-accent/20 rounded-full blur-2xl" />
                      </div>
                      <div className="space-y-2">
                        <h4 className="text-3xl font-extrabold text-white font-headline tracking-tighter">Foro de Productores</h4>
                        <p className="text-sm text-white/40 max-w-xs mx-auto font-medium leading-relaxed">Conecta con la mayor red de caficultores de {userLocationName.split(',')[0]}.</p>
                      </div>
                      <div className="flex flex-col gap-3">
                        <button className="bg-accent text-white px-10 py-5 rounded-2xl font-bold shadow-xl shadow-accent/20 hover:scale-[1.02] active:scale-[0.98] transition-all">Entrar al Foro</button>
                        <p className="text-[10px] text-white/20 font-bold uppercase tracking-widest">1,240 Miembros Activos</p>
                      </div>
                    </div>
                  )}
                  {activeSubView === 'documentacion' && (
                    <div className="space-y-4">
                      {[
                        { name: 'Manual Técnico CoffeeSmart', size: '3.5 MB', type: 'manual' },
                        { name: 'Guía de Cosecha 2025', size: '2.4 MB' },
                        { name: 'Certificaciones Orgánicas', size: '4.2 MB' },
                        { name: 'Políticas de Privacidad', size: '0.5 MB' }
                      ].map(doc => (
                        <div 
                          key={doc.name} 
                          onClick={() => doc.type === 'manual' ? generateManualPDF() : null}
                          className="p-5 glass rounded-3xl flex items-center justify-between hover:bg-white/10 transition-all cursor-pointer border border-white/5 group"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 glass rounded-2xl flex items-center justify-center text-white/20 group-hover:text-accent transition-colors">
                              <FileText size={24} />
                            </div>
                            <div className="text-left">
                              <p className="font-bold text-white">{doc.name}</p>
                              <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest">{doc.size}</p>
                            </div>
                          </div>
                          <Download size={20} className="text-white/20 group-hover:text-white transition-colors" />
                        </div>
                      ))}
                    </div>
                  )}
                  {activeSubView === 'notificaciones' && (
                    <div className="space-y-4">
                      {notifications.length > 0 ? notifications.map(n => (
                        <div key={n.id} className={`p-6 glass rounded-[2rem] border-l-4 ${n.read ? 'border-white/10' : 'border-accent'} relative overflow-hidden group transition-all`}>
                          <div className="flex justify-between items-start mb-2 relative z-10">
                            <div className="flex items-center gap-2">
                              {!n.read && <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />}
                              <h5 className={`font-bold text-white text-base font-headline ${n.read ? 'opacity-60' : ''}`}>{n.title}</h5>
                            </div>
                            <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest">{n.time}</span>
                          </div>
                          <p className={`text-sm text-white/60 leading-relaxed font-medium relative z-10 mb-4 ${n.read ? 'opacity-40' : ''}`}>{n.message}</p>
                          
                          <div className="flex gap-3 relative z-10">
                            {!n.read && (
                              <button 
                                onClick={() => markNotificationAsRead(n.id)}
                                className="px-4 py-2 glass rounded-xl text-[10px] font-bold text-accent uppercase tracking-widest hover:bg-accent/10 transition-all"
                              >
                                Marcar como leído
                              </button>
                            )}
                            <button 
                              onClick={() => deleteNotification(n.id)}
                              className="px-4 py-2 glass rounded-xl text-[10px] font-bold text-rose-400 uppercase tracking-widest hover:bg-rose-500/10 transition-all"
                            >
                              Eliminar
                            </button>
                          </div>

                          <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-full -mr-10 -mt-10 blur-2xl group-hover:bg-accent/5 transition-colors" />
                        </div>
                      )) : (
                        <div className="py-20 text-center">
                          <p className="text-white/20 font-medium italic">No tienes notificaciones nuevas.</p>
                        </div>
                      )}
                    </div>
                  )}
                  {activeSubView === 'perfil' && (
                    <div className="space-y-8">
                      <div className="flex flex-col items-center gap-6">
                        <div className="relative group">
                          <div className="w-32 h-32 rounded-[3rem] bg-accent/20 flex items-center justify-center text-accent font-black text-5xl border-2 border-accent/30 shadow-2xl transition-transform group-hover:scale-105">
                            {user?.displayName?.charAt(0) || 'U'}
                          </div>
                          <button className="absolute -bottom-2 -right-2 w-12 h-12 bg-white text-black rounded-2xl flex items-center justify-center shadow-2xl hover:scale-110 transition-transform border border-white/20">
                            <Camera size={20} />
                          </button>
                        </div>
                        <div className="text-center">
                          <h3 className="text-3xl font-black font-headline tracking-tighter text-white">{user?.displayName}</h3>
                          <p className="text-accent font-bold text-xs uppercase tracking-[0.3em] mt-1">Productor Elite</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4">
                        {[
                          { icon: <UserIcon size={20} />, label: 'Información Personal', desc: 'Nombre, correo y contacto' },
                          { icon: <Database size={20} />, label: 'Datos de Producción', desc: 'Variedades, hectáreas y lotes' },
                          { icon: <MapPin size={20} />, label: 'Ubicación de Finca', desc: 'Coordenadas y límites' },
                          { icon: <ShieldCheck size={20} />, label: 'Certificaciones', desc: 'Orgánico, Comercio Justo, etc.' }
                        ].map((item, i) => (
                          <motion.button
                            key={i}
                            whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.05)' }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full p-6 glass rounded-[2rem] border border-white/10 flex items-center gap-5 text-left transition-all group hover:border-accent/40"
                          >
                            <div className="w-12 h-12 glass rounded-2xl flex items-center justify-center text-white/40 group-hover:text-accent transition-colors">
                              {item.icon}
                            </div>
                            <div>
                              <p className="text-base font-bold text-white">{item.label}</p>
                              <p className="text-xs text-white/40 font-medium">{item.desc}</p>
                            </div>
                            <ChevronRight size={20} className="ml-auto text-white/10 group-hover:text-white transition-colors" />
                          </motion.button>
                        ))}
                      </div>

                      <button className="w-full py-5 bg-accent text-white rounded-[2rem] font-black text-sm uppercase tracking-widest shadow-xl shadow-accent/20 hover:bg-accent/80 transition-all">
                        Guardar Cambios
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}

          {showObservationForm && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-xl flex items-end sm:items-center justify-center p-0 sm:p-6"
            >
              <motion.div 
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                className="glass w-full max-w-lg rounded-t-[3rem] sm:rounded-[3rem] p-8 space-y-8 border border-white/10 shadow-2xl"
              >
                <div className="flex justify-between items-center">
                  <h3 className="text-3xl font-extrabold font-headline text-white tracking-tighter">Guardar Registro</h3>
                  <button onClick={() => setShowObservationForm(false)} className="w-12 h-12 rounded-2xl glass flex items-center justify-center text-white/40 hover:text-white transition-colors">
                    <X size={24} />
                  </button>
                </div>

                <div className="space-y-6">
                  <div className="text-left">
                    <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest block mb-3">Seleccionar Lote</label>
                    <select className="w-full glass border-none rounded-2xl p-5 font-bold text-sm text-white focus:ring-accent appearance-none">
                      {parcels.map(p => <option key={p.id} value={p.id} className="bg-[#2D1B14]">{p.name}</option>)}
                      {parcels.length === 0 && <option value="default" className="bg-[#2D1B14]">Lote Norte - {userLocationName.split(',')[0]}</option>}
                    </select>
                  </div>

                  <div className="text-left">
                    <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest block mb-3">Detalles Adicionales</label>
                    <textarea 
                      id="obs-notes"
                      className="w-full glass border-none rounded-2xl p-5 text-sm text-white focus:ring-accent min-h-[120px] placeholder:text-white/20"
                      placeholder="Escribe aquí observaciones específicas sobre el estado del cultivo..."
                    />
                  </div>

                  <div className="flex gap-4">
                    <button className="flex-1 glass text-white/60 py-5 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition-all">
                      <Mic size={18} /> Nota de Voz
                    </button>
                    <button 
                      onClick={async () => {
                        if (!user) return;
                        const notes = (document.getElementById('obs-notes') as HTMLTextAreaElement)?.value;
                        try {
                          await addDoc(collection(db, 'observations'), {
                            parcelId: parcels[0]?.id || 'default',
                            userId: user.uid,
                            type: analysisResult?.pestDetected ? 'pest' : 'maturity',
                            notes: notes || 'Análisis inteligente',
                            imageUrl: capturedImage,
                            location: mapCenter, // Dynamic location
                            timestamp: serverTimestamp(),
                            analysis: analysisResult
                          });
                          setShowObservationForm(false);
                          setCapturedImage(null);
                          setAnalysisResult(null);
                          setActiveTab('history');
                        } catch (e) {
                          handleFirestoreError(e, OperationType.CREATE, 'observations');
                        }
                      }}
                      className="flex-[2] bg-accent text-white py-5 rounded-2xl font-bold font-headline shadow-xl shadow-accent/20 hover:bg-accent/80 active:scale-[0.98] transition-all"
                    >
                      Guardar Observación
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ErrorBoundary>
  );
}

function MapLayerToggle({ label, active, color, onClick }: { label: string, active: boolean, color: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-20 sm:w-24 py-2 sm:py-3 rounded-xl sm:rounded-2xl text-[9px] sm:text-[10px] font-bold transition-all border ${active ? `${color} text-white border-transparent shadow-xl scale-105` : 'glass text-white/40 border-white/5 hover:text-white'}`}
    >
      {label}
    </button>
  );
}

function GoogleMapsComponent({ 
  onLoadedChange, 
  activeLayer: propActiveLayer, 
  onLayerChange,
  center 
}: { 
  onLoadedChange?: (loaded: boolean) => void,
  activeLayer?: 'radar' | 'soils' | 'slopes' | 'terrain',
  onLayerChange?: (layer: 'radar' | 'soils' | 'slopes' | 'terrain') => void,
  center?: { lat: number, lng: number }
}) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries: ['visualization'] as any
  });

  useEffect(() => {
    if (onLoadedChange) {
      onLoadedChange(isLoaded && !loadError);
    }
  }, [isLoaded, loadError, onLoadedChange]);

  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [internalActiveLayer, setInternalActiveLayer] = useState<'radar' | 'soils' | 'slopes' | 'terrain'>('radar');
  
  const activeLayer = propActiveLayer || internalActiveLayer;
  const setActiveLayer = onLayerChange || setInternalActiveLayer;

  useEffect(() => {
    if (map && center) {
      map.panTo(center);
    }
  }, [map, center]);

  const onLoad = useCallback(function callback(map: google.maps.Map) {
    setMap(map);
  }, []);

  const onUnmount = useCallback(function callback() {
    setMap(null);
  }, []);

  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <div className="w-full h-full bg-[#1A120B] flex flex-col items-center justify-center p-8 text-center">
        <MapIcon className="text-accent/40 mb-4" size={48} />
        <h3 className="text-xl font-bold text-white mb-2">Configuración de Mapa Requerida</h3>
        <p className="text-white/60 text-sm max-w-md">
          Para visualizar el mapa territorial, es necesario configurar una API Key de Google Maps.
        </p>
        <div className="mt-6 p-4 glass rounded-2xl border border-white/10 text-left w-full max-w-sm">
          <p className="text-[10px] font-bold text-accent uppercase tracking-widest mb-2">Instrucciones:</p>
          <ol className="text-[11px] text-white/50 space-y-2 list-decimal ml-4">
            <li>Obtén una API Key en Google Cloud Console.</li>
            <li>Habilita <strong>Google Maps JavaScript API</strong>.</li>
            <li>Agrega <code>VITE_GOOGLE_MAPS_API_KEY</code> en tus variables de entorno.</li>
          </ol>
        </div>
      </div>
    );
  }

  if (loadError) {
    const isActivationError = loadError.message.includes('ApiProjectMapError') || loadError.message.includes('ApiNotActivatedMapError');
    const maskedKey = GOOGLE_MAPS_API_KEY ? `${GOOGLE_MAPS_API_KEY.substring(0, 6)}...${GOOGLE_MAPS_API_KEY.substring(GOOGLE_MAPS_API_KEY.length - 4)}` : 'No configurada';
    
    return (
      <div className="w-full h-full bg-[#1A120B] flex flex-col items-center justify-center p-8 text-center">
        <div className="w-20 h-20 glass rounded-[2rem] flex items-center justify-center mb-6 text-rose-500 shadow-xl shadow-rose-500/10">
          <AlertCircle size={40} />
        </div>
        <h3 className="text-2xl font-black text-white mb-3 tracking-tight">Error de Activación de API</h3>
        <p className="text-white/60 text-sm max-w-md mb-6 leading-relaxed">
          {isActivationError 
            ? "La 'Maps JavaScript API' no está habilitada en tu proyecto de Google Cloud para esta clave." 
            : "Hubo un problema al cargar el mapa interactivo."}
        </p>
        
        <div className="w-full max-w-sm glass p-4 rounded-2xl border border-white/10 mb-8 text-left">
          <p className="text-[10px] font-bold text-accent uppercase tracking-widest mb-2">Pasos para Solucionar:</p>
          <ol className="text-[11px] text-white/50 space-y-2 list-decimal ml-4">
            <li>Ve a la <strong>Google Cloud Console</strong>.</li>
            <li>Selecciona el proyecto vinculado a tu clave: <code>{maskedKey}</code>.</li>
            <li>Busca y habilita la <strong>"Maps JavaScript API"</strong>.</li>
            <li>Espera 5 minutos y recarga esta página.</li>
          </ol>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <a 
            href="https://console.cloud.google.com/apis/library/maps-javascript-backend.googleapis.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="px-8 py-4 bg-accent text-white rounded-2xl font-bold text-sm hover:bg-accent/80 transition-all shadow-lg shadow-accent/20 flex items-center gap-2"
          >
            Habilitar API en la Consola
            <ArrowRight size={16} />
          </a>
        </div>
      </div>
    );
  }

  if (!isLoaded) return (
    <div className="w-full h-full bg-[#1A120B] flex items-center justify-center">
      <Loader2 className="animate-spin text-accent" size={48} />
    </div>
  );

  return (
    <div className="w-full h-full relative">
      <GoogleMap
        mapContainerStyle={MAP_CONTAINER_STYLE}
        center={center || MAP_CENTER}
        zoom={12}
        onLoad={onLoad}
        onUnmount={onUnmount}
        options={{
          styles: [
            {
              "featureType": "all",
              "elementType": "labels.text.fill",
              "stylers": [{ "color": "#795548" }]
            },
            {
              "featureType": "landscape",
              "elementType": "all",
              "stylers": [{ "color": "#1A120B" }]
            },
            {
              "featureType": "water",
              "elementType": "all",
              "stylers": [{ "color": "#3E2723" }, { "visibility": "on" }]
            },
            {
              "featureType": "road",
              "elementType": "geometry",
              "stylers": [{ "color": "#2D1B14" }]
            }
          ],
          disableDefaultUI: true,
          mapTypeId: activeLayer === 'terrain' ? 'terrain' : 'roadmap',
          gestureHandling: 'greedy' // Better for mobile
        }}
      >
        {activeLayer === 'radar' && (
          <HeatmapLayer
            data={HEATMAP_DATA.map(d => ({
              location: new google.maps.LatLng(d.location.lat, d.location.lng),
              weight: d.weight
            }))}
            options={{
              radius: 50,
              opacity: 0.7,
              gradient: [
                'rgba(0, 255, 255, 0)',
                'rgba(0, 255, 255, 0.5)',
                'rgba(0, 191, 255, 0.7)',
                'rgba(0, 127, 255, 0.8)',
                'rgba(0, 63, 255, 0.9)',
                'rgba(0, 0, 255, 1)'
              ]
            }}
          />
        )}

        {activeLayer === 'soils' && (
          <HeatmapLayer
            data={HEATMAP_DATA.map(d => ({
              location: new google.maps.LatLng(d.location.lat + 0.005, d.location.lng + 0.005),
              weight: d.weight * 1.5
            }))}
            options={{
              radius: 60,
              opacity: 0.7,
              gradient: [
                'rgba(255, 255, 0, 0)',
                'rgba(255, 255, 0, 0.5)',
                'rgba(255, 200, 0, 0.7)',
                'rgba(255, 150, 0, 0.8)',
                'rgba(255, 100, 0, 0.9)',
                'rgba(255, 0, 0, 1)'
              ]
            }}
          />
        )}

        {activeLayer === 'slopes' && (
          <HeatmapLayer
            data={HEATMAP_DATA.map(d => ({
              location: new google.maps.LatLng(d.location.lat - 0.01, d.location.lng - 0.01),
              weight: d.weight
            }))}
            options={{
              radius: 40,
              opacity: 0.7,
              gradient: [
                'rgba(255, 255, 255, 0)',
                'rgba(0, 255, 0, 0.5)',
                'rgba(0, 200, 0, 0.8)',
                'rgba(0, 100, 0, 1)'
              ]
            }}
          />
        )}
      </GoogleMap>
    </div>
  );
}

function DetailCard({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) {
  return (
    <div className="glass p-3 sm:p-4 rounded-2xl sm:rounded-3xl flex items-center gap-3 text-left">
      <div className="w-8 h-8 sm:w-10 sm:h-10 glass rounded-lg sm:rounded-xl flex items-center justify-center text-accent flex-shrink-0">
        {isValidElement(icon) ? cloneElement(icon as React.ReactElement<any>, { size: 16 }) : icon}
      </div>
      <div className="min-w-0">
        <p className="text-[7px] sm:text-[8px] font-bold text-white/40 uppercase tracking-widest leading-none mb-1 truncate">{label}</p>
        <p className="text-xs sm:text-sm font-bold text-white leading-none truncate">{value}</p>
      </div>
    </div>
  );
}

function QuickStat({ label, value, icon, color = "bg-white/5", isDark = true }: { label: string, value: string, icon: React.ReactNode, color?: string, isDark?: boolean }) {
  return (
    <div className={`flex flex-col items-center gap-2 p-3 sm:p-4 rounded-[1.25rem] sm:rounded-[1.5rem] border transition-all ${isDark ? 'glass border-white/10' : 'bg-white/50 border-white/20 backdrop-blur-sm'}`}>
      <div className={`p-1.5 sm:p-2 rounded-lg sm:rounded-xl ${isDark ? 'bg-accent/20 text-accent' : `${color} text-slate-600`}`}>
        {isValidElement(icon) ? cloneElement(icon as React.ReactElement<any>, { size: 16 }) : icon}
      </div>
      <div className="text-center min-w-0">
        <p className={`text-[8px] sm:text-[9px] font-bold uppercase tracking-wider leading-none mb-1 truncate ${isDark ? 'text-white/40' : 'text-slate-400'}`}>{label}</p>
        <p className={`text-xs sm:text-sm font-extrabold leading-none truncate ${isDark ? 'text-white' : 'text-slate-800'}`}>{value}</p>
      </div>
    </div>
  );
}

function SidebarItem({ icon, label, onClick }: { icon: React.ReactNode, label: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="w-full flex items-center gap-3 sm:gap-4 p-3 sm:p-4 text-white/80 font-bold hover:bg-white/10 rounded-xl sm:rounded-2xl transition-all group"
    >
      <div className="text-white/40 group-hover:text-accent transition-colors flex-shrink-0">
        {isValidElement(icon) ? cloneElement(icon as React.ReactElement<any>, { size: 18 }) : icon}
      </div>
      <span className="text-xs sm:text-sm tracking-wide truncate">{label}</span>
    </button>
  );
}

function BentoCard({ title, icon, color, onClick, description }: { title: string, icon: React.ReactNode, color: string, onClick: () => void, description: string }) {
  return (
    <motion.button 
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`relative group overflow-hidden glass p-3 sm:p-6 rounded-[1.5rem] sm:rounded-[2.5rem] border border-white/10 text-left transition-all flex flex-col justify-between h-32 sm:h-44`}
    >
      <div className={`w-10 h-10 sm:w-14 sm:h-14 rounded-2xl sm:rounded-3xl glass flex items-center justify-center mb-3 sm:mb-4 transition-transform group-hover:scale-110 shadow-sm flex-shrink-0`}>
        {isValidElement(icon) ? cloneElement(icon as React.ReactElement<any>, { size: 20 }) : icon}
      </div>
      <div className="min-w-0">
        <h4 className="font-bold text-white text-xs sm:text-sm leading-tight mb-1 sm:mb-2 truncate sm:whitespace-normal">{title}</h4>
        <p className="text-[8px] sm:text-[10px] text-white/40 font-bold uppercase tracking-widest line-clamp-2">{description}</p>
      </div>
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 opacity-0 group-hover:opacity-100 transition-opacity">
        <ChevronRight size={16} className="sm:w-5 sm:h-5 text-accent" />
      </div>
    </motion.button>
  );
}

function MetricCard({ icon, label, value, trend, status, onClick }: { icon: React.ReactNode, label: string, value: string, trend?: string, status?: string, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`glass p-3 sm:p-6 rounded-[1.5rem] sm:rounded-[2.5rem] border border-white/10 flex flex-col gap-4 sm:gap-6 hover:shadow-xl hover:border-accent/30 transition-all group text-left w-full ${onClick ? 'cursor-pointer active:scale-95' : 'cursor-default'}`}
    >
      <div className="flex justify-between items-start">
        <div className="p-3 sm:p-4 glass rounded-xl sm:rounded-[1.5rem] shadow-sm group-hover:bg-white/10 transition-colors flex-shrink-0">
          {isValidElement(icon) ? cloneElement(icon as React.ReactElement<any>, { size: 20 }) : icon}
        </div>
        <div className="flex flex-col items-end gap-1.5 sm:gap-2">
          {trend && (
            <span className={`text-[8px] sm:text-[10px] font-bold px-2 sm:px-3 py-0.5 sm:py-1 rounded-full ${trend.startsWith('+') ? 'bg-accent/20 text-accent' : 'bg-rose-500/20 text-rose-400'}`}>
              {trend}
            </span>
          )}
          {status && (
            <span className="text-[8px] sm:text-[10px] font-bold px-2 sm:px-3 py-0.5 sm:py-1 rounded-full bg-amber-500/20 text-amber-400 uppercase tracking-widest border border-amber-500/20">
              {status}
            </span>
          )}
        </div>
      </div>
      <div className="text-left min-w-0">
        <p className="text-[8px] sm:text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1 sm:mb-2 truncate">{label}</p>
        <p className="text-2xl sm:text-3xl font-extrabold text-white font-headline tracking-tighter truncate">{value}</p>
      </div>
    </button>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`relative flex flex-col items-center gap-1 px-4 py-2 rounded-2xl transition-all ${active ? 'text-accent bg-accent/10' : 'text-white/40 hover:text-white'}`}
    >
      {active && (
        <motion.div 
          layoutId="nav-glow"
          className="absolute inset-0 bg-accent/10 blur-xl rounded-full"
        />
      )}
      <div className={`relative z-10 transition-transform duration-300 ${active ? 'scale-110' : 'scale-100'}`}>
        {icon}
      </div>
      <span className={`relative z-10 text-[9px] font-bold uppercase tracking-wider transition-all duration-300 ${active ? 'opacity-100' : 'opacity-60'}`}>{label}</span>
      {active && (
        <motion.div 
          layoutId="nav-indicator"
          className="absolute -bottom-1 w-1 h-1 bg-accent rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)]"
        />
      )}
    </button>
  );
}
