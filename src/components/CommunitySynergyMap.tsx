import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { 
  Network, 
  Share2, 
  TrendingUp, 
  ShieldCheck, 
  Building2, 
  Sprout, 
  Store, 
  Package, 
  Coins, 
  Sparkles, 
  ArrowRight, 
  Filter, 
  Plus, 
  X, 
  CheckCircle2, 
  AlertTriangle, 
  Layers, 
  Info,
  Maximize2,
  RefreshCw,
  Compass,
  Repeat
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Language } from '../types';

export type SupplyChainTier = 
  | 'tier1_raw'        // Hulu: Bahan Baku & Pangan Primer
  | 'tier2_processing' // Olahan: Pengolahan & Nilai Tambah
  | 'tier3_logistics'  // Logistik: Cold Chain & Gudang WMS
  | 'tier4_retail'     // Hilir: Pasar Rakyat & Konsumen
  | 'tier5_finance';   // Penopang: BMT & Baitul Maal Syirkah

export type SynergyLinkType = 
  | 'supply_dependency' // Ketergantungan Pasokan Bahan Baku
  | 'mutual_support'    // Dukungan Kerjasama, Syirkah & Qardhul Hasan
  | 'byproduct_loop';   // Simbiosis Sirkular Pertukaran Limbah/Pakan

export interface SynergyNode extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  shortName: string;
  tier: SupplyChainTier;
  region: string;
  subDistrict: string;
  monthlyCapacity: string;
  monthlyTurnoverIdr: number;
  ashabiyyahScore: number; // 0 - 100
  keyInputs: string[];
  keyOutputs: string[];
  dependencyLevel: 'Mandiri Kokoh' | 'Saling Ketergantungan Kuat' | 'Rentan Pasokan Tunggal';
  radius: number;
  color: string;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface SynergyLink extends d3.SimulationLinkDatum<SynergyNode> {
  id: string;
  source: string | SynergyNode;
  target: string | SynergyNode;
  type: SynergyLinkType;
  label: string;
  monthlyValueIdr: number;
  akad: string;
  trustScore: number; // %
}

interface CommunitySynergyMapProps {
  currentLang?: Language;
  onNavigateToCalculator?: () => void;
  onNavigateToWarehouse?: () => void;
  onNavigateToInvestment?: () => void;
}

