import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import {
  ArrowUpRight,
  Download,
  Printer,
  RotateCcw,
  Search,
  HeartHandshake,
  ChevronRight,
  Check,
  Target,
  BarChart3,
  Calculator,
  FileSpreadsheet,
  LayoutGrid,
} from 'lucide-react';
import {
  BlockchainTransaction,
  DonationCampaign,
  InventoryItem,
  Language,
  MustahikRecord,
} from '../types';
import {
  MaqashidPillar,
  SDGS_GOALS,
  SDGS_PILLAR_META,
  SdgGoal,
  SdgPillar,
  computeSdgFinancials,
  getCampaignSdgs,
  inferTxSdgs,
} from '../data/sdgsData';

interface SdgsAlignmentHubProps {
  transactions: BlockchainTransaction[];
  campaigns: DonationCampaign[];
  inventory: InventoryItem[];
  mustahikList: MustahikRecord[];
  currentLang: Language;
  onNavigateTab: (tab: string) => void;
  onPayForSdg: (amount: number, akad: string) => void;
  onSelectCampaignForDonation: (campaign: DonationCampaign) => void;
}

type SdgViewTab = 'grid' | 'matrix' | 'simulator' | 'report';

const COPY = {
  id: {
    eyebrow: 'Tujuan Pembangunan Berkelanjutan 2030 · Maqashid Syariah · Ilmu \'Umran',
    title: 'Keselarasan SDGs & Dampak ZISWAF',
    subtitle:
      'Menghubungkan 17 Tujuan Pembangunan Berkelanjutan PBB secara langsung dengan kaidah Kitab Al-Muqaddimah Ibnu Khaldun, strategi perniagaan Abdurrahman bin Auf, serta aliran dana smart contract yang dapat diaudit publik.',
    primaryAction: 'Salurkan Dana ke Tujuan SDGs',
    secondaryAction: 'Lihat Laporan & Ekspor',
    kpiDisbursed: 'Total Dana Tersalurkan',
    kpiDisbursedSub: 'Terpetakan otomatis ke tujuan SDGs',
    kpiCampaigns: 'Target Program SDGs',
    kpiCampaignsSub: 'Dana kampanye terkumpul dari target',
    kpiCoverage: 'Cakupan Tujuan Aktif',
    kpiCoverageSub: 'Dari 17 tujuan SDGs PBB',
    kpiBeneficiaries: 'Penerima Manfaat Terdata',
    kpiBeneficiariesSub: 'Mustahik & kelompok binaan',
    tabGrid: '17 Tujuan SDGs',
    tabMatrix: 'Matriks Maqashid & Grafik',
    tabSimulator: 'Simulasi Dampak Donasi',
    tabReport: 'Laporan & Ekspor CSV',
    allPillars: 'Semua Pilar',
    allMaqashid: 'Semua Maqashid',
    searchPlaceholder: 'Cari tujuan, nomor SDG, target, atau asnaf...',
    resetFilter: 'Reset Filter',
    noResultsTitle: 'Tidak ada tujuan SDGs yang cocok',
    noResultsDesc: 'Ubah kata kunci pencarian atau pilih ulang pilar dan Maqashid Syariah.',
    disbursedLabel: 'Dana On-Chain',
    campaignLabel: 'Kampanye Aktif',
    beneficiariesLabel: 'Mustahik',
    khaldunSection: 'Korelasi Al-Muqaddimah Ibnu Khaldun',
    aufSection: 'Langkah Strategis Abdurrahman bin Auf',
    targetsSection: 'Indikator Target PBB 2030',
    linkedTxTitle: 'Transaksi ZISWAF Terkait',
    linkedCmpTitle: 'Program Kampanye Terkait',
    noTxYet: 'Belum ada transaksi langsung di tujuan ini. Anda dapat memulai kontribusi pertama.',
    openModule: 'Buka Modul Terkait',
    donateToGoal: 'Tunaikan untuk Tujuan Ini',
    donateCampaign: 'Dukung Program',
    simTitle: 'Simulasi Dampak ZISWAF per Tujuan SDGs',
    simDesc:
      'Pilih tujuan SDGs dan masukkan nominal kontribusi untuk memperkirakan dampak nyata berdasarkan biaya satuan inventaris aktual di platform.',
    simSelectGoal: 'Tujuan SDGs Sasaran',
    simAmount: 'Nominal Kontribusi (IDR)',
    simAkad: 'Akad Penyaluran',
    simProjectedOutput: 'Estimasi Dampak Nyata',
    simCta: 'Lanjutkan ke Pembayaran Zakat / Infaq',
    chartTitle: 'Distribusi Dana On-Chain & Kampanye per Pilar SDGs',
    chartSub: 'Dihitung langsung dari catatan transaksi smart contract dan program aktif platform.',
    matrixTitle: 'Pemetaan 5 Pilar Maqashid Syariah terhadap SDGs & Asnaf',
    reportTitle: 'Rekapitulasi Transparansi Transaksi Berbasis SDGs',
    exportCsv: 'Unduh CSV',
    printPdf: 'Cetak / PDF',
    colDate: 'Waktu',
    colDonor: 'Muzakki / Donatur',
    colRecipient: 'Penerima / Lokasi',
    colAsnaf: 'Asnaf',
    colSdgs: 'Tag SDGs',
    colAmount: 'Nominal (IDR)',
  },
  en: {
    eyebrow: '2030 Sustainable Development Goals · Maqashid Sharia · Ilmu \'Umran',
    title: 'SDGs Alignment & ZISWAF Impact',
    subtitle:
      'Connecting all 17 UN Sustainable Development Goals directly with Ibn Khaldun\'s Al-Muqaddimah, Abdurrahman bin Auf\'s trade ethics, and auditable smart contract fund flows.',
    primaryAction: 'Contribute to an SDG Goal',
    secondaryAction: 'View Report & Export',
    kpiDisbursed: 'Total Disbursed On-Chain',
    kpiDisbursedSub: 'Automatically mapped to SDG goals',
    kpiCampaigns: 'Active SDG Campaign Funds',
    kpiCampaignsSub: 'Collected against active targets',
    kpiCoverage: 'Active Goal Coverage',
    kpiCoverageSub: 'Out of 17 UN SDG goals',
    kpiBeneficiaries: 'Registered Beneficiaries',
    kpiBeneficiariesSub: 'Verified mustahik & households',
    tabGrid: '17 SDG Goals',
    tabMatrix: 'Maqashid Matrix & Chart',
    tabSimulator: 'Impact Simulator',
    tabReport: 'Report & CSV Export',
    allPillars: 'All Pillars',
    allMaqashid: 'All Maqashid',
    searchPlaceholder: 'Search goal, SDG number, target, or asnaf...',
    resetFilter: 'Reset Filters',
    noResultsTitle: 'No matching SDG goals',
    noResultsDesc: 'Try adjusting your search query or selecting another pillar.',
    disbursedLabel: 'On-Chain Funds',
    campaignLabel: 'Campaigns',
    beneficiariesLabel: 'Beneficiaries',
    khaldunSection: 'Ibn Khaldun Al-Muqaddimah Correlation',
    aufSection: 'Abdurrahman bin Auf Action Principle',
    targetsSection: 'UN 2030 Target Indicators',
    linkedTxTitle: 'Linked On-Chain Transactions',
    linkedCmpTitle: 'Linked Active Campaigns',
    noTxYet: 'No direct transactions linked yet. You can initiate the first contribution.',
    openModule: 'Open Related Module',
    donateToGoal: 'Contribute to This Goal',
    donateCampaign: 'Support Campaign',
    simTitle: 'ZISWAF Impact Simulator by SDG Goal',
    simDesc:
      'Select a target SDG and enter a contribution amount to estimate real-world outputs grounded in current warehouse unit costs.',
    simSelectGoal: 'Target SDG Goal',
    simAmount: 'Contribution Amount (IDR)',
    simAkad: 'Sharia Contract (Akad)',
    simProjectedOutput: 'Estimated Real Output',
    simCta: 'Proceed to Payment',
    chartTitle: 'On-Chain & Campaign Fund Distribution by SDG Pillar',
    chartSub: 'Computed live from platform smart contract transactions and active campaigns.',
    matrixTitle: 'Maqashid Sharia Cross-Mapping to SDGs & Asnaf',
    reportTitle: 'SDG-Tagged Transaction Transparency Ledger',
    exportCsv: 'Download CSV',
    printPdf: 'Print / PDF',
    colDate: 'Timestamp',
    colDonor: 'Donor',
    colRecipient: 'Recipient / Location',
    colAsnaf: 'Asnaf',
    colSdgs: 'SDG Tags',
    colAmount: 'Amount (IDR)',
  },
  ar: {
    eyebrow: 'أهداف التنمية المستدامة 2030 · مقاصد الشريعة · علم العمران',
    title: 'مواءمة أهداف التنمية المستدامة وأثر الزكاة',
    subtitle:
      'ربط أهداف التنمية المستدامة السبعة عشر مباشرة بمبادئ مقدمة ابن خلدون وأخلاقيات تجارة عبد الرحمن بن عوف وتدفقات العقود الذكية الموثقة.',
    primaryAction: 'ساهم في أهداف التنمية',
    secondaryAction: 'التقرير والتصدير',
    kpiDisbursed: 'إجمالي المنصرف على السلسلة',
    kpiDisbursedSub: 'مصنفة تلقائياً لأهداف التنمية',
    kpiCampaigns: 'تمويل الحملات النشطة',
    kpiCampaignsSub: 'المجموع مقابل الأهداف',
    kpiCoverage: 'الأهداف النشطة',
    kpiCoverageSub: 'من أصل 17 هدفاً أممياً',
    kpiBeneficiaries: 'المستفيدون المسجلون',
    kpiBeneficiariesSub: 'الأسر والمستحقون المعتمدون',
    tabGrid: 'الأهداف الـ 17',
    tabMatrix: 'مصفوفة المقاصد والرسم البياني',
    tabSimulator: 'محاكي الأثر',
    tabReport: 'التقرير وتصدير CSV',
    allPillars: 'جميع الركائز',
    allMaqashid: 'جميع المقاصد',
    searchPlaceholder: 'ابحث عن الهدف أو الرقم أو الصنف...',
    resetFilter: 'إعادة الضبط',
    noResultsTitle: 'لا توجد أهداف مطابقة',
    noResultsDesc: 'يرجى تغيير كلمات البحث أو المرشحات.',
    disbursedLabel: 'الأموال الموثقة',
    campaignLabel: 'الحملات',
    beneficiariesLabel: 'المستفيدون',
    khaldunSection: 'الارتباط بمقدمة ابن خلدون',
    aufSection: 'منهج عبد الرحمن بن عوف العملي',
    targetsSection: 'مؤشرات 2030 الأممية',
    linkedTxTitle: 'المعاملات المرتبطة',
    linkedCmpTitle: 'الحملات النشطة المرتبطة',
    noTxYet: 'لا توجد معاملات مباشرة بعد. يمكنك المبادرة بأول مساهمة.',
    openModule: 'فتح الوحدة المرتبطة',
    donateToGoal: 'المساهمة في هذا الهدف',
    donateCampaign: 'دعم الحملة',
    simTitle: 'محاكي أثر الزكاة حسب الهدف',
    simDesc: 'اختر الهدف وأدخل مبلغ المساهمة لتقدير الأثر الحقيقي وفق تكلفة الوحدة الفعلية.',
    simSelectGoal: 'الهدف المستهدف',
    simAmount: 'مبلغ المساهمة (IDR)',
    simAkad: 'نوع العقد الشرعي',
    simProjectedOutput: 'الأثر المتوقع',
    simCta: 'المتابعة للدفع',
    chartTitle: 'توزيع التمويل حسب ركائز التنمية المستدامة',
    chartSub: 'محسوب مباشرة من المعاملات والحملات النشطة.',
    matrixTitle: 'مصفوفة ربط مقاصد الشريعة بأهداف التنمية والأصناف',
    reportTitle: 'سجل شفافية المعاملات المرتبطة بأهداف التنمية',
    exportCsv: 'تحميل CSV',
    printPdf: 'طباعة / PDF',
    colDate: 'التاريخ',
    colDonor: 'المزكي',
    colRecipient: 'المستفيد / الموقع',
    colAsnaf: 'الصنف',
    colSdgs: 'الأهداف',
    colAmount: 'المبلغ (IDR)',
  },
};

