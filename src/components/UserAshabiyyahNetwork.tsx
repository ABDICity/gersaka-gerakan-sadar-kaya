import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Sparkles, 
  Search, 
  Filter, 
  MapPin, 
  ShieldCheck, 
  TrendingUp, 
  ArrowRight, 
  CheckCircle2, 
  HeartHandshake, 
  Building2, 
  Send, 
  Share2, 
  MessageCircle, 
  Coins, 
  Compass, 
  Scale, 
  Zap, 
  Info, 
  X,
  Sliders,
  BadgeCheck,
  Briefcase,
  Layers
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Language } from '../types';

export type SkillCategory = 
  | 'Agrikultur & Pangan' 
  | 'Logistik & Cold Chain' 
  | 'Digital, AI & Smart Contract' 
  | 'Fiqih Muamalah & Audit Syariah' 
  | 'Pengolahan & Herbal Higienis' 
  | 'Finansial & Modal Syirkah'
  | 'Ritel & Distribusi Bebas Calo';

export type CoreValue =
  | 'Anti-Riba & Bebas Utang'
  | 'Amanah Mutlak & Timbangan Jujur'
  | 'High Velocity of Cash (Uang Cepat Berputar)'
  | 'Gotong Royong & Perelek'
  | 'Zero-Ihtikar (Anti-Penimbunan)'
  | 'Filantropi Ekstrem (ZISWAF Multiplier)';

export interface NetworkUser {
  id: string;
  name: string;
  title: string;
  region: string;
  subDistrict: string;
  avatarBg: string;
  initials: string;
  role: 'muzakki' | 'mustahik' | 'amil' | 'wirausaha';
  primarySkill: SkillCategory;
  secondarySkills: string[];
  coreValues: CoreValue[];
  lookingFor: {
    skillsNeeded: SkillCategory[];
    description: string;
    preferredAkad: 'Syirkah Musyarakah' | 'Mudharabah Modal' | 'Aliansi Suplai' | 'Barter Keahlian' | 'Qardhul Hasan';
  };
  reputationTrustScore: number; // 0 - 100
  successfulCollaborationsCount: number;
  contactWa: string;
  portfolioSnippet: string;
  cx: number;
  cy: number;
}

interface UserAshabiyyahNetworkProps {
  currentLang?: Language;
  onNavigateToCalculator?: () => void;
  onNavigateToInvestment?: () => void;
}

