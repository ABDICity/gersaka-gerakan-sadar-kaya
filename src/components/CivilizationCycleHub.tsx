import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Compass,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { Language } from '../types';

interface CivilizationCycleHubProps {
  currentLang: Language;
  isDarkMode: boolean;
  onNavigateTab: (tab: string) => void;
}

type CycleViewTab = 'curve' | 'regions' | 'diagnostic' | 'generations';

interface CyclePhase {
  id: number;
  startYear: number;
  endYear: number;
  arabic: string;
  color: string;
  tintLight: string;
  tintDark: string;
  title: Record<Language, string>;
  shortLabel: Record<Language, string>;
  stageTag: Record<Language, string>;
  summary: Record<Language, string>;
  signals: Record<Language, string[]>;
  warning: Record<Language, string>;
  policy: Record<Language, string>;
  targetTab: string;
  targetTabLabel: Record<Language, string>;
}

interface EconomicRegionProfile {
  id: string;
  name: string;
  archetype: string;
  yearPosition: number;
  phaseId: number;
  umranScore: number;
  ashabiyyahScore: number;
  taxBurden: number;
  rafahiyah: number;
  resilienceScore: number;
  strengths: string[];
  risks: string[];
  intervention: string;
  recommendedTab: string;
}

interface CycleDataPoint {
  year: number;
  umran: number;
  ashabiyyah: number;
  taxBurden: number;
  rafahiyah: number;
  productivity: number;
  umranWithTajdid: number;
  ashabiyyahWithTajdid: number;
}

const COPY = {
  id: {
    eyebrow: "Kitab Al-Muqaddimah · Teori 'Umran & Hukum 4 Generasi",
    title: 'Siklus Peradaban Ibnu Khaldun',
    subtitle:
      'Memetakan transisi fase pertumbuhan, puncak kemakmuran, hingga risiko penurunan suatu wilayah ekonomi beserta titik intervensi ZISWAF produktif dan etika pasar untuk memperpanjang daya tahan peradaban.',
    play: 'Putar Simulasi',
    pause: 'Jeda',
    reset: 'Ulang Tahun 0',
    tajdidOn: 'Intervensi Tajdid Aktif',
    tajdidOff: 'Simulasikan Intervensi Tajdid',
    kpiPhase: 'Fase Siklus Aktif',
    kpiUmran: "Indeks Kemakmuran ('Umran)",
    kpiAshabiyyah: "Solidaritas ('Ashabiyyah)",
    kpiRisk: 'Tekanan Pajak & Rafahiyah',
    tabCurve: 'Kurva Siklus 120 Tahun',
    tabRegions: 'Peta Wilayah Ekonomi',
    tabDiagnostic: 'Diagnosis Wilayah Anda',
    tabGenerations: 'Tabel 4 Generasi',
    yearLabel: 'Tahun Siklus',
    generationLabel: 'Generasi',
    legendUmran: "Kemakmuran ('Umran)",
    legendAshabiyyah: "Solidaritas ('Ashabiyyah)",
    legendTax: 'Beban Pajak & Birokrasi',
    legendRafahiyah: 'Konsumtif (Rafahiyah)',
    legendTajdid: "Jalur Tajdid ZISWAF ('Umran)",
    signalsHeading: 'Indikator Utama Fase',
    warningHeading: 'Peringatan Kritis Ibnu Khaldun',
    policyHeading: 'Kebijakan Penguatan Muqaddimah',
    regionMatrixTitle: 'Posisi Wilayah Ekonomi pada Kuadran Ashabiyyah × Kemakmuran',
    regionMatrixSub: 'Klik titik wilayah untuk membaca kekuatan, risiko penurunan, dan langkah intervensi strategis.',
    strengthsLabel: 'Kekuatan Struktural',
    risksLabel: 'Risiko Penurunan',
    interventionLabel: 'Rencana Intervensi',
    diagTitle: 'Simulasi Diagnosis Fase Wilayah / Ekosistem Usaha',
    diagDesc:
      'Sesuaikan enam indikator kunci di bawah ini untuk memetakan posisi wilayah atau ekosistem ekonomi Anda pada siklus Ibnu Khaldun serta rencana pembaruan (Tajdid).',
    diagResultPhase: 'Estimasi Posisi Siklus',
    diagResilience: 'Indeks Ketahanan Peradaban',
    diagDeclineRisk: 'Risiko Penurunan 20 Tahun',
    diagRoadmap: '3 Prioritas Pembaruan (Tajdid)',
    genTitle: 'Perbandingan 4 Generasi dalam Siklus Ekonomi Ibnu Khaldun',
    genSub: 'Setiap generasi rata-rata berlangsung ±30 tahun dan membawa perubahan tajam pada etos kerja serta kebijakan fiskal.',
    openModule: 'Buka Modul Terkait',
    sliderLabels: {
      ashabiyyah: "Solidaritas Sosial & ZISWAF ('Ashabiyyah)",
      justice: "Keadilan Pajak & Kepastian Hukum ('Adalah)",
      productivity: "Spesialisasi & Produktivitas Sektor Riil (Sana'i)",
      trust: 'Transparansi & Kejujuran Pasar (Amanah)',
      rafahiyah: 'Gaya Hidup Konsumtif & Mewah (Rafahiyah)',
      debtDependency: 'Ketergantungan Utang & Spekulasi Riba',
    },
    positiveNote: 'Faktor Penguat',
    riskNote: 'Faktor Pelemah',
  },
  en: {
    eyebrow: "Al-Muqaddimah · 'Umran Theory & The 4-Generation Law",
    title: "Ibn Khaldun's Cycle of Civilization",
    subtitle:
      'Map how economic regions transition through growth, peak prosperity, stagnation, and decline—and simulate how productive ZISWAF and fair market ethics bend the curve upward.',
    play: 'Run Simulation',
    pause: 'Pause',
    reset: 'Reset to Year 0',
    tajdidOn: 'Tajdid Intervention Active',
    tajdidOff: 'Simulate Tajdid Intervention',
    kpiPhase: 'Active Cycle Phase',
    kpiUmran: "Prosperity Index ('Umran)",
    kpiAshabiyyah: "Social Cohesion ('Ashabiyyah)",
    kpiRisk: 'Tax & Luxury Pressure',
    tabCurve: '120-Year Cycle Curve',
    tabRegions: 'Regional Matrix',
    tabDiagnostic: 'Regional Diagnostic',
    tabGenerations: '4-Generation Table',
    yearLabel: 'Cycle Year',
    generationLabel: 'Generation',
    legendUmran: "Prosperity ('Umran)",
    legendAshabiyyah: "Cohesion ('Ashabiyyah)",
    legendTax: 'Tax & Bureaucracy Burden',
    legendRafahiyah: 'Luxury Spending (Rafahiyah)',
    legendTajdid: 'Tajdid ZISWAF Recovery Path',
    signalsHeading: 'Core Phase Indicators',
    warningHeading: 'Ibn Khaldun Critical Warning',
    policyHeading: 'Muqaddimah Policy Response',
    regionMatrixTitle: 'Regional Profiles on the Ashabiyyah × Prosperity Quadrant',
    regionMatrixSub: 'Click any region bubble to inspect strengths, decline risks, and tailored interventions.',
    strengthsLabel: 'Structural Strengths',
    risksLabel: 'Decline Risks',
    interventionLabel: 'Intervention Playbook',
    diagTitle: 'Interactive Regional / Business Ecosystem Diagnostic',
    diagDesc:
      'Adjust six structural sliders to locate your city, district, or business network on Ibn Khaldun’s cycle and generate a renewal roadmap.',
    diagResultPhase: 'Estimated Cycle Phase',
    diagResilience: 'Civilization Resilience Score',
    diagDeclineRisk: '20-Year Decline Risk',
    diagRoadmap: '3 Renewal Priorities (Tajdid)',
    genTitle: 'Comparison of the 4 Khaldunian Economic Generations',
    genSub: 'Each generation spans roughly 30 years and shifts work ethic, fiscal fairness, and market vitality.',
    openModule: 'Open Related Module',
    sliderLabels: {
      ashabiyyah: "Social Cohesion & ZISWAF ('Ashabiyyah)",
      justice: "Tax Fairness & Rule of Law ('Adalah)",
      productivity: "Specialization & Real-Sector Output (Sana'i)",
      trust: 'Market Transparency & Honesty (Amanah)',
      rafahiyah: 'Excessive Luxury Consumption (Rafahiyah)',
      debtDependency: 'Debt & Speculative Riba Dependency',
    },
    positiveNote: 'Strengthening Factor',
    riskNote: 'Decline Risk Factor',
  },
  ar: {
    eyebrow: 'المقدمة · نظرية العمران وقانون الأجيال الأربعة',
    title: 'دورة الحضارة عند ابن خلدون',
    subtitle:
      'رسم تفاعلي لمراحل النمو والازدهار والركود والتراجع في الأقاليم الاقتصادية، مع محاكاة أثر الزكاة الإنتاجية وعدالة السوق في إطالة عمر الازدهار.',
    play: 'تشغيل المحاكاة',
    pause: 'إيقاف مؤقت',
    reset: 'إعادة للسنة 0',
    tajdidOn: 'تدخل التجديد نشط',
    tajdidOff: 'محاكاة تدخل التجديد',
    kpiPhase: 'المرحلة النشطة',
    kpiUmran: 'مؤشر العمران والرخاء',
    kpiAshabiyyah: 'قوة العصبية والتكافل',
    kpiRisk: 'ضغط الضرائب والترَف',
    tabCurve: 'منحنى الـ 120 عاماً',
    tabRegions: 'مصفوفة الأقاليم',
    tabDiagnostic: 'تشخيص إقليمك',
    tabGenerations: 'جدول الأجيال الأربعة',
    yearLabel: 'سنة الدورة',
    generationLabel: 'الجيل',
    legendUmran: 'الازدهار (العمران)',
    legendAshabiyyah: 'التماسك (العصبية)',
    legendTax: 'عبء الجباية والبيروقراطية',
    legendRafahiyah: 'الترف الاستهلاكي (الرفاهية)',
    legendTajdid: 'مسار التجديد والزكاة',
    signalsHeading: 'مؤشرات المرحلة الرئيسية',
    warningHeading: 'تحذير ابن خلدون الجوهري',
    policyHeading: 'السياسة الإصلاحية من المقدمة',
    regionMatrixTitle: 'موقع الأقاليم الاقتصادية في مصفوفة العصبية × الازدهار',
    regionMatrixSub: 'انقر على أي إقليم لعرض نقاط القوة ومخاطر التراجع وخطة التدخل.',
    strengthsLabel: 'نقاط القوة البنيوية',
    risksLabel: 'مخاطر التراجع',
    interventionLabel: 'خطة التدخل المقترحة',
    diagTitle: 'تشخيص تفاعلي لموقع الإقليم أو المنظومة الاقتصادية',
    diagDesc: 'اضبط المؤشرات الستة لتحديد المرحلة التي يمر بها إقليمك واستعراض أولويات التجديد.',
    diagResultPhase: 'المرحلة المقدرة',
    diagResilience: 'مؤشر مناعة الحضارة',
    diagDeclineRisk: 'خطر التراجع خلال 20 عاماً',
    diagRoadmap: '3 أولويات للتجديد',
    genTitle: 'مقارنة الأجيال الأربعة في الدورة الاقتصادية الخلدونية',
    genSub: 'يمتد كل جيل قرابة 30 عاماً مع تغير ملموس في أخلاقيات العمل والسياسة المالية.',
    openModule: 'فتح الوحدة المرتبطة',
    sliderLabels: {
      ashabiyyah: 'التكافل الاجتماعي والزكاة (العصبية)',
      justice: 'عدالة الجباية وسيادة القانون (العدالة)',
      productivity: 'التخصص والإنتاج الحقيقي (الصنائع)',
      trust: 'شفافية السوق والأمانة (الأمانة)',
      rafahiyah: 'الإنفاق الترفي (الرفاهية)',
      debtDependency: 'الاعتماد على الديون والربا',
    },
    positiveNote: 'عامل معزز',
    riskNote: 'عامل إضعاف',
  },
};