const MAQASHID_INFO: Array<{
  pillar: MaqashidPillar;
  arabic: string;
  meaning: string;
  khaldunNote: string;
}> = [
  {
    pillar: 'Hifzh ad-Din',
    arabic: 'حفظ الدين',
    meaning: 'Penjagaan Nilai, Amanah & Keadilan',
    khaldunNote: 'Moralitas pasar, kejujuran akad, dan lembaga transparan bebas kezaliman.',
  },
  {
    pillar: 'Hifzh an-Nafs',
    arabic: 'حفظ النفس',
    meaning: 'Penjagaan Jiwa, Pangan & Kesehatan',
    khaldunNote: 'Kebutuhan asasi (Dharuriyyat): pangan mandiri, air bersih, dan udara sehat.',
  },
  {
    pillar: 'Hifzh al-Aql',
    arabic: 'حفظ العقل',
    meaning: 'Penjagaan Ilmu & Keahlian Vokasi',
    khaldunNote: 'Spesialisasi ilmu dan keterampilan kerja (Sana\'i) yang melipatgandakan nilai.',
  },
  {
    pillar: 'Hifzh an-Nasl',
    arabic: 'حفظ النسل',
    meaning: 'Penjagaan Generasi & Ekologi Lestari',
    khaldunNote: 'Keberlanjutan lahan, gizi keluarga, dan pencegahan pemborosan (anti-rafahiyah).',
  },
  {
    pillar: 'Hifzh al-Mal',
    arabic: 'حفظ المال',
    meaning: 'Penjagaan Harta Produktif & Anti-Riba',
    khaldunNote: 'Perlindungan hak milik, perputaran cepat uang halal, dan distribusi zakat adil.',
  },
];

