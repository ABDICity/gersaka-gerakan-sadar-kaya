import { AsnafType, BlockchainTransaction, DonationCampaign, InventoryItem, MustahikRecord } from '../types';

export type SdgPillar = 'Sosial' | 'Ekonomi' | 'Lingkungan' | 'Hukum & Kemitraan';

export type MaqashidPillar =
  | 'Hifzh ad-Din'
  | 'Hifzh an-Nafs'
  | 'Hifzh al-Aql'
  | 'Hifzh an-Nasl'
  | 'Hifzh al-Mal';

export interface SdgGoal {
  number: number;
  code: string;
  color: string;
  titleId: string;
  titleEn: string;
  titleAr: string;
  shortLabelId: string;
  pillar: SdgPillar;
  maqashid: MaqashidPillar[];
  asnafTargets: AsnafType[];
  unDescriptionId: string;
  unDescriptionEn: string;
  keyTargets: string[];
  khaldunPrincipleTitle: string;
  khaldunRelation: string;
  aufAction: string;
  platformModuleTab: string;
  platformModuleLabel: string;
  inventoryCategories: InventoryItem['category'][];
  baseImpactUnitLabel: string;
  unitCostIdr: number;
  defaultAkad: string;
  progressScore: number; // baseline institutional readiness score 0-100
}

export const SDGS_PILLAR_META: Record<
  SdgPillar,
  { color: string; bgLight: string; descId: string; descEn: string; goals: number[] }
> = {
  Sosial: {
    color: '#E5243B',
    bgLight: 'bg-rose-50 dark:bg-rose-950/30',
    descId: 'Pemenuhan kebutuhan dasar (Dharuriyyat), pendidikan, kesehatan, dan kesetaraan martabat manusia.',
    descEn: 'Fulfilling basic human necessities (Dharuriyyat), education, health, and dignity.',
    goals: [1, 2, 3, 4, 5],
  },
  Ekonomi: {
    color: '#A21942',
    bgLight: 'bg-amber-50 dark:bg-amber-950/30',
    descId: 'Penciptaan nilai kerja (Sana\'i), energi bersih, infrastruktur riil, dan pengurangan ketimpangan.',
    descEn: 'Value of labor (Sana\'i), clean energy, real infrastructure, and reduced inequality.',
    goals: [7, 8, 9, 10, 11],
  },
  Lingkungan: {
    color: '#3F7E44',
    bgLight: 'bg-emerald-50 dark:bg-emerald-950/30',
    descId: 'Sanitasi air bersih, konsumsi bertanggung jawab, iklim, ekosistem laut dan daratan lestari.',
    descEn: 'Clean water, responsible consumption, climate resilience, and marine/land ecosystems.',
    goals: [6, 12, 13, 14, 15],
  },
  'Hukum & Kemitraan': {
    color: '#0A97D9',
    bgLight: 'bg-sky-50 dark:bg-sky-950/30',
    descId: 'Keadilan tata kelola anti-zalim, transparansi smart contract, dan kohesi jejaring Ashabiyyah.',
    descEn: 'Just anti-oppressive governance, smart contract transparency, and Ashabiyyah partnerships.',
    goals: [16, 17],
  },
};