const CYCLE_PHASES: CyclePhase[] = [
  {
    id: 1,
    startYear: 0,
    endYear: 25,
    arabic: 'طور الظفر',
    color: '#0d9488',
    tintLight: 'rgba(13, 148, 136, 0.08)',
    tintDark: 'rgba(20, 184, 166, 0.12)',
    title: {
      id: 'Fase 1: Kemenangan & Fondasi Awal',
      en: 'Phase 1: Victory & Foundation',
      ar: 'الطور الأول: الظفر والتأسيس',
    },
    shortLabel: { id: 'Fondasi', en: 'Foundation', ar: 'التأسيس' },
    stageTag: { id: 'Pertumbuhan Awal', en: 'Early Growth', ar: 'نمو مبكر' },
    summary: {
      id: 'Solidaritas kelompok (Ashabiyyah) berada di titik tertinggi. Gaya hidup sederhana, pungutan fiskal rendah, dan etos kerja kolektif membuka ruang produktivitas baru.',
      en: 'Group solidarity (Ashabiyyah) peaks. Lean living, low taxes, and shared sacrifice unlock rapid foundational growth.',
      ar: 'تبلغ العصبية ذروتها مع بساطة العيش وانخفاض الجباية وروح البناء المشترك.',
    },
    signals: {
      id: ['Solidaritas gotong royong & kepercayaan sangat tinggi', 'Beban pungutan rendah sehingga insentif usaha optimal', 'Fokus pemenuhan kebutuhan pokok (Dharuriyyat)'],
      en: ['High social trust and communal risk-sharing', 'Light fiscal burden encouraging entrepreneurship', 'Focus on essential productive needs (Dharuriyyat)'],
      ar: ['ثقة اجتماعية عالية وتكافل قوي', 'جباية منخفضة تحفّز المبادرة والإنتاج', 'تركيز على الضروريات الأساسية'],
    },
    warning: {
      id: 'Jangan abaikan pelembagaan aturan main yang adil sejak dini agar momentum tidak pecah saat surplus mulai muncul.',
      en: 'Institutionalize fair market rules early before growing surpluses create internal rivalry.',
      ar: 'ينبغي ترسيخ قواعد العدل مبكراً قبل أن يثير الفائض تنافساً داخلياً.',
    },
    policy: {
      id: 'Bangun lumbung pangan komunitas, koperasi syirkah tanpa riba, dan standar kejujuran akad pasar.',
      en: 'Build community food reserves, interest-free cooperatives, and transparent market covenants.',
      ar: 'إنشاء مخازن غذاء مجتمعية وتعاونيات خالية من الربا وعقود شفافة.',
    },
    targetTab: 'baldatun-district',
    targetTabLabel: { id: 'Kecamatan Baldatun', en: 'Baldatun District', ar: 'مركز البلدة الطيبة' },
  },
  {
    id: 2,
    startYear: 25,
    endYear: 50,
    arabic: 'طور الاستبداد والاستقرار',
    color: '#059669',
    tintLight: 'rgba(5, 150, 105, 0.08)',
    tintDark: 'rgba(16, 185, 129, 0.12)',
    title: {
      id: 'Fase 2: Konsolidasi & Ekspansi Usaha',
      en: 'Phase 2: Consolidation & Expansion',
      ar: 'الطور الثاني: التنظيم والتوسع',
    },
    shortLabel: { id: 'Konsolidasi', en: 'Expansion', ar: 'التوسع' },
    stageTag: { id: 'Pertumbuhan Cepat', en: 'Rapid Growth', ar: 'نمو متسارع' },
    summary: {
      id: 'Lahirnya tata kelola kota, infrastruktur logistik, dan spesialisasi keahlian (sana\'i). Perdagangan lintas wilayah mendorong peningkatan daya beli dan surplus modal.',
      en: 'Urban governance, logistics corridors, and labor specialization (sana\'i) emerge, accelerating trade and real surplus.',
      ar: 'تنشأ المؤسسات والبنية اللوجستية وتخصص الصنائع فتتسع التجارة ويتضاعف الفائض.',
    },
    signals: {
      id: ['Spesialisasi keahlian dan UMKM produktif tumbuh pesat', 'Arus barang antar daerah lancar dengan margin sehat', 'Kelembagaan ZISWAF mulai terstruktur dan transparan'],
      en: ['Rapid rise in specialized crafts and productive SMEs', 'Healthy cross-regional trade flows and fair margins', 'Structured, auditable ZISWAF institutions emerge'],
      ar: ['نمو متسارع للصنائع والمشاريع الصغيرة', 'حركة تجارية سلسة بين المناطق', 'انتظام مؤسسات الزكاة والوقف بشفافية'],
    },
    warning: {
      id: 'Konsentrasi kekuasaan atau monopoli pasokan (ihtikar) dapat mematahkan partisipasi masyarakat luas.',
      en: 'Over-centralization or supply hoarding (ihtikar) starts eroding grassroots entrepreneurial vitality.',
      ar: 'تركيز السلطة أو الاحتكار قد يضعف روح المشاركة الاقتصادية.',
    },
    policy: {
      id: 'Perkuat etika dagang anti-ihtikar dan arahkan surplus keuntungan ke modal sektor riil bagi masyarakat produktif.',
      en: 'Enforce anti-hoarding trade ethics and recycle surplus profits into real-sector micro-equity.',
      ar: 'تعزيز أخلاقيات منع الاحتكار وتوجيه الفائض إلى الاستثمار الإنتاجي الحقيقي.',
    },
    targetTab: 'auf-ethics',
    targetTabLabel: { id: 'Etika Dagang Bin Auf', en: 'Ibn Auf Trade Ethics', ar: 'أخلاقيات ابن عوف' },
  },
  {
    id: 3,
    startYear: 50,
    endYear: 78,
    arabic: 'طور الفراغ والدعة',
    color: '#d97706',
    tintLight: 'rgba(217, 119, 6, 0.09)',
    tintDark: 'rgba(245, 158, 11, 0.13)',
    title: {
      id: 'Fase 3: Puncak Kemakmuran (Hadharah)',
      en: 'Phase 3: Peak Prosperity (Hadharah)',
      ar: 'الطور الثالث: ذروة الازدهار والحضارة',
    },
    shortLabel: { id: 'Puncak', en: 'Peak', ar: 'الذروة' },
    stageTag: { id: 'Puncak Kemakmuran', en: 'Peak Prosperity', ar: 'ذروة الرخاء' },
    summary: {
      id: 'Pendapatan masyarakat, ilmu pengetahuan, dan infrastruktur mencapai titik tertinggi. Namun muncul bibit kenyamanan berlebih yang perlahan menggeser fokus produksi ke konsumsi.',
      en: 'Incomes, urban infrastructure, and knowledge reach their zenith—while subtle comfort begins shifting energy from production to consumption.',
      ar: 'يصل الدخل والعمران والمعرفة إلى الذروة مع بداية ميل تدريجي من الإنتاج إلى الاستهلاك.',
    },
    signals: {
      id: ['Surplus modal besar dan pusat niaga aktif berputar cepat', 'Ekosistem inovasi, pendidikan, dan filantropi berkembang pesat', 'Biaya hidup perkotaan mulai merangkak naik'],
      en: ['Large capital surpluses and high commercial velocity', 'Thriving education, innovation, and philanthropic hubs', 'Urban living costs begin creeping upward'],
      ar: ['فوائض مالية كبيرة ودوران تجاري سريع', 'ازدهار التعليم والابتكار والعمل الخيري', 'بداية ارتفاع تكاليف المعيشة الحضرية'],
    },
    warning: {
      id: 'Inilah titik paling menentukan: tanpa disiplin reinvestasi produktif dan zakat berdampak, puncak akan berubah menjadi awal penurunan.',
      en: 'This is the pivotal hinge: without disciplined reinvestment and high-impact zakat, peak prosperity tips into stagnation.',
      ar: 'هذه هي نقطة التحول الحاسمة؛ دون إعادة استثمار منتج وزكاة مؤثرة يبدأ التراجع.',
    },
    policy: {
      id: 'Alihkan surplus harta ke investasi sektor riil berkelanjutan dan target SDGs agar kemakmuran tetap inklusif.',
      en: 'Channel surplus wealth into sustainable real-sector ventures aligned with SDG impact indicators.',
      ar: 'توجيه الفائض إلى استثمارات حقيقية مستدامة مرتبطة بأهداف التنمية.',
    },
    targetTab: 'investment',
    targetTabLabel: { id: 'Investasi Produktif', en: 'Productive Investment', ar: 'الاستثمار الإنتاجي' },
  },
  {
    id: 4,
    startYear: 78,
    endYear: 100,
    arabic: 'طور القنوع والمسالمة',
    color: '#ea580c',
    tintLight: 'rgba(234, 88, 12, 0.09)',
    tintDark: 'rgba(249, 115, 22, 0.13)',
    title: {
      id: 'Fase 4: Kemapanan, Statis & Kelesuan',
      en: 'Phase 4: Complacency & Stagnation',
      ar: 'الطور الرابع: القنوع والسكون',
    },
    shortLabel: { id: 'Stagnasi', en: 'Stagnation', ar: 'الركود' },
    stageTag: { id: 'Perlindungan Status Quo', en: 'Stagnation Risk', ar: 'خطر الركود' },
    summary: {
      id: 'Generasi baru mewarisi kemakmuran tanpa merasakan perjuangan awal. Inovasi melambat, pajak dan biaya birokrasi membengkak, serta ketimpangan mulai melemahkan rasa kebersamaan.',
      en: 'Inheriting generations prize stability over renewal. Bureaucratic taxes rise, innovation slows, and inequality erodes cohesion.',
      ar: 'يكتفي الجيل الجديد بالمحافظة على القائم؛ يرتفع العبء الضريبي ويتباطأ الابتكار ويضعف التماسك.',
    },
    signals: {
      id: ['Ketergantungan pada aset pasif, komoditas tunggal, atau rente', 'Kenaikan pungutan & biaya kepatuhan menekan usaha kecil', 'Partisipasi gotong royong dan minat kerja riil menurun'],
      en: ['Over-reliance on passive rents or a single commodity', 'Rising taxes and compliance overhead squeeze small business', 'Declining civic solidarity and hands-on productivity'],
      ar: ['الاعتماد على الريع أو مورد وحيد', 'ارتفاع الرسوم يضغط على المشاريع الصغيرة', 'تراجع العمل الجماعي والإنتاج الحقيقي'],
    },
    warning: {
      id: 'Menutup lubang belanja dengan kenaikan pajak justru mempersempit basis usaha dan menurunkan penerimaan jangka panjang (Kurva Khaldun-Laffer).',
      en: 'Raising tax rates to fund rigid spending shrinks the economic base and ultimately lowers revenue (Khaldun-Laffer effect).',
      ar: 'رفع الضرائب لتمويل النفقات الجامدة يقلّص النشاط الاقتصادي ويخفض الإيرادات لاحقاً.',
    },
    policy: {
      id: 'Lakukan efisiensi belanja, pangkas hambatan UMKM, dan aktifkan audit dampak sosial SDGs & Maqashid Syariah.',
      en: 'Cut wasteful spending, relieve small-business burdens, and restore accountability through SDG/Maqashid audits.',
      ar: 'ترشيد الإنفاق وتخفيف الأعباء عن المشاريع الصغيرة وتفعيل الرقابة الاجتماعية.',
    },
    targetTab: 'sdgs',
    targetTabLabel: { id: 'SDGs & Dampak', en: 'SDGs & Impact', ar: 'أهداف التنمية' },
  },
  {
    id: 5,
    startYear: 100,
    endYear: 120,
    arabic: 'طور الإسراف والتبذير',
    color: '#e11d48',
    tintLight: 'rgba(225, 29, 72, 0.09)',
    tintDark: 'rgba(244, 63, 94, 0.13)',
    title: {
      id: 'Fase 5: Pemborosan & Penurunan Ekonomi',
      en: 'Phase 5: Excess & Economic Decline',
      ar: 'الطور الخامس: الإسراف والتراجع',
    },
    shortLabel: { id: 'Penurunan', en: 'Decline', ar: 'التراجع' },
    stageTag: { id: 'Penurunan Kritis', en: 'Critical Decline', ar: 'تراجع حرج' },
    summary: {
      id: 'Kemewahan konsumtif (rafahiyah), utang tinggi, dan pungutan berlebihan melumpuhkan semangat produktif. Daya beli runtuh hingga muncul kebutuhan mendesak akan pembaruan (Tajdid).',
      en: 'Luxury excess (rafahiyah), debt burdens, and predatory levies crush productive motivation—demanding deep structural renewal (Tajdid).',
      ar: 'يُضعف الترف والديون والجباية الجائرة دافع الإنتاج وتنخفض القوة الشرائية حتى تبرز الحاجة لتجديد جذري.',
    },
    signals: {
      id: ['Defisit produktivitas dan lonjakan ketimpangan tajam', 'Pelarian modal ke luar wilayah akibat ketidakadilan sistem', 'Rapuhnya jaring pengaman sosial saat krisis pangan/ekonomi'],
      en: ['Deep productivity deficits and widening inequality', 'Capital flight driven by unfair rules or high levies', 'Fragile social safety nets vulnerable to shocks'],
      ar: ['عجز إنتاجي وتفاوت اجتماعي حاد', 'هروب رؤوس الأموال بسبب غياب العدالة', 'هشاشة شبكات الأمان الاجتماعي'],
    },
    warning: {
      id: 'Penurunan bukanlah takdir permanen jika masyarakat membangun ulang Ashabiyyah baru berbasis amanah, zakat produktif, dan kemandirian riil.',
      en: 'Decline is reversible when communities rebuild Ashabiyyah grounded in trust, productive zakat, and real-sector self-reliance.',
      ar: 'التراجع ليس قدراً دائماً إذا أعيد بناء العصبية على الأمانة والزكاة الإنتاجية والاقتصاد الحقيقي.',
    },
    policy: {
      id: 'Aktifkan mobilisasi ZISWAF darurat-produktif, bebaskan jerat utang Gharimin, dan mulai siklus baru dari ekonomi komunitas lokal.',
      en: 'Mobilize productive ZISWAF, relieve predatory debt (Gharimin), and spark a fresh cycle from local community hubs.',
      ar: 'تفعيل الزكاة الإنتاجية وفك ديون الغارمين وإطلاق دورة جديدة من الاقتصاد المحلي.',
    },
    targetTab: 'calculator',
    targetTabLabel: { id: 'Kalkulator Zakat', en: 'Zakat Calculator', ar: 'حاسبة الزكاة' },
  },
];