export const CommunitySynergyMap: React.FC<CommunitySynergyMapProps> = ({
  currentLang = 'id',
  onNavigateToCalculator,
  onNavigateToWarehouse,
  onNavigateToInvestment,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Active Region Selector
  const [selectedRegionKey, setSelectedRegionKey] = useState<string>('priangan');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [selectedNode, setSelectedNode] = useState<SynergyNode | null>(null);

  // New Synergy Link Modal State
  const [isAddLinkModalOpen, setIsAddLinkModalOpen] = useState<boolean>(false);
  const [newSourceId, setNewSourceId] = useState<string>('');
  const [newTargetId, setNewTargetId] = useState<string>('');
  const [newLinkType, setNewLinkType] = useState<SynergyLinkType>('supply_dependency');
  const [newLinkValueIdr, setNewLinkValueIdr] = useState<number>(45000000);
  const [newLinkAkad, setNewLinkAkad] = useState<string>('Syirkah Pasokan Rutin Berkelanjutan');

  // Regions Dataset Definition
  const regionsData: Record<string, { name: string; description: string; nodes: SynergyNode[]; links: SynergyLink[] }> = {
    priangan: {
      name: 'Kawasan Priangan (Lumbung Padi, Herbal & Sayur Dataran Tinggi)',
      description: 'Ekosistem agrobisnis di Kab. Bandung, Sumedang, dan Lembang yang mengintegrasikan sawah organik, ekstraksi rimpang herbal, dan cold chain komunal binaan zakat.',
      nodes: [
        {
          id: 'p-tani-padi',
          name: 'Kelompok Tani Beras Organik Al-Barakah',
          shortName: 'Tani Padi Soreang',
          tier: 'tier1_raw',
          region: 'Kawasan Priangan',
          subDistrict: 'Kec. Soreang',
          monthlyCapacity: '25 Ton Gabah Kering Giling',
          monthlyTurnoverIdr: 185000000,
          ashabiyyahScore: 94,
          keyInputs: ['Bibit Unggul Sertifikasi', 'Pupuk Hayati Kompos', 'Air Irigasi Pegunungan'],
          keyOutputs: ['Gabah Organik', 'Jerami Pakan Ternak', 'Dedak Halus'],
          dependencyLevel: 'Saling Ketergantungan Kuat',
          radius: 30,
          color: '#10b981', // Emerald
        },
        {
          id: 'p-peternak-sapi',
          name: 'Koperasi Peternak Sapi Perah Lembang Mandiri',
          shortName: 'Ternak Sapi Lembang',
          tier: 'tier1_raw',
          region: 'Kawasan Priangan',
          subDistrict: 'Kec. Lembang',
          monthlyCapacity: '18.000 Liter Susu Segar',
          monthlyTurnoverIdr: 140000000,
          ashabiyyahScore: 92,
          keyInputs: ['Jerami & Silase Jagung', 'Konsentrat Dedak Padi', 'Vaksinasi Halal'],
          keyOutputs: ['Susu Segar Murni', 'Pupuk Kandang Terfermentasi'],
          dependencyLevel: 'Saling Ketergantungan Kuat',
          radius: 28,
          color: '#10b981',
        },
        {
          id: 'p-petani-herbal',
          name: 'Sentra Petani Jahe Merah & Temulawak',
          shortName: 'Petani Herbal Sumedang',
          tier: 'tier1_raw',
          region: 'Kawasan Priangan',
          subDistrict: 'Kec. Sumedang Selatan',
          monthlyCapacity: '12 Ton Rimpang Basah',
          monthlyTurnoverIdr: 95000000,
          ashabiyyahScore: 90,
          keyInputs: ['Bibit Rimpang Unggul', 'Pupuk Organik Kandang'],
          keyOutputs: ['Rimpang Jahe & Temulawak Segar'],
          dependencyLevel: 'Saling Ketergantungan Kuat',
          radius: 26,
          color: '#10b981',
        },
        {
          id: 'p-giling-padi',
          name: 'Pabrik Penggilingan Padi & Kemasan Vakum Surya',
          shortName: 'Rice Mill Terintegrasi',
          tier: 'tier2_processing',
          region: 'Kawasan Priangan',
          subDistrict: 'Kec. Banjaran',
          monthlyCapacity: '35 Ton Beras Putih & Merah',
          monthlyTurnoverIdr: 260000000,
          ashabiyyahScore: 95,
          keyInputs: ['Gabah Kering Petani', 'Energi Listrik Tenaga Surya', 'Kemasan Vakum Food Grade'],
          keyOutputs: ['Beras Kemasan 5kg', 'Bekatul Gizi Tinggi', 'Sekam Bakar'],
          dependencyLevel: 'Mandiri Kokoh',
          radius: 34,
          color: '#06b6d4', // Cyan
        },
        {
          id: 'p-ekstrak-herbal',
          name: 'Unit Ekstraksi & Standarisasi BPOM Pesantren Vokasi',
          shortName: 'Ekstraksi Herbal Vokasi',
          tier: 'tier2_processing',
          region: 'Kawasan Priangan',
          subDistrict: 'Kec. Cimalaka',
          monthlyCapacity: '5.000 Botol Sari Herbal Alami',
          monthlyTurnoverIdr: 110000000,
          ashabiyyahScore: 96,
          keyInputs: ['Rimpang Basah Petani', 'Gula Aren Organik', 'Uji Lab Laboratorium'],
          keyOutputs: ['Minyak Atsiri', 'Serbuk Instan Jahe', 'Sirup Herbal Imunitas'],
          dependencyLevel: 'Mandiri Kokoh',
          radius: 28,
          color: '#06b6d4',
        },
        {
          id: 'p-cold-logistics',
          name: 'Koperasi Armada Cold Chain Logistik Barokah',
          shortName: 'Cold Chain Priangan',
          tier: 'tier3_logistics',
          region: 'Kawasan Priangan',
          subDistrict: 'Kec. Cimahi Selatan',
          monthlyCapacity: '4 Unit Mobil Box Pendingin (12 Ton/Hari)',
          monthlyTurnoverIdr: 130000000,
          ashabiyyahScore: 93,
          keyInputs: ['Bahan Bakar & Perawatan', 'Sistem GPS Tracking IoT', 'Data Jadwal Panen'],
          keyOutputs: ['Jasa Distribusi Dingin Harian', 'Penyimpanan Suhu Stabil'],
          dependencyLevel: 'Saling Ketergantungan Kuat',
          radius: 28,
          color: '#3b82f6', // Blue
        },
        {
          id: 'p-pasar-rakyat',
          name: 'Pasar Komunal Bebas Pungli & Ritel Sadar Kaya',
          shortName: 'Pasar Rakyat Komunal',
          tier: 'tier4_retail',
          region: 'Kawasan Priangan',
          subDistrict: 'Kec. Buahbatu Bandung',
          monthlyCapacity: '60 Kios Pedagang Mandiri',
          monthlyTurnoverIdr: 420000000,
          ashabiyyahScore: 91,
          keyInputs: ['Pasokan Beras & Sayur Segar', 'Produk Herbal Olahan', 'Susu Murni Dingin'],
          keyOutputs: ['Pangan Segar Konsumen', 'Arus Kas Harian Tunai'],
          dependencyLevel: 'Mandiri Kokoh',
          radius: 34,
          color: '#f59e0b', // Amber
        },
        {
          id: 'p-bmt-baitulmaal',
          name: 'BMT & Baitul Maal Syirkah Berdaya Priangan',
          shortName: 'BMT Baitul Maal',
          tier: 'tier5_finance',
          region: 'Kawasan Priangan',
          subDistrict: 'Kec. Soreang',
          monthlyCapacity: 'Penyaluran Rp 500 Jt Modal Qardh & Mudharabah',
          monthlyTurnoverIdr: 350000000,
          ashabiyyahScore: 98,
          keyInputs: ['Zakat Maal Muzakki', 'Infaq Sedekah Perelek', 'Bagi Hasil Syirkah Usaha'],
          keyOutputs: ['Pembiayaan Bebas Riba', 'Santunan Dhuafa', 'Pendampingan Pembukuan'],
          dependencyLevel: 'Mandiri Kokoh',
          radius: 32,
          color: '#8b5cf6', // Purple
        },
      ],
      links: [
        {
          id: 'pl-1',
          source: 'p-tani-padi',
          target: 'p-giling-padi',
          type: 'supply_dependency',
          label: 'Pasokan Gabah Segar (20 Ton/bln)',
          monthlyValueIdr: 120000000,
          akad: 'Jual Beli Tunai Berkeadilan (Bebas Tengkulak)',
          trustScore: 98,
        },
        {
          id: 'pl-2',
          source: 'p-peternak-sapi',
          target: 'p-tani-padi',
          type: 'byproduct_loop',
          label: 'Pasokan Pupuk Kandang Fermentasi (15 Ton/bln)',
          monthlyValueIdr: 25000000,
          akad: 'Simbiosis Pupuk Hayati Pengganti Kimia',
          trustScore: 96,
        },
        {
          id: 'pl-3',
          source: 'p-tani-padi',
          target: 'p-peternak-sapi',
          type: 'byproduct_loop',
          label: 'Pasokan Jerami Kering & Dedak Halus (10 Ton/bln)',
          monthlyValueIdr: 20000000,
          akad: 'Barter Pakan Alami Bebas Bahan Kimia',
          trustScore: 95,
        },
        {
          id: 'pl-4',
          source: 'p-petani-herbal',
          target: 'p-ekstrak-herbal',
          type: 'supply_dependency',
          label: 'Bahan Mentah Jahe & Temulawak (10 Ton/bln)',
          monthlyValueIdr: 75000000,
          akad: 'Kontrak Pembelian Berjangka Harga Terjamin',
          trustScore: 97,
        },
        {
          id: 'pl-5',
          source: 'p-peternak-sapi',
          target: 'p-petani-herbal',
          type: 'byproduct_loop',
          label: 'Pasokan Pupuk Organik untuk Rimpang',
          monthlyValueIdr: 15000000,
          akad: 'Simbiosis Tanah Subur Lestari',
          trustScore: 94,
        },
        {
          id: 'pl-6',
          source: 'p-giling-padi',
          target: 'p-cold-logistics',
          type: 'supply_dependency',
          label: 'Distribusi Beras Kemasan Terjadwal',
          monthlyValueIdr: 35000000,
          akad: 'Sewa Armada Logistik Bersama',
          trustScore: 95,
        },
        {
          id: 'pl-7',
          source: 'p-peternak-sapi',
          target: 'p-cold-logistics',
          type: 'supply_dependency',
          label: 'Pengangkutan Susu Segar Harian Berpendingin',
          monthlyValueIdr: 30000000,
          akad: 'Jasa Angkut Higienis Rantai Dingin',
          trustScore: 96,
        },
        {
          id: 'pl-8',
          source: 'p-cold-logistics',
          target: 'p-pasar-rakyat',
          type: 'supply_dependency',
          label: 'Drop Pasokan ke Kios Pedagang Pasar',
          monthlyValueIdr: 180000000,
          akad: 'Penyaluran Langsung Bebas Calo Liar',
          trustScore: 97,
        },
        {
          id: 'pl-9',
          source: 'p-ekstrak-herbal',
          target: 'p-pasar-rakyat',
          type: 'supply_dependency',
          label: 'Display Produk Herbal Resmi BPOM',
          monthlyValueIdr: 65000000,
          akad: 'Konsinyasi Kemitraan Kios Santri',
          trustScore: 94,
        },
        {
          id: 'pl-10',
          source: 'p-bmt-baitulmaal',
          target: 'p-tani-padi',
          type: 'mutual_support',
          label: 'Pembiayaan Musyarakah Benih & Pupuk',
          monthlyValueIdr: 50000000,
          akad: 'Syirkah Modal Usaha Tani Bebas Riba',
          trustScore: 99,
        },
        {
          id: 'pl-11',
          source: 'p-bmt-baitulmaal',
          target: 'p-cold-logistics',
          type: 'mutual_support',
          label: 'Wakaf Produktif Pengadaan Pendingin Surya',
          monthlyValueIdr: 60000000,
          akad: 'Investasi Aset Umat Bagi Hasil',
          trustScore: 98,
        },
        {
          id: 'pl-12',
          source: 'p-pasar-rakyat',
          target: 'p-bmt-baitulmaal',
          type: 'mutual_support',
          label: 'Penyetoran Zakat Maal Omzet Kios (2.5%)',
          monthlyValueIdr: 12500000,
          akad: 'Kewajiban Zakat Perniagaan Bulanan',
          trustScore: 99,
        },
      ],
    },
    pantura: {
      name: 'Kawasan Pantura & Pesisir (Maritim, Perikanan & Cold Storage)',
      description: 'Jejaring nelayan tangkap, pengolahan garam beryodium, pengasapan ikan higienis, dan pasar ikan segar terhubung langsung ke koperasi syariah.',
      nodes: [
        {
          id: 'pt-nelayan-tangkap',
          name: 'Koperasi Nelayan Bahari Mandiri',
          shortName: 'Nelayan Pantura',
          tier: 'tier1_raw',
          region: 'Kawasan Pantura',
          subDistrict: 'Kec. Gebang, Cirebon',
          monthlyCapacity: '30 Ton Ikan Segar Laut Jawa',
          monthlyTurnoverIdr: 210000000,
          ashabiyyahScore: 91,
          keyInputs: ['Bahan Bakar Solar Nelayan', 'Es Balok Higienis', 'Jaring Tangkap Ramah Lingkungan'],
          keyOutputs: ['Ikan Tongkol & Kembung Segar', 'Udang & Cumi'],
          dependencyLevel: 'Saling Ketergantungan Kuat',
          radius: 30,
          color: '#10b981',
        },
        {
          id: 'pt-tambak-garam',
          name: 'Kelompok Petani Garam Kristal Geomembran',
          shortName: 'Petani Garam Kristal',
          tier: 'tier1_raw',
          region: 'Kawasan Pantura',
          subDistrict: 'Kec. Losari',
          monthlyCapacity: '40 Ton Garam Krosok Bersih',
          monthlyTurnoverIdr: 80000000,
          ashabiyyahScore: 89,
          keyInputs: ['Air Laut Pasang', 'Terpal Geomembran Surya'],
          keyOutputs: ['Garam Industri Pengawetan', 'Garam Kristal Konsumsi'],
          dependencyLevel: 'Mandiri Kokoh',
          radius: 26,
          color: '#10b981',
        },
        {
          id: 'pt-cold-storage',
          name: 'Sentra Cold Storage & Es Kristal Tenaga Surya',
          shortName: 'Cold Storage Maritim',
          tier: 'tier2_processing',
          region: 'Kawasan Pantura',
          subDistrict: 'Kec. Pangenan',
          monthlyCapacity: '50 Ton Kapasitas Beku Suhu -20°C',
          monthlyTurnoverIdr: 170000000,
          ashabiyyahScore: 95,
          keyInputs: ['Ikan Segar Tangkapan', 'Listrik Panel Surya Nelayan'],
          keyOutputs: ['Ikan Beku Segar Kualitas Ekspor', 'Es Balok Higienis'],
          dependencyLevel: 'Mandiri Kokoh',
          radius: 32,
          color: '#06b6d4',
        },
        {
          id: 'pt-pengolahan-ikan',
          name: 'Sentra Pengasapan & Pengasinan Ikan Higienis Ibu Nelayan',
          shortName: 'Pengolahan Ikan Olahan',
          tier: 'tier2_processing',
          region: 'Kawasan Pantura',
          subDistrict: 'Kec. Mundu',
          monthlyCapacity: '10 Ton Ikan Asap & Teri Kering',
          monthlyTurnoverIdr: 95000000,
          ashabiyyahScore: 92,
          keyInputs: ['Ikan Segar Pilihan', 'Garam Kristal Geomembran', 'Tungku Asap Sabut Kelapa'],
          keyOutputs: ['Ikan Asap Vakum Pack', 'Ikan Asin Teri Bersih'],
          dependencyLevel: 'Saling Ketergantungan Kuat',
          radius: 28,
          color: '#06b6d4',
        },
        {
          id: 'pt-pasar-ikan',
          name: 'Pasar Ikan Bersih Terpadu Tanpa Tengkulak',
          shortName: 'Pasar Ikan Rakyat',
          tier: 'tier4_retail',
          region: 'Kawasan Pantura',
          subDistrict: 'Kec. Cirebon Kota',
          monthlyCapacity: '80 Kios Penjual Ikan Segar',
          monthlyTurnoverIdr: 380000000,
          ashabiyyahScore: 90,
          keyInputs: ['Ikan Dingin Segar', 'Ikan Olahan Kemasan'],
          keyOutputs: ['Protein Hewani Terjangkau', 'Perputaran Uang Tunai Cepat'],
          dependencyLevel: 'Mandiri Kokoh',
          radius: 34,
          color: '#f59e0b',
        },
        {
          id: 'pt-bmt-pesisir',
          name: 'BMT Pesisir & Baitul Maal Barokah Laut',
          shortName: 'BMT Pesisir Nelayan',
          tier: 'tier5_finance',
          region: 'Kawasan Pantura',
          subDistrict: 'Kec. Gebang',
          monthlyCapacity: 'Dana Bergulir Musim Paceklik Rp 400 Jt',
          monthlyTurnoverIdr: 280000000,
          ashabiyyahScore: 97,
          keyInputs: ['Zakat Maal Juragan Kapal', 'Tabungan Paceklik Nelayan'],
          keyOutputs: ['Pinjaman Tanpa Bunga Musim Angin Barat', 'Bagi Hasil Kapal Tangkap'],
          dependencyLevel: 'Mandiri Kokoh',
          radius: 32,
          color: '#8b5cf6',
        },
      ],
      links: [
        {
          id: 'ptl-1',
          source: 'pt-nelayan-tangkap',
          target: 'pt-cold-storage',
          type: 'supply_dependency',
          label: 'Ikan Tangkapan Masuk Cold Storage (25 Ton)',
          monthlyValueIdr: 160000000,
          akad: 'Jual Beli Tunai Langsung Tanpa Ijon',
          trustScore: 98,
        },
        {
          id: 'ptl-2',
          source: 'pt-tambak-garam',
          target: 'pt-pengolahan-ikan',
          type: 'supply_dependency',
          label: 'Garam Kristal untuk Pengawetan Alami',
          monthlyValueIdr: 22000000,
          akad: 'Kontrak Pembelian Rutin Industri Rumahan',
          trustScore: 95,
        },
        {
          id: 'ptl-3',
          source: 'pt-cold-storage',
          target: 'pt-pengolahan-ikan',
          type: 'supply_dependency',
          label: 'Bahan Baku Ikan untuk Asap & Asin',
          monthlyValueIdr: 45000000,
          akad: 'Suplai Bahan Baku Kualitas Terjaga',
          trustScore: 96,
        },
        {
          id: 'ptl-4',
          source: 'pt-cold-storage',
          target: 'pt-pasar-ikan',
          type: 'supply_dependency',
          label: 'Drop Ikan Segar Dingin ke Lapak Pedagang',
          monthlyValueIdr: 140000000,
          akad: 'Penyerahan Harian Timbangan Tera Digital',
          trustScore: 97,
        },
        {
          id: 'ptl-5',
          source: 'pt-pengolahan-ikan',
          target: 'pt-pasar-ikan',
          type: 'supply_dependency',
          label: 'Pasokan Ikan Asap & Teri Kemasan',
          monthlyValueIdr: 50000000,
          akad: 'Konsinyasi Syariah Bebas Biaya Sewa Mencekik',
          trustScore: 94,
        },
        {
          id: 'ptl-6',
          source: 'pt-bmt-pesisir',
          target: 'pt-nelayan-tangkap',
          type: 'mutual_support',
          label: 'Syirkah Modal Pengadaan Mesin Perahu & Jaring',
          monthlyValueIdr: 65000000,
          akad: 'Musyarakah Bagi Hasil Tangkapan',
          trustScore: 99,
        },
        {
          id: 'ptl-7',
          source: 'pt-bmt-pesisir',
          target: 'pt-pengolahan-ikan',
          type: 'mutual_support',
          label: 'Modal Kerja Ibu Nelayan Pembuat Ikan Asap',
          monthlyValueIdr: 30000000,
          akad: 'Qardhul Hasan Tanpa Bunga Bebas Rentenir',
          trustScore: 98,
        },
      ],
    },
  };

  // Active Region data
  const currentRegion = regionsData[selectedRegionKey] || regionsData.priangan;

  // Active Nodes and Links (copy to avoid direct mutation)
  const [nodes, setNodes] = useState<SynergyNode[]>(currentRegion.nodes);
  const [links, setLinks] = useState<SynergyLink[]>(currentRegion.links);

  // Sync state when region changes
  useEffect(() => {
    setNodes(currentRegion.nodes.map(n => ({ ...n })));
    setLinks(currentRegion.links.map(l => ({ ...l })));
    setSelectedNode(currentRegion.nodes[0]);
  }, [selectedRegionKey]);

  // Filter links
  const filteredLinks = useMemo(() => {
    return links.filter(l => {
      if (filterType === 'ALL') return true;
      return l.type === filterType;
    });
  }, [links, filterType]);

  // Aggregate Metrics for this Region
  const totalSupplyFlowIdr = useMemo(() => {
    return filteredLinks.reduce((acc, curr) => acc + curr.monthlyValueIdr, 0);
  }, [filteredLinks]);

  const regionalAshabiyyahIndex = useMemo(() => {
    if (nodes.length === 0) return 0;
    const avgScore = nodes.reduce((acc, curr) => acc + curr.ashabiyyahScore, 0) / nodes.length;
    // Boost score if density of local mutual support links is high
    const mutualLinksCount = links.filter(l => l.type === 'mutual_support' || l.type === 'byproduct_loop').length;
    const densityBonus = Math.min(6, mutualLinksCount * 1.2);
    return Math.min(100, Math.round(avgScore + densityBonus));
  }, [nodes, links]);

  const circularLoopRatio = useMemo(() => {
    if (links.length === 0) return 0;
    const loopLinks = links.filter(l => l.type === 'byproduct_loop').length;
    return Math.round((loopLinks / links.length) * 100);
  }, [links]);

  // D3.js Force Simulation Effect
  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth || 900;
    const height = 540;

    // Clear previous SVG contents
    d3.select(svgRef.current).selectAll('*').remove();

    const svg = d3.select(svgRef.current)
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('width', '100%')
      .attr('height', '100%');

    // Zoom container
    const g = svg.append('g').attr('class', 'main-canvas');

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);

    // Deep copy data for D3 mutation
    const simNodes: SynergyNode[] = nodes.map(d => ({ ...d }));
    const simLinks: SynergyLink[] = filteredLinks.map(d => ({ ...d }));

    // SVG Defs (Arrows and Filters)
    const defs = svg.append('defs');

    // Glow Filter
    const filter = defs.append('filter')
      .attr('id', 'synergy-glow')
      .attr('x', '-30%')
      .attr('y', '-30%')
      .attr('width', '160%')
      .attr('height', '160%');
    filter.append('feGaussianBlur').attr('stdDeviation', '3.5').attr('result', 'coloredBlur');
    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Arrow markers for each link type
    const markerColors: Record<SynergyLinkType, string> = {
      supply_dependency: '#06b6d4', // Cyan
      mutual_support: '#f59e0b',    // Amber
      byproduct_loop: '#10b981',    // Emerald
    };

    (['supply_dependency', 'mutual_support', 'byproduct_loop'] as SynergyLinkType[]).forEach((type) => {
      defs.append('marker')
        .attr('id', `marker-${type}`)
        .attr('viewBox', '0 -5 10 10')
        .attr('refX', 30)
        .attr('refY', 0)
        .attr('markerWidth', 6)
        .attr('markerHeight', 6)
        .attr('orient', 'auto')
        .append('path')
        .attr('d', 'M0,-5L10,0L0,5')
        .attr('fill', markerColors[type]);
    });

    // D3 Force Simulation
    const simulation = d3.forceSimulation<SynergyNode>(simNodes)
      .force('link', d3.forceLink<SynergyNode, SynergyLink>(simLinks)
        .id(d => d.id)
        .distance(d => (d.type === 'byproduct_loop' ? 140 : d.type === 'mutual_support' ? 170 : 190))
        .strength(0.65)
      )
      .force('charge', d3.forceManyBody().strength(-440))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius((d: any) => d.radius + 24));

    // Render Links (Lines with marker)
    const link = g.append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(simLinks)
      .enter()
      .append('line')
      .attr('stroke', d => markerColors[d.type])
      .attr('stroke-width', d => Math.max(1.8, Math.min(5, d.monthlyValueIdr / 35000000)))
      .attr('stroke-opacity', 0.65)
      .attr('stroke-dasharray', d => (d.type === 'byproduct_loop' ? '5,4' : d.type === 'mutual_support' ? '2,2' : 'none'))
      .attr('marker-end', d => `url(#marker-${d.type})`);

    // Render Link Text Labels
    const linkText = g.append('g')
      .attr('class', 'link-labels')
      .selectAll('text')
      .data(simLinks)
      .enter()
      .append('text')
      .attr('font-size', '8px')
      .attr('font-family', 'monospace')
      .attr('fill', '#94a3b8')
      .attr('text-anchor', 'middle')
      .attr('dy', -4)
      .text(d => `Rp ${(d.monthlyValueIdr / 1000000).toFixed(0)} Jt`);

    // Drag behavior
    const drag = d3.drag<SVGGElement, SynergyNode>()
      .on('start', (event, d) => {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on('drag', (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on('end', (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });

    // Render Node Groups
    const node = g.append('g')
      .attr('class', 'nodes')
      .selectAll('g')
      .data(simNodes)
      .enter()
      .append('g')
      .attr('class', 'node-group cursor-pointer')
      .call(drag as any)
      .on('click', (_event, d) => {
        setSelectedNode(d);
      });

    // Outer Aura Pulse for High Ashabiyyah
    node.append('circle')
      .attr('r', d => d.radius + 6)
      .attr('fill', d => d.color)
      .attr('fill-opacity', 0.12)
      .attr('stroke', d => d.color)
      .attr('stroke-opacity', 0.35)
      .attr('stroke-width', 1.5)
      .attr('filter', 'url(#synergy-glow)');

    // Main Node Circle
    node.append('circle')
      .attr('r', d => d.radius)
      .attr('fill', '#090d16')
      .attr('stroke', d => d.color)
      .attr('stroke-width', 2.5);

    // Inner Core
    node.append('circle')
      .attr('r', d => d.radius * 0.45)
      .attr('fill', d => d.color)
      .attr('fill-opacity', 0.85);

    // Score Text inside core
    node.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('fill', '#ffffff')
      .attr('font-size', '10px')
      .attr('font-weight', 'bold')
      .attr('font-family', 'monospace')
      .text(d => `${d.ashabiyyahScore}%`);

    // Label below node
    node.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', d => d.radius + 14)
      .attr('fill', '#f1f5f9')
      .attr('font-size', '10px')
      .attr('font-weight', 'bold')
      .text(d => d.shortName);

    // Tier badge below name
    node.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', d => d.radius + 25)
      .attr('fill', '#94a3b8')
      .attr('font-size', '8px')
      .attr('font-family', 'monospace')
      .text(d => d.subDistrict);

    // Simulation Tick handler
    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      linkText
        .attr('x', (d: any) => (d.source.x + d.target.x) / 2)
        .attr('y', (d: any) => (d.source.y + d.target.y) / 2);

      node.attr('transform', (d: any) => `translate(${d.x}, ${d.y})`);
    });

    return () => {
      simulation.stop();
    };
  }, [nodes, filteredLinks, selectedRegionKey]);

  // Handle Add New Synergy Link
  const handleCreateSynergyLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSourceId || !newTargetId || newSourceId === newTargetId) return;

    const sourceNode = nodes.find(n => n.id === newSourceId);
    const targetNode = nodes.find(n => n.id === newTargetId);
    if (!sourceNode || !targetNode) return;

    const newLink: SynergyLink = {
      id: `custom-link-${Date.now()}`,
      source: newSourceId,
      target: newTargetId,
      type: newLinkType,
      label: `Sinergi Baru: ${sourceNode.shortName} → ${targetNode.shortName}`,
      monthlyValueIdr: newLinkValueIdr,
      akad: newLinkAkad,
      trustScore: 98,
    };

    // Update nodes Ashabiyyah score
    setNodes(prev => prev.map(n => {
      if (n.id === newSourceId || n.id === newTargetId) {
        return {
          ...n,
          ashabiyyahScore: Math.min(99, n.ashabiyyahScore + 2),
        };
      }
      return n;
    }));

    setLinks(prev => [newLink, ...prev]);
    setIsAddLinkModalOpen(false);

    confetti({
      particleCount: 55,
      spread: 65,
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
              <Network className="w-3.5 h-3.5" />
              D3.js Community Synergy Engine
            </span>
            <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 text-xs font-mono font-bold">
              Konsep: Rantai Pasok 'Ashabiyyah & Simbiosis Nilai Riil
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-white font-serif">
            Peta Sinergi Komunitas <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-emerald-200 to-amber-300">D3.js Community Synergy</span>
          </h1>

          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-3xl">
            Memvisualisasikan kekuatan <strong>'Ashabiyyah</strong> di kawasan Anda dengan memetakan simpul-simpul bisnis lokal berdasarkan <strong>ketergantungan rantai pasok (*supply chain dependencies*)</strong> dan <strong>dukungan kerjasama mutual (*mutual collaborative support*)</strong>. Setiap pasokan yang dipertukarkan antartetangga memotong ketergantungan pada calo luar dan melipatgandakan perputaran kemakmuran lokal.
          </p>

          {/* Region Switcher Pills */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="bg-slate-900/90 p-2 rounded-2xl border border-slate-800 flex items-center gap-2 flex-wrap">
              <span className="text-xs text-slate-400 font-mono pl-2">Pilih Kawasan:</span>
              {[
                { key: 'priangan', label: 'Kawasan Priangan (Padi, Susu & Herbal)' },
                { key: 'pantura', label: 'Kawasan Pantura (Maritim & Cold Chain)' },
              ].map(r => (
                <button
                  key={r.key}
                  onClick={() => setSelectedRegionKey(r.key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    selectedRegionKey === r.key
                      ? 'bg-teal-600 text-white shadow'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => {
                setNewSourceId(nodes[0]?.id || '');
                setNewTargetId(nodes[1]?.id || '');
                setIsAddLinkModalOpen(true);
              }}
              className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-2 text-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Simulasikan Akad Sinergi Baru</span>
            </button>
          </div>
        </div>
      </div>

      {/* Regional Scorecard Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Kekuatan 'Ashabiyyah Kawasan</span>
            <ShieldCheck className="w-4 h-4 text-teal-500" />
          </div>
          <div className="text-2xl font-black text-teal-600 dark:text-teal-400 font-mono mt-2">
            {regionalAshabiyyahIndex}%
          </div>
          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            Ketahanan Rantai Pasok Lokal Sangat Kuat
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Total Aliran Nilai Rantai Pasok</span>
            <Coins className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-2">
            Rp {(totalSupplyFlowIdr / 1000000).toFixed(0)} Jt / bln
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Terdistribusi pada {filteredLinks.length} Kontrak Akad Riil
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Efisiensi Memotong Calo Liar</span>
            <Building2 className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-black text-blue-600 dark:text-blue-400 font-mono mt-2">
            -34.8%
          </div>
          <div className="text-[11px] text-blue-600 dark:text-blue-400 mt-1">
            Biaya logistik & tengkulak tereliminasi
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Sirkularitas Simbiosis Limbah</span>
            <Repeat className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono mt-2">
            {circularLoopRatio}% Rantai
          </div>
          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1">
            Jerami, dedak & kompos saling ditukar
          </div>
        </div>
      </div>

      {/* Main D3 Interactive Stage & Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: D3 Force Simulation Stage */}
        <div className="lg:col-span-2 bg-slate-950 text-white rounded-3xl p-6 border border-slate-800 shadow-2xl space-y-4">
          {/* Stage Controls Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
            {/* Filter buttons */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs text-slate-400 font-mono flex items-center gap-1 mr-1">
                <Filter className="w-3.5 h-3.5" />
                Filter Hubungan:
              </span>
              {[
                { id: 'ALL', label: 'Semua Rantai' },
                { id: 'supply_dependency', label: 'Pasokan Komoditas (Cyan)' },
                { id: 'mutual_support', label: 'Modal Syirkah / BMT (Kuning)' },
                { id: 'byproduct_loop', label: 'Simbiosis Pupuk/Pakan (Hijau)' },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setFilterType(f.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                    filterType === f.id
                      ? 'bg-teal-600 text-white shadow'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="text-xs text-slate-400 font-mono flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
              <span>{nodes.length} Simpul Bisnis Aktif</span>
            </div>
          </div>

          {/* D3 SVG Canvas Container */}
          <div 
            ref={containerRef}
            className="relative w-full h-[480px] sm:h-[540px] bg-slate-900/60 rounded-2xl border border-slate-800/80 overflow-hidden"
          >
            <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px] opacity-35 pointer-events-none" />

            <svg ref={svgRef} className="w-full h-full select-none" />

            {/* D3 Interaction Tips */}
            <div className="absolute bottom-3 left-4 text-[10px] text-slate-400 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800 pointer-events-none">
              🖱️ <strong>Interaksi D3:</strong> Drag simpul untuk merestrukturisasi • Scroll untuk Zoom & Pan • Klik node untuk analisa rantai pasok
            </div>
          </div>

          {/* Legend Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800 text-xs text-slate-400">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" /> Hulu / Pangan Primer
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-cyan-500 inline-block" /> Sentra Nilai Tambah (Sana'i)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-blue-500 inline-block" /> Cold Chain & Logistik
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" /> Pasar Rakyat
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-purple-500 inline-block" /> BMT Baitul Maal
              </span>
            </div>

            <span className="text-[11px] text-teal-400 font-mono">
              Prinsip: Zero-Ihtikar & High Velocity of Real Goods
            </span>
          </div>
        </div>

        {/* Right 1 Col: Selected Node Dossier & Supply Chain Analytics */}
        <div className="space-y-4">
          {selectedNode ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-md space-y-5 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center justify-between gap-2">
                  <span 
                    className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded"
                    style={{ backgroundColor: `${selectedNode.color}20`, color: selectedNode.color }}
                  >
                    {selectedNode.tier === 'tier1_raw' ? 'Tier 1: Hulu Bahan Baku' :
                     selectedNode.tier === 'tier2_processing' ? 'Tier 2: Sentra Pengolahan' :
                     selectedNode.tier === 'tier3_logistics' ? 'Tier 3: Logistik & Gudang' :
                     selectedNode.tier === 'tier4_retail' ? 'Tier 4: Pasar & Ritel' : 'Tier 5: BMT & Finansial'}
                  </span>
                  <span className="text-xs font-mono font-black text-teal-600 dark:text-teal-400">
                    'Ashabiyyah: {selectedNode.ashabiyyahScore}%
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-1 leading-snug">
                  {selectedNode.name}
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedNode.subDistrict} • {selectedNode.region}
                </span>
              </div>

              {/* Economic Capacity Numbers */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-[10px] text-slate-400 font-mono block">Kapasitas Bulanan:</span>
                  <span className="font-bold text-slate-900 dark:text-white mt-0.5 block">
                    {selectedNode.monthlyCapacity}
                  </span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-[10px] text-slate-400 font-mono block">Perputaran Kas:</span>
                  <span className="font-bold text-amber-600 dark:text-amber-400 font-mono mt-0.5 block">
                    Rp {(selectedNode.monthlyTurnoverIdr / 1000000).toFixed(0)} Jt/bln
                  </span>
                </div>
              </div>

              {/* Upstream & Downstream Goods */}
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase text-slate-400 block mb-1">
                    📥 Pasokan Masuk Kunci (Key Inputs Needed):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedNode.keyInputs.map((input, idx) => (
                      <span key={idx} className="text-[10px] px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                        {input}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-mono font-bold uppercase text-slate-400 block mb-1">
                    📤 Komoditas & Output Dihasilkan (Key Outputs):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedNode.keyOutputs.map((output, idx) => (
                      <span key={idx} className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        {output}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Supply Chain Health Diagnostic */}
              <div className="bg-teal-500/5 dark:bg-teal-500/10 p-3.5 rounded-2xl border border-teal-500/20 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-teal-700 dark:text-teal-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Status Ketahanan Rantai Pasok:</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  Tingkat kemandirian <strong>{selectedNode.dependencyLevel}</strong>. Simpul ini memiliki diversifikasi mitra lokal sehingga aman dari risiko kelangkaan bahan baku impor.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <button
                  onClick={() => {
                    setNewSourceId(selectedNode.id);
                    setNewTargetId(nodes.find(n => n.id !== selectedNode.id)?.id || '');
                    setIsAddLinkModalOpen(true);
                  }}
                  className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-bold py-2.5 rounded-xl shadow transition-all flex items-center justify-center gap-2 text-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Buka Jalur Sinergi dari Simpul Ini</span>
                </button>

                {onNavigateToWarehouse && (
                  <button
                    onClick={onNavigateToWarehouse}
                    className="w-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 text-xs"
                  >
                    <Package className="w-4 h-4 text-slate-500" />
                    <span>Lacak Inventaris Gudang WMS</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm text-center py-12 space-y-3 text-xs text-slate-500">
              <Compass className="w-8 h-8 text-slate-400 mx-auto" />
              <p>Klik salah satu simpul bisnis di peta D3.js untuk membedah rincian rantai pasok dan pasokan komoditasnya.</p>
            </div>
          )}
        </div>
      </div>

      {/* MODAL: SIMULASIKAN AKAD SINERGI BARU */}
      {isAddLinkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl relative space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Network className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Simulasikan Akad Sinergi Rantai Pasok Baru
                </h3>
              </div>
              <button
                onClick={() => setIsAddLinkModalOpen(false)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSynergyLink} className="space-y-4 text-xs">
              <p className="text-slate-500 dark:text-slate-400 text-xs">
                Hubungkan dua simpul usaha di kawasan untuk memotong biaya calo dan memperkuat ketahanan 'Ashabiyyah regional.
              </p>

              {/* Source Node */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300 block">
                  Simpul Pemasok / Pengirim (Source Node):
                </label>
                <select
                  value={newSourceId}
                  onChange={(e) => setNewSourceId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
                >
                  {nodes.map(n => (
                    <option key={`src-${n.id}`} value={n.id}>
                      {n.name} ({n.subDistrict})
                    </option>
                  ))}
                </select>
              </div>

              {/* Target Node */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300 block">
                  Simpul Penerima / Pembeli (Target Node):
                </label>
                <select
                  value={newTargetId}
                  onChange={(e) => setNewTargetId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
                >
                  {nodes.filter(n => n.id !== newSourceId).map(n => (
                    <option key={`tgt-${n.id}`} value={n.id}>
                      {n.name} ({n.subDistrict})
                    </option>
                  ))}
                </select>
              </div>

              {/* Link Type */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300 block">
                  Bentuk Hubungan Sinergi:
                </label>
                <select
                  value={newLinkType}
                  onChange={(e) => setNewLinkType(e.target.value as SynergyLinkType)}
                  className="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
                >
                  <option value="supply_dependency">Ketergantungan Pasokan Bahan Baku (Supply Chain)</option>
                  <option value="mutual_support">Dukungan Modal Syirkah / Qardh BMT (Mutual Support)</option>
                  <option value="byproduct_loop">Simbiosis Pertukaran Limbah Organik / Pakan (Circular Loop)</option>
                </select>
              </div>

              {/* Value IDR */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300 block">
                  Estimasi Nilai Aliran Bulanan (IDR):
                </label>
                <input
                  type="number"
                  min="5000000"
                  step="5000000"
                  value={newLinkValueIdr}
                  onChange={(e) => setNewLinkValueIdr(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none font-mono"
                />
                <span className="text-[10px] text-slate-400 font-mono">
                  = Rp {(newLinkValueIdr / 1000000).toFixed(0)} Juta / bulan
                </span>
              </div>

              {/* Akad */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300 block">
                  Akad Syariah yang Digunakan:
                </label>
                <input
                  type="text"
                  value={newLinkAkad}
                  onChange={(e) => setNewLinkAkad(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-bold py-3 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 text-xs"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Aktifkan Jalur Sinergi di Peta D3.js</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
