import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import {
  ArrowUpRight,
  BarChart3,
  Calculator,
  CheckCircle2,
  Download,
  HeartHandshake,
  Landmark,
  ShieldAlert,
  ShieldCheck,
  Target,
  TrendingUp,
} from 'lucide-react';
import { Language } from '../types';

interface ProductiveStockWaqfHubProps {
  currentLang: Language;
  isDarkMode: boolean;
  onNavigateTab: (tab: string) => void;
  onDonateWaqf: (amount: number, akad: string) => void;
}

type WaqfViewTab = 'calculator' | 'simulator' | 'screening' | 'impact';
type ScenarioKey = 'conservative' | 'moderate' | 'optimistic';

interface SectorPreset {
  id: string;
  name: string;
  tickerExample: string;
  sector: string;
  pricePerShareIdr: number;
  dividendYieldPct: number;
  capitalGrowthPct: number;
  debtToAssetPct: number;
  nonHalalIncomePct: number;
  sdgTags: number[];
  note: string;
}

interface ProjectionRow {
  year: number;
  principalIdr: number;
  grossDividendIdr: number;
  nazhirFeeIdr: number;
  cleansingIdr: number;
  reinvestedIdr: number;
  distributedBenefitIdr: number;
  cumulativeBenefitIdr: number;
  totalValueCreatedIdr: number;
}

const SECTOR_PRESETS: SectorPreset[] = [
  {
    id: 'agro',
    name: 'Agrikultur & Pangan Halal',
    tickerExample: 'Simulasi Sektor Pangan',
    sector: 'Barang Konsumen Primer',
    pricePerShareIdr: 2400,
    dividendYieldPct: 5.2,
    capitalGrowthPct: 6.5,
    debtToAssetPct: 24,
    nonHalalIncomePct: 0.8,
    sdgTags: [2, 8, 12],
    note: 'Kebutuhan asasi (Dharuriyyat) berdaya tahan tinggi terhadap inflasi pangan.',
  },
  {
    id: 'bank',
    name: 'Perbankan & Keuangan Syariah',
    tickerExample: 'Simulasi Bank Syariah',
    sector: 'Keuangan Syariah',
    pricePerShareIdr: 2850,
    dividendYieldPct: 4.5,
    capitalGrowthPct: 8.5,
    debtToAssetPct: 18,
    nonHalalIncomePct: 0.4,
    sdgTags: [8, 9, 10],
    note: 'Pertumbuhan pembiayaan riil & literasi ekonomi syariah nasional.',
  },
  {
    id: 'energy',
    name: 'Energi Bersih & Infrastruktur',
    tickerExample: 'Simulasi Energi Terbarukan',
    sector: 'Infrastruktur & Utilitas',
    pricePerShareIdr: 1950,
    dividendYieldPct: 6.0,
    capitalGrowthPct: 7.0,
    debtToAssetPct: 36,
    nonHalalIncomePct: 1.4,
    sdgTags: [7, 9, 13],
    note: 'Arus kas dividen stabil dari proyek infrastruktur dan transisi energi.',
  },
  {
    id: 'health',
    name: 'Kesehatan & Farmasi Halal',
    tickerExample: 'Simulasi Kesehatan',
    sector: 'Kesehatan',
    pricePerShareIdr: 1650,
    dividendYieldPct: 4.2,
    capitalGrowthPct: 7.8,
    debtToAssetPct: 21,
    nonHalalIncomePct: 0.6,
    sdgTags: [3, 9],
    note: 'Mendukung pilar Hifzh an-Nafs melalui akses layanan dan obat halal.',
  },
  {
    id: 'logistics',
    name: 'Logistik & Rantai Dingin',
    tickerExample: 'Simulasi Logistik',
    sector: 'Transportasi & Logistik',
    pricePerShareIdr: 1400,
    dividendYieldPct: 5.5,
    capitalGrowthPct: 6.8,
    debtToAssetPct: 31,
    nonHalalIncomePct: 1.1,
    sdgTags: [2, 8, 9],
    note: 'Menghidupkan perputaran cepat ala Abdurrahman bin Auf dan memangkas susut pasokan.',
  },
];

const SCENARIO_MULTIPLIERS: Record<ScenarioKey, { div: number; growth: number; label: Record<Language, string> }> = {
  conservative: {
    div: 0.8,
    growth: 0.6,
    label: { id: 'Konservatif', en: 'Conservative', ar: 'متحفظ' },
  },
  moderate: {
    div: 1.0,
    growth: 1.0,
    label: { id: 'Moderat (Dasar)', en: 'Moderate (Base)', ar: 'معتدل' },
  },
  optimistic: {
    div: 1.2,
    growth: 1.35,
    label: { id: 'Optimis (Sektor Riil)', en: 'Optimistic', ar: 'متفائل' },
  },
};