const REGION_PROFILES: EconomicRegionProfile[] = [
  {
    id: 'reg-priangan',
    name: 'Kecamatan Agro-Pangan Priangan',
    archetype: 'Pertanian Terpadu & Lumbung Desa',
    yearPosition: 34,
    phaseId: 2,
    umranScore: 68,
    ashabiyyahScore: 84,
    taxBurden: 22,
    rafahiyah: 24,
    resilienceScore: 86,
    strengths: [
      'Solidaritas kelompok tani dan lumbung pangan aktif tinggi',
      'Kemandirian kebutuhan pokok (Dharuriyyat) sangat kuat',
      'Perputaran modal panen bebas tengkulak melalui syirkah lokal',
    ],
    risks: [
      'Nilai tambah pengolahan hilir masih terbatas',
      'Akses rantai dingin (cold chain) ke pasar kota belum merata',
    ],
    intervention:
      'Dorong spesialisasi pengolahan pangan bernilai tambah dan integrasikan gudang logistik WMS untuk memangkas susut panen.',
    recommendedTab: 'warehouse',
  },
  {
    id: 'reg-bandung',
    name: 'Kawasan Niaga & Kreatif Bandung Raya',
    archetype: 'Perdagangan, UMKM & Jasa Inovasi',
    yearPosition: 62,
    phaseId: 3,
    umranScore: 89,
    ashabiyyahScore: 68,
    taxBurden: 42,
    rafahiyah: 51,
    resilienceScore: 76,
    strengths: [
      'Ekonomi kreatif dan perputaran pasar digital sangat tinggi',
      'Keanekaragaman spesialisasi keahlian (sana\'i) matang',
      'Ekosistem komunitas muzakki dan filantropi aktif',
    ],
    risks: [
      'Gaya hidup konsumtif generasi baru mulai meningkat',
      'Kenaikan biaya sewa menekan margin pelaku UMKM pemula',
    ],
    intervention:
      'Arahkan surplus pelaku usaha ke investasi sektor riil berbasis syirkah dan tingkatkan kepatuhan etika dagang anti-ihtikar.',
    recommendedTab: 'investment',
  },
  {
    id: 'reg-pantura',
    name: 'Koridor Maritim Pesisir Utara',
    archetype: 'Perikanan, Pelabuhan & Logistik',
    yearPosition: 44,
    phaseId: 2,
    umranScore: 74,
    ashabiyyahScore: 76,
    taxBurden: 34,
    rafahiyah: 35,
    resilienceScore: 78,
    strengths: [
      'Jalur distribusi laut menghubungkan banyak pasar regional',
      'Etos kerja maritim tangguh dan kolaborasi nelayan kuat',
    ],
    risks: [
      'Ketergantungan pembiayaan musiman rawan jerat rentenir',
      'Fluktuasi cuaca dan ketimpangan akses cold storage',
    ],
    intervention:
      'Perluas modal bergulir bebas riba (Gharimin/Qardhul Hasan) dan perkuat jejaring sinergi komunitas antar pelaku rantai pasok.',
    recommendedTab: 'community-synergy',
  },
  {
    id: 'reg-tambang',
    name: 'Sentra Komoditas Primer & Ekstraktif',
    archetype: 'Ketergantungan Sumber Daya Tunggal',
    yearPosition: 86,
    phaseId: 4,
    umranScore: 71,
    ashabiyyahScore: 46,
    taxBurden: 64,
    rafahiyah: 69,
    resilienceScore: 48,
    strengths: [
      'Arus kas historis besar dan infrastruktur dasar sudah tersedia',
    ],
    risks: [
      'Rentan guncangan harga komoditas global dan biaya lingkungan',
      'Diversifikasi usaha lokal (UMKM) tertinggal jauh dari sektor utama',
      'Kesenjangan sosial tinggi melemahkan Ashabiyyah daerah',
    ],
    intervention:
      'Wajibkan dana abadi produktif menuju diversifikasi pangan, energi bersih, dan pelatihan vokasi selaras target SDGs.',
    recommendedTab: 'sdgs',
  },
  {
    id: 'reg-metro',
    name: 'Koridor Urban Konsumtif Megapolitan',
    archetype: 'Biaya Tinggi & Tekanan Rafahiyah',
    yearPosition: 104,
    phaseId: 5,
    umranScore: 63,
    ashabiyyahScore: 34,
    taxBurden: 78,
    rafahiyah: 84,
    resilienceScore: 37,
    strengths: [
      'Akses modal, talenta, dan infrastruktur transportasi paling lengkap',
    ],
    risks: [
      'Beban hidup & pungutan tinggi memicu tekanan pada kelas pekerja',
      'Budaya utang konsumtif & individualisme mengikis solidaritas',
      'Risiko penurunan daya beli dan pelarian modal ke pinggiran',
    ],
    intervention:
      'Bangun ulang kantong ekonomi komunitas (Baldatun mikro), optimalisasi ZISWAF transparan berbasis smart contract, dan pangkas pola konsumtif.',
    recommendedTab: 'calculator',
  },
];