export const SDGS_GOALS: SdgGoal[] = [
  {
    number: 1,
    code: 'SDG 1',
    color: '#E5243B',
    titleId: 'Tanpa Kemiskinan',
    titleEn: 'No Poverty',
    titleAr: 'القضاء على الفقر',
    shortLabelId: 'Entas Miskin',
    pillar: 'Sosial',
    maqashid: ['Hifzh an-Nafs', 'Hifzh al-Mal'],
    asnafTargets: ['Fakir', 'Miskin', 'Gharimin'],
    unDescriptionId: 'Mengakhiri segala bentuk kemiskinan di mana pun melalui jaring pengaman sosial, akses modal produktif, dan ketahanan terhadap krisis.',
    unDescriptionEn: 'End poverty in all its forms everywhere through social protection, productive capital, and resilience.',
    keyTargets: ['1.1 Hapus kemiskinan ekstrem', '1.3 Sistem perlindungan sosial tepat sasaran', '1.4 Akses layanan keuangan & modal usaha'],
    khaldunPrincipleTitle: 'Transformasi Mustahik Menjadi Muzakki',
    khaldunRelation: 'Dalam Al-Muqaddimah, kemiskinan ditekan bukan sekadar melalui santunan sementara, tetapi melalui pembukaan akses produksi dan penghapusan kezaliman ekonomi (riba dan pungli).',
    aufAction: 'Memberdayakan dhuafa agar mengenal pasar secara langsung ("Tunjukkan padaku di mana pasar berada") dengan modal kerja halal.',
    platformModuleTab: 'campaigns',
    platformModuleLabel: 'Program Bantuan Modal',
    inventoryCategories: ['Modal Usaha', 'Pangan'],
    baseImpactUnitLabel: 'Keluarga terbebas dari garis Had Kifayah',
    unitCostIdr: 3200000,
    defaultAkad: 'Zakat Maal - Modal Usaha Produktif (SDG 1)',
    progressScore: 88,
  },
  {
    number: 2,
    code: 'SDG 2',
    color: '#DDA63A',
    titleId: 'Tanpa Kelaparan',
    titleEn: 'Zero Hunger',
    titleAr: 'القضاء التام على الجوع',
    shortLabelId: 'Pangan Mandiri',
    pillar: 'Sosial',
    maqashid: ['Hifzh an-Nafs', 'Hifzh an-Nasl'],
    asnafTargets: ['Fakir', 'Miskin', 'Ibnu Sabil'],
    unDescriptionId: 'Menghilangkan kelaparan, mencapai ketahanan pangan, memperbaiki gizi, serta mendorong pertanian berkelanjutan.',
    unDescriptionEn: 'End hunger, achieve food security and improved nutrition, and promote sustainable agriculture.',
    keyTargets: ['2.1 Akses pangan aman & bergizi', '2.3 Gandakan produktivitas petani kecil', '2.4 Sistem produksi pangan tangguh iklim'],
    khaldunPrincipleTitle: 'Hifzh al-Aqwat & Lumbung Paceklik',
    khaldunRelation: 'Ibnu Khaldun menekankan bahwa kota dan kecamatan wajib mandiri pangan pokok (Dharuriyyat) agar tidak menjadi tawanan fluktuasi harga dari luar wilayah.',
    aufAction: 'Anti-ihtikar (larangan menimbun pangan) dan menjaga peredaran bahan pokok dengan margin wajar.',
    platformModuleTab: 'warehouse',
    platformModuleLabel: 'Gudang Logistik & QR',
    inventoryCategories: ['Pangan'],
    baseImpactUnitLabel: 'Karung beras 5 kg untuk keluarga pra-sejahtera',
    unitCostIdr: 80000,
    defaultAkad: 'Zakat Fitrah & Pangan - Lumbung Beras (SDG 2)',
    progressScore: 91,
  },
  {
    number: 3,
    code: 'SDG 3',
    color: '#4C9F38',
    titleId: 'Kehidupan Sehat dan Sejahtera',
    titleEn: 'Good Health and Well-being',
    titleAr: 'الصحة الجيدة والرفاه',
    shortLabelId: 'Sehat Sejahtera',
    pillar: 'Sosial',
    maqashid: ['Hifzh an-Nafs', 'Hifzh an-Nasl'],
    asnafTargets: ['Fakir', 'Miskin', 'Ibnu Sabil'],
    unDescriptionId: 'Menjamin kehidupan yang sehat dan mendorong kesejahteraan bagi seluruh penduduk pada semua usia.',
    unDescriptionEn: 'Ensure healthy lives and promote well-being for all at all ages.',
    keyTargets: ['3.2 Turunkan kematian bayi & balita', '3.8 Cakupan layanan kesehatan dasar', '3.9 Kurangi dampak polusi & sanitasi buruk'],
    khaldunPrincipleTitle: 'Thib al-Hawa\' wa al-Ma\' (Lingkungan Sehat)',
    khaldunRelation: 'Bab IV Al-Muqaddimah menjelaskan bahwa kesehatan masyarakat menentukan daya produksi kota; udara bersih dan pencegahan wabah adalah fondasi peradaban.',
    aufAction: 'Mendukung sentra jamu/herbal higienis dan penyaluran kit sanitasi bagi warga miskin.',
    platformModuleTab: 'baldatun-district',
    platformModuleLabel: 'Kecamatan Baldatun',
    inventoryCategories: ['Kesehatan'],
    baseImpactUnitLabel: 'Kit sanitasi & obat dasar dhuafa',
    unitCostIdr: 150000,
    defaultAkad: 'Infaq Kesehatan & Sanitasi Dhuafa (SDG 3)',
    progressScore: 76,
  },
  {
    number: 4,
    code: 'SDG 4',
    color: '#C5192D',
    titleId: 'Pendidikan Berkualitas',
    titleEn: 'Quality Education',
    titleAr: 'التعليم الجيد',
    shortLabelId: 'Pendidikan Vokasi',
    pillar: 'Sosial',
    maqashid: ['Hifzh al-Aql', 'Hifzh ad-Din'],
    asnafTargets: ['Fisabilillah', 'Miskin', 'Ibnu Sabil'],
    unDescriptionId: 'Menjamin pendidikan yang inklusif dan merata serta meningkatkan kesempatan belajar sepanjang hayat.',
    unDescriptionEn: 'Ensure inclusive and equitable quality education and promote lifelong learning.',
    keyTargets: ['4.1 Akses pendidikan dasar bermutu', '4.4 Keterampilan vokasi & kerja pemuda', '4.5 Beasiswa kelompok rentan'],
    khaldunPrincipleTitle: 'Pengembangan Keahlian (Sana\'i) & Ilmu',
    khaldunRelation: 'Nilai kerja manusia (Qimah al-A\'mal) meningkat tajam seiring kedalaman keahlian teknis, literasi fiqih, dan kecakapan digital yang dikuasai.',
    aufAction: 'Mendanai kafalah guru pelosok dan inkubasi saudagar muda berakhlak amanah.',
    platformModuleTab: 'campaigns',
    platformModuleLabel: 'Beasiswa Sadar Kaya',
    inventoryCategories: ['Pendidikan'],
    baseImpactUnitLabel: 'Paket perlengkapan sekolah & seragam yatim',
    unitCostIdr: 350000,
    defaultAkad: 'Zakat Fisabilillah - Beasiswa Vokasi (SDG 4)',
    progressScore: 84,
  },
  {
    number: 5,
    code: 'SDG 5',
    color: '#FF3A21',
    titleId: 'Kesetaraan Gender',
    titleEn: 'Gender Equality',
    titleAr: 'المساواة بين الجنسين',
    shortLabelId: 'Perempuan Berdaya',
    pillar: 'Sosial',
    maqashid: ['Hifzh an-Nasl', 'Hifzh al-Mal'],
    asnafTargets: ['Miskin', 'Gharimin'],
    unDescriptionId: 'Mencapai kesetaraan gender dan memberdayakan seluruh perempuan dalam akses ekonomi, pendidikan, dan perlindungan hukum.',
    unDescriptionEn: 'Achieve gender equality and empower all women and girls.',
    keyTargets: ['5.5 Partisipasi perempuan dalam kepemimpinan usaha', '5.a Hak kepemilikan aset & akses modal usaha mikro'],
    khaldunPrincipleTitle: 'Pemberdayaan Ekonomi Keluarga & Martabat Ibu',
    khaldunRelation: 'Kekuatan \'Ashabiyyah rumah tangga dibangun bersama; ibu-ibu pengelola usaha mikro herbal, jahit, dan ritel komunal menjadi penjaga stabilitas kas keluarga.',
    aufAction: 'Memberikan akses syirkah setara tanpa diskriminasi bagi wirausaha perempuan (contoh: modal jamu & konveksi).',
    platformModuleTab: 'ai-verify',
    platformModuleLabel: 'Verifikasi AI Mustahik',
    inventoryCategories: ['Modal Usaha', 'Pendidikan'],
    baseImpactUnitLabel: 'Pengusaha mikro perempuan terberdayakan',
    unitCostIdr: 3500000,
    defaultAkad: 'Zakat Produktif - Wirausaha Perempuan (SDG 5)',
    progressScore: 79,
  },
  {
    number: 6,
    code: 'SDG 6',
    color: '#26BDE2',
    titleId: 'Air Bersih dan Sanitasi Layak',
    titleEn: 'Clean Water and Sanitation',
    titleAr: 'المياه النظيفة والنظافة الصحية',
    shortLabelId: 'Air & Sanitasi',
    pillar: 'Lingkungan',
    maqashid: ['Hifzh an-Nafs'],
    asnafTargets: ['Fakir', 'Miskin', 'Fisabilillah'],
    unDescriptionId: 'Menjamin ketersediaan serta pengelolaan air bersih dan sanitasi yang berkelanjutan untuk semua.',
    unDescriptionEn: 'Ensure availability and sustainable management of water and sanitation for all.',
    keyTargets: ['6.1 Akses air minum aman & terjangkau', '6.2 Sanitasi layak bebas pencemaran', '6.4 Efisiensi penggunaan air irigasi'],
    khaldunPrincipleTitle: 'Syarat Utama Kota Peradaban (Bina\' al-Mudun)',
    khaldunRelation: 'Dalam Al-Muqaddimah, Ibnu Khaldun mensyaratkan sumber air tawar yang dekat dan melimpah sebelum mendirikan pemukiman atau sentra ekonomi.',
    aufAction: 'Wakaf sumur bor dan pipa irigasi komunal di kawasan Indonesia Timur & pesisir rawan kekeringan.',
    platformModuleTab: 'map',
    platformModuleLabel: 'Peta AI Prediktif',
    inventoryCategories: ['Kesehatan', 'Logistik Darurat'],
    baseImpactUnitLabel: 'KK menerima akses sanitasi & air bersih',
    unitCostIdr: 500000,
    defaultAkad: 'Wakaf Produktif - Sumur & Air Bersih (SDG 6)',
    progressScore: 68,
  },
  {
    number: 7,
    code: 'SDG 7',
    color: '#FCC30B',
    titleId: 'Energi Bersih dan Terjangkau',
    titleEn: 'Affordable and Clean Energy',
    titleAr: 'طاقة نظيفة وبأسعار معقولة',
    shortLabelId: 'Energi Surya',
    pillar: 'Ekonomi',
    maqashid: ['Hifzh al-Mal', 'Hifzh an-Nafs'],
    asnafTargets: ['Miskin', 'Fisabilillah'],
    unDescriptionId: 'Menjamin akses energi yang terjangkau, andal, berkelanjutan, dan modern bagi semua.',
    unDescriptionEn: 'Ensure access to affordable, reliable, sustainable and modern energy for all.',
    keyTargets: ['7.1 Akses energi terjangkau untuk desa', '7.2 Peningkatan porsi energi terbarukan surya'],
    khaldunPrincipleTitle: 'Efisiensi Sarana Produksi Mandiri',
    khaldunRelation: 'Penggunaan teknologi terbarukan menekan biaya operasional pengeringan gabah dan cold storage nelayan sehingga margin petani/nelayan tidak habis untuk biaya listrik.',
    aufAction: 'Wakaf panel surya untuk mesin penggilingan padi dan rantai dingin ikan komunal.',
    platformModuleTab: 'community-synergy',
    platformModuleLabel: 'Peta Sinergi Komunitas',
    inventoryCategories: ['Modal Usaha'],
    baseImpactUnitLabel: 'Koperasi desa terpasang pengering/pendingin surya',
    unitCostIdr: 6000000,
    defaultAkad: 'Wakaf Produktif - Panel Surya UMKM (SDG 7)',
    progressScore: 64,
  },
  {
    number: 8,
    code: 'SDG 8',
    color: '#A21942',
    titleId: 'Pekerjaan Layak dan Pertumbuhan Ekonomi',
    titleEn: 'Decent Work and Economic Growth',
    titleAr: 'العمل اللائق ونمو الاقتصاد',
    shortLabelId: 'Kerja & UMKM',
    pillar: 'Ekonomi',
    maqashid: ['Hifzh al-Mal', 'Hifzh an-Nafs'],
    asnafTargets: ['Miskin', 'Fakir', 'Gharimin'],
    unDescriptionId: 'Mendorong pertumbuhan ekonomi inklusif dan berkelanjutan serta kesempatan kerja produktif dan layak bagi semua.',
    unDescriptionEn: 'Promote sustained, inclusive and sustainable economic growth, full and productive employment.',
    keyTargets: ['8.3 Dukung UMKM, penciptaan kerja & akses modal halal', '8.10 Akses layanan keuangan adil tanpa riba'],
    khaldunPrincipleTitle: 'Taqsim al-A\'mal & Perputaran Cepat',
    khaldunRelation: 'Inti Al-Muqaddimah: kemakmuran bangsa lahir dari pembagian kerja (division of labor) yang menghasilkan surplus riil dan upah adil.',
    aufAction: 'Syirkah musyarakah/mudharabah dengan perputaran kas kontan cepat tanpa jerat bunga.',
    platformModuleTab: 'investment',
    platformModuleLabel: 'Investasi Produktif',
    inventoryCategories: ['Modal Usaha'],
    baseImpactUnitLabel: 'Unit gerobak / modal kerja UMKM syirkah',
    unitCostIdr: 3200000,
    defaultAkad: 'Syirkah Modal Usaha UMKM Halal (SDG 8)',
    progressScore: 90,
  },
  {
    number: 9,
    code: 'SDG 9',
    color: '#FD6925',
    titleId: 'Industri, Inovasi dan Infrastruktur',
    titleEn: 'Industry, Innovation and Infrastructure',
    titleAr: 'الصناعة والابتكار والهياكل الأساسية',
    shortLabelId: 'Inovasi WMS',
    pillar: 'Ekonomi',
    maqashid: ['Hifzh al-Mal', 'Hifzh al-Aql'],
    asnafTargets: ['Amil', 'Miskin', 'Fisabilillah'],
    unDescriptionId: 'Membangun infrastruktur tangguh, meningkatkan industri inklusif dan berkelanjutan, serta mendorong inovasi.',
    unDescriptionEn: 'Build resilient infrastructure, promote inclusive industrialization and foster innovation.',
    keyTargets: ['9.3 Integrasi usaha kecil ke rantai nilai', '9.c Akses teknologi digital & pelacakan transparan'],
    khaldunPrincipleTitle: 'Modernisasi Rantai Nilai & Teknologi Amanah',
    khaldunRelation: 'Peradaban maju karena menguasai industri pengolahan (Sana\'i) bernilai tambah tinggi, bukan menjual bahan mentah murah.',
    aufAction: 'Infrastruktur WMS QR-Code, POS syariah, dan smart contract audit 0 gas fee untuk memotong biaya perantara.',
    platformModuleTab: 'protocol',
    platformModuleLabel: 'Protokol Muqaddimah',
    inventoryCategories: ['Modal Usaha', 'Logistik Darurat'],
    baseImpactUnitLabel: 'Sentra UMKM terintegrasi QR WMS & smart contract',
    unitCostIdr: 2500000,
    defaultAkad: 'Wakaf Teknologi & Infrastruktur Umat (SDG 9)',
    progressScore: 81,
  },
  {
    number: 10,
    code: 'SDG 10',
    color: '#DD1367',
    titleId: 'Berkurangnya Kesenjangan',
    titleEn: 'Reduced Inequalities',
    titleAr: 'الحد من أوجه عدم المساواة',
    shortLabelId: 'Adil & Inklusif',
    pillar: 'Ekonomi',
    maqashid: ['Hifzh al-Mal', 'Hifzh an-Nafs'],
    asnafTargets: ['Fakir', 'Miskin', 'Gharimin', 'Riqab', 'Ibnu Sabil'],
    unDescriptionId: 'Mengurangi kesenjangan pendapatan dan peluang di dalam maupun antarwilayah.',
    unDescriptionEn: 'Reduce inequality within and among countries.',
    keyTargets: ['10.1 Pertumbuhan pendapatan 40% lapisan terbawah', '10.4 Kebijakan fiskal & redistribusi berkeadilan'],
    khaldunPrincipleTitle: 'Redistribusi Agar Harta Tidak Berputar di Kalangan Elit',
    khaldunRelation: 'Menghindari ketimpangan struktural (QS. Al-Hasyr: 7) melalui zakat mal 2.5% otomatis dan penghapusan bunga rentenir bagi asnaf Gharimin.',
    aufAction: 'Membagi keuntungan perniagaan secara proporsional serta membebaskan pedagang kecil dari jeratan ijon.',
    platformModuleTab: 'calculator',
    platformModuleLabel: 'Kalkulator Zakat Mal',
    inventoryCategories: ['Pangan', 'Modal Usaha'],
    baseImpactUnitLabel: 'Keluarga Gharimin terbebas dari hutang rentenir',
    unitCostIdr: 5000000,
    defaultAkad: 'Zakat Gharimin - Pembebasan Riba (SDG 10)',
    progressScore: 86,
  },
  {
    number: 11,
    code: 'SDG 11',
    color: '#FD9D24',
    titleId: 'Kota dan Permukiman Berkelanjutan',
    titleEn: 'Sustainable Cities and Communities',
    titleAr: 'مدن ومجتمعات محلية مستدامة',
    shortLabelId: 'Kota Baldatun',
    pillar: 'Ekonomi',
    maqashid: ['Hifzh an-Nafs', 'Hifzh al-Mal'],
    asnafTargets: ['Miskin', 'Fakir', 'Fisabilillah'],
    unDescriptionId: 'Menjadikan kota dan permukiman inklusif, aman, tangguh, dan berkelanjutan.',
    unDescriptionEn: 'Make cities and human settlements inclusive, safe, resilient and sustainable.',
    keyTargets: ['11.3 Urbanisasi inklusif & perencanaan partisipatif', '11.b Ketahanan terhadap bencana & krisis lokal'],
    khaldunPrincipleTitle: 'Konsep Baldatun Thoyyibatun & Bina\' al-Mudun',
    khaldunRelation: 'Mewujudkan kecamatan berdaya dengan tata ruang hijau, pasar rakyat bebas pungli, lumbung desa, dan solidaritas rukun warga.',
    aufAction: 'Membangun ekosistem pasar rakyat yang terbuka dan ramah bagi pedagang kecil.',
    platformModuleTab: 'baldatun-district',
    platformModuleLabel: 'Kecamatan Baldatun',
    inventoryCategories: ['Logistik Darurat', 'Pangan'],
    baseImpactUnitLabel: 'Paket sembako & ketahanan RW per wilayah',
    unitCostIdr: 220000,
    defaultAkad: 'Infaq Pembangunan Kecamatan Baldatun (SDG 11)',
    progressScore: 82,
  },
  {
    number: 12,
    code: 'SDG 12',
    color: '#BF8B2E',
    titleId: 'Konsumsi dan Produksi Bertanggung Jawab',
    titleEn: 'Responsible Consumption and Production',
    titleAr: 'الاستهلاك والإنتاج المسؤولان',
    shortLabelId: 'Anti-Rafahiyah',
    pillar: 'Lingkungan',
    maqashid: ['Hifzh al-Mal', 'Hifzh an-Nasl'],
    asnafTargets: ['Miskin', 'Fakir'],
    unDescriptionId: 'Menjamin pola konsumsi dan produksi yang berkelanjutan serta meminimalkan limbah pangan dan sumber daya.',
    unDescriptionEn: 'Ensure sustainable consumption and production patterns.',
    keyTargets: ['12.3 Pangkas pemborosan pangan', '12.5 Ekonomi sirkular melalui daur ulang & guna ulang'],
    khaldunPrincipleTitle: 'Anti-Rafahiyah & Simbiosis Limbah Sirkular',
    khaldunRelation: 'Ibnu Khaldun mengingatkan bahwa kemewahan konsumtif (Rafahiyah) merusak daya produksi bangsa. Sebaliknya, ekonomi sirkular mengubah jerami/kompos menjadi input ternak & tani.',
    aufAction: 'Mengalihkan surplus konsumsi mewah menjadi aset produktif dan rantai pasok zero-waste.',
    platformModuleTab: 'figures-economy',
    platformModuleLabel: 'Tokoh & Ekonomi',
    inventoryCategories: ['Modal Usaha', 'Pangan'],
    baseImpactUnitLabel: 'Paket ternak bergulir & pertanian sirkular',
    unitCostIdr: 2500000,
    defaultAkad: 'Syirkah Pertanian Sirkular Zero-Waste (SDG 12)',
    progressScore: 85,
  },
  {
    number: 13,
    code: 'SDG 13',
    color: '#3F7E44',
    titleId: 'Penanganan Perubahan Iklim',
    titleEn: 'Climate Action',
    titleAr: 'العمل المناخي',
    shortLabelId: 'Tangguh Iklim',
    pillar: 'Lingkungan',
    maqashid: ['Hifzh an-Nafs', 'Hifzh an-Nasl'],
    asnafTargets: ['Fakir', 'Miskin', 'Ibnu Sabil'],
    unDescriptionId: 'Mengambil tindakan cepat untuk mengatasi perubahan iklim dan memperkuat ketahanan menghadapi bencana alam.',
    unDescriptionEn: 'Take urgent action to combat climate change and its impacts.',
    keyTargets: ['13.1 Perkuat ketahanan adaptasi bencana iklim', '13.3 Literasi mitigasi iklim masyarakat desa'],
    khaldunPrincipleTitle: 'Antisipasi Siklus Krisis & Peringatan Dini',
    khaldunRelation: 'Masyarakat dengan kohesi \'Ashabiyyah kuat dan logistik tanggap bencana lebih tahan menghadapi gagal panen dan cuaca ekstrem.',
    aufAction: 'Cadangan dana cepat tanggap dan pemetaan AI prediktif kerentanan regional.',
    platformModuleTab: 'map',
    platformModuleLabel: 'Peta AI Prediktif',
    inventoryCategories: ['Logistik Darurat', 'Kesehatan'],
    baseImpactUnitLabel: 'Paket logistik tanggap bencana iklim',
    unitCostIdr: 220000,
    defaultAkad: 'Infaq Tanggap Iklim & Bencana (SDG 13)',
    progressScore: 71,
  },
  {
    number: 14,
    code: 'SDG 14',
    color: '#0A97D9',
    titleId: 'Ekosistem Lautan',
    titleEn: 'Life Below Water',
    titleAr: 'الحياة تحت الماء',
    shortLabelId: 'Maritim Lestari',
    pillar: 'Lingkungan',
    maqashid: ['Hifzh an-Nafs', 'Hifzh al-Mal'],
    asnafTargets: ['Miskin', 'Fakir'],
    unDescriptionId: 'Melestarikan dan memanfaatkan secara berkelanjutan sumber daya kelautan dan perikanan pesisir.',
    unDescriptionEn: 'Conserve and sustainably use the oceans, seas and marine resources.',
    keyTargets: ['14.4 Penangkapan ikan berkelanjutan', '14.b Akses pasar langsung bagi nelayan tradisional'],
    khaldunPrincipleTitle: 'Kedaulatan Rantai Dingin Pesisir',
    khaldunRelation: 'Memperkuat koperasi nelayan pesisir agar hasil tangkapan ramah lingkungan tidak busuk atau dipermainkan harga tengkulak.',
    aufAction: 'Menyediakan jaring ramah lingkungan dan armada cold storage tenaga surya bagi nelayan.',
    platformModuleTab: 'community-synergy',
    platformModuleLabel: 'Kawasan Pantura D3.js',
    inventoryCategories: ['Modal Usaha'],
    baseImpactUnitLabel: 'Paket dukungan jaring & rantai dingin nelayan',
    unitCostIdr: 4000000,
    defaultAkad: 'Infaq Produktif - Koperasi Nelayan Lestari (SDG 14)',
    progressScore: 74,
  },
  {
    number: 15,
    code: 'SDG 15',
    color: '#56C02B',
    titleId: 'Ekosistem Daratan',
    titleEn: 'Life on Land',
    titleAr: 'الحياة في البر',
    shortLabelId: 'Tani Organik',
    pillar: 'Lingkungan',
    maqashid: ['Hifzh an-Nasl', 'Hifzh al-Mal'],
    asnafTargets: ['Fakir', 'Miskin'],
    unDescriptionId: 'Melindungi, memulihkan, dan mendorong pemanfaatan berkelanjutan ekosistem daratan dan kesuburan lahan.',
    unDescriptionEn: 'Protect, restore and promote sustainable use of terrestrial ecosystems.',
    keyTargets: ['15.3 Pulihkan lahan terdegradasi melalui pertanian organik', '15.9 Integrasikan nilai ekologi dalam ekonomi lokal'],
    khaldunPrincipleTitle: 'Pelestarian Lahan & Tanah Ulayat',
    khaldunRelation: 'Pupuk hayati organik dan rotasi tanaman menjaga kesuburan lahan untuk generasi mendatang, menghindari ekstraksi serakah jangka pendek.',
    aufAction: 'Mendanai bibit organik dan kompos fermentasi bebas pestisida kimia.',
    platformModuleTab: 'investment',
    platformModuleLabel: 'Agribisnis Syariah',
    inventoryCategories: ['Modal Usaha', 'Pangan'],
    baseImpactUnitLabel: 'Paket bibit organik & pupuk hayati petani',
    unitCostIdr: 1500000,
    defaultAkad: 'Zakat Pertanian - Bibit Organik (SDG 15)',
    progressScore: 77,
  },
  {
    number: 16,
    code: 'SDG 16',
    color: '#00689D',
    titleId: 'Perdamaian, Keadilan dan Kelembagaan Tangguh',
    titleEn: 'Peace, Justice and Strong Institutions',
    titleAr: 'السلام والعدل والمؤسسات القوية',
    shortLabelId: 'Audit & Amanah',
    pillar: 'Hukum & Kemitraan',
    maqashid: ['Hifzh ad-Din', 'Hifzh al-Mal'],
    asnafTargets: ['Amil', 'Gharimin', 'Muallaf'],
    unDescriptionId: 'Membangun lembaga yang efektif, akuntabel, dan transparan serta menjamin akses keadilan bagi semua.',
    unDescriptionEn: 'Promote peaceful and inclusive societies and build effective, accountable institutions.',
    keyTargets: ['16.5 Kurangi korupsi & suap', '16.6 Lembaga yang transparan dan akuntabel secara publik'],
    khaldunPrincipleTitle: 'Az-Zulmu Mu\'dzin bi Kharab al-\'Umran',
    khaldunRelation: 'Kaidah emas Ibnu Khaldun: ketidakadilan, pungli, dan penyalahgunaan wewenang adalah pertanda keruntuhan peradaban.',
    aufAction: 'Transparansi mutlak melalui ledger smart contract terbuka, audit syariah, dan pelaporan publik.',
    platformModuleTab: 'blockchain',
    platformModuleLabel: 'Transparansi Smart Contract',
    inventoryCategories: ['Pendidikan'],
    baseImpactUnitLabel: 'Transaksi ZISWAF teraudit publik on-chain',
    unitCostIdr: 100000,
    defaultAkad: 'Wakaf Tata Kelola & Audit Transparan (SDG 16)',
    progressScore: 95,
  },
  {
    number: 17,
    code: 'SDG 17',
    color: '#19486A',
    titleId: 'Kemitraan untuk Mencapai Tujuan',
    titleEn: 'Partnerships for the Goals',
    titleAr: 'عقد الشراكات لتحقيق الأهداف',
    shortLabelId: 'Jejaring Ashabiyyah',
    pillar: 'Hukum & Kemitraan',
    maqashid: ['Hifzh ad-Din', 'Hifzh al-Mal'],
    asnafTargets: ['Amil', 'Fisabilillah', 'Muallaf'],
    unDescriptionId: 'Memperkuat sarana pelaksanaan dan merevitalisasi kemitraan global maupun antarkomunitas untuk pembangunan berkelanjutan.',
    unDescriptionEn: 'Strengthen the means of implementation and revitalize partnerships for sustainable development.',
    keyTargets: ['17.16 Kemitraan multipihak', '17.17 Kerja sama masyarakat sipil, wirausaha, dan lembaga sosial'],
    khaldunPrincipleTitle: 'Kekuatan Kohesi Sosial (\'Ashabiyyah)',
    khaldunRelation: 'Tidak ada kemakmuran besar yang dibangun sendirian. Sinergi muzakki, mustahik, ulama, petani, dan pengembang teknologi melipatgandakan dampak.',
    aufAction: 'Kolaborasi syirkah antardaerah, pertukaran keahlian, dan pelaporan multi-bahasa.',
    platformModuleTab: 'ashabiyyah',
    platformModuleLabel: 'Peta Ashabiyyah',
    inventoryCategories: ['Modal Usaha', 'Pendidikan'],
    baseImpactUnitLabel: 'Kemitraan syirkah komunitas terhubung',
    unitCostIdr: 1000000,
    defaultAkad: 'Infaq Sinergi Komunitas Ashabiyyah (SDG 17)',
    progressScore: 89,
  },
];