const COPY = {
  id: {
    eyebrow: 'Fatwa DSN-MUI No. 80 & 135 · UU Wakaf No. 41/2004 · Ekonomi Syariah',
    title: 'Kalkulator & Simulator Wakaf Saham Produktif',
    subtitle:
      'Rancang wakaf saham syariah dengan pokok abadi (ashl) yang terus bertumbuh, hitung pembagian dividen untuk Mauquf \'Alaih, Nazhir (maks. 10%), serta pembersihan (tathir) non-halal secara transparan.',
    donateCta: 'Tunaikan Akad Wakaf Sekarang',
    kpiPrincipal: 'Pokok Wakaf Awal (Ashl)',
    kpiPrincipalSub: 'Tidak habis pakai · dijaga abadi',
    kpiAnnualBenefit: 'Manfaat Bersih Tahun ke-1',
    kpiAnnualBenefitSub: 'Setelah Nazhir & Tathir non-halal',
    kpiEndPrincipal: 'Proyeksi Pokok Akhir',
    kpiEndPrincipalSub: 'Termasuk pertumbuhan & reinvestasi',
    kpiCumBenefit: 'Akumulasi Manfaat Umat',
    kpiCumBenefitSub: 'Total dana sosial terdistribusi',
    tabCalc: 'Kalkulator Wakaf',
    tabSim: 'Simulator D3.js',
    tabScreen: 'Skrining Syariah & Tathir',
    tabImpact: 'Dampak Mauquf \'Alaih',
    sectorLabel: 'Pilih Archetype Sektor Saham Syariah (Ilustratif)',
    modeLots: 'Input Lot Saham',
    modeAmount: 'Input Nominal Rupiah',
    lotsLabel: 'Jumlah Lot (1 lot = 100 lembar)',
    priceLabel: 'Harga per Lembar Saham (IDR)',
    amountLabel: 'Nominal Wakaf Saham (IDR)',
    divYieldLabel: 'Estimasi Dividend Yield (% / tahun)',
    growthLabel: 'Pertumbuhan Harga Saham (% / tahun)',
    reinvestLabel: 'Reinvestasi Dividen ke Pokok (%)',
    nazhirLabel: 'Bagian Nazhir (Maks. 10% UU Wakaf)',
    tathirLabel: 'Rasio Tathir / Cleansing Non-Halal (%)',
    horizonLabel: 'Horizon Simulasi (Tahun)',
    breakdownTitle: 'Rincian Distribusi Hasil Tahun Pertama',
    grossDiv: 'Dividen Kotor Tahunan',
    nazhirCut: 'Hak Pengelolaan Nazhir',
    tathirCut: 'Tathir Non-Halal (Fasilitas Umum)',
    reinvestCut: 'Reinvestasi Penambah Pokok',
    netBenefit: 'Manfaat Bersih Mauquf \'Alaih',
    simTitle: 'Simulasi Pertumbuhan Aset Abadi vs Donasi Habis Pakai',
    simSub: 'Memperlihatkan efek berlipat (multiplier) pokok wakaf yang dijaga dan direinvestasikan selama jangka panjang.',
    exportCsv: 'Unduh Tabel CSV',
    legendTotal: 'Total Nilai + Akumulasi Manfaat',
    legendPrincipal: 'Pokok Wakaf Terjaga (Ashl)',
    legendBaseline: 'Donasi Konsumtif (Tanpa Pokok)',
    screenTitle: 'Uji Kepatuhan Syariah (Kriteria DES / ISSI OJK)',
    screenSub: 'Periksa kelayakan emiten berdasarkan batasan utang ribawi (≤ 45% total aset) dan pendapatan non-halal (≤ 10% total pendapatan), sekaligus hitung nominal cleansing (tathir).',
    screenPass: 'Lolos Skrining Syariah',
    screenFail: 'Tidak Memenuhi Kriteria Syariah',
    impactTitle: 'Peta Alokasi Manfaat Tahunan untuk Mauquf \'Alaih',
    impactSub: 'Atur proporsi penyaluran dividen bersih agar tepat sasaran dan selaras dengan target SDGs 2030.',
    disclaimer:
      'Catatan: Preset sektor dan proyeksi imbal hasil bersifat edukatif & simulatif untuk perencanaan wakaf produktif, bukan rekomendasi beli efek tertentu.',
  },
  en: {
    eyebrow: 'DSN-MUI Fatwa No. 80 & 135 · Waqf Law · Sharia Capital Market',
    title: 'Productive Stock Waqf Calculator & Simulator',
    subtitle:
      'Model perpetual sharia-compliant stock waqf (ashl), calculate annual dividend allocations for beneficiaries (mauquf \'alaih), nazhir fee (max 10%), and non-halal income cleansing (tathir).',
    donateCta: 'Execute Waqf Pledge Now',
    kpiPrincipal: 'Initial Waqf Principal (Ashl)',
    kpiPrincipalSub: 'Preserved perpetually',
    kpiAnnualBenefit: 'Year-1 Net Benefit',
    kpiAnnualBenefitSub: 'After nazhir fee & cleansing',
    kpiEndPrincipal: 'Projected Ending Principal',
    kpiEndPrincipalSub: 'Growth plus reinvested dividends',
    kpiCumBenefit: 'Cumulative Social Benefit',
    kpiCumBenefitSub: 'Total distributed to beneficiaries',
    tabCalc: 'Waqf Calculator',
    tabSim: 'D3.js Simulator',
    tabScreen: 'Sharia Screening & Tathir',
    tabImpact: 'Beneficiary Impact',
    sectorLabel: 'Select Sharia Sector Archetype (Illustrative)',
    modeLots: 'By Stock Lots',
    modeAmount: 'By IDR Amount',
    lotsLabel: 'Number of Lots (1 lot = 100 shares)',
    priceLabel: 'Share Price (IDR)',
    amountLabel: 'Total Waqf Amount (IDR)',
    divYieldLabel: 'Estimated Dividend Yield (% p.a.)',
    growthLabel: 'Annual Price Growth (% p.a.)',
    reinvestLabel: 'Dividend Reinvestment Ratio (%)',
    nazhirLabel: 'Nazhir Fee (Max 10% Waqf Law)',
    tathirLabel: 'Non-Halal Cleansing Ratio (%)',
    horizonLabel: 'Simulation Horizon (Years)',
    breakdownTitle: 'Year-1 Dividend Allocation Breakdown',
    grossDiv: 'Gross Annual Dividend',
    nazhirCut: 'Nazhir Management Fee',
    tathirCut: 'Non-Halal Cleansing (Public Good)',
    reinvestCut: 'Reinvested to Principal',
    netBenefit: 'Net Mauquf \'Alaih Benefit',
    simTitle: 'Perpetual Stock Waqf vs One-Time Consumptive Donation',
    simSub: 'Shows the long-term compounding multiplier of preserved productive principal.',
    exportCsv: 'Download CSV Table',
    legendTotal: 'Total Value + Distributed Benefit',
    legendPrincipal: 'Preserved Principal (Ashl)',
    legendBaseline: 'One-Time Consumptive Gift',
    screenTitle: 'Sharia Stock Screening (OJK DES / ISSI Thresholds)',
    screenSub: 'Verify compliance against interest-based debt ≤ 45% of total assets and non-halal revenue ≤ 10% of total revenue.',
    screenPass: 'Sharia Compliant',
    screenFail: 'Non-Compliant',
    impactTitle: 'Annual Mauquf \'Alaih Allocation Planner',
    impactSub: 'Adjust distribution weights to estimate real-world SDG-aligned outcomes from your annual dividend flow.',
    disclaimer:
      'Disclaimer: Sector archetypes and projected returns are illustrative simulations for waqf planning and do not constitute investment advice.',
  },
  ar: {
    eyebrow: 'ضوابط السوق المالية الإسلامية · الوقف الإنتاجي للأسهم',
    title: 'حاسبة ومحاكاة وقف الأسهم الإنتاجي',
    subtitle:
      'خطط لوقف الأسهم المتوافقة مع الشريعة بحفظ الأصل وتنمية الريع، واحسب توزيع الأرباح السنوية للموقوف عليهم وأجر الناظر (بحد أقصى 10%) ونسبة التطهير.',
    donateCta: 'تنفيذ عقد الوقف الآن',
    kpiPrincipal: 'أصل الوقف الأولي',
    kpiPrincipalSub: 'محفوظ ومُنمّى بشكل مستدام',
    kpiAnnualBenefit: 'صافي الريع للعام الأول',
    kpiAnnualBenefitSub: 'بعد أجر الناظر والتطهير',
    kpiEndPrincipal: 'الأصل المتوقع بنهاية المدة',
    kpiEndPrincipalSub: 'شاملاً النمو وإعادة الاستثمار',
    kpiCumBenefit: 'إجمالي المنافع التراكمية',
    kpiCumBenefitSub: 'المبالغ الموزعة للموقوف عليهم',
    tabCalc: 'حاسبة الوقف',
    tabSim: 'محاكاة D3.js',
    tabScreen: 'الفحص الشرعي والتطهير',
    tabImpact: 'توزيع الأثر',
    sectorLabel: 'اختر نموذج قطاع متوافق مع الشريعة (توضيحي)',
    modeLots: 'بعدد الحصص (Lot)',
    modeAmount: 'بالمبلغ النقدي',
    lotsLabel: 'عدد الوحدات (1 Lot = 100 سهم)',
    priceLabel: 'سعر السهم (روبية)',
    amountLabel: 'قيمة الوقف (روبية)',
    divYieldLabel: 'عائد التوزيعات السنوي (%)',
    growthLabel: 'نمو سعر السهم السنوي (%)',
    reinvestLabel: 'نسبة إعادة استثمار الأرباح (%)',
    nazhirLabel: 'أجر الناظر (بحد أقصى 10%)',
    tathirLabel: 'نسبة التطهير غير الحلال (%)',
    horizonLabel: 'مدة المحاكاة (سنوات)',
    breakdownTitle: 'تفصيل توزيع عوائد السنة الأولى',
    grossDiv: 'إجمالي الأرباح السنوية',
    nazhirCut: 'حق إدارة الناظر',
    tathirCut: 'التطهير للمصلحة العامة',
    reinvestCut: 'إعادة الاستثمار في الأصل',
    netBenefit: 'صافي منفعة الموقوف عليهم',
    simTitle: 'الوقف الإنتاجي المستدام مقابل التبرع الاستهلاكي لمرة واحدة',
    simSub: 'يوضح الأثر المضاعف لحفظ الأصل وإعادة استثمار جزء من العوائد.',
    exportCsv: 'تحميل جدول CSV',
    legendTotal: 'القيمة الكلية + المنافع الموزعة',
    legendPrincipal: 'أصل الوقف المحفوظ',
    legendBaseline: 'تبرع استهلاكي ثابت',
    screenTitle: 'أداة الفحص الشرعي للأسهم (نسبة الدين ≤ 45% والدخل غير الحلال ≤ 10%)',
    screenSub: 'تحقق من توافق الشركة مع الضوابط الشرعية واحسب قيمة التطهير.',
    screenPass: 'متوافق مع الشريعة',
    screenFail: 'غير متوافق شرعاً',
    impactTitle: 'توزيع الريع السنوي على الموقوف عليهم',
    impactSub: 'حدد النسب لتقدير الأثر الحقيقي المرتبط بأهداف التنمية المستدامة.',
    disclaimer: 'ملاحظة: البيانات والنماذج القطاعية توضيحية لأغراض تخطيط الوقف وليست توصية استثمارية.',
  },
};