const GENERATIONS_DATA = [
  {
    gen: 'Generasi 1 (Thn 0–30)',
    title: 'Al-Bani (Pembangun)',
    ethos: 'Kerja keras, hemat, solidaritas tinggi, rela berkorban untuk tujuan bersama.',
    fiscal: 'Pajak sangat rendah & efisien; insentif produksi terbuka lebar.',
    velocity: 'Tinggi (berbasis kebutuhan riil)',
    risk: 'Keterbatasan kelembagaan hukum & infrastruktur awal.',
    counter: 'Catat standar amanah sejak awal dan bangun lumbung komunitas.',
  },
  {
    gen: 'Generasi 2 (Thn 30–60)',
    title: 'Al-Muassis (Pelembaga)',
    ethos: 'Profesional, terorganisir, mulai membangun sistem, spesialisasi kerja & kota.',
    fiscal: 'Pajak proporsional & produktif membiayai jalan, pasar, dan sekolah.',
    velocity: 'Sangat Tinggi (puncak efisiensi pasar)',
    risk: 'Munculnya bibit eksklusivitas elit & jarak dengan masyarakat bawah.',
    counter: 'Terapkan transparansi audit & etika dagang anti-monopoli.',
  },
  {
    gen: 'Generasi 3 (Thn 60–90)',
    title: 'Al-Mustamti\' (Penikmat)',
    ethos: 'Mewarisi kemakmuran, nyaman dengan kemewahan (rafahiyah), kurang daya juang.',
    fiscal: 'Belanja membengkak; mulai menutup defisit dengan menaikkan pungutan.',
    velocity: 'Melambat (bergeser ke konsumsi & spekulasi)',
    risk: 'Ketimpangan melebar, penurunan produktivitas & melemahnya Ashabiyyah.',
    counter: 'Alihkan surplus ke investasi sektor riil & program ZISWAF berdampak.',
  },
  {
    gen: 'Generasi 4 (Thn 90–120)',
    title: 'Al-Hafizh / Al-Muntahi (Titik Kritis)',
    ethos: 'Menganggap kekayaan sebagai hak bawaan, mengabaikan fondasi usaha keras.',
    fiscal: 'Beban fiskal menekan usaha kecil; daya beli dan kepercayaan merosot.',
    velocity: 'Rendah (stagnasi & pelarian modal)',
    risk: 'Keruntuhan daya saing jika tidak ada gerakan pembaruan (Tajdid).',
    counter: 'Mulai siklus baru melalui pemberdayaan komunitas lokal & pembebasan riba.',
  },
];