// Explicit mappings from platform transactions to SDGs
export const TX_SDG_MAP: Record<string, number[]> = {
  'tx-001': [1, 5, 8],      // Ibu Aminah jamu UMKM
  'tx-002': [2, 12, 15],    // Pak Ahmad tani padi organik
  'tx-003': [4, 10, 17],    // Ust. Mansyur guru ngaji pesisir
  'tx-004': [1, 10, 16],    // Bpk. Mulyono gharimin bebas rentenir
  'tx-005': [7, 8, 14],     // Koperasi Nelayan Muara Angke
};

// Explicit mappings from platform campaigns to SDGs
export const CAMPAIGN_SDG_MAP: Record<string, number[]> = {
  'cmp-01': [1, 5, 8, 12],  // Ekonomi Produktif Syirkah
  'cmp-02': [2, 11, 15],    // Lumbung Beras & Pangan
  'cmp-03': [1, 10, 16],    // Baitul Maal Anti-Riba Gharimin
  'cmp-04': [4, 8, 9, 17],  // Beasiswa Vokasi Fiqih & Digital
};

export const ASNAF_SDG_MAP: Record<AsnafType, number[]> = {
  Fakir: [1, 2, 3, 6],
  Miskin: [1, 2, 5, 8, 11, 14],
  Amil: [9, 16, 17],
  Muallaf: [10, 16, 17],
  Riqab: [10, 16],
  Gharimin: [1, 8, 10, 16],
  Fisabilillah: [4, 7, 11, 17],
  'Ibnu Sabil': [2, 3, 4, 10, 13],
};