function fmtIdr(val: number): string {
  return `Rp ${Math.round(val).toLocaleString('id-ID')}`;
}

function fmtCompactIdr(val: number): string {
  if (val >= 1_000_000_000) return `Rp ${(val / 1_000_000_000).toFixed(2)} M`;
  if (val >= 1_000_000) return `Rp ${(val / 1_000_000).toFixed(1)} jt`;
  return fmtIdr(val);
}

export const ProductiveStockWaqfHub: React.FC<ProductiveStockWaqfHubProps> = ({
  currentLang,
  isDarkMode,
  onNavigateTab,
  onDonateWaqf,
}) => {
  const t = COPY[currentLang];
  const [viewTab, setViewTab] = useState<WaqfViewTab>('calculator');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('agro');
  const [inputMode, setInputMode] = useState<'lots' | 'amount'>('lots');
  const [lots, setLots] = useState<number>(200);
  const [sharePrice, setSharePrice] = useState<number>(2400);
  const [directAmountIdr, setDirectAmountIdr] = useState<number>(50000000);
  const [divYieldPct, setDivYieldPct] = useState<number>(5.2);
  const [growthPct, setGrowthPct] = useState<number>(6.5);
  const [reinvestPct, setReinvestPct] = useState<number>(25);
  const [nazhirPct, setNazhirPct] = useState<number>(8);
  const [tathirPct, setTathirPct] = useState<number>(0.8);
  const [horizonYears, setHorizonYears] = useState<number>(15);
  const [scenario, setScenario] = useState<ScenarioKey>('moderate');

  // Sharia Screening Calculator State
  const [scrCoreHalal, setScrCoreHalal] = useState<boolean>(true);
  const [scrTotalAssets, setScrTotalAssets] = useState<number>(12000); // miliar IDR
  const [scrInterestDebt, setScrInterestDebt] = useState<number>(2880); // miliar IDR
  const [scrTotalRevenue, setScrTotalRevenue] = useState<number>(4800); // miliar IDR
  const [scrNonHalalRev, setScrNonHalalRev] = useState<number>(38); // miliar IDR

  // Impact allocation weights (sum normalized dynamically)
  const [alloc, setAlloc] = useState({
    scholarship: 35,
    umkm: 30,
    food: 20,
    health: 15,
  });

  const chartSvgRef = useRef<SVGSVGElement | null>(null);

  const selectedPreset = useMemo(
    () => SECTOR_PRESETS.find((p) => p.id === selectedPresetId) || SECTOR_PRESETS[0],
    [selectedPresetId]
  );

  const handleSelectPreset = (preset: SectorPreset) => {
    setSelectedPresetId(preset.id);
    setSharePrice(preset.pricePerShareIdr);
    setDivYieldPct(preset.dividendYieldPct);
    setGrowthPct(preset.capitalGrowthPct);
    setTathirPct(preset.nonHalalIncomePct);
    setScrInterestDebt(Math.round((scrTotalAssets * preset.debtToAssetPct) / 100));
    setScrNonHalalRev(Math.round((scrTotalRevenue * preset.nonHalalIncomePct) / 100));
  };

  const initialPrincipal = useMemo(() => {
    if (inputMode === 'lots') {
      return Math.max(0, lots) * 100 * Math.max(50, sharePrice);
    }
    return Math.max(0, directAmountIdr);
  }, [inputMode, lots, sharePrice, directAmountIdr]);

  const equivalentLots = useMemo(() => {
    if (inputMode === 'lots') return Math.max(0, lots);
    return Math.floor(initialPrincipal / (100 * Math.max(50, sharePrice)));
  }, [inputMode, lots, initialPrincipal, sharePrice]);

  // Multi-year projection
  const projections = useMemo<ProjectionRow[]>(() => {
    const mult = SCENARIO_MULTIPLIERS[scenario];
    const effDivRate = Math.max(0, (divYieldPct * mult.div) / 100);
    const effGrowthRate = Math.max(0, (growthPct * mult.growth) / 100);
    const safeNazhir = Math.min(10, Math.max(0, nazhirPct)) / 100;
    const safeTathir = Math.min(10, Math.max(0, tathirPct)) / 100;
    const safeReinvest = Math.min(60, Math.max(0, reinvestPct)) / 100;

    const rows: ProjectionRow[] = [];
    let currentPrincipal = initialPrincipal;
    let cumulativeBenefit = 0;

    for (let year = 1; year <= horizonYears; year++) {
      // Price appreciation first on held shares
      currentPrincipal = currentPrincipal * (1 + effGrowthRate);
      const grossDividend = currentPrincipal * effDivRate;
      const cleansing = grossDividend * safeTathir;
      const afterCleansing = Math.max(0, grossDividend - cleansing);
      const nazhirFee = afterCleansing * safeNazhir;
      const netSurplus = Math.max(0, afterCleansing - nazhirFee);
      const reinvested = netSurplus * safeReinvest;
      const distributed = netSurplus - reinvested;

      currentPrincipal += reinvested;
      cumulativeBenefit += distributed;

      rows.push({
        year,
        principalIdr: Math.round(currentPrincipal),
        grossDividendIdr: Math.round(grossDividend),
        nazhirFeeIdr: Math.round(nazhirFee),
        cleansingIdr: Math.round(cleansing),
        reinvestedIdr: Math.round(reinvested),
        distributedBenefitIdr: Math.round(distributed),
        cumulativeBenefitIdr: Math.round(cumulativeBenefit),
        totalValueCreatedIdr: Math.round(currentPrincipal + cumulativeBenefit),
      });
    }
    return rows;
  }, [initialPrincipal, divYieldPct, growthPct, nazhirPct, tathirPct, reinvestPct, horizonYears, scenario]);

  const firstYear = projections[0] || {
    year: 1,
    principalIdr: initialPrincipal,
    grossDividendIdr: 0,
    nazhirFeeIdr: 0,
    cleansingIdr: 0,
    reinvestedIdr: 0,
    distributedBenefitIdr: 0,
    cumulativeBenefitIdr: 0,
    totalValueCreatedIdr: initialPrincipal,
  };
  const finalYear = projections[projections.length - 1] || firstYear;

  const multiplierRatio = initialPrincipal > 0 ? finalYear.totalValueCreatedIdr / initialPrincipal : 1;

  // Sharia screening computations
  const screeningResult = useMemo(() => {
    const debtRatio = scrTotalAssets > 0 ? (scrInterestDebt / scrTotalAssets) * 100 : 0;
    const nonHalalRatio = scrTotalRevenue > 0 ? (scrNonHalalRev / scrTotalRevenue) * 100 : 0;
    const passDebt = debtRatio <= 45;
    const passNonHalal = nonHalalRatio <= 10;
    const isCompliant = scrCoreHalal && passDebt && passNonHalal;
    const cleansingFromYear1 = Math.round(firstYear.grossDividendIdr * (Math.min(100, nonHalalRatio) / 100));
    return {
      debtRatio,
      nonHalalRatio,
      passDebt,
      passNonHalal,
      isCompliant,
      cleansingFromYear1,
    };
  }, [scrCoreHalal, scrTotalAssets, scrInterestDebt, scrTotalRevenue, scrNonHalalRev, firstYear.grossDividendIdr]);

  // Impact allocation calculations
  const impactBreakdown = useMemo(() => {
    const totalWeight = Math.max(1, alloc.scholarship + alloc.umkm + alloc.food + alloc.health);
    const annualPool = firstYear.distributedBenefitIdr;
    const items = [
      {
        key: 'scholarship',
        label: 'Beasiswa & Pelatihan Vokasi',
        sdg: 'SDG 4',
        weight: alloc.scholarship,
        idr: (annualPool * alloc.scholarship) / totalWeight,
        unitCost: 1200000,
        unitLabel: 'paket beasiswa/tahun',
      },
      {
        key: 'umkm',
        label: 'Modal Bergulir UMKM Produktif',
        sdg: 'SDG 8',
        weight: alloc.umkm,
        idr: (annualPool * alloc.umkm) / totalWeight,
        unitCost: 2500000,
        unitLabel: 'usaha mikro binaan',
      },
      {
        key: 'food',
        label: 'Ketahanan Pangan & Air Bersih',
        sdg: 'SDG 2 & 6',
        weight: alloc.food,
        idr: (annualPool * alloc.food) / totalWeight,
        unitCost: 150000,
        unitLabel: 'paket sembako keluarga',
      },
      {
        key: 'health',
        label: 'Klinik & Layanan Kesehatan Dhuafa',
        sdg: 'SDG 3',
        weight: alloc.health,
        idr: (annualPool * alloc.health) / totalWeight,
        unitCost: 250000,
        unitLabel: 'layanan kesehatan gratis',
      },
    ];
    return { items, annualPool };
  }, [alloc, firstYear.distributedBenefitIdr]);

  // D3.js Stacked / Dual-Line Growth Chart
  useEffect(() => {
    if (viewTab !== 'simulator' || !chartSvgRef.current) return;
    const svg = d3.select(chartSvgRef.current);
    svg.selectAll('*').remove();

    const width = 760;
    const height = 350;
    const margin = { top: 24, right: 28, bottom: 44, left: 68 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const textColor = isDarkMode ? '#cbd5e1' : '#334155';
    const gridColor = isDarkMode ? 'rgba(148,163,184,0.14)' : 'rgba(100,116,139,0.14)';

    const series: ProjectionRow[] = [
      {
        year: 0,
        principalIdr: initialPrincipal,
        grossDividendIdr: 0,
        nazhirFeeIdr: 0,
        cleansingIdr: 0,
        reinvestedIdr: 0,
        distributedBenefitIdr: 0,
        cumulativeBenefitIdr: 0,
        totalValueCreatedIdr: initialPrincipal,
      },
      ...projections,
    ];

    const maxY = Math.max(initialPrincipal * 1.2, d3.max(series, (d) => d.totalValueCreatedIdr) || 1);
    const x = d3.scaleLinear().domain([0, horizonYears]).range([0, innerW]);
    const y = d3.scaleLinear().domain([0, maxY * 1.08]).range([innerH, 0]);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // Grid
    g.append('g')
      .call(d3.axisLeft(y).ticks(5).tickSize(-innerW).tickFormat(() => ''))
      .call((gg) => gg.select('.domain').remove())
      .call((gg) => gg.selectAll('line').attr('stroke', gridColor));

    // Area: totalValueCreatedIdr (top band = cumulative social benefit)
    const totalArea = d3
      .area<ProjectionRow>()
      .x((d) => x(d.year))
      .y0(innerH)
      .y1((d) => y(d.totalValueCreatedIdr))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(series)
      .attr('fill', isDarkMode ? 'rgba(20, 184, 166, 0.2)' : 'rgba(20, 184, 166, 0.16)')
      .attr('d', totalArea);

    // Area: principalIdr
    const principalArea = d3
      .area<ProjectionRow>()
      .x((d) => x(d.year))
      .y0(innerH)
      .y1((d) => y(d.principalIdr))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(series)
      .attr('fill', isDarkMode ? 'rgba(5, 150, 105, 0.28)' : 'rgba(5, 150, 105, 0.2)')
      .attr('d', principalArea);

    // Line: baseline consumptive donation
    g.append('line')
      .attr('x1', x(0))
      .attr('x2', x(horizonYears))
      .attr('y1', y(initialPrincipal))
      .attr('y2', y(initialPrincipal))
      .attr('stroke', '#f43f5e')
      .attr('stroke-width', 1.8)
      .attr('stroke-dasharray', '5,4');

    // Line: principal
    g.append('path')
      .datum(series)
      .attr('fill', 'none')
      .attr('stroke', '#059669')
      .attr('stroke-width', 2.4)
      .attr(
        'd',
        d3
          .line<ProjectionRow>()
          .x((d) => x(d.year))
          .y((d) => y(d.principalIdr))
          .curve(d3.curveMonotoneX)
      );

    // Line: total value created
    g.append('path')
      .datum(series)
      .attr('fill', 'none')
      .attr('stroke', '#0d9488')
      .attr('stroke-width', 2.8)
      .attr(
        'd',
        d3
          .line<ProjectionRow>()
          .x((d) => x(d.year))
          .y((d) => y(d.totalValueCreatedIdr))
          .curve(d3.curveMonotoneX)
      );

    // End-point labels
    const last = series[series.length - 1];
    g.append('circle')
      .attr('cx', x(last.year))
      .attr('cy', y(last.totalValueCreatedIdr))
      .attr('r', 4.5)
      .attr('fill', '#0d9488');

    g.append('circle')
      .attr('cx', x(last.year))
      .attr('cy', y(last.principalIdr))
      .attr('r', 4)
      .attr('fill', '#059669');

    // Axes
    g.append('g')
      .attr('transform', `translate(0,${innerH})`)
      .call(
        d3
          .axisBottom(x)
          .ticks(Math.min(10, horizonYears))
          .tickFormat((d) => `Thn ${d}`)
      )
      .call((gg) => gg.select('.domain').attr('stroke', gridColor))
      .call((gg) => gg.selectAll('text').attr('fill', textColor).attr('font-size', 11));

    g.append('g')
      .call(
        d3
          .axisLeft(y)
          .ticks(5)
          .tickFormat((d) => {
            const v = Number(d);
            if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(1)}M`;
            if (v >= 1_000_000) return `${Math.round(v / 1_000_000)}jt`;
            return String(v);
          })
      )
      .call((gg) => gg.select('.domain').remove())
      .call((gg) => gg.selectAll('line').remove())
      .call((gg) => gg.selectAll('text').attr('fill', textColor).attr('font-size', 11));
  }, [viewTab, projections, initialPrincipal, horizonYears, isDarkMode]);

  const handleExportCsv = () => {
    const header = [
      'Tahun',
      'Pokok Wakaf (IDR)',
      'Dividen Kotor (IDR)',
      'Hak Nazhir (IDR)',
      'Tathir Non-Halal (IDR)',
      'Reinvestasi Pokok (IDR)',
      'Manfaat Mauquf Alaih (IDR)',
      'Akumulasi Manfaat (IDR)',
      'Total Nilai Tercipta (IDR)',
    ];
    const rows = projections.map((r) => [
      r.year,
      r.principalIdr,
      r.grossDividendIdr,
      r.nazhirFeeIdr,
      r.cleansingIdr,
      r.reinvestedIdr,
      r.distributedBenefitIdr,
      r.cumulativeBenefitIdr,
      r.totalValueCreatedIdr,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Simulasi_Wakaf_Saham_${selectedPreset.id}_${horizonYears}thn.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDonate = () => {
    onDonateWaqf(
      Math.max(100000, Math.round(initialPrincipal)),
      `Wakaf Saham Produktif - ${selectedPreset.name} (${equivalentLots} Lot)`
    );
  };

  return (
    <div className="py-6 space-y-6">
      {/* Flat Single-Elevation Hero Header */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {t.eyebrow}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-serif">
              {t.title}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.subtitle}
            </p>
          </div>
          <button
            onClick={handleDonate}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors cursor-pointer shrink-0"
          >
            <HeartHandshake className="w-4 h-4" />
            <span>{t.donateCta}</span>
          </button>
        </div>
      </section>

      {/* 4-Column Live KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.kpiPrincipal}</div>
          <div className="mt-1 text-xl font-bold text-slate-900 dark:text-white tabular-nums">
            {fmtCompactIdr(initialPrincipal)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {equivalentLots.toLocaleString('id-ID')} lot · {t.kpiPrincipalSub}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.kpiAnnualBenefit}</div>
          <div className="mt-1 text-xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {fmtCompactIdr(firstYear.distributedBenefitIdr)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {t.kpiAnnualBenefitSub}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {t.kpiEndPrincipal} (Thn {horizonYears})
          </div>
          <div className="mt-1 text-xl font-bold text-teal-700 dark:text-teal-400 tabular-nums">
            {fmtCompactIdr(finalYear.principalIdr)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {t.kpiEndPrincipalSub}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.kpiCumBenefit}</div>
          <div className="mt-1 text-xl font-bold text-slate-900 dark:text-white tabular-nums">
            {fmtCompactIdr(finalYear.cumulativeBenefitIdr)}
          </div>
          <div className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold tabular-nums">
            Multiplier {multiplierRatio.toFixed(2)}× vs donasi konsumtif
          </div>
        </div>
      </section>

      {/* Segmented View Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 w-fit">
        {(
          [
            { id: 'calculator', label: t.tabCalc, icon: Calculator },
            { id: 'simulator', label: t.tabSim, icon: BarChart3 },
            { id: 'screening', label: t.tabScreen, icon: ShieldCheck },
            { id: 'impact', label: t.tabImpact, icon: Target },
          ] as Array<{ id: WaqfViewTab; label: string; icon: React.ComponentType<{ className?: string }> }>
        ).map((tab) => {
          const Icon = tab.icon;
          const active = viewTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setViewTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* VIEW 1: CALCULATOR */}
      {viewTab === 'calculator' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            {/* Sector Archetypes */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {t.sectorLabel}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {SECTOR_PRESETS.map((p) => {
                  const active = p.id === selectedPresetId;
                  return (
                    <button
                      key={p.id}
                      onClick={() => handleSelectPreset(p)}
                      className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                        active
                          ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                        {p.name}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                        Yield {p.dividendYieldPct}% · Growth {p.capitalGrowthPct}%
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Input Mode Switch */}
            <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setInputMode('lots')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  inputMode === 'lots'
                    ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t.modeLots}
              </button>
              <button
                onClick={() => setInputMode('amount')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  inputMode === 'amount'
                    ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t.modeAmount}
              </button>
            </div>

            {inputMode === 'lots' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.lotsLabel}
                  </span>
                  <input
                    type="number"
                    min={1}
                    value={lots}
                    onChange={(e) => setLots(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold tabular-nums text-slate-900 dark:text-white"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.priceLabel}
                  </span>
                  <input
                    type="number"
                    min={50}
                    step={50}
                    value={sharePrice}
                    onChange={(e) => setSharePrice(Math.max(50, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold tabular-nums text-slate-900 dark:text-white"
                  />
                </label>
              </div>
            ) : (
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.amountLabel}
                </span>
                <input
                  type="number"
                  min={100000}
                  step={1000000}
                  value={directAmountIdr}
                  onChange={(e) => setDirectAmountIdr(Math.max(100000, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold tabular-nums text-slate-900 dark:text-white"
                />
              </label>
            )}

            {/* Policy & Return Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-300">{t.divYieldLabel}</span>
                  <span className="font-bold tabular-nums text-slate-900 dark:text-white">{divYieldPct.toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={12}
                  step={0.1}
                  value={divYieldPct}
                  onChange={(e) => setDivYieldPct(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-300">{t.growthLabel}</span>
                  <span className="font-bold tabular-nums text-slate-900 dark:text-white">{growthPct.toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={15}
                  step={0.1}
                  value={growthPct}
                  onChange={(e) => setGrowthPct(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-300">{t.reinvestLabel}</span>
                  <span className="font-bold tabular-nums text-slate-900 dark:text-white">{reinvestPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={60}
                  step={5}
                  value={reinvestPct}
                  onChange={(e) => setReinvestPct(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-300">{t.nazhirLabel}</span>
                  <span className="font-bold tabular-nums text-slate-900 dark:text-white">{nazhirPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  step={1}
                  value={nazhirPct}
                  onChange={(e) => setNazhirPct(Number(e.target.value))}
                  className="w-full accent-slate-700 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-300">{t.tathirLabel}</span>
                  <span className="font-bold tabular-nums text-slate-900 dark:text-white">{tathirPct.toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  step={0.1}
                  value={tathirPct}
                  onChange={(e) => setTathirPct(Number(e.target.value))}
                  className="w-full accent-amber-600 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-300">{t.horizonLabel}</span>
                  <span className="font-bold tabular-nums text-slate-900 dark:text-white">{horizonYears} thn</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={30}
                  step={1}
                  value={horizonYears}
                  onChange={(e) => setHorizonYears(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
              {t.disclaimer}
            </p>
          </div>

          {/* Breakdown Panel */}
          <aside className="xl:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                {selectedPreset.sector} · {selectedPreset.sdgTags.map((n) => `SDG ${n}`).join(', ')}
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                {t.breakdownTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {selectedPreset.note}
              </p>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-300">{t.grossDiv}</span>
                <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                  {fmtIdr(firstYear.grossDividendIdr)}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-slate-600 dark:text-slate-400">
                  − {t.tathirCut} ({tathirPct.toFixed(1)}%)
                </span>
                <span className="tabular-nums text-amber-700 dark:text-amber-400 font-medium">
                  {fmtIdr(firstYear.cleansingIdr)}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-slate-600 dark:text-slate-400">
                  − {t.nazhirCut} ({nazhirPct}%)
                </span>
                <span className="tabular-nums text-slate-700 dark:text-slate-300 font-medium">
                  {fmtIdr(firstYear.nazhirFeeIdr)}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-slate-600 dark:text-slate-400">
                  − {t.reinvestCut} ({reinvestPct}%)
                </span>
                <span className="tabular-nums text-teal-700 dark:text-teal-400 font-medium">
                  {fmtIdr(firstYear.reinvestedIdr)}
                </span>
              </div>
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5 flex items-center justify-between">
                <span className="font-semibold text-emerald-900 dark:text-emerald-200">
                  {t.netBenefit}
                </span>
                <span className="text-base font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                  {fmtIdr(firstYear.distributedBenefitIdr)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
              <button
                onClick={handleDonate}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <HeartHandshake className="w-4 h-4" />
                <span>Akad Wakaf</span>
              </button>
              <button
                onClick={() => setViewTab('simulator')}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
              >
                <TrendingUp className="w-4 h-4" />
                <span>Lihat Grafik {horizonYears} Thn</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* VIEW 2: D3.js SIMULATOR */}
      {viewTab === 'simulator' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  {t.simTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.simSub}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(['conservative', 'moderate', 'optimistic'] as ScenarioKey[]).map((key) => (
                  <button
                    key={key}
                    onClick={() => setScenario(key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      scenario === key
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-400'
                    }`}
                  >
                    {SCENARIO_MULTIPLIERS[key].label[currentLang]}
                  </button>
                ))}
                <button
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t.exportCsv}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-teal-600 inline-block" />
                {t.legendTotal}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-emerald-600 inline-block" />
                {t.legendPrincipal}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 border-b border-dashed border-rose-500 inline-block" />
                {t.legendBaseline}
              </span>
            </div>

            <div className="w-full overflow-x-auto">
              <svg ref={chartSvgRef} viewBox="0 0 760 350" className="w-full h-auto min-w-[540px]" />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="overflow-x-auto max-h-[380px]">
              <table className="w-full text-xs border-collapse min-w-[760px]">
                <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                  <tr>
                    <th className="py-2.5 px-3 text-left font-semibold">Thn</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Pokok Wakaf</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Dividen Kotor</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Nazhir</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Tathir</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Reinvestasi</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Manfaat Tahunan</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Total Akumulasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800 tabular-nums">
                  {projections.map((r) => (
                    <tr key={r.year} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-2 px-3 font-semibold text-slate-900 dark:text-white">{r.year}</td>
                      <td className="py-2 px-3 text-right text-slate-800 dark:text-slate-200">{fmtIdr(r.principalIdr)}</td>
                      <td className="py-2 px-3 text-right text-slate-600 dark:text-slate-300">{fmtIdr(r.grossDividendIdr)}</td>
                      <td className="py-2 px-3 text-right text-slate-500">{fmtIdr(r.nazhirFeeIdr)}</td>
                      <td className="py-2 px-3 text-right text-amber-700 dark:text-amber-400">{fmtIdr(r.cleansingIdr)}</td>
                      <td className="py-2 px-3 text-right text-teal-700 dark:text-teal-400">{fmtIdr(r.reinvestedIdr)}</td>
                      <td className="py-2 px-3 text-right font-semibold text-emerald-700 dark:text-emerald-400">{fmtIdr(r.distributedBenefitIdr)}</td>
                      <td className="py-2 px-3 text-right font-bold text-slate-900 dark:text-white">{fmtIdr(r.totalValueCreatedIdr)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: SHARIA SCREENING & TATHIR */}
      {viewTab === 'screening' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {t.screenTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.screenSub}</p>
            </div>

            <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  Aktivitas Inti Usaha Halal
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Bebas riba, judi, gharar, khamr, dan produk haram lainnya
                </div>
              </div>
              <input
                type="checkbox"
                checked={scrCoreHalal}
                onChange={(e) => setScrCoreHalal(e.target.checked)}
                className="w-4 h-4 accent-emerald-600 cursor-pointer"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Total Aset Perusahaan (Miliar IDR)
                </span>
                <input
                  type="number"
                  min={1}
                  value={scrTotalAssets}
                  onChange={(e) => setScrTotalAssets(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold tabular-nums text-slate-900 dark:text-white"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Utang Berbasis Bunga (Miliar IDR)
                </span>
                <input
                  type="number"
                  min={0}
                  value={scrInterestDebt}
                  onChange={(e) => setScrInterestDebt(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold tabular-nums text-slate-900 dark:text-white"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Total Pendapatan Usaha (Miliar IDR)
                </span>
                <input
                  type="number"
                  min={1}
                  value={scrTotalRevenue}
                  onChange={(e) => setScrTotalRevenue(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold tabular-nums text-slate-900 dark:text-white"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Pendapatan Non-Halal / Bunga Giro (Miliar IDR)
                </span>
                <input
                  type="number"
                  min={0}
                  value={scrNonHalalRev}
                  onChange={(e) => setScrNonHalalRev(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold tabular-nums text-slate-900 dark:text-white"
                />
              </label>
            </div>
          </div>

          <aside className="xl:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div
              className={`rounded-xl border p-4 flex items-center gap-3 ${
                screeningResult.isCompliant
                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                  : 'border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
              }`}
            >
              {screeningResult.isCompliant ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              ) : (
                <ShieldAlert className="w-6 h-6 text-rose-600 shrink-0" />
              )}
              <div>
                <div className="text-sm font-bold">
                  {screeningResult.isCompliant ? t.screenPass : t.screenFail}
                </div>
                <div className="text-[11px] opacity-85">
                  Standar Daftar Efek Syariah (DES / ISSI OJK)
                </div>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">Rasio Utang Bunga / Total Aset</span>
                  <span
                    className={`font-bold tabular-nums ${
                      screeningResult.passDebt
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {screeningResult.debtRatio.toFixed(1)}% (maks 45%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full ${screeningResult.passDebt ? 'bg-emerald-600' : 'bg-rose-600'}`}
                    style={{ width: `${Math.min(100, (screeningResult.debtRatio / 60) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">Rasio Pendapatan Non-Halal</span>
                  <span
                    className={`font-bold tabular-nums ${
                      screeningResult.passNonHalal
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {screeningResult.nonHalalRatio.toFixed(2)}% (maks 10%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full ${screeningResult.passNonHalal ? 'bg-emerald-600' : 'bg-rose-600'}`}
                    style={{ width: `${Math.min(100, (screeningResult.nonHalalRatio / 15) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 space-y-1">
                <div className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                  Estimasi Pembersihan (Tathir) atas Dividen Tahun ke-1
                </div>
                <div className="text-base font-bold tabular-nums text-amber-900 dark:text-amber-200">
                  {fmtIdr(screeningResult.cleansingFromYear1)}
                </div>
                <p className="text-[11px] text-amber-800/90 dark:text-amber-200/80 leading-relaxed">
                  Disalurkan ke fasilitas umum terpisah (jembatan, sanitasi, jalan desa) — tidak boleh digabungkan sebagai dana konsumsi atau zakat pribadi.
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* VIEW 4: MAUQUF 'ALAIH IMPACT ALLOCATION */}
      {viewTab === 'impact' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {t.impactTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.impactSub}</p>
            </div>

            <div className="space-y-4">
              {impactBreakdown.items.map((item) => (
                <div key={item.key} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {item.label}{' '}
                      <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400">
                        ({item.sdg})
                      </span>
                    </span>
                    <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                      {item.weight}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={item.weight}
                    onChange={(e) =>
                      setAlloc((prev) => ({
                        ...prev,
                        [item.key]: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="xl:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {impactBreakdown.items.map((item) => {
              const estUnits = item.idr / item.unitCost;
              return (
                <div
                  key={item.key}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
                      {item.sdg}
                    </span>
                    <Landmark className="w-4 h-4 text-slate-400" />
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                    {item.label}
                  </div>
                  <div className="text-lg font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                    {fmtIdr(item.idr)}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    Setara ±{' '}
                    <strong className="text-slate-800 dark:text-slate-200">
                      {estUnits < 1 ? estUnits.toFixed(1) : Math.floor(estUnits)}
                    </strong>{' '}
                    {item.unitLabel}
                  </div>
                </div>
              );
            })}

            <div className="sm:col-span-2 flex flex-wrap gap-2">
              <button
                onClick={() => onNavigateTab('sdgs')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
              >
                <span>Buka Modul SDGs & Dampak</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigateTab('campaigns')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold cursor-pointer"
              >
                <span>Lihat Program Kampanye Aktif</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