export const UserAshabiyyahNetwork: React.FC<UserAshabiyyahNetworkProps> = ({
  currentLang = 'id',
  onNavigateToCalculator,
  onNavigateToInvestment,
}) => {
  // State
  const [selectedRegion, setSelectedRegion] = useState<string>('ALL');
  const [selectedSkillFilter, setSelectedSkillFilter] = useState<string>('ALL');
  const [selectedValueFilter, setSelectedValueFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedUser, setSelectedUser] = useState<NetworkUser | null>(null);
  const [viewMode, setViewMode] = useState<'graph' | 'directory'>('graph');

  // Active User Profile for Matchmaking
  const [activeUserId, setActiveUserId] = useState<string>('usr-budi');

  // Collaboration Proposal Modal State
  const [isCollabModalOpen, setIsCollabModalOpen] = useState<boolean>(false);
  const [targetPartner, setTargetPartner] = useState<NetworkUser | null>(null);
  const [collabAkad, setCollabAkad] = useState<string>('Syirkah Musyarakah (Bagi Hasil Modal & Kerja)');
  const [projectProposalTitle, setProjectProposalTitle] = useState<string>('');
  const [profitSplitMuzakki, setProfitSplitMuzakki] = useState<number>(60); // %
  const [collabNotes, setCollabNotes] = useState<string>('');
  const [isSubmittedSuccess, setIsSubmittedSuccess] = useState<boolean>(false);

  // Users Dataset
  const networkUsers: NetworkUser[] = [
    {
      id: 'usr-asep',
      name: 'Kang Asep Saepudin',
      title: 'Ketua Paguyuban Petani Padi Organik',
      region: 'Kawasan Bandung Raya & Priangan',
      subDistrict: 'Kecamatan Soreang, Kab. Bandung',
      avatarBg: 'from-emerald-600 to-teal-800',
      initials: 'AS',
      role: 'wirausaha',
      primarySkill: 'Agrikultur & Pangan',
      secondarySkills: ['Pertanian Presisi', 'Pupuk Hayati Komunal', 'Manajemen Lumbung'],
      coreValues: ['Amanah Mutlak & Timbangan Jujur', 'Zero-Ihtikar (Anti-Penimbunan)', 'Gotong Royong & Perelek'],
      lookingFor: {
        skillsNeeded: ['Logistik & Cold Chain', 'Ritel & Distribusi Bebas Calo', 'Digital, AI & Smart Contract'],
        description: 'Mencari mitra logistik & ritel yang bersedia menyerap 15 ton beras organik per bulan langsung ke konsumen tanpa calo/tengkulak.',
        preferredAkad: 'Aliansi Suplai',
      },
      reputationTrustScore: 98,
      successfulCollaborationsCount: 12,
      contactWa: '6281234567890',
      portfolioSnippet: 'Mengelola 28 hektar sawah organik komunal binaan zakat produktif Sadar Kaya dengan panen 3x setahun.',
      cx: 260,
      cy: 220,
    },
    {
      id: 'usr-siti',
      name: 'Teh Siti Rahmawati',
      title: 'Direktur Koperasi Logistik Dingin Berkah',
      region: 'Kawasan Bandung Raya & Priangan',
      subDistrict: 'Kecamatan Lembang, Kab. Bandung Barat',
      avatarBg: 'from-cyan-600 to-blue-800',
      initials: 'SR',
      role: 'wirausaha',
      primarySkill: 'Logistik & Cold Chain',
      secondarySkills: ['Cold Chain Management', 'Armada Pendingin Surya', 'Rute Terjadwal Antarkota'],
      coreValues: ['High Velocity of Cash (Uang Cepat Berputar)', 'Anti-Riba & Bebas Utang', 'Amanah Mutlak & Timbangan Jujur'],
      lookingFor: {
        skillsNeeded: ['Agrikultur & Pangan', 'Finansial & Modal Syirkah', 'Digital, AI & Smart Contract'],
        description: 'Mencari mitra pasokan sayur & beras dari kelompok tani serta pembiayaan syirkah untuk menambah 2 unit mobil box berpendingin.',
        preferredAkad: 'Syirkah Musyarakah',
      },
      reputationTrustScore: 95,
      successfulCollaborationsCount: 9,
      contactWa: '6281298765432',
      portfolioSnippet: 'Mengoperasikan 4 armada cold storage pengantar hasil bumi Lembang ke pasar ritel Bandung & Jakarta bebas macet.',
      cx: 380,
      cy: 140,
    },
    {
      id: 'usr-hasan',
      name: 'Ustadz Hasan Basri, Lc., M.E.Sy.',
      title: 'Dewan Pakar Fiqih Muamalah & Audit Syariah',
      region: 'Kawasan Jabodetabek',
      subDistrict: 'Kecamatan Sukmajaya, Kota Depok',
      avatarBg: 'from-purple-600 to-indigo-900',
      initials: 'HB',
      role: 'amil',
      primarySkill: 'Fiqih Muamalah & Audit Syariah',
      secondarySkills: ['Standarisasi Akad Halal', 'Audit Bebas Riba', 'Penyusunan Kontrak Syirkah'],
      coreValues: ['Anti-Riba & Bebas Utang', 'Amanah Mutlak & Timbangan Jujur', 'Filantropi Ekstrem (ZISWAF Multiplier)'],
      lookingFor: {
        skillsNeeded: ['Digital, AI & Smart Contract', 'Finansial & Modal Syirkah'],
        description: 'Membuka konsultasi pendampingan penyusunan akad musyarakah/mudharabah legal bagi para wirausahawan binaan agar 100% syariah.',
        preferredAkad: 'Barter Keahlian',
      },
      reputationTrustScore: 99,
      successfulCollaborationsCount: 34,
      contactWa: '6281311223344',
      portfolioSnippet: 'Telah mengaudit dan menyusun 80+ kontrak syirkah komunitas tanpa satu pun sengketa perdata.',
      cx: 520,
      cy: 200,
    },
    {
      id: 'usr-budi',
      name: 'Budi Santoso, S.Kom.',
      title: 'Founder POS Syariah & On-Chain Inventory',
      region: 'Kawasan Jabodetabek',
      subDistrict: 'Kecamatan Serpong, Kota Tangerang Selatan',
      avatarBg: 'from-amber-600 to-orange-800',
      initials: 'BS',
      role: 'wirausaha',
      primarySkill: 'Digital, AI & Smart Contract',
      secondarySkills: ['Aplikasi Kasir Bebas Riba', 'Integrasi QRIS & WMS', 'Smart Contract Auditing'],
      coreValues: ['Zero-Ihtikar (Anti-Penimbunan)', 'High Velocity of Cash (Uang Cepat Berputar)', 'Amanah Mutlak & Timbangan Jujur'],
      lookingFor: {
        skillsNeeded: ['Ritel & Distribusi Bebas Calo', 'Agrikultur & Pangan', 'Fiqih Muamalah & Audit Syariah'],
        description: 'Menyediakan platform kasir POS & pelacak stok QR gratis bagi koperasi pasar rakyat yang berkomitmen menerapkan timbangan jujur.',
        preferredAkad: 'Barter Keahlian',
      },
      reputationTrustScore: 94,
      successfulCollaborationsCount: 16,
      contactWa: '6281555667788',
      portfolioSnippet: 'Platform POS Syariah miliknya telah dipakai 140+ toko komunal di pulau Jawa dengan pencatatan zakat otomatis.',
      cx: 440,
      cy: 320,
    },
    {
      id: 'usr-nuraini',
      name: 'Hj. Nuraini Wulandari',
      title: 'Muzakki Mandiri & Angel Investor Syariah',
      region: 'Kawasan Jabodetabek',
      subDistrict: 'Kecamatan Menteng, Jakarta Pusat',
      avatarBg: 'from-emerald-700 to-slate-900',
      initials: 'NW',
      role: 'muzakki',
      primarySkill: 'Finansial & Modal Syirkah',
      secondarySkills: ['Penyertaan Modal Musyarakah', 'Pendampingan Manajemen', 'Wakaf Saham Produktif'],
      coreValues: ['Filantropi Ekstrem (ZISWAF Multiplier)', 'High Velocity of Cash (Uang Cepat Berputar)', 'Anti-Riba & Bebas Utang'],
      lookingFor: {
        skillsNeeded: ['Agrikultur & Pangan', 'Pengolahan & Herbal Higienis', 'Logistik & Cold Chain'],
        description: 'Memiliki surplus dana zakat mal & kas syirkah Rp 300 Jt untuk disalurkan ke proyek pangan riil yang menyejahterakan mustahik.',
        preferredAkad: 'Mudharabah Modal',
      },
      reputationTrustScore: 99,
      successfulCollaborationsCount: 22,
      contactWa: '6281122334455',
      portfolioSnippet: 'Rutin mengalihkan surplus laba bisnis ke 5 sentra tani daerah dan membina 40 mantan dhuafa menjadi muzakki.',
      cx: 600,
      cy: 340,
    },
    {
      id: 'usr-fahmi',
      name: 'Fahmi Al-Farizi, S.Farm., Apt.',
      title: 'Formulator Industri Obat Tradisional (IOT)',
      region: 'Kawasan Bandung Raya & Priangan',
      subDistrict: 'Kecamatan Sumedang Selatan, Kab. Sumedang',
      avatarBg: 'from-teal-600 to-emerald-900',
      initials: 'FA',
      role: 'wirausaha',
      primarySkill: 'Pengolahan & Herbal Higienis',
      secondarySkills: ['Standardisasi Ekstrak BPOM', 'Sertifikasi Halal MUI', 'Teknologi Evaporator Vakum'],
      coreValues: ['Amanah Mutlak & Timbangan Jujur', 'Anti-Riba & Bebas Utang', 'Gotong Royong & Perelek'],
      lookingFor: {
        skillsNeeded: ['Agrikultur & Pangan', 'Ritel & Distribusi Bebas Calo', 'Finansial & Modal Syirkah'],
        description: 'Butuh pasokan 5 ton jahe merah & kunyit segar per bulan dari petani langsung, serta mitra distribusi ke apotek syariah.',
        preferredAkad: 'Aliansi Suplai',
      },
      reputationTrustScore: 93,
      successfulCollaborationsCount: 8,
      contactWa: '6281777888999',
      portfolioSnippet: 'Pabrik ekstraksi rimpang herbal binaan pesantren yang mempekerjakan 30 pemuda desa setempat.',
      cx: 190,
      cy: 360,
    },
    {
      id: 'usr-sutrisno',
      name: 'Pakde Sutrisno',
      title: 'Pengelola Lumbung Beras Rojolele Organik',
      region: 'Kawasan Solo Raya & DIY',
      subDistrict: 'Kecamatan Delanggu, Kab. Klaten',
      avatarBg: 'from-emerald-600 to-green-900',
      initials: 'PS',
      role: 'wirausaha',
      primarySkill: 'Agrikultur & Pangan',
      secondarySkills: ['Varietas Padi Leluhur', 'Lumbung Paceklik Komunal', 'Penggilingan Padi Mandiri'],
      coreValues: ['Gotong Royong & Perelek', 'Zero-Ihtikar (Anti-Penimbunan)', 'Amanah Mutlak & Timbangan Jujur'],
      lookingFor: {
        skillsNeeded: ['Ritel & Distribusi Bebas Calo', 'Digital, AI & Smart Contract', 'Logistik & Cold Chain'],
        description: 'Mencari jaringan toko muslim dan supermarket syariah di Jabodetabek & Bandung yang butuh pasokan beras pulen alami tanpa pemutih.',
        preferredAkad: 'Aliansi Suplai',
      },
      reputationTrustScore: 96,
      successfulCollaborationsCount: 15,
      contactWa: '6281345678123',
      portfolioSnippet: 'Menghidupkan tradisi lumbung beras Sambatan Klaten dengan kapasitas simpan cadangan 40 ton gabah siap giling.',
      cx: 700,
      cy: 190,
    },
    {
      id: 'usr-anisa',
      name: 'Mbak Anisa Kusuma, S.E.',
      title: 'Manajer Jaringan Toko Komunal Mart',
      region: 'Kawasan Solo Raya & DIY',
      subDistrict: 'Kecamatan Kasihan, Kab. Bantul, DIY',
      avatarBg: 'from-amber-600 to-rose-900',
      initials: 'AK',
      role: 'wirausaha',
      primarySkill: 'Ritel & Distribusi Bebas Calo',
      secondarySkills: ['Manajemen Ritel Bebas Rentenir', 'Sistem Bagi Hasil Kasir', 'Pemberdayaan UMKM Ibu Rumah Tangga'],
      coreValues: ['Amanah Mutlak & Timbangan Jujur', 'High Velocity of Cash (Uang Cepat Berputar)', 'Gotong Royong & Perelek'],
      lookingFor: {
        skillsNeeded: ['Agrikultur & Pangan', 'Pengolahan & Herbal Higienis', 'Digital, AI & Smart Contract'],
        description: 'Siap menampung produk pangan & herbal curah berkualitas untuk didistribusikan ke 8 cabang toko rakyat binaan.',
        preferredAkad: 'Syirkah Musyarakah',
      },
      reputationTrustScore: 92,
      successfulCollaborationsCount: 11,
      contactWa: '6281666777888',
      portfolioSnippet: 'Jaringan toko ritel syariah tanpa bunga yang memutarkan omzet Rp 180 Jt/bulan dengan sedekah perelek harian.',
      cx: 740,
      cy: 330,
    },
  ];

  // Active User object
  const activeUser = networkUsers.find(u => u.id === activeUserId) || networkUsers[3];

  // Calculate Synergy Score between active user and another user
  const calculateSynergy = (userA: NetworkUser, userB: NetworkUser): { score: number; reasons: string[]; recommendedAkad: string } => {
    if (userA.id === userB.id) return { score: 100, reasons: ['Diri Anda'], recommendedAkad: 'Pribadi' };

    let score = 40;
    const reasons: string[] = [];

    // Check complementary skills
    const aNeedsB = userA.lookingFor.skillsNeeded.includes(userB.primarySkill);
    const bNeedsA = userB.lookingFor.skillsNeeded.includes(userA.primarySkill);

    if (aNeedsB) {
      score += 24;
      reasons.push(`Anda membutuhkan keahlian: ${userB.primarySkill}`);
    }
    if (bNeedsA) {
      score += 20;
      reasons.push(`${userB.name} membutuhkan keahlian Anda: ${userA.primarySkill}`);
    }

    // Check shared core values
    const sharedValues = userA.coreValues.filter(v => userB.coreValues.includes(v));
    score += sharedValues.length * 6;
    if (sharedValues.length > 0) {
      reasons.push(`Kesamaan ${sharedValues.length} nilai syariah: ${sharedValues.slice(0, 2).join(', ')}`);
    }

    // Region proximity bonus
    if (userA.region === userB.region) {
      score += 10;
      reasons.push(`Berada dalam satu kawasan: ${userA.region}`);
    }

    const finalScore = Math.min(98, score);
    const recommendedAkad = aNeedsB && bNeedsA 
      ? 'Syirkah Musyarakah (Saling Setor Modal & Kerja)' 
      : userA.role === 'muzakki' || userB.role === 'muzakki'
      ? 'Mudharabah (Penyertaan Modal Usaha)'
      : 'Aliansi Suplai & Distribusi Bebas Calo';

    return { score: finalScore, reasons, recommendedAkad };
  };

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return networkUsers.filter(u => {
      // Region filter
      if (selectedRegion !== 'ALL' && u.region !== selectedRegion) return false;
      // Skill filter
      if (selectedSkillFilter !== 'ALL' && u.primarySkill !== selectedSkillFilter) return false;
      // Value filter
      if (selectedValueFilter !== 'ALL' && !u.coreValues.includes(selectedValueFilter as CoreValue)) return false;
      // Search query
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchName = u.name.toLowerCase().includes(q);
        const matchSub = u.subDistrict.toLowerCase().includes(q);
        const matchSkill = u.primarySkill.toLowerCase().includes(q) || u.secondarySkills.some(s => s.toLowerCase().includes(q));
        const matchDesc = u.lookingFor.description.toLowerCase().includes(q);
        if (!matchName && !matchSub && !matchSkill && !matchDesc) return false;
      }
      return true;
    });
  }, [networkUsers, selectedRegion, selectedSkillFilter, selectedValueFilter, searchQuery]);

  // Ranked Partner Matches for Active User
  const rankedMatches = useMemo(() => {
    return networkUsers
      .filter(u => u.id !== activeUser.id)
      .map(u => ({
        user: u,
        synergy: calculateSynergy(activeUser, u),
      }))
      .sort((a, b) => b.synergy.score - a.synergy.score);
  }, [networkUsers, activeUser]);

  // Handle open collaboration modal
  const handleOpenCollab = (partner: NetworkUser) => {
    setTargetPartner(partner);
    const synergy = calculateSynergy(activeUser, partner);
    setCollabAkad(synergy.recommendedAkad);
    setProjectProposalTitle(`Sinergi ${activeUser.primarySkill} & ${partner.primarySkill}`);
    setCollabNotes(`Bismillah, kami bermaksud mengajukan kolaborasi berbasis amanah dan nilai ${partner.coreValues[0]} untuk proyek di ${partner.subDistrict}.`);
    setIsSubmittedSuccess(false);
    setIsCollabModalOpen(true);
  };

  const handleSendCollaboration = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittedSuccess(true);
    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  return (
    <div className="space-y-8 py-6">
      {/* Hero Banner Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-teal-950 to-emerald-950 text-white p-6 sm:p-10 border border-teal-500/30 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30 text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5" />
              Sosiologi Jejaring Nilai & Keahlian
            </span>
            <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 text-xs font-mono font-bold">
              Konsep: 'Ashabiyyah Peer-to-Peer & Syirkah Muamalah
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-white font-serif">
            Peta Jejaring <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-emerald-200 to-amber-300">Ashabiyyah Komunal</span>
          </h1>

          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-3xl">
            Visualisasi koneksi sosial antar pengguna dalam satu kawasan untuk menemukan <strong>partner bisnis syariah</strong> dan <strong>kolaborasi produktif</strong>. Sistem mencocokkan Anda berdasarkan komplementaritas keahlian (<em>division of labor</em>) dan keselarasan nilai integritas Islam (<em>trust capital</em>), memotong perantara liar dan mempercepat perputaran rezeki bersama.
          </p>

          {/* Active Persona Selector Banner */}
          <div className="flex flex-wrap items-center gap-3 pt-3 bg-slate-900/80 p-3.5 rounded-2xl border border-slate-800">
            <span className="text-xs text-slate-400 font-mono">Profil Aktif Anda:</span>
            <select
              value={activeUserId}
              onChange={(e) => setActiveUserId(e.target.value)}
              className="bg-slate-800 text-white text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-700 focus:outline-none focus:border-teal-400"
            >
              {networkUsers.map(u => (
                <option key={u.id} value={u.id}>
                  {u.name} — ({u.primarySkill} • {u.region})
                </option>
              ))}
            </select>
            <span className="text-[11px] text-teal-400 font-mono">
              ★ Trust: {activeUser.reputationTrustScore}% • {activeUser.coreValues[0]}
            </span>
          </div>
        </div>
      </div>

      {/* Top Controls Toolbar: Filters & Region Selector */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Region Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {[
              { id: 'ALL', label: 'Semua Kawasan Nusantara' },
              { id: 'Kawasan Bandung Raya & Priangan', label: 'Bandung & Priangan' },
              { id: 'Kawasan Jabodetabek', label: 'Jabodetabek' },
              { id: 'Kawasan Solo Raya & DIY', label: 'Solo Raya & DIY' },
            ].map(r => (
              <button
                key={r.id}
                onClick={() => setSelectedRegion(r.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedRegion === r.id
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* View Mode Toggle: Graph vs Directory */}
          <div className="flex items-center gap-2 self-start lg:self-auto">
            <button
              onClick={() => setViewMode('graph')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                viewMode === 'graph'
                  ? 'bg-teal-600 text-white shadow'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-white'
              }`}
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Peta Graf Visual</span>
            </button>
            <button
              onClick={() => setViewMode('directory')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                viewMode === 'directory'
                  ? 'bg-teal-600 text-white shadow'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Direktori Partner ({filteredUsers.length})</span>
            </button>
          </div>
        </div>

        {/* Filter Pills Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          {/* Skill Filter */}
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={selectedSkillFilter}
              onChange={(e) => setSelectedSkillFilter(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="ALL">Semua Klaster Keahlian</option>
              <option value="Agrikultur & Pangan">Agrikultur & Pangan</option>
              <option value="Logistik & Cold Chain">Logistik & Cold Chain</option>
              <option value="Digital, AI & Smart Contract">Digital, AI & Smart Contract</option>
              <option value="Fiqih Muamalah & Audit Syariah">Fiqih Muamalah & Audit Syariah</option>
              <option value="Pengolahan & Herbal Higienis">Pengolahan & Herbal Higienis</option>
              <option value="Finansial & Modal Syirkah">Finansial & Modal Syirkah</option>
              <option value="Ritel & Distribusi Bebas Calo">Ritel & Distribusi Bebas Calo</option>
            </select>
          </div>

          {/* Value Filter */}
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={selectedValueFilter}
              onChange={(e) => setSelectedValueFilter(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="ALL">Semua Nilai Inti Syariah</option>
              <option value="Anti-Riba & Bebas Utang">Anti-Riba & Bebas Utang</option>
              <option value="Amanah Mutlak & Timbangan Jujur">Amanah Mutlak & Timbangan Jujur</option>
              <option value="High Velocity of Cash (Uang Cepat Berputar)">High Velocity of Cash (Cepat Berputar)</option>
              <option value="Gotong Royong & Perelek">Gotong Royong & Perelek</option>
              <option value="Zero-Ihtikar (Anti-Penimbunan)">Zero-Ihtikar (Anti-Penimbunan)</option>
              <option value="Filantropi Ekstrem (ZISWAF Multiplier)">Filantropi Ekstrem (ZISWAF Multiplier)</option>
            </select>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Cari nama, kecamatan, atau kebutuhan partner..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {viewMode === 'graph' ? (
        /* GRAPH VIEW: Interactive Canvas & Matchmaking Sidebar */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Interactive SVG Network Stage (2 Columns) */}
          <div className="lg:col-span-2 bg-slate-950 text-white rounded-3xl p-6 border border-slate-800 shadow-2xl relative overflow-hidden flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 z-10">
              <div>
                <span className="text-[10px] font-mono text-teal-400 font-bold uppercase tracking-wider">
                  Kanvas Jejaring Sosiologis Antar-Pengguna
                </span>
                <h3 className="text-base font-bold text-white">
                  Peta Koneksi Kawasan {selectedRegion === 'ALL' ? 'Nusantara' : selectedRegion}
                </h3>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                Klik sembarang avatar pengguna untuk telaah profil
              </span>
            </div>

            {/* SVG Visual Canvas */}
            <div className="relative w-full h-[480px] sm:h-[540px] my-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 overflow-hidden flex items-center justify-center">
              <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px] opacity-35 pointer-events-none" />

              <svg 
                viewBox="0 0 900 520" 
                className="w-full h-full select-none"
              >
                <defs>
                  {/* Glow filter */}
                  <filter id="user-glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Connection Links between Users */}
                <g className="links">
                  {filteredUsers.map((user, i) => {
                    // Connect active user to all filtered users
                    const synergy = calculateSynergy(activeUser, user);
                    const isHighSynergy = synergy.score >= 75;
                    const isSelected = selectedUser?.id === user.id;

                    if (user.id === activeUser.id) return null;

                    return (
                      <g key={`link-${user.id}`}>
                        <line
                          x1={activeUser.cx}
                          y1={activeUser.cy}
                          x2={user.cx}
                          y2={user.cy}
                          stroke={isSelected ? '#14b8a6' : isHighSynergy ? '#10b981' : '#334155'}
                          strokeWidth={isSelected ? 3.5 : isHighSynergy ? 2 : 1}
                          strokeOpacity={isSelected ? 0.9 : isHighSynergy ? 0.6 : 0.25}
                          strokeDasharray={isHighSynergy ? 'none' : '4,4'}
                        />
                        {/* Synergy badge in middle */}
                        <circle
                          cx={(activeUser.cx + user.cx) / 2}
                          cy={(activeUser.cy + user.cy) / 2}
                          r={11}
                          fill="#090d16"
                          stroke={isHighSynergy ? '#10b981' : '#475569'}
                          strokeWidth={1}
                        />
                        <text
                          x={(activeUser.cx + user.cx) / 2}
                          y={(activeUser.cy + user.cy) / 2 + 3}
                          fontSize="8px"
                          fontWeight="bold"
                          fontFamily="monospace"
                          fill={isHighSynergy ? '#34d399' : '#94a3b8'}
                          textAnchor="middle"
                        >
                          {synergy.score}%
                        </text>
                      </g>
                    );
                  })}
                </g>

                {/* Render User Nodes */}
                <g className="nodes">
                  {filteredUsers.map((user) => {
                    const isActive = user.id === activeUser.id;
                    const isSelected = selectedUser?.id === user.id;
                    const synergy = calculateSynergy(activeUser, user);

                    return (
                      <g
                        key={`node-${user.id}`}
                        transform={`translate(${user.cx}, ${user.cy})`}
                        onClick={() => setSelectedUser(user)}
                        className="cursor-pointer transition-transform hover:scale-110"
                      >
                        {/* Pulsing Outer Ring for Active User or High Synergy */}
                        {(isActive || synergy.score >= 80) && (
                          <circle
                            r={36}
                            fill="none"
                            stroke={isActive ? '#f59e0b' : '#14b8a6'}
                            strokeWidth={1.5}
                            strokeDasharray="4,3"
                            strokeOpacity={0.6}
                            className="animate-spin"
                            style={{ animationDuration: '18s' }}
                          />
                        )}

                        {/* Outer Glow Halo */}
                        <circle
                          r={28}
                          fill={isActive ? '#f59e0b' : isSelected ? '#14b8a6' : '#1e293b'}
                          fillOpacity={isActive ? 0.25 : isSelected ? 0.3 : 0.1}
                          stroke={isActive ? '#f59e0b' : isSelected ? '#14b8a6' : '#475569'}
                          strokeWidth={isSelected ? 2.5 : 1.5}
                          filter="url(#user-glow)"
                        />

                        {/* Main Avatar Circle */}
                        <circle
                          r={22}
                          fill="#0f172a"
                          stroke={
                            user.primarySkill === 'Agrikultur & Pangan' ? '#10b981' :
                            user.primarySkill === 'Logistik & Cold Chain' ? '#06b6d4' :
                            user.primarySkill === 'Finansial & Modal Syirkah' ? '#f59e0b' :
                            user.primarySkill === 'Fiqih Muamalah & Audit Syariah' ? '#8b5cf6' :
                            user.primarySkill === 'Pengolahan & Herbal Higienis' ? '#14b8a6' : '#ec4899'
                          }
                          strokeWidth={2}
                        />

                        {/* User Initials */}
                        <text
                          textAnchor="middle"
                          dy="0.35em"
                          fontSize="11px"
                          fontWeight="bold"
                          fontFamily="sans-serif"
                          fill="#ffffff"
                        >
                          {user.initials}
                        </text>

                        {/* Label Name Below Node */}
                        <text
                          textAnchor="middle"
                          dy="38"
                          fontSize="10px"
                          fontWeight="bold"
                          fill={isActive ? '#fcd34d' : isSelected ? '#5eead4' : '#e2e8f0'}
                        >
                          {user.name.split(' ')[0]} {user.name.split(' ')[1] || ''}
                        </text>

                        {/* Skill Subtitle */}
                        <text
                          textAnchor="middle"
                          dy="50"
                          fontSize="8px"
                          fontFamily="monospace"
                          fill="#94a3b8"
                        >
                          {user.primarySkill.split(' ')[0]}
                        </text>
                      </g>
                    );
                  })}
                </g>
              </svg>

              {/* Legend overlay */}
              <div className="absolute bottom-3 left-4 text-[10px] text-slate-400 bg-slate-950/85 px-3 py-2 rounded-xl border border-slate-800 space-y-1">
                <div className="font-semibold text-slate-300">Indikator Koneksi Sinergi:</div>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-emerald-400">
                    <span className="w-2.5 h-0.5 bg-emerald-500 inline-block" /> Sinergi Tinggi (&gt;75%)
                  </span>
                  <span className="flex items-center gap-1 text-amber-400">
                    <span className="w-2.5 h-2.5 rounded-full border border-amber-400 inline-block" /> Profil Anda
                  </span>
                  <span className="flex items-center gap-1 text-slate-400">
                    <span className="w-2.5 h-0.5 border-t border-dashed border-slate-500 inline-block" /> Potensi Kerjasama
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Tip */}
            <div className="text-xs text-slate-400 flex items-center justify-between pt-2 border-t border-slate-800">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Garis hijau tebal menandakan kecocokan saling mengisi kebutuhan keahlian dan nilai.
              </span>
              <span className="font-mono text-[11px] text-teal-400">
                {filteredUsers.length} Warga Terhubung
              </span>
            </div>
          </div>

          {/* Dossier & Selected Profile Sidebar (1 Column) */}
          <div className="space-y-4">
            {selectedUser ? (
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-lg space-y-5 animate-in fade-in duration-200">
                <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${selectedUser.avatarBg} text-white font-bold flex items-center justify-center text-lg shadow-md`}>
                      {selectedUser.initials}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-base leading-tight">
                        {selectedUser.name}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {selectedUser.title}
                      </p>
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono text-teal-600 dark:text-teal-400 mt-0.5">
                        <MapPin className="w-3 h-3" />
                        {selectedUser.subDistrict}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Matchmaking Score Badge with Active User */}
                {selectedUser.id !== activeUser.id && (() => {
                  const synergy = calculateSynergy(activeUser, selectedUser);
                  return (
                    <div className="bg-gradient-to-r from-teal-500/10 to-emerald-500/10 border border-teal-500/30 rounded-2xl p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-teal-700 dark:text-teal-300 flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-amber-500" />
                          Skor Sinergi dengan Anda:
                        </span>
                        <span className="text-xl font-black font-mono text-teal-600 dark:text-teal-400">
                          {synergy.score}%
                        </span>
                      </div>
                      <div className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                        {synergy.reasons.map((r, i) => (
                          <div key={i} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-teal-500 shrink-0 mt-0.5" />
                            <span>{r}</span>
                          </div>
                        ))}
                      </div>
                      <div className="pt-1 text-[10px] text-slate-500 font-mono">
                        Rekomendasi Akad: <strong>{synergy.recommendedAkad}</strong>
                      </div>
                    </div>
                  );
                })()}

                {/* Core Values Tags */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono font-bold uppercase text-slate-400 block">
                    Nilai Inti Syariah yang Dijunjung:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedUser.coreValues.map((v, i) => (
                      <span 
                        key={i}
                        className="text-[10px] font-medium px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20"
                      >
                        {v}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Looking For Need */}
                <div className="space-y-1.5 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] font-mono font-bold uppercase text-amber-600 dark:text-amber-400 block">
                    Kebutuhan Kolaborasi / Partner Dicari:
                  </span>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-snug">
                    "{selectedUser.lookingFor.description}"
                  </p>
                  <div className="pt-1 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                    <span>Akad Favorit: {selectedUser.lookingFor.preferredAkad}</span>
                    <span>{selectedUser.successfulCollaborationsCount} Kolaborasi Berhasil</span>
                  </div>
                </div>

                {/* Action: Open Collab Modal Button */}
                {selectedUser.id !== activeUser.id && (
                  <button
                    onClick={() => handleOpenCollab(selectedUser)}
                    className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-bold py-3 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 text-xs"
                  >
                    <HeartHandshake className="w-4 h-4 text-amber-300" />
                    <span>Ajak Kolaborasi Produktif</span>
                  </button>
                )}
              </div>
            ) : (
              /* If no user selected yet: Show Top Recommendations for Active User */
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Rekomendasi Partner Terbaik Anda</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Berdasarkan kecocokan keahlian & nilai Anda ({activeUser.primarySkill}):
                </p>

                <div className="space-y-3">
                  {rankedMatches.slice(0, 3).map(({ user, synergy }) => (
                    <div
                      key={user.id}
                      onClick={() => setSelectedUser(user)}
                      className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 hover:border-teal-500/50 cursor-pointer transition-all space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-8 h-8 rounded-xl bg-gradient-to-tr ${user.avatarBg} text-white font-bold text-xs flex items-center justify-center`}>
                            {user.initials}
                          </div>
                          <div>
                            <h5 className="text-xs font-bold text-slate-900 dark:text-white">
                              {user.name}
                            </h5>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                              {user.primarySkill}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-black font-mono text-teal-600 dark:text-teal-400">
                            {synergy.score}%
                          </span>
                          <span className="text-[9px] text-slate-400 block font-mono">Kecocokan</span>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-1 italic">
                        "{user.lookingFor.description}"
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* DIRECTORY VIEW: Grid of Partner Profile Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map((user) => {
            const synergy = calculateSynergy(activeUser, user);
            const isSelf = user.id === activeUser.id;

            return (
              <div
                key={user.id}
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4 hover:border-teal-500/50 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${user.avatarBg} text-white font-bold flex items-center justify-center text-lg shadow`}>
                        {user.initials}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                            {user.name}
                          </h4>
                          {isSelf && (
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-500 font-bold">
                              Anda
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {user.title}
                        </p>
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono text-slate-400">
                          <MapPin className="w-3 h-3 text-teal-500" />
                          {user.subDistrict}
                        </span>
                      </div>
                    </div>

                    {!isSelf && (
                      <div className="text-right">
                        <span className="text-xs font-black font-mono text-teal-600 dark:text-teal-400">
                          {synergy.score}%
                        </span>
                        <span className="text-[9px] text-slate-400 block font-mono">Sinergi</span>
                      </div>
                    )}
                  </div>

                  {/* Badges: Primary Skill & Values */}
                  <div className="space-y-1.5 pt-1">
                    <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/30">
                      {user.primarySkill}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {user.coreValues.slice(0, 2).map((val, idx) => (
                        <span key={idx} className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          ✓ {val.split(' ')[0]} {val.split(' ')[1] || ''}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Looking For snippet */}
                  <div className="text-xs bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200/60 dark:border-slate-700/60 space-y-1">
                    <span className="text-[10px] font-mono font-bold uppercase text-slate-400 block">
                      Kebutuhan Kolaborasi:
                    </span>
                    <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
                      "{user.lookingFor.description}"
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-400">
                    Amanah Score: <strong className="text-teal-500">{user.reputationTrustScore}%</strong>
                  </span>
                  {!isSelf ? (
                    <button
                      onClick={() => handleOpenCollab(user)}
                      className="bg-teal-600 hover:bg-teal-500 text-white font-bold px-3 py-1.5 rounded-xl text-xs transition-colors flex items-center gap-1.5"
                    >
                      <HeartHandshake className="w-3.5 h-3.5" />
                      <span>Ajukan Sinergi</span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-400 italic">Profil Anda</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* COLLABORATION PROPOSAL MODAL */}
      {isCollabModalOpen && targetPartner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl relative space-y-5">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <HeartHandshake className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Ajukan Akad Kolaborasi Produktif
                </h3>
              </div>
              <button
                onClick={() => setIsCollabModalOpen(false)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isSubmittedSuccess ? (
              /* Success confirmation state */
              <div className="text-center py-6 space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white font-serif">
                    Proposal Kolaborasi Berhasil Dikirim!
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                    Undangan akad <strong>{collabAkad}</strong> telah dikirim ke <strong>{targetPartner.name}</strong>. Rekam jejak sinergi dicatat pada buku besar amanah komunitas.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
                  <a
                    href={`https://wa.me/${targetPartner.contactWa}?text=${encodeURIComponent(
                      `Assalamu'alaikum ${targetPartner.name}, saya ${activeUser.name} dari jejaring Sadar Kaya. Saya ingin mengajukan kolaborasi proyek: "${projectProposalTitle}" dengan akad ${collabAkad}. Apakah ada waktu untuk berdiskusi?`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Lanjutkan Diskusi di WhatsApp</span>
                  </a>
                  <button
                    onClick={() => setIsCollabModalOpen(false)}
                    className="w-full sm:w-auto bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold px-4 py-2.5 rounded-xl text-xs"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            ) : (
              /* Proposal Form */
              <form onSubmit={handleSendCollaboration} className="space-y-4 text-xs">
                {/* Partner Brief Header */}
                <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 uppercase">Calon Partner:</span>
                    <h5 className="font-bold text-slate-900 dark:text-white text-sm">
                      {targetPartner.name}
                    </h5>
                    <span className="text-[11px] text-teal-600 dark:text-teal-400">
                      {targetPartner.primarySkill} • {targetPartner.subDistrict}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-emerald-600 font-mono">
                      Trust: {targetPartner.reputationTrustScore}%
                    </span>
                  </div>
                </div>

                {/* Form Field 1: Akad Selection */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block">
                    Pilihan Akad Kolaborasi Syariah:
                  </label>
                  <select
                    value={collabAkad}
                    onChange={(e) => setCollabAkad(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
                  >
                    <option value="Syirkah Musyarakah (Bagi Hasil Modal & Kerja)">Syirkah Musyarakah (Saling Setor Modal & Kerja)</option>
                    <option value="Mudharabah (Penyertaan Modal 100% + Pengelola)">Mudharabah (Pemodal 100% + Pengelola Usaha)</option>
                    <option value="Aliansi Suplai & Distribusi Bebas Calo">Aliansi Pasokan & Distribusi Bebas Calo</option>
                    <option value="Barter Keahlian & Jasa Syariah">Barter Keahlian & Jasa Komplementer</option>
                    <option value="Qardhul Hasan (Pinjaman Kebajikan Produktif)">Qardhul Hasan (Bantuan Kebajikan Tanpa Bunga)</option>
                  </select>
                </div>

                {/* Form Field 2: Project Title */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block">
                    Nama Rencana Proyek / Usaha Bersama:
                  </label>
                  <input
                    type="text"
                    required
                    value={projectProposalTitle}
                    onChange={(e) => setProjectProposalTitle(e.target.value)}
                    placeholder="Contoh: Rantai Pasok Beras Organik Soreang ke Ritel Lembang"
                    className="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
                  />
                </div>

                {/* Form Field 3: Profit Split Simulator */}
                <div className="space-y-1 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    <span>Nisbah Bagi Hasil Kesepakatan Awal:</span>
                    <span className="font-mono text-teal-600 dark:text-teal-400">
                      {100 - profitSplitMuzakki}% Pengelola : {profitSplitMuzakki}% Pemodal
                    </span>
                  </div>
                  <input
                    type="range"
                    min="30"
                    max="70"
                    value={profitSplitMuzakki}
                    onChange={(e) => setProfitSplitMuzakki(Number(e.target.value))}
                    className="w-full accent-teal-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>Prioritas Pengelola (70:30)</span>
                    <span>Seimbang (50:50)</span>
                    <span>Prioritas Pemodal (30:70)</span>
                  </div>
                </div>

                {/* Form Field 4: Proposal Description */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block">
                    Pesan & Komitmen Integritas (Anti-Riba & Timbangan Jujur):
                  </label>
                  <textarea
                    rows={3}
                    value={collabNotes}
                    onChange={(e) => setCollabNotes(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
                  />
                </div>

                {/* Submit Action */}
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-bold py-3 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 text-xs"
                >
                  <Send className="w-4 h-4" />
                  <span>Kirim Ajakan Akad Kolaborasi</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