function formatIdrShort(amount: number): string {
  if (amount >= 1_000_000_000) return `Rp ${(amount / 1_000_000_000).toFixed(2)} M`;
  if (amount >= 1_000_000) return `Rp ${(amount / 1_000_000).toFixed(1)} Jt`;
  if (amount >= 1_000) return `Rp ${(amount / 1_000).toFixed(0)} Rb`;
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

function getGoalTitle(goal: SdgGoal, lang: Language): string {
  if (lang === 'en') return goal.titleEn;
  if (lang === 'ar') return goal.titleAr;
  return goal.titleId;
}

export const SdgsAlignmentHub: React.FC<SdgsAlignmentHubProps> = ({
  transactions,
  campaigns,
  inventory,
  mustahikList,
  currentLang,
  onNavigateTab,
  onPayForSdg,
  onSelectCampaignForDonation,
}) => {
  const c = COPY[currentLang];
  const [viewTab, setViewTab] = useState<SdgViewTab>('grid');
  const [selectedPillar, setSelectedPillar] = useState<SdgPillar | 'ALL'>('ALL');
  const [selectedMaqashid, setSelectedMaqashid] = useState<MaqashidPillar | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedGoalNum, setSelectedGoalNum] = useState<number>(1);

  // Simulator state
  const [simGoalNum, setSimGoalNum] = useState<number>(1);
  const [simAmount, setSimAmount] = useState<number>(3500000);

  const chartRef = useRef<SVGSVGElement | null>(null);
  const chartContainerRef = useRef<HTMLDivElement | null>(null);

  const financials = useMemo(
    () => computeSdgFinancials(transactions, campaigns, mustahikList),
    [transactions, campaigns, mustahikList]
  );

  // Platform-wide KPIs
  const totalTxDisbursed = useMemo(
    () => transactions.reduce((sum, tx) => sum + tx.amountIdr, 0),
    [transactions]
  );
  const totalCampaignCollected = useMemo(
    () => campaigns.reduce((sum, cmp) => sum + cmp.collectedAmountIdr, 0),
    [campaigns]
  );
  const totalCampaignTarget = useMemo(
    () => campaigns.reduce((sum, cmp) => sum + cmp.targetAmountIdr, 0),
    [campaigns]
  );
  const campaignPct =
    totalCampaignTarget > 0 ? Math.round((totalCampaignCollected / totalCampaignTarget) * 100) : 0;

  const activeGoalsCount = useMemo(() => {
    let count = 0;
    for (let i = 1; i <= 17; i++) {
      if (
        financials[i].txCount > 0 ||
        financials[i].campaignCount > 0 ||
        financials[i].mustahikCount > 0
      ) {
        count += 1;
      }
    }
    return count;
  }, [financials]);

  const totalCampaignBeneficiaries = useMemo(
    () => campaigns.reduce((sum, cmp) => sum + cmp.beneficiariesCount, 0) + mustahikList.length,
    [campaigns, mustahikList]
  );

  // Filtered SDGs
  const filteredGoals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SDGS_GOALS.filter((g) => {
      if (selectedPillar !== 'ALL' && g.pillar !== selectedPillar) return false;
      if (selectedMaqashid !== 'ALL' && !g.maqashid.includes(selectedMaqashid)) return false;
      if (q) {
        const haystack = [
          g.code,
          String(g.number),
          g.titleId,
          g.titleEn,
          g.titleAr,
          g.khaldunPrincipleTitle,
          g.pillar,
          ...g.asnafTargets,
          ...g.keyTargets,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [selectedPillar, selectedMaqashid, searchQuery]);

  const activeGoal = useMemo(
    () => SDGS_GOALS.find((g) => g.number === selectedGoalNum) || SDGS_GOALS[0],
    [selectedGoalNum]
  );
  const activeGoalStats = financials[activeGoal.number];

  // Pillar distribution totals for D3 chart
  const pillarTotals = useMemo(() => {
    const pillars: SdgPillar[] = ['Sosial', 'Ekonomi', 'Lingkungan', 'Hukum & Kemitraan'];
    return pillars.map((pillar) => {
      const goalsInPillar = SDGS_PILLAR_META[pillar].goals;
      // Avoid double-counting within the same pillar
      const txIds = new Set<string>();
      const cmpIds = new Set<string>();
      let txSum = 0;
      let cmpSum = 0;
      goalsInPillar.forEach((num) => {
        financials[num].linkedTxs.forEach((tx) => {
          if (!txIds.has(tx.id)) {
            txIds.add(tx.id);
            txSum += tx.amountIdr;
          }
        });
        financials[num].linkedCampaigns.forEach((cmp) => {
          if (!cmpIds.has(cmp.id)) {
            cmpIds.add(cmp.id);
            cmpSum += cmp.collectedAmountIdr;
          }
        });
      });
      return {
        pillar,
        color: SDGS_PILLAR_META[pillar].color,
        txSum,
        cmpSum,
        total: txSum + cmpSum,
        goalsCount: goalsInPillar.length,
      };
    });
  }, [financials]);

  // Draw D3 horizontal stacked bar chart in Matrix tab
  useEffect(() => {
    if (viewTab !== 'matrix' || !chartRef.current || !chartContainerRef.current) return;

    const containerWidth = Math.max(320, chartContainerRef.current.clientWidth || 640);
    const margin = { top: 20, right: 24, bottom: 32, left: 138 };
    const width = containerWidth - margin.left - margin.right;
    const rowHeight = 52;
    const height = pillarTotals.length * rowHeight;

    const svg = d3.select(chartRef.current);
    svg.selectAll('*').remove();
    svg
      .attr('viewBox', `0 0 ${containerWidth} ${height + margin.top + margin.bottom}`)
      .attr('width', '100%')
      .attr('height', height + margin.top + margin.bottom);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const maxTotal = Math.max(...pillarTotals.map((d) => d.total), 10_000_000);
    const x = d3.scaleLinear().domain([0, maxTotal * 1.18]).range([0, width]);
    const y = d3
      .scaleBand()
      .domain(pillarTotals.map((d) => d.pillar))
      .range([0, height])
      .padding(0.36);

    const isDark = document.documentElement.classList.contains('dark');
    const axisText = isDark ? '#cbd5e1' : '#334155';
    const gridColor = isDark ? '#1e293b' : '#e2e8f0';
    const mutedText = isDark ? '#94a3b8' : '#64748b';

    // Subtle vertical grid lines
    const ticks = x.ticks(4);
    g.selectAll('.grid-line')
      .data(ticks)
      .enter()
      .append('line')
      .attr('x1', (d) => x(d))
      .attr('x2', (d) => x(d))
      .attr('y1', 0)
      .attr('y2', height)
      .attr('stroke', gridColor)
      .attr('stroke-dasharray', '3,3');

    // Bottom axis labels
    g.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(
        d3
          .axisBottom(x)
          .ticks(4)
          .tickFormat((d) => formatIdrShort(Number(d)))
      )
      .call((axis) => axis.select('.domain').attr('stroke', gridColor))
      .call((axis) => axis.selectAll('line').remove())
      .call((axis) =>
        axis
          .selectAll('text')
          .attr('fill', mutedText)
          .attr('font-size', '11px')
          .attr('font-family', 'JetBrains Mono, monospace')
      );

    // Pillar labels on left
    g.append('g')
      .call(d3.axisLeft(y).tickSize(0))
      .call((axis) => axis.select('.domain').remove())
      .call((axis) =>
        axis
          .selectAll('text')
          .attr('fill', axisText)
          .attr('font-size', '12px')
          .attr('font-weight', '600')
          .attr('dx', '-10')
      );

    // Stacked bars: campaign collected + on-chain tx
    pillarTotals.forEach((d) => {
      const yPos = y(d.pillar) || 0;
      const bw = y.bandwidth();

      // Campaign collected bar
      g.append('rect')
        .attr('x', 0)
        .attr('y', yPos)
        .attr('width', Math.max(0, x(d.cmpSum)))
        .attr('height', bw)
        .attr('rx', 4)
        .attr('fill', d.color)
        .attr('opacity', 0.85);

      // On-chain tx bar appended
      if (d.txSum > 0) {
        g.append('rect')
          .attr('x', x(d.cmpSum) + (d.cmpSum > 0 ? 2 : 0))
          .attr('y', yPos)
          .attr('width', Math.max(3, x(d.txSum)))
          .attr('height', bw)
          .attr('rx', 4)
          .attr('fill', '#0f766e');
      }

      // Value label
      g.append('text')
        .attr('x', x(d.total) + 8)
        .attr('y', yPos + bw / 2 + 4)
        .attr('fill', axisText)
        .attr('font-size', '11px')
        .attr('font-weight', '600')
        .attr('font-family', 'JetBrains Mono, monospace')
        .text(formatIdrShort(d.total));
    });
  }, [viewTab, pillarTotals]);

  // Simulator computed output
  const simGoal = useMemo(
    () => SDGS_GOALS.find((g) => g.number === simGoalNum) || SDGS_GOALS[0],
    [simGoalNum]
  );
  const simUnits = Math.max(0, Math.floor(simAmount / Math.max(1, simGoal.unitCostIdr)));
  const simRemainder = simAmount - simUnits * simGoal.unitCostIdr;
  const matchingInventory = useMemo(
    () => inventory.filter((item) => simGoal.inventoryCategories.includes(item.category)),
    [inventory, simGoal]
  );

  // CSV Export handler
  const handleExportCsv = () => {
    const headers = [
      'TxID',
      'BlockNumber',
      'Timestamp',
      'Donor',
      'Recipient',
      'Location',
      'Asnaf',
      'SDGs',
      'Pillars',
      'AmountIDR',
      'Akad',
    ];
    const rows = transactions.map((tx) => {
      const sdgNums = inferTxSdgs(tx);
      const sdgCodes = sdgNums.map((n) => `SDG ${n}`).join('; ');
      const pillars = Array.from(
        new Set(sdgNums.map((n) => SDGS_GOALS.find((g) => g.number === n)?.pillar).filter(Boolean))
      ).join('; ');
      return [
        tx.id,
        tx.blockNumber,
        `"${tx.timestamp}"`,
        `"${tx.donorName}"`,
        `"${tx.recipientName}"`,
        `"${tx.distributionLocation}"`,
        tx.asnafCategory,
        `"${sdgCodes}"`,
        `"${pillars}"`,
        tx.amountIdr,
        `"${tx.akad}"`,
      ];
    });
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Laporan_Dampak_SDGs_Muqaddimah_Hub.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const resetFilters = () => {
    setSelectedPillar('ALL');
    setSelectedMaqashid('ALL');
    setSearchQuery('');
  };

  return (
    <div className="space-y-8 py-6">
      {/* Hero Header: Flat editorial surface matching single-elevation system */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {c.eyebrow}
            </p>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight [text-wrap:balance]">
              {c.title}
            </h1>
            <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {c.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => {
                setSimGoalNum(activeGoal.number);
                setViewTab('simulator');
              }}
              className="px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <HeartHandshake className="w-4 h-4 shrink-0" />
              <span>{c.primaryAction}</span>
            </button>
            <button
              onClick={() => setViewTab('report')}
              className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              {c.secondaryAction}
            </button>
          </div>
        </div>

        {/* 17-color UN SDG hairline spectrum strip */}
        <div
          className="mt-6 grid grid-cols-17 h-1.5 rounded-full overflow-hidden gap-0.5"
          aria-hidden="true"
        >
          {SDGS_GOALS.map((g) => (
            <button
              key={g.number}
              type="button"
              onClick={() => {
                setSelectedGoalNum(g.number);
                setViewTab('grid');
              }}
              className="h-full transition-opacity hover:opacity-100 opacity-90 cursor-pointer"
              style={{ backgroundColor: g.color }}
              title={`${g.code}: ${getGoalTitle(g, currentLang)}`}
            />
          ))}
        </div>
      </section>

      {/* Full-width 4-column Live KPI Strip (single elevation, tabular numerals) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{c.kpiDisbursed}</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
            {formatIdrShort(totalTxDisbursed)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {transactions.length} transaksi on-chain · {c.kpiDisbursedSub}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{c.kpiCampaigns}</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
            {formatIdrShort(totalCampaignCollected)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {campaignPct}% dari {formatIdrShort(totalCampaignTarget)} · {campaigns.length} program
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{c.kpiCoverage}</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
            {activeGoalsCount} / 17
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {c.kpiCoverageSub} · 4 pilar utama
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{c.kpiBeneficiaries}</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
            {totalCampaignBeneficiaries.toLocaleString('id-ID')}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {mustahikList.length} verifikasi Had Kifayah · {c.kpiBeneficiariesSub}
          </p>
        </div>
      </section>

      {/* Interactive View Switcher (Segmented Controls) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 overflow-x-auto max-w-full">
          {(
            [
              { id: 'grid', label: c.tabGrid, icon: LayoutGrid },
              { id: 'matrix', label: c.tabMatrix, icon: BarChart3 },
              { id: 'simulator', label: c.tabSimulator, icon: Calculator },
              { id: 'report', label: c.tabReport, icon: FileSpreadsheet },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = viewTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setViewTab(tab.id)}
                className={`px-3 py-2 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
          Terintegrasi langsung dengan ledger · {SDGS_GOALS.length} indikator PBB 2030
        </p>
      </div>

      {/* ======================================================= */}
      {/* TAB 1: 17 GOALS GRID + LIVE INTERACTIVE DOSSIER PANEL   */}
      {/* ======================================================= */}
      {viewTab === 'grid' && (
        <div className="space-y-6">
          {/* Filter Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setSelectedPillar('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  selectedPillar === 'ALL'
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {c.allPillars}
              </button>
              {(Object.keys(SDGS_PILLAR_META) as SdgPillar[]).map((pillar) => {
                const active = selectedPillar === pillar;
                return (
                  <button
                    key={pillar}
                    onClick={() => setSelectedPillar(pillar)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {pillar}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedMaqashid}
                onChange={(e) => setSelectedMaqashid(e.target.value as MaqashidPillar | 'ALL')}
                aria-label="Filter Maqashid Syariah"
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                <option value="ALL">{c.allMaqashid}</option>
                {MAQASHID_INFO.map((m) => (
                  <option key={m.pillar} value={m.pillar}>
                    {m.pillar} — {m.meaning}
                  </option>
                ))}
              </select>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={c.searchPlaceholder}
                  className="pl-8 pr-3 py-1.5 w-60 max-w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>
          </div>

          {/* Main 2-column split: 17 Goal Tiles + Detail Dossier */}
          {filteredGoals.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center space-y-3">
              <Target className="w-8 h-8 text-slate-400 mx-auto" />
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                {c.noResultsTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{c.noResultsDesc}</p>
              <button
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{c.resetFilter}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Left: 17 SDG Tiles */}
              <div className="xl:col-span-7 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-3 gap-3">
                {filteredGoals.map((goal) => {
                  const stats = financials[goal.number];
                  const isSelected = activeGoal.number === goal.number;
                  const hasFunding = stats.txAmountIdr > 0 || stats.campaignCollectedIdr > 0;
                  return (
                    <button
                      key={goal.number}
                      type="button"
                      onClick={() => setSelectedGoalNum(goal.number)}
                      className={`text-left rounded-xl border p-4 transition-all cursor-pointer flex flex-col justify-between min-h-[146px] bg-white dark:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                        isSelected
                          ? 'border-slate-900 dark:border-white shadow-md'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-white font-bold font-mono tabular-nums text-sm shrink-0"
                            style={{ backgroundColor: goal.color }}
                          >
                            {goal.number}
                          </span>
                          {isSelected && (
                            <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                          )}
                        </div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug line-clamp-2">
                          {getGoalTitle(goal, currentLang)}
                        </h3>
                      </div>

                      <div className="pt-3 mt-3 border-t border-slate-100 dark:border-slate-800 space-y-1">
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {goal.pillar} · {goal.maqashid[0]}
                        </p>
                        <p className="text-xs font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                          {hasFunding
                            ? formatIdrShort(stats.txAmountIdr + stats.campaignCollectedIdr)
                            : 'Rp 0'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right: Sticky SDG Dossier Inspector */}
              <aside className="xl:col-span-5 xl:sticky xl:top-28 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                {/* Official SDG color header */}
                <div className="p-6 text-white" style={{ backgroundColor: activeGoal.color }}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-white/90">
                        {activeGoal.code} · {activeGoal.pillar}
                      </p>
                      <h2 className="text-xl sm:text-2xl font-bold leading-tight">
                        {getGoalTitle(activeGoal, currentLang)}
                      </h2>
                      <p className="text-xs text-white/90 font-serif">{activeGoal.titleAr}</p>
                    </div>
                    <span className="text-4xl font-bold font-mono tabular-nums leading-none text-white/95 shrink-0">
                      {String(activeGoal.number).padStart(2, '0')}
                    </span>
                  </div>
                  <p className="mt-3 text-xs sm:text-sm text-white/95 leading-relaxed">
                    {currentLang === 'en' ? activeGoal.unDescriptionEn : activeGoal.unDescriptionId}
                  </p>
                </div>

                <div className="p-6 space-y-5">
                  {/* Metrics row separated by hairlines */}
                  <div className="grid grid-cols-3 divide-x divide-slate-200 dark:divide-slate-800 border-b border-slate-200 dark:border-slate-800 pb-4">
                    <div className="pr-3">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {c.disbursedLabel}
                      </p>
                      <p className="mt-1 text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                        {formatIdrShort(activeGoalStats.txAmountIdr)}
                      </p>
                    </div>
                    <div className="px-3">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {c.campaignLabel}
                      </p>
                      <p className="mt-1 text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                        {activeGoalStats.campaignCount} program
                      </p>
                    </div>
                    <div className="pl-3">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {c.beneficiariesLabel}
                      </p>
                      <p className="mt-1 text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                        {activeGoalStats.mustahikCount} KK
                      </p>
                    </div>
                  </div>

                  {/* Maqashid & Asnaf unboxed metadata */}
                  <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    <p>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        Maqashid Syariah:{' '}
                      </span>
                      {activeGoal.maqashid.join(' · ')}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        Asnaf Sasaran:{' '}
                      </span>
                      {activeGoal.asnafTargets.join(' · ')}
                    </p>
                  </div>

                  {/* Ibn Khaldun Correlation */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                    <h4 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {c.khaldunSection}
                    </h4>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {activeGoal.khaldunPrincipleTitle}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {activeGoal.khaldunRelation}
                    </p>
                  </div>

                  {/* Abdurrahman bin Auf Action */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                    <h4 className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                      {c.aufSection}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {activeGoal.aufAction}
                    </p>
                  </div>

                  {/* UN Key Targets */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                      {c.targetsSection}
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                      {activeGoal.keyTargets.map((t) => (
                        <li key={t} className="flex items-start gap-2">
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Linked Campaigns */}
                  {activeGoalStats.linkedCampaigns.length > 0 && (
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                      <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                        {c.linkedCmpTitle}
                      </h4>
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {activeGoalStats.linkedCampaigns.map((cmp) => (
                          <div
                            key={cmp.id}
                            className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                                {cmp.title}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                                {formatIdrShort(cmp.collectedAmountIdr)} /{' '}
                                {formatIdrShort(cmp.targetAmountIdr)} · {cmp.beneficiariesCount} jiwa
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onSelectCampaignForDonation(cmp)}
                              className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {c.donateCampaign}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Linked On-Chain Transactions */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                    <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                      {c.linkedTxTitle}
                    </h4>
                    {activeGoalStats.linkedTxs.length === 0 ? (
                      <p className="text-xs text-slate-500 dark:text-slate-400">{c.noTxYet}</p>
                    ) : (
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {activeGoalStats.linkedTxs.slice(0, 3).map((tx) => (
                          <div
                            key={tx.id}
                            className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="min-w-0">
                              <p className="font-medium text-slate-900 dark:text-white truncate">
                                {tx.recipientName}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {tx.distributionLocation} · Blok #{tx.blockNumber}
                              </p>
                            </div>
                            <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white shrink-0">
                              {formatIdrShort(tx.amountIdr)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onPayForSdg(activeGoal.unitCostIdr, activeGoal.defaultAkad)}
                      className="flex-1 min-w-[160px] px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <HeartHandshake className="w-4 h-4 shrink-0" />
                      <span>{c.donateToGoal}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateTab(activeGoal.platformModuleTab)}
                      className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <span>{activeGoal.platformModuleLabel}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      )}

      {/* ======================================================= */}
      {/* TAB 2: MAQASHID MATRIX + D3.JS PILLAR DISTRIBUTION      */}
      {/* ======================================================= */}
      {viewTab === 'matrix' && (
        <div className="space-y-8">
          {/* D3 Chart Section */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">{c.chartTitle}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{c.chartSub}</p>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-rose-600 inline-block" />
                  Kampanye Terkumpul
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-teal-700 inline-block" />
                  Transaksi On-Chain Langsung
                </span>
              </div>
            </div>

            <div ref={chartContainerRef} className="w-full overflow-x-auto">
              <svg ref={chartRef} className="w-full block" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              {pillarTotals.map((p) => (
                <div key={p.pillar} className="space-y-1">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-sm inline-block shrink-0"
                      style={{ backgroundColor: p.color }}
                    />
                    <span>{p.pillar}</span>
                  </p>
                  <p className="text-sm font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                    {formatIdrShort(p.total)}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    {currentLang === 'en'
                      ? SDGS_PILLAR_META[p.pillar].descEn
                      : SDGS_PILLAR_META[p.pillar].descId}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Maqashid Cross-Mapping Table */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{c.matrixTitle}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Klik kode tujuan SDG di dalam tabel untuk langsung membuka detail analisisnya.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-3 pr-4 font-semibold">Pilar Maqashid</th>
                    <th className="py-3 px-4 font-semibold">Fokus Al-Muqaddimah</th>
                    <th className="py-3 px-4 font-semibold">Tujuan SDGs Terkait</th>
                    <th className="py-3 pl-4 font-semibold text-right">Dana On-Chain</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {MAQASHID_INFO.map((m) => {
                    const matchedGoals = SDGS_GOALS.filter((g) => g.maqashid.includes(m.pillar));
                    const txIds = new Set<string>();
                    let sumIdr = 0;
                    matchedGoals.forEach((g) => {
                      financials[g.number].linkedTxs.forEach((tx) => {
                        if (!txIds.has(tx.id)) {
                          txIds.add(tx.id);
                          sumIdr += tx.amountIdr;
                        }
                      });
                    });
                    return (
                      <tr
                        key={m.pillar}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors align-top"
                      >
                        <td className="py-3.5 pr-4 whitespace-nowrap">
                          <p className="font-semibold text-slate-900 dark:text-white">{m.pillar}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-serif">
                            {m.arabic} · {m.meaning}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 max-w-sm leading-relaxed">
                          {m.khaldunNote}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1.5">
                            {matchedGoals.map((g) => (
                              <button
                                key={g.number}
                                type="button"
                                onClick={() => {
                                  setSelectedGoalNum(g.number);
                                  setViewTab('grid');
                                }}
                                className="px-2 py-1 rounded text-[11px] font-mono font-semibold text-white transition-opacity hover:opacity-85 cursor-pointer tabular-nums"
                                style={{ backgroundColor: g.color }}
                                title={getGoalTitle(g, currentLang)}
                              >
                                {g.number}
                              </button>
                            ))}
                          </div>
                        </td>
                        <td className="py-3.5 pl-4 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                          {formatIdrShort(sumIdr)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* ======================================================= */}
      {/* TAB 3: INTERACTIVE SDGs DONATION IMPACT SIMULATOR       */}
      {/* ======================================================= */}
      {viewTab === 'simulator' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {c.simTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {c.simDesc}
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="sdg-sim-goal"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {c.simSelectGoal}
                </label>
                <select
                  id="sdg-sim-goal"
                  value={simGoalNum}
                  onChange={(e) => setSimGoalNum(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  {SDGS_GOALS.map((g) => (
                    <option key={g.number} value={g.number}>
                      {g.code} — {getGoalTitle(g, currentLang)} ({g.pillar})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="sdg-sim-amount"
                    className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {c.simAmount}
                  </label>
                  <span className="text-sm font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                    Rp {simAmount.toLocaleString('id-ID')}
                  </span>
                </div>
                <input
                  id="sdg-sim-amount"
                  type="range"
                  min={250000}
                  max={50000000}
                  step={250000}
                  value={simAmount}
                  onChange={(e) => setSimAmount(Number(e.target.value))}
                  className="w-full accent-emerald-700 cursor-pointer"
                />
                <div className="mt-2 flex flex-wrap gap-2">
                  {[1_000_000, 3_500_000, 7_500_000, 15_000_000, 25_000_000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSimAmount(preset)}
                      className={`px-3 py-1 rounded-md text-xs font-mono tabular-nums transition-colors cursor-pointer ${
                        simAmount === preset
                          ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {formatIdrShort(preset)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                <p>
                  <span className="font-semibold text-slate-900 dark:text-white">{c.simAkad}:</span>{' '}
                  {simGoal.defaultAkad}
                </p>
                <p>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    Prinsip Khaldun:
                  </span>{' '}
                  {simGoal.khaldunPrincipleTitle}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Projected Output Summary */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="p-5 text-white flex items-center justify-between" style={{ backgroundColor: simGoal.color }}>
              <div>
                <p className="text-xs text-white/90">{c.simProjectedOutput}</p>
                <h3 className="text-lg font-bold">
                  {simGoal.code}: {getGoalTitle(simGoal, currentLang)}
                </h3>
              </div>
              <span className="text-3xl font-bold font-mono tabular-nums text-white/95">
                {String(simGoal.number).padStart(2, '0')}
              </span>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <p className="text-4xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {simUnits.toLocaleString('id-ID')}
                </p>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {simGoal.baseImpactUnitLabel}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 font-mono tabular-nums">
                  Biaya satuan: Rp {simGoal.unitCostIdr.toLocaleString('id-ID')}
                  {simRemainder > 0
                    ? ` · Sisa cadangan: Rp ${simRemainder.toLocaleString('id-ID')}`
                    : ''}
                </p>
              </div>

              {matchingInventory.length > 0 && (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    Referensi Logistik Gudang WMS Saat Ini
                  </p>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {matchingInventory.slice(0, 3).map((item) => (
                      <div key={item.id} className="py-2 first:pt-0 last:pb-0 flex justify-between gap-2 text-xs">
                        <span className="text-slate-700 dark:text-slate-300 truncate">
                          {item.name}
                        </span>
                        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                          {item.quantity} {item.unit}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => onPayForSdg(simAmount, simGoal.defaultAkad)}
                className="w-full px-4 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <HeartHandshake className="w-4 h-4" />
                <span>{c.simCta}</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ======================================================= */}
      {/* TAB 4: SDGs TRANSACTION REPORT & CSV/PRINT EXPORT       */}
      {/* ======================================================= */}
      {viewTab === 'report' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{c.reportTitle}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                {transactions.length} transaksi on-chain · Total{' '}
                {formatIdrShort(totalTxDisbursed)} · 0% biaya gas
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleExportCsv}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{c.exportCsv}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{c.printPdf}</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-3 pr-3 font-semibold whitespace-nowrap">{c.colDate}</th>
                  <th className="py-3 px-3 font-semibold">{c.colDonor}</th>
                  <th className="py-3 px-3 font-semibold">{c.colRecipient}</th>
                  <th className="py-3 px-3 font-semibold">{c.colAsnaf}</th>
                  <th className="py-3 px-3 font-semibold">{c.colSdgs}</th>
                  <th className="py-3 pl-3 font-semibold text-right whitespace-nowrap">
                    {c.colAmount}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {transactions.map((tx) => {
                  const nums = inferTxSdgs(tx);
                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="py-3 pr-3 font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {tx.timestamp}
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                        {tx.donorName}
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                        {tx.recipientName}
                        <span className="block text-[11px] text-slate-400">
                          {tx.distributionLocation} · {tx.akad}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {tx.asnafCategory}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex flex-wrap gap-1">
                          {nums.map((n) => {
                            const goal = SDGS_GOALS.find((g) => g.number === n);
                            if (!goal) return null;
                            return (
                              <button
                                key={n}
                                type="button"
                                onClick={() => {
                                  setSelectedGoalNum(n);
                                  setViewTab('grid');
                                }}
                                className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold text-white cursor-pointer tabular-nums hover:opacity-85"
                                style={{ backgroundColor: goal.color }}
                                title={`${goal.code}: ${getGoalTitle(goal, currentLang)}`}
                              >
                                {n}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                      <td className="py-3 pl-3 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                        Rp {tx.amountIdr.toLocaleString('id-ID')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