export function inferTxSdgs(tx: BlockchainTransaction): number[] {
  if (TX_SDG_MAP[tx.id]) return TX_SDG_MAP[tx.id];
  const text = `${tx.akad} ${tx.recipientName}`.toLowerCase();
  const matched = new Set<number>([16]); // All on-chain txs contribute to SDG 16 transparency
  if (text.includes('sdg ')) {
    const numMatch = text.match(/sdg\s*(\d+)/);
    if (numMatch) {
      const n = parseInt(numMatch[1], 10);
      if (n >= 1 && n <= 17) matched.add(n);
    }
  }
  if (text.includes('pangan') || text.includes('beras') || text.includes('tani')) matched.add(2);
  if (text.includes('kesehatan') || text.includes('sanitasi') || text.includes('obat')) matched.add(3);
  if (text.includes('beasiswa') || text.includes('pendidikan') || text.includes('guru')) matched.add(4);
  if (text.includes('air') || text.includes('sumur')) matched.add(6);
  if (text.includes('surya') || text.includes('energi')) matched.add(7);
  if (text.includes('umkm') || text.includes('modal') || text.includes('usaha') || text.includes('syirkah')) matched.add(8);
  if (text.includes('gharimin') || text.includes('riba') || text.includes('hutang')) matched.add(10);
  if (text.includes('nelayan') || text.includes('ikan') || text.includes('laut')) matched.add(14);
  if (ASNAF_SDG_MAP[tx.asnafCategory]?.[0]) matched.add(ASNAF_SDG_MAP[tx.asnafCategory][0]);
  return Array.from(matched).sort((a, b) => a - b);
}

