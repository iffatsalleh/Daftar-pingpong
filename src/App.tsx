import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  UserPlus, 
  ChevronRight, 
  Menu, 
  X,
  Trophy,
  School,
  Phone,
  Download,
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { cn, CATEGORIES, MSSM_CATEGORIES, type Registration } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';

// --- Components ---
// ... (rest of the imports and components)

const SuccessModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 text-center relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500" />
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-600">
            <CheckCircle2 size={48} />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 mb-4">Pendaftaran Berjaya!</h3>
          <p className="text-slate-600 mb-8 leading-relaxed">
            Tahniah, pemain anda berjaya didaftarkan. Sila lihat menu <span className="font-bold text-blue-600">PESERTA</span> untuk semakan akhir.
          </p>
          <button
            onClick={onClose}
            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg"
          >
            Tutup
          </button>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={cn(
      "flex items-center w-full gap-3 px-4 py-3 text-sm font-medium transition-all rounded-lg",
      active 
        ? "bg-blue-600 text-white shadow-lg shadow-blue-200" 
        : "text-slate-600 hover:bg-slate-100"
    )}
  >
    <Icon size={20} />
    <span>{label}</span>
    {active && <ChevronRight size={16} className="ml-auto" />}
  </button>
);

const Card = ({ children, className, title }: { children: React.ReactNode, className?: string, title?: string }) => (
  <div className={cn("bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden", className)}>
    {title && (
      <div className="px-6 py-4 border-bottom border-slate-100 bg-slate-50/50">
        <h3 className="font-semibold text-slate-800">{title}</h3>
      </div>
    )}
    <div className="p-6">
      {children}
    </div>
  </div>
);

const StatCard = ({ label, value, icon: Icon, color }: { label: string, value: number | string, icon: any, color: string }) => (
  <Card className="relative overflow-hidden group">
    <div className={cn("absolute top-0 right-0 p-8 opacity-10 transition-transform group-hover:scale-110", color)}>
      <Icon size={64} />
    </div>
    <div className="relative z-10">
      <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
      <h3 className="text-3xl font-bold text-slate-900">{value}</h3>
    </div>
  </Card>
);

// --- Views ---