function clamp(v: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, v));
}

function buildCycleSeries(): CycleDataPoint[] {
  const points: CycleDataPoint[] = [];
  for (let year = 0; year <= 120; year += 2) {
    const t = year / 120;
    // Umran rises swiftly, peaks around year 64, then erodes
    const umran = clamp(
      24 + 72 * Math.sin(Math.pow(t, 0.88) * Math.PI * 0.94) - (year > 88 ? (year - 88) * 0.52 : 0)
    );
    // Ashabiyyah starts very high and gradually declines as comfort replaces solidarity
    const ashabiyyah = clamp(94 - 68 * Math.pow(t, 1.18) - Math.sin(t * Math.PI * 2) * 3);
    // Tax burden starts minimal, escalates heavily in later phases (Khaldun-Laffer trap)
    const taxBurden = clamp(12 + 78 * Math.pow(t, 1.65));
    // Rafahiyah / luxury excess ramps up from mid phase 2 through phase 5
    const rafahiyah = clamp(10 + 84 * Math.pow(Math.max(0, t - 0.1) / 0.9, 1.48));
    // Productivity peaks earlier than consumption
    const productivity = clamp(
      32 + 64 * Math.sin(Math.pow(t, 0.78) * Math.PI * 0.92) - (year > 76 ? (year - 76) * 0.45 : 0)
    );

    // Tajdid intervention kicks in at Year 58: stabilizes fairness, keeps Ashabiyyah strong, extends prosperity
    let umranWithTajdid = umran;
    let ashabiyyahWithTajdid = ashabiyyah;
    if (year >= 58) {
      const k = (year - 58) / 62;
      umranWithTajdid = clamp(umran + 36 * Math.sin(Math.min(1, k * 1.15) * (Math.PI / 2)) * (0.72 + 0.28 * k) + k * 8);
      ashabiyyahWithTajdid = clamp(ashabiyyah + 34 * Math.pow(k, 0.85));
    }

    points.push({
      year,
      umran: Math.round(umran),
      ashabiyyah: Math.round(ashabiyyah),
      taxBurden: Math.round(taxBurden),
      rafahiyah: Math.round(rafahiyah),
      productivity: Math.round(productivity),
      umranWithTajdid: Math.round(umranWithTajdid),
      ashabiyyahWithTajdid: Math.round(ashabiyyahWithTajdid),
    });
  }
  return points;
}

function getPhaseByYear(year: number): CyclePhase {
  return (
    CYCLE_PHASES.find((p) => year >= p.startYear && year < p.endYear) ||
    CYCLE_PHASES[CYCLE_PHASES.length - 1]
  );
}