export function getCampaignSdgs(campaign: DonationCampaign): number[] {
  return CAMPAIGN_SDG_MAP[campaign.id] || ASNAF_SDG_MAP[campaign.asnafTarget] || [1, 17];
}

export function getMustahikSdgs(m: MustahikRecord): number[] {
  const base = ASNAF_SDG_MAP[m.asnaf] || [1];
  const req = m.requestedHelp.toLowerCase();
  const res = new Set<number>(base);
  if (req.includes('jamu') || req.includes('jahit')) res.add(5);
  if (req.includes('padi') || req.includes('tani')) res.add(15);
  if (req.includes('guru') || req.includes('santri')) res.add(4);
  return Array.from(res).sort((a, b) => a - b);
}

export function computeSdgFinancials(
  transactions: BlockchainTransaction[],
  campaigns: DonationCampaign[],
  mustahikList: MustahikRecord[]
) {
  const byGoal: Record<
    number,
    {
      txAmountIdr: number;
      txCount: number;
      campaignCollectedIdr: number;
      campaignTargetIdr: number;
      campaignCount: number;
      mustahikCount: number;
      linkedTxs: BlockchainTransaction[];
      linkedCampaigns: DonationCampaign[];
      linkedMustahik: MustahikRecord[];
    }
  > = {};

  for (let i = 1; i <= 17; i++) {
    byGoal[i] = {
      txAmountIdr: 0,
      txCount: 0,
      campaignCollectedIdr: 0,
      campaignTargetIdr: 0,
      campaignCount: 0,
      mustahikCount: 0,
      linkedTxs: [],
      linkedCampaigns: [],
      linkedMustahik: [],
    };
  }

  transactions.forEach((tx) => {
    const goals = inferTxSdgs(tx);
    goals.forEach((g) => {
      if (byGoal[g]) {
        byGoal[g].txAmountIdr += tx.amountIdr;
        byGoal[g].txCount += 1;
        byGoal[g].linkedTxs.push(tx);
      }
    });
  });

  campaigns.forEach((cmp) => {
    const goals = getCampaignSdgs(cmp);
    goals.forEach((g) => {
      if (byGoal[g]) {
        byGoal[g].campaignCollectedIdr += cmp.collectedAmountIdr;
        byGoal[g].campaignTargetIdr += cmp.targetAmountIdr;
        byGoal[g].campaignCount += 1;
        byGoal[g].linkedCampaigns.push(cmp);
      }
    });
  });

  mustahikList.forEach((m) => {
    const goals = getMustahikSdgs(m);
    goals.forEach((g) => {
      if (byGoal[g]) {
        byGoal[g].mustahikCount += 1;
        byGoal[g].linkedMustahik.push(m);
      }
    });
  });

  return byGoal;
}