const DashboardView = () => {
  const [stats, setStats] = useState<{ total: number, mssmTotal: number, byCategory: { category: string, count: number }[] } | null>(null);

  useEffect(() => {
    fetch('/api/stats').then(res => res.json()).then(setStats);
  }, []);

  if (!stats) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-blue-600" /></div>;

  const chartData = stats.byCategory.map(c => ({
    name: c.category.split(' ').slice(0, 2).join(' '), // Shorten for chart
    fullName: c.category,
    count: c.count
  }));

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard label="Jumlah Keseluruhan" value={stats.total} icon={Users} color="text-blue-600" />
        <StatCard label="Pemain MSSM" value={stats.mssmTotal} icon={Trophy} color="text-amber-600" />
        <StatCard label="Kategori Aktif" value={stats.byCategory.length} icon={Trophy} color="text-emerald-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card title="Statistik Kategori">
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white p-3 border border-slate-100 shadow-xl rounded-lg">
                          <p className="text-xs font-bold text-slate-900 mb-1">{payload[0].payload.fullName}</p>
                          <p className="text-sm text-blue-600 font-semibold">{payload[0].value} Peserta</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {chartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#2563eb' : '#10b981'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Pecahan Kategori">
          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {stats.byCategory.map((cat, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-sm font-medium text-slate-700">{cat.category}</span>
                <span className="px-3 py-1 bg-white border border-slate-200 rounded-full text-xs font-bold text-blue-600">
                  {cat.count}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

const PlayerListView = () => {
  const [players, setPlayers] = useState<Registration[]>([]);
  const [filter, setFilter] = useState("Semua");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/players?category=${filter}`)
      .then(res => res.json())
      .then(data => {
        setPlayers(data);
        setLoading(false);
      });
  }, [filter]);

  const exportToCSV = () => {
    const headers = ["Timestamp", "Kategori", "Sekolah", "Pengurus", "Pemain 1", "IC 1", "Pemain 2", "IC 2", "Pemain 3", "IC 3", "Pemain 4", "IC 4", "Pemain 5", "IC 5"];
    const rows = players.map(p => [
      p.timestamp,
      p.category,
      p.school_name,
      p.manager_name,
      p.player1_name || "", p.player1_ic || "",
      p.player2_name || "", p.player2_ic || "",
      p.player3_name || "", p.player3_ic || "",
      p.player4_name || "", p.player4_ic || "",
      p.player5_name || "", p.player5_ic || ""
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers, ...rows].map(e => e.join(",")).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `senarai_pemain_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none appearance-none text-sm"
          >
            <option value="Semua">Semua Kategori</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <button
          onClick={exportToCSV}
          className="flex items-center justify-center gap-2 px-6 py-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-colors text-sm font-medium"
        >
          <Download size={18} />
          Export CSV
        </button>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Sekolah / Pengurus</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Kategori</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Senarai Pemain</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center">
                    <Loader2 className="animate-spin mx-auto text-blue-600" />
                  </td>
                </tr>
              ) : players.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-slate-500 italic">
                    Tiada pendaftaran dijumpai.
                  </td>
                </tr>
              ) : (
                players.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">{p.school_name}</div>
                      <div className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                        <Users size={12} /> {p.manager_name} • <Phone size={12} /> {p.manager_phone}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
                        {p.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        {[1, 2, 3, 4, 5].map(i => {
                          const name = (p as any)[`player${i}_name`];
                          const ic = (p as any)[`player${i}_ic`];
                          if (!name) return null;
                          return (
                            <div key={i} className="text-sm text-slate-700">
                              <span className="font-medium">{i}. {name}</span>
                              <span className="text-xs text-slate-400 ml-2">({ic})</span>
                            </div>
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

const ManagerListView = () => {
  const [managers, setManagers] = useState<{ manager_name: string, manager_phone: string, school_name: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/managers')
      .then(res => res.json())
      .then(data => {
        setManagers(data);
        setLoading(false);
      });
  }, []);

  const exportToCSV = () => {
    const headers = ["Nama Pengurus", "No Phone", "Sekolah"];
    const rows = managers.map(m => [
      m.manager_name,
      m.manager_phone,
      m.school_name
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers, ...rows].map(e => e.join(",")).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `senarai_pengurus_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          onClick={exportToCSV}
          disabled={managers.length === 0}
          className="flex items-center justify-center gap-2 px-6 py-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-colors text-sm font-medium disabled:opacity-50"
        >
          <Download size={18} />
          Export CSV
        </button>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Nama Pengurus</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">No Phone</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Sekolah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center">
                    <Loader2 className="animate-spin mx-auto text-blue-600" />
                  </td>
                </tr>
              ) : managers.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-slate-500 italic">
                    Tiada pengurus berdaftar.
                  </td>
                </tr>
              ) : (
                managers.map((m, i) => (
                  <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900">{m.manager_name}</td>
                    <td className="px-6 py-4 text-slate-700">{m.manager_phone}</td>
                    <td className="px-6 py-4 text-slate-700">{m.school_name}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

const MSSMView = ({ onSuccess }: { onSuccess: () => void }) => {
  const [formData, setFormData] = useState({
    school_name: '',
    manager_name: '',
    manager_phone: '',
    category: MSSM_CATEGORIES[0],
    player1_name: '', player1_ic: '',
    mssm_year: '2024',
  });

  const [status, setStatus] = useState<{ type: 'success' | 'error' | 'loading' | null, message: string }>({ type: null, message: '' });
  const [players, setPlayers] = useState<any[]>([]);
  const [loadingPlayers, setLoadingPlayers] = useState(true);

  const fetchPlayers = () => {
    setLoadingPlayers(true);
    fetch('/api/mssm/players')
      .then(res => res.json())
      .then(data => {
        setPlayers(data);
        setLoadingPlayers(false);
      });
  };

  useEffect(() => {
    fetchPlayers();
  }, []);

  const exportToCSV = () => {
    const headers = ["Timestamp", "Kategori", "Sekolah", "Pengurus", "Pemain", "IC", "Tahun MSSM"];
    const rows = players.map(p => [
      p.timestamp,
      p.category,
      p.school_name,
      p.manager_name,
      p.player1_name,
      p.player1_ic,
      p.mssm_year
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers, ...rows].map(e => e.join(",")).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `senarai_pemain_mssm_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: 'loading', message: 'Menghantar pendaftaran MSSM...' });

    if (!formData.player1_name || !formData.player1_ic) {
      setStatus({ type: 'error', message: `Sila lengkapkan maklumat Pemain.` });
      return;
    }

    if (!/^\d{12}$/.test(formData.player1_ic)) {
      setStatus({ type: 'error', message: `No IC Pemain mestilah 12 digit nombor sahaja.` });
      return;
    }

    try {
      const res = await fetch('/api/mssm/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();

      if (res.ok) {
        setStatus({ type: 'success', message: 'Pendaftaran MSSM berjaya disimpan!' });
        setFormData({
          school_name: '',
          manager_name: '',
          manager_phone: '',
          category: MSSM_CATEGORIES[0],
          player1_name: '', player1_ic: '',
          mssm_year: '2024',
        });
        fetchPlayers();
        onSuccess();
      } else {
        setStatus({ type: 'error', message: data.error || 'Gagal menghantar pendaftaran MSSM.' });
      }
    } catch (err) {
      setStatus({ type: 'error', message: 'Ralat rangkaian. Sila cuba lagi.' });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <Card title="Borang Pendaftaran Pemain MSSM (Kebangsaan)">
        <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-r-2xl mb-8">
          <div className="flex items-center gap-3 mb-4">
            <AlertCircle className="text-blue-600" size={24} />
            <h3 className="text-lg font-bold text-blue-900">Makluman Pemain MSSM</h3>
          </div>
          <p className="text-sm text-blue-800 leading-relaxed">
            Sila daftarkan pemain yang pernah ke peringkat MSSM pada tahun 2024 & 2025. Sebarang maklumat yang tidak tepat akan menyebabkan pemain dikeluarkan daripada kejohanan ini
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Nama Sekolah</label>
              <input
                required
                type="text"
                value={formData.school_name}
                onChange={e => setFormData({...formData, school_name: e.target.value})}
                placeholder="Contoh: SMK Tinggi Melaka"
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Kategori MSSM</label>
              <select
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value})}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none appearance-none bg-white"
              >
                {MSSM_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Nama Pengurus</label>
              <input
                required
                type="text"
                value={formData.manager_name}
                onChange={e => setFormData({...formData, manager_name: e.target.value})}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">No Phone Pengurus</label>
              <input
                required
                type="tel"
                value={formData.manager_phone}
                onChange={e => setFormData({...formData, manager_phone: e.target.value.replace(/\D/g, '')})}
                placeholder="Contoh: 0123456789"
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="h-px bg-slate-100" />

          <div className="space-y-6">
            <h4 className="font-bold text-slate-800 flex items-center gap-2">
              <Users size={20} className="text-blue-600" />
              Maklumat Pemain MSSM
            </h4>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-500">Nama Penuh</label>
                  <input
                    required
                    type="text"
                    value={formData.player1_name}
                    onChange={e => setFormData({...formData, player1_name: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-500">No IC (12 Digit)</label>
                  <input
                    required
                    type="text"
                    maxLength={12}
                    value={formData.player1_ic}
                    onChange={e => setFormData({...formData, player1_ic: e.target.value.replace(/\D/g, '')})}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-500">Tahun Mewakili MSSM</label>
                  <select
                    required
                    value={formData.mssm_year}
                    onChange={e => setFormData({...formData, mssm_year: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm appearance-none"
                  >
                    <option value="2024">2024</option>
                    <option value="2025">2025</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {status.type && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={cn(
                  "p-4 rounded-xl flex items-center gap-3 text-sm",
                  status.type === 'success' ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                  status.type === 'error' ? "bg-red-50 text-red-700 border border-red-100" :
                  "bg-blue-50 text-blue-700 border border-blue-100"
                )}
              >
                {status.type === 'success' ? <CheckCircle2 size={18} /> : 
                 status.type === 'error' ? <AlertCircle size={18} /> : 
                 <Loader2 size={18} className="animate-spin" />}
                {status.message}
              </motion.div>
            )}
          </AnimatePresence>

          <button
            disabled={status.type === 'loading'}
            type="submit"
            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {status.type === 'loading' ? <Loader2 className="animate-spin" /> : <UserPlus size={20} />}
            Hantar Pendaftaran MSSM
          </button>
        </form>
      </Card>

      <Card title="Senarai Pemain MSSM Berdaftar">
        <div className="flex justify-end mb-4">
          <button
            onClick={exportToCSV}
            disabled={players.length === 0}
            className="flex items-center justify-center gap-2 px-6 py-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-colors text-sm font-medium disabled:opacity-50"
          >
            <Download size={18} />
            Export CSV
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Sekolah</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Kategori</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Pemain</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Tahun MSSM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loadingPlayers ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center">
                    <Loader2 className="animate-spin mx-auto text-blue-600" />
                  </td>
                </tr>
              ) : players.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-500 italic">
                    Tiada pendaftaran MSSM dijumpai.
                  </td>
                </tr>
              ) : (
                players.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">{p.school_name}</div>
                      <div className="text-xs text-slate-500">{p.manager_name}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-xs font-medium">
                        {p.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-slate-700">{p.player1_name}</div>
                      <div className="text-xs text-slate-400">{p.player1_ic}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-blue-600">{p.mssm_year}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

const RegistrationFormView = ({ onSuccess }: { onSuccess: () => void }) => {
  const [formData, setFormData] = useState({
    school_name: '',
    manager_name: '',
    manager_phone: '',
    category: CATEGORIES[0],
    player1_name: '', player1_ic: '',
    player2_name: '', player2_ic: '',
    player3_name: '', player3_ic: '',
    player4_name: '', player4_ic: '',
    player5_name: '', player5_ic: '',
  });

  const [status, setStatus] = useState<{ type: 'success' | 'error' | 'loading' | null, message: string }>({ type: null, message: '' });

  const getPlayerCount = () => {
    if (formData.category.startsWith('Perseorangan')) return 4;
    if (formData.category.startsWith('Beregu')) return 2;
    if (formData.category.startsWith('Berpasukan')) return 3; // Fixed at 3
    return 5;
  };

  const getMinPlayerCount = () => {
    if (formData.category.startsWith('Perseorangan')) return 1;
    if (formData.category.startsWith('Beregu')) return 2;
    if (formData.category.startsWith('Berpasukan')) return 3; // Fixed at 3
    return 3;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: 'loading', message: 'Menghantar pendaftaran...' });

    // Validation
    const playerCount = getPlayerCount();
    const minCount = getMinPlayerCount();
    
    for (let i = 1; i <= playerCount; i++) {
      const name = (formData as any)[`player${i}_name`];
      const ic = (formData as any)[`player${i}_ic`];
      
      if (i <= minCount) {
        if (!name || !ic) {
          setStatus({ type: 'error', message: `Sila lengkapkan maklumat Pemain ${i}.` });
          return;
        }
      } else {
        if ((name && !ic) || (!name && ic)) {
          setStatus({ type: 'error', message: `Sila lengkapkan kedua-dua Nama dan IC untuk Pemain ${i}.` });
          return;
        }
      }
    }

    // IC Validation (12 digits)
    for (let i = 1; i <= playerCount; i++) {
      const ic = (formData as any)[`player${i}_ic`];
      if (ic && !/^\d{12}$/.test(ic)) {
        setStatus({ type: 'error', message: `No IC Pemain ${i} mestilah 12 digit nombor sahaja.` });
        return;
      }
    }

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();

      if (res.ok) {
        setStatus({ type: 'success', message: 'Pendaftaran berjaya disimpan!' });
        setFormData({
          school_name: '',
          manager_name: '',
          manager_phone: '',
          category: CATEGORIES[0],
          player1_name: '', player1_ic: '',
          player2_name: '', player2_ic: '',
          player3_name: '', player3_ic: '',
          player4_name: '', player4_ic: '',
          player5_name: '', player5_ic: '',
        });
        onSuccess();
      } else {
        setStatus({ type: 'error', message: data.error || 'Gagal menghantar pendaftaran.' });
      }
    } catch (err) {
      setStatus({ type: 'error', message: 'Ralat rangkaian. Sila cuba lagi.' });
    }
  };

  const playerCount = getPlayerCount();

  return (
    <div className="max-w-4xl mx-auto">
      <Card title="Borang Pendaftaran Kejohanan">
        {/* Announcement Section */}
        <div className="bg-amber-50 border-l-4 border-amber-500 p-6 rounded-r-2xl mb-8">
          <div className="flex items-center gap-3 mb-4">
            <AlertCircle className="text-amber-600" size={24} />
            <h3 className="text-lg font-bold text-amber-900">Notis & Makluman Penting</h3>
          </div>
          <div className="space-y-6 text-sm text-amber-800 leading-relaxed">
            <div className="bg-white/50 p-4 rounded-xl border border-amber-100">
              <p className="font-bold text-amber-900 mb-2 uppercase tracking-wider">KUOTA PENDAFTARAN:</p>
              <ul className="list-disc list-inside space-y-1 font-medium">
                <li>Perseorangan: maksimum 4 pemain setiap sekolah</li>
                <li>Beregu: 1 regu sahaja setiap sekolah (2 pemain)</li>
                <li>Berpasukan: 1 regu sahaja setiap sekolah (3 pemain)</li>
              </ul>
              <div className="mt-3 pt-3 border-t border-amber-200">
                <p className="font-bold text-amber-900">Nota Penting:</p>
                <p>Pemain MSSM tidak dikira dalam kuota pemain sekolah.</p>
              </div>
            </div>

            <div>
              <p className="font-bold mb-1 underline decoration-amber-300 decoration-2 underline-offset-2">Perseorangan:</p>
              <p>Pemain perseorangan yang didaftarkan mestilah tidak pernah bermain untuk MSSM (kebangsaan). Jika pemain pernah bermain di MSSM pada tahun 2024 & 2025 dalam mana-mana kategori, sila isi maklumat mereka di menu 'Pemain MSSM'.</p>
            </div>
            <div>
              <p className="font-bold mb-1 underline decoration-amber-300 decoration-2 underline-offset-2">Beregu:</p>
              <p>Pemain beregu yang didaftarkan mestilah hanya seorang sahaja yang pernah mewakili MSSM. Jika sekolah mempunyai 3 pemain MSSM, maka sekolah boleh daftar 3 pasukan beregu ditanda sebagai SMKXX A / SMKXX B / SMKXX C</p>
            </div>
            <div>
              <p className="font-bold mb-1 underline decoration-amber-300 decoration-2 underline-offset-2">Berpasukan:</p>
              <p>Pemain berpasukan yang didaftarkan mestilah hanya seorang sahaja yang pernah mewakili MSSM. Jika sekolah mempunyai 3 pemain MSSM, maka sekolah boleh daftar 3 pasukan ditanda sebagai SMKXX A / SMKXX B / SMKXX C</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* School Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Nama Sekolah</label>
              <input
                required
                type="text"
                value={formData.school_name}
                onChange={e => setFormData({...formData, school_name: e.target.value})}
                placeholder="Contoh: SMK Tinggi Melaka"
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Kategori</label>
              <select
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value})}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none appearance-none bg-white"
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Nama Pengurus</label>
              <input
                required
                type="text"
                value={formData.manager_name}
                onChange={e => setFormData({...formData, manager_name: e.target.value})}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">No Phone Pengurus</label>
              <input
                required
                type="tel"
                value={formData.manager_phone}
                onChange={e => setFormData({...formData, manager_phone: e.target.value.replace(/\D/g, '')})}
                placeholder="Contoh: 0123456789"
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="h-px bg-slate-100" />

          {/* Players Info */}
          <div className="space-y-6">
            <h4 className="font-bold text-slate-800 flex items-center gap-2">
              <Users size={20} className="text-blue-600" />
              Maklumat Pemain
            </h4>
            <div className="grid grid-cols-1 gap-6">
              {[...Array(playerCount)].map((_, i) => {
                const num = i + 1;
                const isOptional = num > getMinPlayerCount();
                return (
                  <div key={num} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-blue-600">Pemain {num} {isOptional && <span className="text-slate-400 font-normal">(Pilihan)</span>}</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-slate-500">Nama Penuh</label>
                        <input
                          required={!isOptional}
                          type="text"
                          value={(formData as any)[`player${num}_name`]}
                          onChange={e => setFormData({...formData, [`player${num}_name`]: e.target.value})}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-slate-500">No IC (12 Digit)</label>
                        <input
                          required={!isOptional}
                          type="text"
                          maxLength={12}
                          value={(formData as any)[`player${num}_ic`]}
                          onChange={e => setFormData({...formData, [`player${num}_ic`]: e.target.value.replace(/\D/g, '')})}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Status & Submit */}
          <AnimatePresence>
            {status.type && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={cn(
                  "p-4 rounded-xl flex items-center gap-3 text-sm",
                  status.type === 'success' ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                  status.type === 'error' ? "bg-red-50 text-red-700 border border-red-100" :
                  "bg-blue-50 text-blue-700 border border-blue-100"
                )}
              >
                {status.type === 'success' ? <CheckCircle2 size={18} /> : 
                 status.type === 'error' ? <AlertCircle size={18} /> : 
                 <Loader2 size={18} className="animate-spin" />}
                {status.message}
              </motion.div>
            )}
          </AnimatePresence>

          <button
            disabled={status.type === 'loading'}
            type="submit"
            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {status.type === 'loading' ? <Loader2 className="animate-spin" /> : <UserPlus size={20} />}
            Hantar Pendaftaran
          </button>
        </form>
      </Card>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'players' | 'register' | 'managers' | 'mssm'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
      <SuccessModal isOpen={showSuccessModal} onClose={() => setShowSuccessModal(false)} />
      
      {/* Mobile Sidebar Toggle */}
      <button 
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-md border border-slate-100"
      >
        {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 w-72 bg-white border-r border-slate-100 transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-8">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <Trophy size={24} />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">Tournament</h1>
              <p className="text-xs text-slate-500 font-medium tracking-wider uppercase">Master v1.0</p>
            </div>
          </div>

          <nav className="space-y-2">
            <SidebarItem 
              icon={LayoutDashboard} 
              label="Dashboard" 
              active={activeTab === 'dashboard'} 
              onClick={() => { setActiveTab('dashboard'); setIsSidebarOpen(false); }} 
            />
            <SidebarItem 
              icon={UserPlus} 
              label="Pendaftaran" 
              active={activeTab === 'register'} 
              onClick={() => { setActiveTab('register'); setIsSidebarOpen(false); }} 
            />
            <SidebarItem 
              icon={Users} 
              label="Peserta" 
              active={activeTab === 'players'} 
              onClick={() => { setActiveTab('players'); setIsSidebarOpen(false); }} 
            />
            <SidebarItem 
              icon={Users} 
              label="Pengurus" 
              active={activeTab === 'managers'} 
              onClick={() => { setActiveTab('managers'); setIsSidebarOpen(false); }} 
            />
            <SidebarItem 
              icon={Trophy} 
              label="Pemain MSSM" 
              active={activeTab === 'mssm'} 
              onClick={() => { setActiveTab('mssm'); setIsSidebarOpen(false); }} 
            />
          </nav>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <p className="text-xs font-medium text-slate-500 mb-1">Status Sistem</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-xs font-bold text-slate-700 uppercase tracking-tight">Beroperasi</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 lg:p-12 overflow-y-auto">
        <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {activeTab === 'dashboard' ? 'Ringkasan Kejohanan' : 
               activeTab === 'players' ? 'Senarai Peserta' : 
               activeTab === 'managers' ? 'Senarai Pengurus' :
               activeTab === 'mssm' ? 'Pemain MSSM' :
               'Borang Pendaftaran Baru'}
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              {activeTab === 'dashboard' ? 'Pantau statistik dan penyertaan terkini.' : 
               activeTab === 'players' ? 'Urus dan tapis maklumat pemain mengikut kategori.' : 
               activeTab === 'managers' ? 'Maklumat pengurus sekolah yang berdaftar.' :
               activeTab === 'mssm' ? 'Pendaftaran khas untuk pemain elit MSSM.' :
               'Lengkapkan maklumat sekolah dan pemain untuk pendaftaran.'}
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tarikh Hari Ini</p>
              <p className="text-sm font-semibold text-slate-700">{new Date().toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'dashboard' && <DashboardView />}
            {activeTab === 'players' && <PlayerListView />}
            {activeTab === 'managers' && <ManagerListView />}
            {activeTab === 'mssm' && <MSSMView onSuccess={() => setShowSuccessModal(true)} />}
            {activeTab === 'register' && <RegistrationFormView onSuccess={() => setShowSuccessModal(true)} />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