export const CivilizationCycleHub: React.FC<CivilizationCycleHubProps> = ({
  currentLang,
  isDarkMode,
  onNavigateTab,
}) => {
  const t = COPY[currentLang];
  const [viewTab, setViewTab] = useState<CycleViewTab>('curve');
  const [selectedYear, setSelectedYear] = useState<number>(62);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [tajdidEnabled, setTajdidEnabled] = useState<boolean>(false);
  const [selectedRegionId, setSelectedRegionId] = useState<string>('reg-bandung');

  // 6-slider diagnostic state
  const [diag, setDiag] = useState({
    ashabiyyah: 72,
    justice: 68,
    productivity: 74,
    trust: 70,
    rafahiyah: 48,
    debtDependency: 36,
  });

  const curveSvgRef = useRef<SVGSVGElement | null>(null);
  const scatterSvgRef = useRef<SVGSVGElement | null>(null);

  const cycleData = useMemo(() => buildCycleSeries(), []);

  const currentPoint = useMemo(() => {
    const closest = cycleData.reduce((prev, curr) =>
      Math.abs(curr.year - selectedYear) < Math.abs(prev.year - selectedYear) ? curr : prev
    );
    return closest;
  }, [cycleData, selectedYear]);

  const activePhase = useMemo(() => getPhaseByYear(selectedYear), [selectedYear]);
  const selectedRegion = useMemo(
    () => REGION_PROFILES.find((r) => r.id === selectedRegionId) || REGION_PROFILES[0],
    [selectedRegionId]
  );

  // Playback timer
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setSelectedYear((prev) => {
        if (prev >= 120) {
          setIsPlaying(false);
          return 120;
        }
        return Math.min(120, prev + 2);
      });
    }, 180);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  // Diagnostic computation
  const diagResult = useMemo(() => {
    const positiveAvg = (diag.ashabiyyah + diag.justice + diag.productivity + diag.trust) / 4;
    const negativeAvg = (diag.rafahiyah + diag.debtDependency) / 2;
    const resilience = clamp(Math.round(positiveAvg * 0.78 + (100 - negativeAvg) * 0.22));
    const declineRisk = clamp(Math.round(negativeAvg * 0.62 + (100 - positiveAvg) * 0.38));

    let estimatedPhase = CYCLE_PHASES[1];
    if (resilience >= 78 && diag.rafahiyah < 40) estimatedPhase = CYCLE_PHASES[0];
    else if (resilience >= 72 && diag.rafahiyah < 58) estimatedPhase = CYCLE_PHASES[1];
    else if (resilience >= 58) estimatedPhase = CYCLE_PHASES[2];
    else if (resilience >= 42) estimatedPhase = CYCLE_PHASES[3];
    else estimatedPhase = CYCLE_PHASES[4];

    // Identify 3 weakest levers
    const levers = [
      {
        gap: 100 - diag.ashabiyyah,
        title: 'Penguatan Ashabiyyah & Jaring ZISWAF',
        action: 'Aktifkan lumbung pangan komunitas dan sinergi rantai pasok antar UMKM lokal.',
        tab: 'community-synergy',
      },
      {
        gap: 100 - diag.justice,
        title: "Pemulihan Keadilan Fiskal ('Adalah)",
        action: 'Sederhanakan pungutan usaha kecil dan perkuat transparansi laporan on-chain.',
        tab: 'blockchain',
      },
      {
        gap: 100 - diag.productivity,
        title: "Peningkatan Spesialisasi Sektor Riil (Sana'i)",
        action: 'Alihkan surplus kas menuju agrikultur, pangan olahan, dan logistik bernilai tambah.',
        tab: 'investment',
      },
      {
        gap: 100 - diag.trust,
        title: 'Audit Kejujuran Pasar (Amanah)',
        action: 'Jalankan evaluasi checklist Etika Dagang Abdurrahman bin Auf di unit usaha.',
        tab: 'auf-ethics',
      },
      {
        gap: diag.rafahiyah,
        title: 'Pengendalian Konsumsi Mewah (Rafahiyah)',
        action: 'Geser belanja non-esensial ke dana wakaf produktif & target SDGs.',
        tab: 'sdgs',
      },
      {
        gap: diag.debtDependency,
        title: 'Pelepasan Jerat Utang & Riba',
        action: 'Prioritaskan program Gharimin dan skema permodalan syirkah bebas bunga.',
        tab: 'calculator',
      },
    ];
    levers.sort((a, b) => b.gap - a.gap);

    return {
      resilience,
      declineRisk,
      estimatedPhase,
      priorities: levers.slice(0, 3),
    };
  }, [diag]);

  // Draw D3.js Main Cycle Curve
  useEffect(() => {
    if (viewTab !== 'curve' || !curveSvgRef.current) return;

    const svg = d3.select(curveSvgRef.current);
    svg.selectAll('*').remove();

    const width = 760;
    const height = 370;
    const margin = { top: 28, right: 24, bottom: 48, left: 46 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const axisColor = isDarkMode ? '#64748b' : '#94a3b8';
    const textColor = isDarkMode ? '#cbd5e1' : '#334155';
    const gridColor = isDarkMode ? 'rgba(148,163,184,0.14)' : 'rgba(100,116,139,0.14)';

    const x = d3.scaleLinear().domain([0, 120]).range([0, innerW]);
    const y = d3.scaleLinear().domain([0, 100]).range([innerH, 0]);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // Shaded clickable phase bands
    CYCLE_PHASES.forEach((phase) => {
      const bx = x(phase.startYear);
      const bw = x(phase.endYear) - bx;
      const isActive = activePhase.id === phase.id;

      g.append('rect')
        .attr('x', bx)
        .attr('y', 0)
        .attr('width', bw)
        .attr('height', innerH)
        .attr('fill', isDarkMode ? phase.tintDark : phase.tintLight)
        .attr('opacity', isActive ? 1 : 0.45)
        .style('cursor', 'pointer')
        .on('click', () => {
          setIsPlaying(false);
          setSelectedYear(Math.round((phase.startYear + phase.endYear) / 2));
        });

      g.append('line')
        .attr('x1', bx)
        .attr('x2', bx)
        .attr('y1', 0)
        .attr('y2', innerH)
        .attr('stroke', isDarkMode ? 'rgba(148,163,184,0.2)' : 'rgba(100,116,139,0.22)')
        .attr('stroke-dasharray', '3,3');

      g.append('text')
        .attr('x', bx + bw / 2)
        .attr('y', -10)
        .attr('text-anchor', 'middle')
        .attr('font-size', 10.5)
        .attr('font-weight', isActive ? 700 : 500)
        .attr('fill', isActive ? phase.color : textColor)
        .text(`${phase.id}. ${phase.shortLabel[currentLang]}`);
    });

    // Horizontal grid lines
    g.append('g')
      .call(d3.axisLeft(y).ticks(5).tickSize(-innerW).tickFormat(() => ''))
      .call((gg) => gg.select('.domain').remove())
      .call((gg) => gg.selectAll('line').attr('stroke', gridColor));

    // Area under Umran curve
    const umranArea = d3
      .area<CycleDataPoint>()
      .x((d) => x(d.year))
      .y0(innerH)
      .y1((d) => y(d.umran))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(cycleData)
      .attr('fill', isDarkMode ? 'rgba(16, 185, 129, 0.14)' : 'rgba(5, 150, 105, 0.12)')
      .attr('d', umranArea);

    const drawLine = (
      accessor: (d: CycleDataPoint) => number,
      color: string,
      strokeWidth: number,
      dash?: string
    ) => {
      const lineGen = d3
        .line<CycleDataPoint>()
        .x((d) => x(d.year))
        .y((d) => y(accessor(d)))
        .curve(d3.curveMonotoneX);
      const path = g
        .append('path')
        .datum(cycleData)
        .attr('fill', 'none')
        .attr('stroke', color)
        .attr('stroke-width', strokeWidth)
        .attr('stroke-linecap', 'round')
        .attr('d', lineGen);
      if (dash) path.attr('stroke-dasharray', dash);
    };

    drawLine((d) => d.taxBurden, '#ea580c', 1.8, '4,3');
    drawLine((d) => d.rafahiyah, '#e11d48', 1.8);
    drawLine((d) => d.ashabiyyah, '#0284c7', 2.2);
    drawLine((d) => d.umran, '#059669', 2.8);

    if (tajdidEnabled) {
      const tajdidSlice = cycleData.filter((d) => d.year >= 58);
      const tajdidLine = d3
        .line<CycleDataPoint>()
        .x((d) => x(d.year))
        .y((d) => y(d.umranWithTajdid))
        .curve(d3.curveMonotoneX);

      g.append('path')
        .datum(tajdidSlice)
        .attr('fill', 'none')
        .attr('stroke', '#14b8a6')
        .attr('stroke-width', 3)
        .attr('stroke-dasharray', '6,4')
        .attr('d', tajdidLine);

      // Marker at intervention point
      const startPt = cycleData.find((d) => d.year === 58);
      if (startPt) {
        g.append('circle')
          .attr('cx', x(58))
          .attr('cy', y(startPt.umran))
          .attr('r', 5)
          .attr('fill', '#14b8a6')
          .attr('stroke', isDarkMode ? '#0f172a' : '#ffffff')
          .attr('stroke-width', 2);
      }
    }

    // Active Year Crosshair
    const cx = x(currentPoint.year);
    g.append('line')
      .attr('x1', cx)
      .attr('x2', cx)
      .attr('y1', 0)
      .attr('y2', innerH)
      .attr('stroke', isDarkMode ? '#f8fafc' : '#0f172a')
      .attr('stroke-width', 1.5)
      .attr('opacity', 0.8);

    const activeDots: Array<{ val: number; color: string }> = [
      { val: tajdidEnabled && currentPoint.year >= 58 ? currentPoint.umranWithTajdid : currentPoint.umran, color: tajdidEnabled && currentPoint.year >= 58 ? '#14b8a6' : '#059669' },
      { val: tajdidEnabled && currentPoint.year >= 58 ? currentPoint.ashabiyyahWithTajdid : currentPoint.ashabiyyah, color: '#0284c7' },
      { val: currentPoint.taxBurden, color: '#ea580c' },
      { val: currentPoint.rafahiyah, color: '#e11d48' },
    ];
    activeDots.forEach((dot) => {
      g.append('circle')
        .attr('cx', cx)
        .attr('cy', y(dot.val))
        .attr('r', 4.5)
        .attr('fill', dot.color)
        .attr('stroke', isDarkMode ? '#0f172a' : '#ffffff')
        .attr('stroke-width', 2);
    });

    // Axes
    g.append('g')
      .attr('transform', `translate(0,${innerH})`)
      .call(
        d3
          .axisBottom(x)
          .tickValues([0, 25, 50, 78, 100, 120])
          .tickFormat((d) => `Thn ${d}`)
      )
      .call((gg) => gg.select('.domain').attr('stroke', axisColor))
      .call((gg) => gg.selectAll('line').attr('stroke', axisColor))
      .call((gg) => gg.selectAll('text').attr('fill', textColor).attr('font-size', 11));

    g.append('g')
      .call(d3.axisLeft(y).ticks(5))
      .call((gg) => gg.select('.domain').remove())
      .call((gg) => gg.selectAll('line').remove())
      .call((gg) => gg.selectAll('text').attr('fill', textColor).attr('font-size', 11));

    // Generation brackets along bottom
    [
      { label: `${t.generationLabel} 1`, from: 0, to: 30 },
      { label: `${t.generationLabel} 2`, from: 30, to: 60 },
      { label: `${t.generationLabel} 3`, from: 60, to: 90 },
      { label: `${t.generationLabel} 4`, from: 90, to: 120 },
    ].forEach((gen) => {
      g.append('text')
        .attr('x', (x(gen.from) + x(gen.to)) / 2)
        .attr('y', innerH + 36)
        .attr('text-anchor', 'middle')
        .attr('font-size', 10)
        .attr('fill', axisColor)
        .text(gen.label);
    });

    // Transparent overlay for click-to-scrub
    g.append('rect')
      .attr('width', innerW)
      .attr('height', innerH)
      .attr('fill', 'transparent')
      .style('cursor', 'crosshair')
      .on('click', (event) => {
        const [mx] = d3.pointer(event);
        const yr = Math.round(x.invert(mx) / 2) * 2;
        setIsPlaying(false);
        setSelectedYear(clamp(yr, 0, 120));
      });
  }, [viewTab, cycleData, currentPoint, activePhase, tajdidEnabled, isDarkMode, currentLang, t.generationLabel]);

  // Draw D3.js Regional Quadrant Scatter Chart
  useEffect(() => {
    if (viewTab !== 'regions' || !scatterSvgRef.current) return;

    const svg = d3.select(scatterSvgRef.current);
    svg.selectAll('*').remove();

    const width = 620;
    const height = 360;
    const margin = { top: 28, right: 28, bottom: 48, left: 52 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const textColor = isDarkMode ? '#cbd5e1' : '#334155';
    const gridColor = isDarkMode ? 'rgba(148,163,184,0.16)' : 'rgba(100,116,139,0.16)';

    const x = d3.scaleLinear().domain([20, 100]).range([0, innerW]);
    const y = d3.scaleLinear().domain([40, 100]).range([innerH, 0]);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // Quadrant highlight (High Ashabiyyah + High Umran)
    g.append('rect')
      .attr('x', x(60))
      .attr('y', 0)
      .attr('width', innerW - x(60))
      .attr('height', y(70))
      .attr('fill', isDarkMode ? 'rgba(16,185,129,0.08)' : 'rgba(5,150,105,0.07)');

    // Mid quadrant dividers
    g.append('line')
      .attr('x1', x(60))
      .attr('x2', x(60))
      .attr('y1', 0)
      .attr('y2', innerH)
      .attr('stroke', gridColor)
      .attr('stroke-dasharray', '4,4');

    g.append('line')
      .attr('x1', 0)
      .attr('x2', innerW)
      .attr('y1', y(70))
      .attr('y2', y(70))
      .attr('stroke', gridColor)
      .attr('stroke-dasharray', '4,4');

    // Quadrant labels
    g.append('text')
      .attr('x', innerW - 6)
      .attr('y', 14)
      .attr('text-anchor', 'end')
      .attr('font-size', 10)
      .attr('font-weight', 600)
      .attr('fill', isDarkMode ? '#34d399' : '#047857')
      .text("Zona Baldatun (Tangguh)");

    g.append('text')
      .attr('x', 6)
      .attr('y', innerH - 8)
      .attr('font-size', 10)
      .attr('font-weight', 600)
      .attr('fill', isDarkMode ? '#fb7185' : '#be123c')
      .text('Zona Risiko Penurunan');

    // Axes
    g.append('g')
      .attr('transform', `translate(0,${innerH})`)
      .call(d3.axisBottom(x).ticks(5))
      .call((gg) => gg.select('.domain').attr('stroke', gridColor))
      .call((gg) => gg.selectAll('text').attr('fill', textColor).attr('font-size', 11));

    g.append('g')
      .call(d3.axisLeft(y).ticks(5))
      .call((gg) => gg.select('.domain').attr('stroke', gridColor))
      .call((gg) => gg.selectAll('text').attr('fill', textColor).attr('font-size', 11));

    g.append('text')
      .attr('x', innerW / 2)
      .attr('y', innerH + 38)
      .attr('text-anchor', 'middle')
      .attr('font-size', 11)
      .attr('font-weight', 600)
      .attr('fill', textColor)
      .text("Skor Solidaritas ('Ashabiyyah)");

    g.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -innerH / 2)
      .attr('y', -36)
      .attr('text-anchor', 'middle')
      .attr('font-size', 11)
      .attr('font-weight', 600)
      .attr('fill', textColor)
      .text("Kemakmuran ('Umran)");

    // Bubbles
    REGION_PROFILES.forEach((reg) => {
      const phase = CYCLE_PHASES.find((p) => p.id === reg.phaseId) || CYCLE_PHASES[0];
      const isSelected = reg.id === selectedRegionId;
      const r = 10 + (reg.resilienceScore / 100) * 14;

      const node = g
        .append('g')
        .attr('transform', `translate(${x(reg.ashabiyyahScore)},${y(reg.umranScore)})`)
        .style('cursor', 'pointer')
        .on('click', () => setSelectedRegionId(reg.id));

      node
        .append('circle')
        .attr('r', r)
        .attr('fill', phase.color)
        .attr('fill-opacity', isSelected ? 0.92 : 0.65)
        .attr('stroke', isSelected ? (isDarkMode ? '#ffffff' : '#0f172a') : 'transparent')
        .attr('stroke-width', isSelected ? 2.5 : 0);

      node
        .append('text')
        .attr('y', -r - 6)
        .attr('text-anchor', 'middle')
        .attr('font-size', 10)
        .attr('font-weight', isSelected ? 700 : 500)
        .attr('fill', isDarkMode ? '#f1f5f9' : '#1e293b')
        .text(reg.name.split(' ').slice(-2).join(' '));
    });
  }, [viewTab, selectedRegionId, isDarkMode]);

  const effectiveUmran =
    tajdidEnabled && currentPoint.year >= 58 ? currentPoint.umranWithTajdid : currentPoint.umran;
  const effectiveAshabiyyah =
    tajdidEnabled && currentPoint.year >= 58
      ? currentPoint.ashabiyyahWithTajdid
      : currentPoint.ashabiyyah;
  const riskPressure = Math.round((currentPoint.taxBurden + currentPoint.rafahiyah) / 2);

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

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => {
                setViewTab('curve');
                setIsPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isPlaying ? t.pause : t.play}</span>
            </button>
            <button
              onClick={() => {
                setIsPlaying(false);
                setSelectedYear(0);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.reset}</span>
            </button>
            <button
              onClick={() => setTajdidEnabled((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                tajdidEnabled
                  ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300'
                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-teal-500'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{tajdidEnabled ? t.tajdidOn : t.tajdidOff}</span>
            </button>
          </div>
        </div>

        {/* 5-Phase Horizontal Progress Strip */}
        <div className="mt-6 grid grid-cols-5 gap-1.5">
          {CYCLE_PHASES.map((phase) => {
            const active = activePhase.id === phase.id;
            return (
              <button
                key={phase.id}
                onClick={() => {
                  setIsPlaying(false);
                  setViewTab('curve');
                  setSelectedYear(Math.round((phase.startYear + phase.endYear) / 2));
                }}
                className={`h-2.5 rounded-sm transition-all cursor-pointer ${
                  active ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900' : 'opacity-60 hover:opacity-100'
                }`}
                style={{ backgroundColor: phase.color }}
                title={`${phase.title[currentLang]} (${phase.startYear}–${phase.endYear})`}
              />
            );
          })}
        </div>
      </section>

      {/* 4-Column Dynamic KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.kpiPhase}</div>
          <div className="mt-1 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: activePhase.color }} />
            <span className="text-base font-bold text-slate-900 dark:text-white truncate">
              {activePhase.shortLabel[currentLang]}
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {t.yearLabel} {currentPoint.year} · {activePhase.arabic}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.kpiUmran}</div>
          <div className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {effectiveUmran}
            <span className="text-xs font-normal text-slate-400"> / 100</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
            {currentPoint.year <= 64 || tajdidEnabled ? (
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5 text-rose-500" />
            )}
            <span>{tajdidEnabled && currentPoint.year >= 58 ? 'Diperkuat Tajdid' : activePhase.stageTag[currentLang]}</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.kpiAshabiyyah}</div>
          <div className="mt-1 text-2xl font-bold text-sky-700 dark:text-sky-400 tabular-nums">
            {effectiveAshabiyyah}
            <span className="text-xs font-normal text-slate-400"> / 100</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Fondasi kohesi & gotong royong
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.kpiRisk}</div>
          <div
            className={`mt-1 text-2xl font-bold tabular-nums ${
              riskPressure >= 65
                ? 'text-rose-600 dark:text-rose-400'
                : riskPressure >= 45
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            {riskPressure}
            <span className="text-xs font-normal text-slate-400"> / 100</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            Pajak {currentPoint.taxBurden} · Rafahiyah {currentPoint.rafahiyah}
          </div>
        </div>
      </section>

      {/* Segmented View Switcher */}
      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 w-fit">
        {(
          [
            { id: 'curve', label: t.tabCurve, icon: Activity },
            { id: 'regions', label: t.tabRegions, icon: MapPin },
            { id: 'diagnostic', label: t.tabDiagnostic, icon: SlidersHorizontal },
            { id: 'generations', label: t.tabGenerations, icon: BookOpen },
          ] as Array<{ id: CycleViewTab; label: string; icon: React.ComponentType<{ className?: string }> }>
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

      {/* VIEW 1: D3.js 120-YEAR CYCLE CURVE */}
      {viewTab === 'curve' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            {/* Legend */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-emerald-600 inline-block" />
                {t.legendUmran}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-sky-600 inline-block" />
                {t.legendAshabiyyah}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-orange-600 border-b border-dashed border-orange-600 inline-block" />
                {t.legendTax}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-rose-600 inline-block" />
                {t.legendRafahiyah}
              </span>
              {tajdidEnabled && (
                <span className="inline-flex items-center gap-1.5 font-semibold text-teal-700 dark:text-teal-300">
                  <span className="w-3 h-0.5 bg-teal-500 border-b border-dashed border-teal-500 inline-block" />
                  {t.legendTajdid}
                </span>
              )}
            </div>

            {/* Responsive SVG Container */}
            <div className="w-full overflow-x-auto">
              <svg
                ref={curveSvgRef}
                viewBox="0 0 760 370"
                className="w-full h-auto min-w-[540px]"
              />
            </div>

            {/* Timeline Scrubber */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                  {t.yearLabel}: {currentPoint.year} / 120
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Klik area fase atau geser penunjuk waktu untuk inspeksi
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={120}
                step={2}
                value={selectedYear}
                onChange={(e) => {
                  setIsPlaying(false);
                  setSelectedYear(Number(e.target.value));
                }}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>
          </div>

          {/* Phase Detail Dossier */}
          <aside className="xl:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="px-2 py-0.5 rounded-md text-[10px] font-semibold text-white"
                  style={{ backgroundColor: activePhase.color }}
                >
                  {activePhase.startYear}–{activePhase.endYear} Thn
                </span>
                <span className="text-xs font-serif text-slate-500 dark:text-slate-400">
                  {activePhase.arabic}
                </span>
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white pt-1">
                {activePhase.title[currentLang]}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {activePhase.summary[currentLang]}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {t.signalsHeading}
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                {activePhase.signals[currentLang].map((sig, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span
                      className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                      style={{ backgroundColor: activePhase.color }}
                    />
                    <span className="leading-relaxed">{sig}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>{t.warningHeading}</span>
              </div>
              <p className="text-xs text-amber-900 dark:text-amber-200/90 leading-relaxed">
                {activePhase.warning[currentLang]}
              </p>
            </div>

            <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/30 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                <Compass className="w-3.5 h-3.5 shrink-0" />
                <span>{t.policyHeading}</span>
              </div>
              <p className="text-xs text-emerald-900 dark:text-emerald-200/90 leading-relaxed">
                {activePhase.policy[currentLang]}
              </p>
            </div>

            <button
              onClick={() => onNavigateTab(activePhase.targetTab)}
              className="w-full inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>
                {t.openModule}: {activePhase.targetTabLabel[currentLang]}
              </span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </aside>
        </div>
      )}

      {/* VIEW 2: REGIONAL PHASE QUADRANT */}
      {viewTab === 'regions' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t.regionMatrixTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.regionMatrixSub}</p>
            </div>
            <div className="w-full overflow-x-auto">
              <svg
                ref={scatterSvgRef}
                viewBox="0 0 620 360"
                className="w-full h-auto min-w-[460px]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              {REGION_PROFILES.map((reg) => {
                const ph = CYCLE_PHASES.find((p) => p.id === reg.phaseId) || CYCLE_PHASES[0];
                const active = reg.id === selectedRegionId;
                return (
                  <button
                    key={reg.id}
                    onClick={() => setSelectedRegionId(reg.id)}
                    className={`text-left px-3 py-2.5 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      active
                        ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {reg.name}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        Fase {ph.id} · {ph.shortLabel[currentLang]}
                      </div>
                    </div>
                    <span
                      className="text-xs font-bold tabular-nums shrink-0"
                      style={{ color: ph.color }}
                    >
                      {reg.resilienceScore}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <aside className="xl:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                {selectedRegion.archetype}
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                {selectedRegion.name}
              </h2>
              <div className="mt-3 grid grid-cols-4 gap-2 text-center">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-2">
                  <div className="text-[10px] text-slate-500">'Umran</div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                    {selectedRegion.umranScore}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-2">
                  <div className="text-[10px] text-slate-500">Ashabiyah</div>
                  <div className="text-sm font-bold text-sky-700 dark:text-sky-400 tabular-nums">
                    {selectedRegion.ashabiyyahScore}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-2">
                  <div className="text-[10px] text-slate-500">Pajak</div>
                  <div className="text-sm font-bold text-orange-600 dark:text-orange-400 tabular-nums">
                    {selectedRegion.taxBurden}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-2">
                  <div className="text-[10px] text-slate-500">Ketahanan</div>
                  <div className="text-sm font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {selectedRegion.resilienceScore}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                {t.strengthsLabel}
              </h3>
              <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                {selectedRegion.strengths.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-400">
                {t.risksLabel}
              </h3>
              <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                {selectedRegion.risks.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3.5 space-y-1">
              <div className="text-[11px] font-semibold text-slate-900 dark:text-white">
                {t.interventionLabel}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {selectedRegion.intervention}
              </p>
            </div>

            <button
              onClick={() => onNavigateTab(selectedRegion.recommendedTab)}
              className="w-full inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>{t.openModule}</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </aside>
        </div>
      )}

      {/* VIEW 3: INTERACTIVE REGIONAL DIAGNOSTIC */}
      {viewTab === 'diagnostic' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {t.diagTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.diagDesc}</p>
            </div>

            <div className="space-y-4">
              {(
                [
                  { key: 'ashabiyyah', isRisk: false },
                  { key: 'justice', isRisk: false },
                  { key: 'productivity', isRisk: false },
                  { key: 'trust', isRisk: false },
                  { key: 'rafahiyah', isRisk: true },
                  { key: 'debtDependency', isRisk: true },
                ] as const
              ).map(({ key, isRisk }) => (
                <div key={key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {t.sliderLabels[key]}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-[10px] ${
                          isRisk
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {isRisk ? t.riskNote : t.positiveNote}
                      </span>
                      <span className="w-8 text-right font-bold tabular-nums text-slate-900 dark:text-white">
                        {diag[key]}
                      </span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={diag[key]}
                    onChange={(e) =>
                      setDiag((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                    }
                    className={`w-full cursor-pointer ${isRisk ? 'accent-rose-600' : 'accent-emerald-600'}`}
                  />
                </div>
              ))}
            </div>
          </div>

          <aside className="xl:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {t.diagResultPhase}
              </div>
              <div className="mt-1 flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: diagResult.estimatedPhase.color }}
                />
                <span className="text-lg font-bold text-slate-900 dark:text-white">
                  {diagResult.estimatedPhase.title[currentLang]}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {diagResult.estimatedPhase.summary[currentLang]}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t.diagResilience}
                </div>
                <div className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {diagResult.resilience}
                  <span className="text-xs font-normal text-slate-400"> / 100</span>
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t.diagDeclineRisk}
                </div>
                <div
                  className={`mt-1 text-2xl font-bold tabular-nums ${
                    diagResult.declineRisk >= 60
                      ? 'text-rose-600 dark:text-rose-400'
                      : diagResult.declineRisk >= 40
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {diagResult.declineRisk}%
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {t.diagRoadmap}
              </h3>
              {diagResult.priorities.map((p, idx) => (
                <button
                  key={p.title}
                  onClick={() => onNavigateTab(p.tab)}
                  className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 hover:border-emerald-500 transition-colors cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                      {idx + 1}. {p.title}
                    </div>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 shrink-0 mt-0.5" />
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {p.action}
                  </p>
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* VIEW 4: 4 GENERATIONS COMPARISON TABLE */}
      {viewTab === 'generations' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {t.genTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.genSub}</p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs border-collapse min-w-[760px]">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-3 px-4 font-semibold">Generasi</th>
                  <th className="py-3 px-4 font-semibold">Karakter & Etos Kerja</th>
                  <th className="py-3 px-4 font-semibold">Kebijakan Fiskal / Pajak</th>
                  <th className="py-3 px-4 font-semibold">Perputaran Pasar</th>
                  <th className="py-3 px-4 font-semibold">Penawar Muqaddimah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {GENERATIONS_DATA.map((g, i) => (
                  <tr key={g.gen} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-bold text-slate-900 dark:text-white">{g.title}</div>
                      <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">{g.gen}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 align-top leading-relaxed">
                      {g.ethos}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 align-top leading-relaxed">
                      {g.fiscal}
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                          i <= 1
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                            : i === 2
                            ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                            : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
                        }`}
                      >
                        {g.velocity}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 align-top leading-relaxed">
                      {g.counter}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
