import { useEffect, useState, useRef } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Area, AreaChart, BarChart, Bar } from "recharts";
import { Droplet, MapPin, TrendingUp, AlertTriangle, Activity, Bell, Waves, Thermometer, FlaskConical, ChevronRight, Download, Settings, FileText, AlertCircle, CheckCircle, Send, Calendar, Clock, Filter, Grid3x3, Award } from "lucide-react";

// Tamil Nadu Rivers organized by region with coordinates for map visualization
const RIVERS = [
  { id: "cauvery", name: "Cauvery", region: "Central", cities: ["Trichy", "Thanjavur", "Karur"], x: 50, y: 55 },
  { id: "vaigai", name: "Vaigai", region: "South", cities: ["Madurai", "Theni", "Virudhunagar"], x: 45, y: 75 },
  { id: "tamiraparani", name: "Tamiraparani", region: "South", cities: ["Tirunelveli", "Thoothukudi"], x: 40, y: 90 },
  { id: "palar", name: "Palar", region: "North", cities: ["Vellore", "Kanchipuram"], x: 60, y: 25 },
  { id: "cooum", name: "Cooum", region: "Chennai Metro", cities: ["Chennai"], x: 70, y: 20 },
  { id: "adyar", name: "Adyar", region: "Chennai Metro", cities: ["Chennai"], x: 72, y: 22 },
  { id: "bhavani", name: "Bhavani", region: "West", cities: ["Erode", "Coimbatore"], x: 25, y: 50 },
  { id: "noyyal", name: "Noyyal", region: "West", cities: ["Coimbatore", "Tirupur"], x: 20, y: 55 },
  { id: "amaravathi", name: "Amaravathi", region: "West", cities: ["Coimbatore", "Tirupur"], x: 22, y: 60 },
  { id: "vellar", name: "Vellar", region: "East", cities: ["Cuddalore"], x: 75, y: 45 }
];

// Regions for heatmap organization
const REGIONS = [
  { id: "north", name: "North TN", color: "from-blue-400 to-blue-600", bgColor: "bg-blue-500/10" },
  { id: "south", name: "South TN", color: "from-purple-400 to-purple-600", bgColor: "bg-purple-500/10" },
  { id: "east", name: "East TN", color: "from-green-400 to-green-600", bgColor: "bg-green-500/10" },
  { id: "west", name: "West TN", color: "from-orange-400 to-orange-600", bgColor: "bg-orange-500/10" },
  { id: "central", name: "Central TN", color: "from-pink-400 to-pink-600", bgColor: "bg-pink-500/10" },
  { id: "chennai-metro", name: "Chennai Metro", color: "from-cyan-400 to-cyan-600", bgColor: "bg-cyan-500/10" }
];

// Cities for filtering
const CITIES = [
  "Madurai", "Chennai", "Coimbatore", "Trichy", "Salem", 
  "Tirunelveli", "Erode", "Vellore", "Thanjavur", "Tirupur",
  "Theni", "Virudhunagar", "Thoothukudi", "Kanchipuram", "Cuddalore", "Karur"
];

const METRIC_CONFIG = {
  tds: { 
    label: "Total Dissolved Solids", 
    shortLabel: "TDS", 
    unit: "ppm", 
    icon: FlaskConical, 
    color: "from-cyan-500 via-blue-500 to-indigo-600",
    safeMin: 50,
    safeMax: 500,
    weight: 35
  },
  ph: { 
    label: "pH Balance", 
    shortLabel: "pH", 
    unit: "", 
    icon: Activity, 
    color: "from-violet-500 via-purple-500 to-fuchsia-600",
    safeMin: 6.5,
    safeMax: 8.5,
    weight: 30
  },
  turb: { 
    label: "Turbidity Level", 
    shortLabel: "Turbidity", 
    unit: "NTU", 
    icon: Waves, 
    color: "from-amber-500 via-orange-500 to-red-500",
    safeMin: 0,
    safeMax: 5,
    weight: 25
  },
  temp: { 
    label: "Temperature", 
    shortLabel: "Temp", 
    unit: "°C", 
    icon: Thermometer, 
    color: "from-rose-500 via-pink-500 to-red-600",
    safeMin: 20,
    safeMax: 30,
    weight: 10
  }
};

// Time intervals for historical data
const TIME_INTERVALS = [
  { id: '1h', label: '1 Hour', minutes: 60, points: 20 },
  { id: '6h', label: '6 Hours', minutes: 360, points: 36 },
  { id: '12h', label: '12 Hours', minutes: 720, points: 48 },
  { id: '24h', label: '24 Hours', minutes: 1440, points: 96 },
  { id: '7d', label: '7 Days', minutes: 10080, points: 168 },
  { id: '30d', label: '30 Days', minutes: 43200, points: 720 }
];

function random(min, max) {
  return Math.random() * (max - min) + min;
}

function calcWQI(ph, tds, turb, temp) {
  const phScore = ph >= 6.5 && ph <= 8.5 
    ? 100 
    : 100 - Math.abs((ph - 7.5) / 7.5) * 100;
  
  const tdsScore = tds <= 500 
    ? 100 - (tds / 500) * 100
    : Math.max(0, 100 - ((tds - 500) / 500) * 100);
  
  const turbScore = turb <= 5
    ? 100 - (turb / 5) * 100
    : Math.max(0, 100 - ((turb - 5) / 5) * 100);
  
  const tempScore = temp >= 20 && temp <= 30
    ? 100
    : 100 - Math.abs((temp - 25) / 25) * 100;
  
  const wqi = Math.round(
    (phScore * 0.30) + 
    (tdsScore * 0.35) + 
    (turbScore * 0.25) + 
    (tempScore * 0.10)
  );
  
  return Math.max(0, Math.min(100, wqi));
}

function sendAlert(river, wqi, metrics) {
  const timestamp = new Date().toLocaleString();
  const alert = {
    river,
    wqi,
    metrics,
    timestamp,
    type: wqi > 80 ? 'critical' : wqi > 50 ? 'warning' : 'normal'
  };
  
  console.log('🚨 ALERT TRIGGERED:', alert);
  return alert;
}

export default function App() {
  const [activeRiver, setActiveRiver] = useState("vaigai");
  const [selectedCity, setSelectedCity] = useState("All Cities");
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [timeInterval, setTimeInterval] = useState('24h');
  const [store, setStore] = useState({});
  const [historicalStore, setHistoricalStore] = useState({});
  const [notifications, setNotifications] = useState(0);
  const [alerts, setAlerts] = useState([]);
  const [hoveredMetric, setHoveredMetric] = useState(null);
  const [view, setView] = useState('dashboard');
  const [autoAlerts, setAutoAlerts] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const canvasRef = useRef(null);

  // Animated background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const particles = [];
    const particleCount = 60;
    
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 2 + 0.5,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        opacity: Math.random() * 0.3 + 0.1
      });
    }
    
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach(particle => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        
        if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
        if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;
        
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(59, 130, 246, ${particle.opacity})`;
        ctx.fill();
      });
      
      requestAnimationFrame(animate);
    }
    
    animate();
    
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Real-time data collection
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      
      setStore(prev => {
        const next = { ...prev };
        let newNotifs = 0;
        const newAlerts = [];
        
        RIVERS.forEach(river => {
          const ph = random(6, 9);
          const tds = random(50, 600);
          const turb = random(0.5, 8);
          const temp = random(20, 35);
          const wqi = calcWQI(ph, tds, turb, temp);

          if (autoAlerts) {
            if (wqi > 80 || ph < 6.5 || ph > 8.5 || turb > 5) {
              newNotifs++;
              const alert = sendAlert(river.name, wqi, { ph, tds, turb, temp });
              newAlerts.push(alert);
            }
          }

          if (!next[river.id]) next[river.id] = [];

          const dataPoint = {
            time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
            timestamp: now,
            ph, tds, turb, temp, wqi,
            river: river.name,
            riverId: river.id
          };

          next[river.id] = [...next[river.id].slice(-20), dataPoint];
        });
        
        if (newAlerts.length > 0) {
          setAlerts(prev => [...newAlerts, ...prev].slice(0, 100));
        }
        
        setNotifications(newNotifs);
        return next;
      });

      // Store in historical data
      setHistoricalStore(prev => {
        const next = { ...prev };
        
        RIVERS.forEach(river => {
          if (!next[river.id]) next[river.id] = [];
          
          const ph = random(6, 9);
          const tds = random(50, 600);
          const turb = random(0.5, 8);
          const temp = random(20, 35);
          const wqi = calcWQI(ph, tds, turb, temp);

          const dataPoint = {
            time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
            date: new Date().toLocaleDateString(),
            timestamp: now,
            ph, tds, turb, temp, wqi,
            river: river.name
          };

          next[river.id] = [...next[river.id], dataPoint].slice(-1000);
        });
        
        return next;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [autoAlerts]);

  // Filter data based on time interval
  const getFilteredData = (riverId) => {
    const selectedInterval = TIME_INTERVALS.find(i => i.id === timeInterval);
    const cutoffTime = Date.now() - (selectedInterval.minutes * 60 * 1000);
    
    const historical = historicalStore[riverId] || [];
    const filtered = historical.filter(d => d.timestamp >= cutoffTime);
    
    const step = Math.ceil(filtered.length / selectedInterval.points);
    return filtered.filter((_, idx) => idx % step === 0).slice(-selectedInterval.points);
  };

  const data = getFilteredData(activeRiver);
  const current = (store[activeRiver] || []).slice(-1)[0] || {};

  const risk =
    current.wqi > 80 ? "Critical" :
    current.wqi > 50 ? "Moderate" : "Excellent";

  const riskColor =
    risk === "Critical" ? "text-red-500" :
    risk === "Moderate" ? "text-amber-500" :
    "text-emerald-500";

  const riskGradient =
    risk === "Critical" ? "from-red-500/20 via-red-500/10 to-transparent" :
    risk === "Moderate" ? "from-amber-500/20 via-amber-500/10 to-transparent" :
    "from-emerald-500/20 via-emerald-500/10 to-transparent";

  // Get filtered rivers
  const getFilteredRivers = () => {
    let filtered = RIVERS;
    
    if (selectedCity !== "All Cities") {
      filtered = filtered.filter(r => r.cities.includes(selectedCity));
    }
    
    if (selectedRegion !== "all") {
      filtered = filtered.filter(r => r.region.toLowerCase().replace(' ', '-') === selectedRegion);
    }
    
    return filtered;
  };

  const filteredRivers = getFilteredRivers();

  // Get rivers by region
  const getRiversByRegion = (regionName) => {
    return RIVERS.filter(r => r.region === regionName);
  };

  // Get top polluted rivers
  const getTopPollutedRivers = () => {
    return RIVERS
      .map(river => {
        const riverData = (store[river.id] || []).slice(-1)[0];
        return {
          ...river,
          wqi: riverData?.wqi || 0
        };
      })
      .sort((a, b) => b.wqi - a.wqi)
      .slice(0, 5);
  };

  // Get statistics
  const getStats = () => {
    const allData = Object.values(store).flat();
    const criticalCount = allData.filter(d => d.wqi > 80).length;
    const moderateCount = allData.filter(d => d.wqi > 50 && d.wqi <= 80).length;
    const goodCount = allData.filter(d => d.wqi <= 50).length;
    const avgWqi = allData.length > 0 
      ? Math.round(allData.reduce((sum, d) => sum + d.wqi, 0) / allData.length)
      : 0;
    
    return { criticalCount, moderateCount, goodCount, avgWqi, total: allData.length };
  };

  const stats = getStats();

  const handleManualAlert = () => {
    const riverInfo = RIVERS.find(r => r.id === activeRiver);
    const alert = sendAlert(riverInfo.name, current.wqi, {
      ph: current.ph,
      tds: current.tds,
      turb: current.turb,
      temp: current.temp
    });
    setAlerts(prev => [alert, ...prev]);
    window.alert(`✅ Alert sent to authorities!\n\nRiver: ${riverInfo.name}\nWQI: ${current.wqi}\nStatus: ${risk}`);
  };

  const handleExport = () => {
    const riverInfo = RIVERS.find(r => r.id === activeRiver);
    const exportData = {
      river: riverInfo.name,
      region: riverInfo.region,
      timeInterval: timeInterval,
      timestamp: new Date().toISOString(),
      currentReading: current,
      historicalData: data,
      alerts: alerts.filter(a => a.river === riverInfo.name)
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `aquasense-${activeRiver}-${timeInterval}-${Date.now()}.json`;
    link.click();
  };

  return (
    <div className="min-h-screen w-full bg-black text-white overflow-x-hidden relative">
      
      <canvas 
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none opacity-30"
        style={{ zIndex: 0 }}
      />
      
      <div className="fixed inset-0 bg-gradient-to-br from-slate-950 via-blue-950/50 to-slate-950 pointer-events-none" style={{ zIndex: 1 }} />
      
      <div className="relative" style={{ zIndex: 2 }}>

        {/* Navigation */}
        <nav className="fixed top-0 w-full backdrop-blur-xl bg-black/40 border-b border-white/10 z-50">
          <div className="w-full px-6 lg:px-12">
            <div className="flex justify-between items-center h-20">
              
              <div className="flex items-center gap-4 group cursor-pointer">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl blur-xl opacity-50 group-hover:opacity-75 transition-opacity duration-500" />
                  <div className="relative w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                    <Droplet className="w-8 h-8 text-white drop-shadow-2xl" />
                  </div>
                </div>
                <div className="transform group-hover:translate-x-1 transition-transform duration-300">
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-white via-blue-200 to-cyan-200 bg-clip-text text-transparent tracking-tight">
                    AquaSense TN
                  </h1>
                  <p className="text-xs text-slate-400 tracking-wider font-medium">RIVER WATER QUALITY MONITORING</p>
                </div>
              </div>
              
              <div className="hidden lg:flex items-center gap-1">
                {[
                  { name: 'Dashboard', view: 'dashboard' },
                  { name: 'Geo Map', view: 'geomap' },
                  { name: 'Regional View', view: 'heatmap' },
                  { name: 'Alerts', view: 'alerts' },
                  { name: 'Reports', view: 'reports' }
                ].map((item) => (
                  <button 
                    key={item.name}
                    onClick={() => setView(item.view)}
                    className={`group relative px-5 py-2.5 text-sm font-medium transition-colors duration-300 ${
                      view === item.view ? 'text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="relative z-10">{item.name}</span>
                    {view === item.view && (
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-blue-500/10 to-blue-500/20 rounded-lg" />
                    )}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setAutoAlerts(!autoAlerts)}
                  className={`relative p-3 rounded-xl transition-all duration-300 ${
                    autoAlerts ? 'bg-emerald-500/20 border border-emerald-500/30' : 'bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <Bell className={`w-5 h-5 transition-colors ${
                    autoAlerts ? 'text-emerald-400' : 'text-slate-400'
                  }`} />
                  {notifications > 0 && (
                    <>
                      <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-ping" />
                      <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
                    </>
                  )}
                </button>
                
                <button 
                  onClick={handleExport}
                  className="hidden lg:flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-blue-500/50 transition-all duration-300 hover:scale-105"
                >
                  <Download className="w-4 h-4" />
                  Export
                </button>

                <button className="p-3 rounded-xl hover:bg-white/5 transition-all duration-300">
                  <Settings className="w-5 h-5 text-slate-400 hover:text-white hover:rotate-90 transition-all duration-500" />
                </button>
              </div>
            </div>
          </div>
        </nav>

        <main className="w-full px-6 lg:px-12 pt-32 pb-20">

          {view === 'dashboard' && (
            <div>
              {/* Header */}
              <div className="mb-12">
                <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-8">
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-1 h-8 bg-gradient-to-b from-blue-500 to-cyan-500 rounded-full" />
                      <h2 className="text-4xl lg:text-5xl font-bold tracking-tight">
                        River Water
                        <span className="block text-transparent bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-400 bg-clip-text">
                          Quality Intelligence
                        </span>
                      </h2>
                    </div>
                    <p className="text-slate-400 text-lg">Tamil Nadu's major rivers • {stats.total} real-time readings</p>
                  </div>

                  <button 
                    onClick={() => setShowFilters(!showFilters)}
                    className="flex items-center gap-2 px-5 py-3 bg-white/5 backdrop-blur-xl rounded-xl border border-white/10 hover:bg-white/10 transition-all duration-300"
                  >
                    <Filter className="w-4 h-4 text-slate-400" />
                    <span className="text-sm font-medium text-slate-300">Filters</span>
                  </button>
                </div>

                {/* Filter Panel */}
                {showFilters && (
                  <div className="mb-6 p-6 bg-white/5 backdrop-blur-2xl rounded-2xl border border-white/10">
                    <div className="grid lg:grid-cols-3 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-slate-400 mb-3 flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          Filter by City
                        </label>
                        <select
                          value={selectedCity}
                          onChange={(e) => setSelectedCity(e.target.value)}
                          className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-500"
                        >
                          <option value="All Cities">All Cities</option>
                          {CITIES.map(city => (
                            <option key={city} value={city}>{city}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-400 mb-3 flex items-center gap-2">
                          <Grid3x3 className="w-4 h-4" />
                          Filter by Region
                        </label>
                        <select
                          value={selectedRegion}
                          onChange={(e) => setSelectedRegion(e.target.value)}
                          className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-500"
                        >
                          <option value="all">All Regions</option>
                          {REGIONS.map(region => (
                            <option key={region.id} value={region.id}>{region.name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-400 mb-3 flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          Time Interval
                        </label>
                        <select
                          value={timeInterval}
                          onChange={(e) => setTimeInterval(e.target.value)}
                          className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-500"
                        >
                          {TIME_INTERVALS.map(interval => (
                            <option key={interval.id} value={interval.id}>{interval.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                      <p className="text-sm text-slate-400">
                        Showing {filteredRivers.length} river{filteredRivers.length !== 1 ? 's' : ''} • {data.length} data points
                      </p>
                      <button
                        onClick={() => {
                          setSelectedCity("All Cities");
                          setSelectedRegion("all");
                          setTimeInterval("24h");
                        }}
                        className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
                      >
                        Reset Filters
                      </button>
                    </div>
                  </div>
                )}

                {/* River Selection */}
                <div className="flex items-center gap-3 mb-4">
                  <Waves className="w-5 h-5 text-blue-400" />
                  <span className="text-sm font-semibold text-slate-400 tracking-wider uppercase">
                    Select River
                  </span>
                </div>
                
                <div className="flex gap-3 flex-wrap">
                  {filteredRivers.map((river) => {
                    const riverData = (store[river.id] || []).slice(-1)[0];
                    const riverRisk = riverData?.wqi > 80 ? "critical" : riverData?.wqi > 50 ? "moderate" : "excellent";
                    
                    return (
                      <button
                        key={river.id}
                        onClick={() => setActiveRiver(river.id)}
                        className={`group relative px-6 py-4 rounded-2xl font-semibold transition-all duration-500 ${
                          activeRiver === river.id 
                            ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-2xl shadow-blue-500/50 scale-105" 
                            : "bg-white/5 backdrop-blur-xl text-slate-300 hover:bg-white/10 border border-white/10 hover:border-white/20"
                        }`}
                      >
                        <span className="relative z-10 flex flex-col items-start gap-1">
                          <span className="flex items-center gap-2 font-bold text-base">
                            {river.name}
                            {activeRiver === river.id && <ChevronRight className="w-4 h-4 animate-pulse" />}
                          </span>
                          <span className="text-xs font-normal">{river.region}</span>
                          <span className="text-xs font-normal opacity-80">{river.cities.join(', ')}</span>
                        </span>
                        
                        {riverRisk === "critical" && activeRiver !== river.id && (
                          <div className="absolute -top-1 -right-1">
                            <span className="relative flex h-3 w-3">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
                              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
                            </span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-12">
                {Object.entries(METRIC_CONFIG).map(([key, config]) => {
                  const Icon = config.icon;
                  const value = current[key];
                  const isHovered = hoveredMetric === key;
                  const isSafe = value >= config.safeMin && value <= config.safeMax;
                  
                  return (
                    <div
                      key={key}
                      onMouseEnter={() => setHoveredMetric(key)}
                      onMouseLeave={() => setHoveredMetric(null)}
                      className="group relative bg-white/5 backdrop-blur-2xl rounded-3xl p-6 border border-white/10 hover:border-white/20 transition-all duration-500 overflow-hidden hover:scale-105 hover:-translate-y-2 cursor-pointer"
                    >
                      <div className={`absolute inset-0 bg-gradient-to-br ${config.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
                      <div className={`absolute -inset-1 bg-gradient-to-br ${config.color} opacity-0 group-hover:opacity-20 blur-2xl transition-opacity duration-500`} />
                      
                      <div className="relative z-10">
                        <div className="flex items-start justify-between mb-4">
                          <div className={`relative w-12 h-12 rounded-2xl bg-gradient-to-br ${config.color} flex items-center justify-center transform group-hover:scale-110 group-hover:rotate-12 transition-all duration-500`}>
                            <Icon className="w-6 h-6 text-white" />
                            <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${config.color} blur-xl opacity-50 group-hover:opacity-100 transition-opacity duration-500`} />
                          </div>
                          
                          <div className={`px-3 py-1 rounded-full border transform transition-all duration-500 ${
                            isSafe 
                              ? 'bg-emerald-500/10 border-emerald-500/30' 
                              : 'bg-red-500/10 border-red-500/30'
                          } ${isHovered ? 'scale-110' : ''}`}>
                            {isSafe ? (
                              <CheckCircle className="w-4 h-4 text-emerald-400" />
                            ) : (
                              <AlertTriangle className="w-4 h-4 text-red-400" />
                            )}
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase">{config.shortLabel}</p>
                          <div className="flex items-baseline gap-2">
                            <p className="text-3xl lg:text-4xl font-bold text-white tracking-tight">
                              {value?.toFixed?.(2) || "--"}
                            </p>
                            {config.unit && (
                              <span className="text-sm text-slate-500 font-medium">{config.unit}</span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500">Safe: {config.safeMin}-{config.safeMax}</p>
                        </div>
                        
                        <div className="mt-4 h-8 flex items-end gap-0.5">
                          {(store[activeRiver] || []).slice(-12).map((d, i) => (
                            <div 
                              key={i}
                              className={`flex-1 bg-gradient-to-t ${config.color} rounded-t opacity-30 group-hover:opacity-60 transition-all duration-500`}
                              style={{ 
                                height: `${Math.min(100, (d[key] / config.safeMax) * 100)}%`
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Historical Chart and Status */}
              <div className="grid lg:grid-cols-3 gap-6 mb-12">
                <div className="lg:col-span-2 relative group">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-cyan-500/10 to-transparent rounded-3xl blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                  
                  <div className="relative bg-white/5 backdrop-blur-2xl rounded-3xl p-8 border border-white/10 overflow-hidden">
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <h3 className="text-2xl font-bold text-white mb-1">
                          WQI Trend - {RIVERS.find(r => r.id === activeRiver)?.name}
                        </h3>
                        <p className="text-sm text-slate-400">
                          {TIME_INTERVALS.find(i => i.id === timeInterval)?.label} • {data.length} readings
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/10">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                        <span className="text-xs font-semibold text-slate-300">LIVE</span>
                      </div>
                    </div>
                    
                    <ResponsiveContainer width="100%" height={350}>
                      <AreaChart data={data}>
                        <defs>
                          <linearGradient id="wqiGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.4}/>
                            <stop offset="100%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" strokeOpacity={0.3} />
                        <XAxis 
                          dataKey="time" 
                          stroke="#64748b"
                          tick={{ fill: '#94a3b8', fontSize: 11 }}
                          tickLine={{ stroke: '#334155' }}
                          interval="preserveStartEnd"
                        />
                        <YAxis 
                          stroke="#64748b"
                          tick={{ fill: '#94a3b8', fontSize: 12 }}
                          tickLine={{ stroke: '#334155' }}
                          domain={[0, 100]}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'rgba(15, 23, 42, 0.95)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: '16px',
                            backdropFilter: 'blur(20px)',
                            padding: '12px',
                            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                          }}
                          labelStyle={{ color: '#e2e8f0', fontWeight: 'bold', marginBottom: '8px' }}
                          itemStyle={{ color: '#3b82f6', fontWeight: '600' }}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="wqi" 
                          stroke="#3b82f6" 
                          strokeWidth={3}
                          fill="url(#wqiGradient)"
                          dot={false}
                          activeDot={{ r: 7, fill: '#60a5fa', strokeWidth: 3, stroke: '#1e40af' }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="relative group">
                  <div className={`absolute inset-0 bg-gradient-to-br ${riskGradient} rounded-3xl blur-3xl opacity-50 group-hover:opacity-75 transition-opacity duration-1000`} />
                  
                  <div className="relative bg-white/5 backdrop-blur-2xl rounded-3xl p-8 border border-white/10 overflow-hidden h-full flex flex-col">
                    <div className={`absolute top-10 right-10 w-32 h-32 bg-gradient-to-br ${riskGradient} rounded-full blur-3xl opacity-30 animate-pulse`} />
                    <div className={`absolute bottom-10 left-10 w-24 h-24 bg-gradient-to-br ${riskGradient} rounded-full blur-3xl opacity-20 animate-pulse`} />
                    
                    <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center space-y-6">
                      <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-3xl blur-2xl opacity-50 animate-pulse" />
                        <div className="relative w-24 h-24 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-3xl flex items-center justify-center transform hover:scale-110 hover:rotate-12 transition-all duration-500">
                          <Droplet className="w-12 h-12 text-white animate-pulse" />
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-sm font-semibold text-slate-400 tracking-wider uppercase mb-3">Current WQI</p>
                        <div className="relative">
                          <p className="text-7xl font-bold text-white tracking-tighter mb-4">
                            {current.wqi || "--"}
                          </p>
                          <div className="absolute -inset-4 bg-gradient-to-r from-transparent via-white/5 to-transparent blur-xl" />
                        </div>
                        
                        <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20">
                          {risk === "Critical" && <AlertTriangle className="w-5 h-5 animate-pulse" />}
                          {risk === "Excellent" && <CheckCircle className="w-5 h-5" />}
                          <span className={`font-bold text-lg ${riskColor}`}>{risk}</span>
                        </div>
                      </div>

                      <button 
                        onClick={handleManualAlert}
                        className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-8 py-4 rounded-2xl font-bold hover:shadow-2xl hover:shadow-blue-500/50 transition-all duration-500 hover:scale-105 flex items-center justify-center gap-2"
                      >
                        <Send className="w-5 h-5" />
                        Alert Authorities
                      </button>
                      
                      <div className="w-full pt-6 border-t border-white/10 space-y-3">
                        <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase mb-4">Composition</p>
                        {Object.entries(METRIC_CONFIG).map(([key, config], i) => (
                          <div key={i} className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-slate-400 font-medium">{config.shortLabel}</span>
                              <span className="text-white font-bold">{config.weight}%</span>
                            </div>
                            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                              <div 
                                className={`h-full bg-gradient-to-r ${config.color} rounded-full transition-all duration-1000 ease-out`}
                                style={{ width: `${config.weight}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Multi-Parameter Analysis */}
              <div className="bg-white/5 backdrop-blur-2xl rounded-3xl p-8 border border-white/10">
                <h3 className="text-2xl font-bold mb-6">Multi-Parameter Analysis</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" strokeOpacity={0.3} />
                    <XAxis 
                      dataKey="time" 
                      stroke="#64748b"
                      tick={{ fill: '#94a3b8', fontSize: 11 }}
                      interval="preserveStartEnd"
                    />
                    <YAxis 
                      stroke="#64748b"
                      tick={{ fill: '#94a3b8', fontSize: 12 }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(15, 23, 42, 0.95)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '12px',
                        backdropFilter: 'blur(20px)'
                      }}
                    />
                    <Line type="monotone" dataKey="ph" stroke="#a855f7" strokeWidth={2} dot={false} name="pH" />
                    <Line type="monotone" dataKey="tds" stroke="#3b82f6" strokeWidth={2} dot={false} name="TDS" />
                    <Line type="monotone" dataKey="turb" stroke="#f59e0b" strokeWidth={2} dot={false} name="Turbidity" />
                    <Line type="monotone" dataKey="temp" stroke="#ec4899" strokeWidth={2} dot={false} name="Temperature" />
                  </LineChart>
                </ResponsiveContainer>
                
                <div className="flex flex-wrap gap-4 mt-6 justify-center">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-violet-500" />
                    <span className="text-sm text-slate-400">pH</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500" />
                    <span className="text-sm text-slate-400">TDS</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-amber-500" />
                    <span className="text-sm text-slate-400">Turbidity</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-pink-500" />
                    <span className="text-sm text-slate-400">Temperature</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {view === 'geomap' && (
            <div>
              <div className="mb-8">
                <h2 className="text-4xl font-bold mb-2">Geographical Pollution Map</h2>
                <p className="text-slate-400">Interactive map showing pollution levels across Tamil Nadu</p>
              </div>

              <div className="grid lg:grid-cols-3 gap-6 mb-8">
                {/* Geographical Map */}
                <div className="lg:col-span-2 bg-white/5 backdrop-blur-2xl rounded-3xl p-8 border border-white/10">
                  <h3 className="text-xl font-bold mb-6">Tamil Nadu River Map</h3>
                  
                  {/* Simple Geographical Representation */}
                  <div className="relative w-full aspect-[4/3] bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl border-2 border-white/10 overflow-hidden">
                    
                    {/* Map Background */}
                    <div className="absolute inset-0 opacity-20">
                      <svg viewBox="0 0 100 100" className="w-full h-full">
                        <path 
                          d="M 20,30 L 30,20 L 50,15 L 70,18 L 80,25 L 85,40 L 80,60 L 70,75 L 50,90 L 35,88 L 25,80 L 18,65 L 15,45 Z" 
                          fill="rgba(255,255,255,0.05)" 
                          stroke="rgba(255,255,255,0.2)" 
                          strokeWidth="0.5"
                        />
                      </svg>
                    </div>

                    {/* Rivers as Points */}
                    {RIVERS.map(river => {
                      const riverData = (store[river.id] || []).slice(-1)[0];
                      const wqi = riverData?.wqi || 50;
                      
                      const color = 
                        wqi > 80 ? '#ef4444' :  // red
                        wqi > 50 ? '#f59e0b' :  // amber
                        '#10b981';              // green
                      
                      const size = 
                        wqi > 80 ? 20 :
                        wqi > 50 ? 16 :
                        12;

                      return (
                        <div
                          key={river.id}
                          onClick={() => {
                            setActiveRiver(river.id);
                            setView('dashboard');
                          }}
                          className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                          style={{ 
                            left: `${river.x}%`, 
                            top: `${river.y}%`
                          }}
                        >
                          {/* Pulse Animation */}
                          <div 
                            className="absolute inset-0 rounded-full animate-ping opacity-75"
                            style={{ 
                              backgroundColor: color,
                              width: `${size}px`,
                              height: `${size}px`
                            }}
                          />
                          
                          {/* Main Point */}
                          <div 
                            className="relative rounded-full border-2 border-white shadow-2xl transition-all duration-300 group-hover:scale-150"
                            style={{ 
                              backgroundColor: color,
                              width: `${size}px`,
                              height: `${size}px`
                            }}
                          />
                          
                          {/* Label - Always Visible */}
                          <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 whitespace-nowrap">
                            <div className="bg-black/90 backdrop-blur-xl px-3 py-2 rounded-lg border border-white/20 shadow-xl">
                              <p className="text-white font-bold text-sm">{river.name}</p>
                              <p className="text-slate-300 text-xs">{river.region}</p>
                              <p className="text-white font-semibold text-xs mt-1">WQI: {wqi}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Map Legend */}
                  <div className="mt-6 flex items-center justify-center gap-6">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-emerald-500" />
                      <span className="text-sm text-slate-400">Excellent (0-50)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-amber-500" />
                      <span className="text-sm text-slate-400">Moderate (51-80)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-red-500" />
                      <span className="text-sm text-slate-400">Critical (81+)</span>
                    </div>
                  </div>
                </div>

                {/* Top Polluted Rivers List */}
                <div className="bg-white/5 backdrop-blur-2xl rounded-3xl p-8 border border-white/10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
                      <Award className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">Top Polluted</h3>
                      <p className="text-xs text-slate-400">Rivers with highest WQI</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {getTopPollutedRivers().map((river, index) => {
                      const rank = index + 1;
                      const medalColor = 
                        rank === 1 ? 'from-red-500 to-red-600' :
                        rank === 2 ? 'from-orange-500 to-orange-600' :
                        rank === 3 ? 'from-amber-500 to-amber-600' :
                        'from-slate-500 to-slate-600';

                      const statusColor =
                        river.wqi > 80 ? 'text-red-400' :
                        river.wqi > 50 ? 'text-amber-400' :
                        'text-emerald-400';

                      return (
                        <div
                          key={river.id}
                          onClick={() => {
                            setActiveRiver(river.id);
                            setView('dashboard');
                          }}
                          className="group relative bg-white/5 hover:bg-white/10 rounded-xl p-4 border border-white/10 hover:border-white/20 cursor-pointer transition-all duration-300 hover:scale-102"
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${medalColor} flex items-center justify-center font-bold text-white shadow-lg`}>
                              {rank}
                            </div>
                            
                            <div className="flex-1">
                              <p className="font-bold text-white text-sm">{river.name}</p>
                              <p className="text-xs text-slate-400">{river.region}</p>
                            </div>

                            <div className="text-right">
                              <p className={`text-2xl font-bold ${statusColor}`}>{river.wqi}</p>
                              <p className="text-xs text-slate-500">WQI</p>
                            </div>
                          </div>
                          
                          <ChevronRight className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-6 pt-6 border-t border-white/10">
                    <p className="text-xs text-slate-500 text-center">
                      Click on any river to view detailed analysis
                    </p>
                  </div>
                </div>
              </div>

              {/* Statistics Overview */}
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 backdrop-blur-2xl rounded-2xl p-6 border border-emerald-500/30">
                  <div className="flex items-center gap-3 mb-3">
                    <CheckCircle className="w-8 h-8 text-emerald-400" />
                    <div>
                      <p className="text-sm text-slate-400">Excellent Quality</p>
                      <p className="text-3xl font-bold text-white">{RIVERS.filter(r => (store[r.id]?.slice(-1)[0]?.wqi || 0) <= 50).length}</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">Rivers with WQI 0-50</p>
                </div>

                <div className="bg-gradient-to-br from-amber-500/20 to-amber-500/5 backdrop-blur-2xl rounded-2xl p-6 border border-amber-500/30">
                  <div className="flex items-center gap-3 mb-3">
                    <AlertCircle className="w-8 h-8 text-amber-400" />
                    <div>
                      <p className="text-sm text-slate-400">Moderate Quality</p>
                      <p className="text-3xl font-bold text-white">{RIVERS.filter(r => { const wqi = store[r.id]?.slice(-1)[0]?.wqi || 0; return wqi > 50 && wqi <= 80; }).length}</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">Rivers with WQI 51-80</p>
                </div>

                <div className="bg-gradient-to-br from-red-500/20 to-red-500/5 backdrop-blur-2xl rounded-2xl p-6 border border-red-500/30">
                  <div className="flex items-center gap-3 mb-3">
                    <AlertTriangle className="w-8 h-8 text-red-400" />
                    <div>
                      <p className="text-sm text-slate-400">Critical Quality</p>
                      <p className="text-3xl font-bold text-white">{RIVERS.filter(r => (store[r.id]?.slice(-1)[0]?.wqi || 0) > 80).length}</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">Rivers with WQI 81+</p>
                </div>
              </div>
            </div>
          )}

          {view === 'heatmap' && (
            <div>
              <div className="mb-8">
                <h2 className="text-4xl font-bold mb-2">Regional Heatmap View</h2>
                <p className="text-slate-400">Water quality organized by geographical regions</p>
              </div>

              {/* Regional Heatmaps */}
              {REGIONS.map(region => {
                const regionRivers = getRiversByRegion(region.name);
                if (regionRivers.length === 0) return null;

                return (
                  <div key={region.id} className="mb-10">
                    <div className="mb-6">
                      <div className="flex items-center gap-3 mb-2">
                        <div className={`w-1 h-8 bg-gradient-to-b ${region.color} rounded-full`} />
                        <h3 className="text-3xl font-bold text-white">{region.name}</h3>
                      </div>
                      <p className="text-sm text-slate-400 ml-4">{regionRivers.length} river{regionRivers.length !== 1 ? 's' : ''} monitored</p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                      {regionRivers.map((river) => {
                        const last = (store[river.id] || []).slice(-1)[0];
                        const wqi = last?.wqi || 0;
                        
                        const bgGradient =
                          wqi > 80 ? "from-red-500 via-red-600 to-red-700" :
                          wqi > 50 ? "from-amber-500 via-amber-600 to-orange-600" :
                          "from-emerald-500 via-green-500 to-teal-600";
                        
                        const glowColor =
                          wqi > 80 ? "shadow-red-500/50" :
                          wqi > 50 ? "shadow-amber-500/50" :
                          "shadow-emerald-500/50";
                        
                        const status =
                          wqi > 80 ? "Critical" :
                          wqi > 50 ? "Moderate" :
                          "Excellent";

                        return (
                          <div 
                            key={river.id}
                            onClick={() => {
                              setActiveRiver(river.id);
                              setView('dashboard');
                            }}
                            className={`group/card relative bg-gradient-to-br ${bgGradient} rounded-2xl p-6 cursor-pointer hover:scale-105 hover:shadow-2xl ${glowColor} transition-all duration-500 overflow-hidden`}
                          >
                            <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/20 to-white/0 opacity-0 group-hover/card:opacity-100 transition-opacity duration-500 transform -skew-x-12" />
                            
                            <div className="relative z-10">
                              <div className="flex items-start justify-between mb-3">
                                <Waves className="w-6 h-6 text-white drop-shadow-lg" />
                                {wqi > 80 && (
                                  <AlertTriangle className="w-5 h-5 text-white animate-pulse drop-shadow-lg" />
                                )}
                              </div>
                              
                              <p className="font-bold text-xl text-white mb-2 drop-shadow-lg">{river.name}</p>
                              <p className="text-sm text-white/80 mb-3 drop-shadow font-medium">{river.cities.join(', ')}</p>
                              
                              <div className="flex items-baseline gap-2 mb-2">
                                <p className="text-4xl font-bold text-white drop-shadow-lg">{wqi || "--"}</p>
                                <span className="text-sm text-white/80 font-semibold">WQI</span>
                              </div>
                              
                              <div className="flex items-center justify-between">
                                <p className="text-sm font-bold text-white/90 drop-shadow">{status}</p>
                                <ChevronRight className="w-4 h-4 text-white/80 group-hover/card:translate-x-1 transition-transform duration-300" />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Legend */}
              <div className="bg-white/5 backdrop-blur-2xl rounded-3xl p-8 border border-white/10 mt-8">
                <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase mb-4">Water Quality Index Scale</p>
                <div className="flex flex-wrap gap-6">
                  {[
                    { label: 'Excellent', range: '0-50', gradient: 'from-emerald-500 to-teal-600', icon: CheckCircle },
                    { label: 'Moderate', range: '51-80', gradient: 'from-amber-500 to-orange-600', icon: AlertCircle },
                    { label: 'Critical', range: '81-100', gradient: 'from-red-500 to-red-700', icon: AlertTriangle }
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.label} className="flex items-center gap-3">
                        <div className="relative">
                          <div className={`w-6 h-6 rounded-lg bg-gradient-to-br ${item.gradient} flex items-center justify-center`}>
                            <Icon className="w-4 h-4 text-white" />
                          </div>
                        </div>
                        <div>
                          <span className="text-sm font-bold text-white">{item.label}</span>
                          <span className="text-xs text-slate-500 ml-2">({item.range})</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {view === 'alerts' && (
            <div>
              <div className="mb-8">
                <h2 className="text-4xl font-bold mb-2">Alert System</h2>
                <p className="text-slate-400">Monitor triggered alerts across all rivers</p>
              </div>

              <div className="grid gap-6">
                <div className="bg-white/5 backdrop-blur-2xl rounded-3xl p-8 border border-white/10">
                  <h3 className="text-xl font-bold mb-4">Alert Settings</h3>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-white mb-1">Automatic Alerts</p>
                      <p className="text-sm text-slate-400">Automatically notify when thresholds exceeded</p>
                    </div>
                    <button
                      onClick={() => setAutoAlerts(!autoAlerts)}
                      className={`relative w-14 h-8 rounded-full transition-colors duration-300 ${
                        autoAlerts ? 'bg-emerald-500' : 'bg-slate-600'
                      }`}
                    >
                      <div className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform duration-300 ${
                        autoAlerts ? 'translate-x-6' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>
                </div>

                <div className="bg-white/5 backdrop-blur-2xl rounded-3xl p-8 border border-white/10">
                  <h3 className="text-xl font-bold mb-6">Recent Alerts</h3>
                  <div className="space-y-4 max-h-[600px] overflow-y-auto">
                    {alerts.length === 0 ? (
                      <div className="text-center py-12 text-slate-400">
                        <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No alerts triggered</p>
                      </div>
                    ) : (
                      alerts.map((alert, idx) => (
                        <div 
                          key={idx}
                          className={`p-4 rounded-2xl border transition-all duration-300 ${
                            alert.type === 'critical' 
                              ? 'bg-red-500/10 border-red-500/30' 
                              : alert.type === 'warning'
                              ? 'bg-amber-500/10 border-amber-500/30'
                              : 'bg-emerald-500/10 border-emerald-500/30'
                          }`}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-3">
                              {alert.type === 'critical' && <AlertTriangle className="w-5 h-5 text-red-400" />}
                              {alert.type === 'warning' && <AlertCircle className="w-5 h-5 text-amber-400" />}
                              {alert.type === 'normal' && <CheckCircle className="w-5 h-5 text-emerald-400" />}
                              <div>
                                <p className="font-bold text-white">{alert.river}</p>
                                <p className="text-sm text-slate-400">{alert.timestamp}</p>
                              </div>
                            </div>
                            <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                              alert.type === 'critical' 
                                ? 'bg-red-500/20 text-red-400' 
                                : alert.type === 'warning'
                                ? 'bg-amber-500/20 text-amber-400'
                                : 'bg-emerald-500/20 text-emerald-400'
                            }`}>
                              WQI: {alert.wqi}
                            </div>
                          </div>
                          <div className="grid grid-cols-4 gap-2 mt-3 text-xs">
                            <div>
                              <p className="text-slate-500">pH</p>
                              <p className="font-bold text-white">{alert.metrics.ph.toFixed(2)}</p>
                            </div>
                            <div>
                              <p className="text-slate-500">TDS</p>
                              <p className="font-bold text-white">{alert.metrics.tds.toFixed(0)}</p>
                            </div>
                            <div>
                              <p className="text-slate-500">Turbidity</p>
                              <p className="font-bold text-white">{alert.metrics.turb.toFixed(2)}</p>
                            </div>
                            <div>
                              <p className="text-slate-500">Temp</p>
                              <p className="font-bold text-white">{alert.metrics.temp.toFixed(1)}°C</p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {view === 'reports' && (
            <div>
              <div className="mb-8">
                <h2 className="text-4xl font-bold mb-2">Analytics & Reports</h2>
                <p className="text-slate-400">Statistical overview across all rivers</p>
              </div>

              <div className="grid lg:grid-cols-3 gap-6 mb-6">
                <div className="bg-white/5 backdrop-blur-2xl rounded-3xl p-6 border border-white/10">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-400">Excellent Quality</p>
                      <p className="text-3xl font-bold">{stats.goodCount}</p>
                    </div>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 transition-all duration-1000" style={{ width: `${(stats.goodCount / stats.total) * 100}%` }} />
                  </div>
                </div>

                <div className="bg-white/5 backdrop-blur-2xl rounded-3xl p-6 border border-white/10">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                      <AlertCircle className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-400">Moderate Quality</p>
                      <p className="text-3xl font-bold">{stats.moderateCount}</p>
                    </div>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-amber-500 to-orange-600 transition-all duration-1000" style={{ width: `${(stats.moderateCount / stats.total) * 100}%` }} />
                  </div>
                </div>

                <div className="bg-white/5 backdrop-blur-2xl rounded-3xl p-6 border border-white/10">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center">
                      <AlertTriangle className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-400">Critical Quality</p>
                      <p className="text-3xl font-bold">{stats.criticalCount}</p>
                    </div>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-red-500 to-red-700 transition-all duration-1000" style={{ width: `${(stats.criticalCount / stats.total) * 100}%` }} />
                  </div>
                </div>
              </div>

              <div className="bg-white/5 backdrop-blur-2xl rounded-3xl p-8 border border-white/10 mb-6">
                <h3 className="text-2xl font-bold mb-6">Average WQI by River</h3>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={RIVERS.map(river => ({
                    name: river.name,
                    wqi: store[river.id] ? Math.round(store[river.id].reduce((sum, d) => sum + d.wqi, 0) / store[river.id].length) : 0
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" strokeOpacity={0.3} />
                    <XAxis 
                      dataKey="name"
                      stroke="#64748b"
                      tick={{ fill: '#94a3b8', fontSize: 11 }}
                      angle={-45}
                      textAnchor="end"
                      height={100}
                    />
                    <YAxis 
                      stroke="#64748b"
                      tick={{ fill: '#94a3b8', fontSize: 12 }}
                      domain={[0, 100]}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(15, 23, 42, 0.95)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '12px',
                        backdropFilter: 'blur(20px)'
                      }}
                    />
                    <Bar dataKey="wqi" fill="url(#barGradient)" radius={[8, 8, 0, 0]} />
                    <defs>
                      <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#06b6d4" />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white/5 backdrop-blur-2xl rounded-3xl p-8 border border-white/10">
                <h3 className="text-2xl font-bold mb-6">System Information</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm text-slate-400 mb-2">Total Readings</p>
                    <p className="text-3xl font-bold">{stats.total}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-400 mb-2">Average WQI</p>
                    <p className="text-3xl font-bold">{stats.avgWqi}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-400 mb-2">Rivers Monitored</p>
                    <p className="text-3xl font-bold">{RIVERS.length}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-400 mb-2">Alerts Triggered</p>
                    <p className="text-3xl font-bold">{alerts.length}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>

        <footer className="w-full py-8 border-t border-white/10 bg-black/40 backdrop-blur-xl">
          <div className="w-full px-6 lg:px-12">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
              <p className="text-sm text-slate-500">
                © 2026 AquaSense TN • <span className="text-slate-400">Protecting Tamil Nadu's River Ecosystems</span>
              </p>
              <div className="flex items-center gap-6">
                <a href="#" className="text-sm text-slate-500 hover:text-white transition-colors duration-300">Privacy</a>
                <a href="#" className="text-sm text-slate-500 hover:text-white transition-colors duration-300">Terms</a>
                <a href="#" className="text-sm text-slate-500 hover:text-white transition-colors duration-300">API Docs</a>
                <a href="#" className="text-sm text-slate-500 hover:text-white transition-colors duration-300">Support</a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
