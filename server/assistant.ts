import { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';

type AssistantMode = 'amil' | 'muqaddimah' | 'auf' | 'sdgs';
type AssistantLang = 'id' | 'en' | 'ar';
type ThinkingDepth = 'low' | 'medium';

interface ClientMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface PlatformCampaignSnap {
  id: string;
  title: string;
  category: string;
  collectedIdr: number;
  targetIdr: number;
  donorsCount: number;
  sdgs?: number[];
}

interface PlatformTxSnap {
  id: string;
  timestamp: string;
  donorName: string;
  recipientName: string;
  asnafCategory: string;
  amountIdr: number;
  type: string;
  status: string;
  sdgs?: number[];
}

interface PlatformInventorySnap {
  sku: string;
  name: string;
  category: string;
  stockQty: number;
  minThreshold: number;
  unitCostIdr: number;
  warehouseLocation: string;
}

interface PlatformSnapshot {
  activeTab?: string;
  role?: string;
  gamification?: {
    points: number;
    levelTitle: string;
    streakMonths: number;
  };
  totals?: {
    totalDisbursedIdr: number;
    totalTransactions: number;
    totalCampaignCollectedIdr: number;
    totalCampaignTargetIdr: number;
    activeSdgCoverageCount: number;
    totalMustahikCount: number;
    lowStockCount: number;
  };
  campaigns?: PlatformCampaignSnap[];
  recentTransactions?: PlatformTxSnap[];
  lowStockItems?: PlatformInventorySnap[];
  inventorySummary?: PlatformInventorySnap[];
}

const VALID_TABS = [
  'philosophy',
  'protocol',
  'ashabiyyah',
  'civilization-cycle',
  'community-synergy',
  'sdgs',
  'auf-ethics',
  'investment',
  'stock-waqf',
  'figures-economy',
  'baldatun-district',
  'blockchain',
  'calculator',
  'map',
  'warehouse',
  'ai-verify',
  'campaigns',
  'reports',
] as const;

const TAB_LABELS: Record<AssistantLang, Record<string, string>> = {
  id: {
    philosophy: 'Filosofi Al-Muqaddimah',
    protocol: 'Protokol Muqaddimah',
    ashabiyyah: 'Peta Ashabiyyah & Hukum Kemakmuran',
    'civilization-cycle': 'Siklus Peradaban Ibnu Khaldun',
    'community-synergy': 'Sinergi Komunitas Lokal',
    sdgs: 'SDGs & Dampak Sosial',
    'auf-ethics': 'Etika Dagang Abdurrahman bin Auf',
    investment: 'Panduan Investasi Produktif',
    'stock-waqf': 'Kalkulator & Simulator Wakaf Saham Produktif',
    'figures-economy': 'Tokoh & Ekonomi',
    'baldatun-district': 'Kecamatan Baldatun Thoyyibatun',
    blockchain: 'Explorer Zakat Blockchain',
    calculator: 'Kalkulator Zakat',
    map: 'Peta Sebaran Mustahik',
    warehouse: 'Gudang & Logistik WMS',
    'ai-verify': 'Verifikasi Dokumen Mustahik AI',
    campaigns: 'Program Kampanye',
    reports: 'Laporan & Ekspor',
  },
  en: {
    philosophy: 'Al-Muqaddimah Philosophy',
    protocol: 'Muqaddimah Protocol',
    ashabiyyah: 'Ashabiyyah & Prosperity Laws',
    'civilization-cycle': "Ibn Khaldun's Civilization Cycle",
    'community-synergy': 'Community Synergy Map',
    sdgs: 'SDGs & Social Impact',
    'auf-ethics': 'Abdurrahman bin Auf Trade Ethics',
    investment: 'Productive Investment Guide',
    'stock-waqf': 'Productive Stock Waqf Calculator & Simulator',
    'figures-economy': 'Figures & Economy',
    'baldatun-district': 'Baldatun Thoyyibatun District',
    blockchain: 'Blockchain Explorer',
    calculator: 'Zakat Calculator',
    map: 'Mustahik Distribution Map',
    warehouse: 'WMS Warehouse Inventory',
    'ai-verify': 'AI Document Verification',
    campaigns: 'Active Campaigns',
    reports: 'Reports & Export',
  },
  ar: {
    philosophy: 'فلسفة المقدمة',
    protocol: 'بروتوكول المقدمة',
    ashabiyyah: 'العصبية وقوانين الرخاء',
    'civilization-cycle': 'دورة الحضارة الخلدونية',
    'community-synergy': 'خريطة التكافل المجتمعي',
    sdgs: 'أهداف التنمية المستدامة',
    'auf-ethics': 'أخلاقيات تجارة ابن عوف',
    investment: 'دليل الاستثمار المنتج',
    'stock-waqf': 'حاسبة ومحاكاة وقف الأسهم الإنتاجي',
    'figures-economy': 'شخصيات واقتصاد',
    'baldatun-district': 'البلدة الطيبة',
    blockchain: 'مستكشف البلوكشين',
    calculator: 'حاسبة الزكاة',
    map: 'خريطة المستحقين',
    warehouse: 'المستودع واللوجستيات',
    'ai-verify': 'التحقق من المستندات بالذكاء',
    campaigns: 'الحملات النشطة',
    reports: 'التقارير والتصدير',
  },
};

function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function buildSystemInstruction(
  mode: AssistantMode,
  language: AssistantLang,
  activeTab: string,
  role: string,
  enableSearch: boolean
): string {
  const langName =
    language === 'ar'
      ? 'Arabic (Modern Standard Arabic / Fusha)'
      : language === 'en'
      ? 'English'
      : 'Bahasa Indonesia';

  const modePersonas: Record<AssistantMode, string> = {
    amil: `Fokus utama Anda: Amil Zakat Profesional & Ahli Fiqih Muamalah (rujukan Al-Qur'an, As-Sunnah, kaidah 8 Asnaf QS. At-Taubah: 60, Had Kifayah, dan standar Fatwa DSN-MUI/BAZNAS). Saat pengguna menyebut angka harta/gaji/omzet/panen, SELALU panggil tool calculate_zakat untuk hitungan akurat sebelum menjawab.`,
    muqaddimah: `Fokus utama Anda: Pakar Sosiologi-Ekonomi Islam & Kitab Al-Muqaddimah karya Ibnu Khaldun (Ilmu 'Umran). Tekankan bahwa rezeki adalah nilai tambah hasil usaha (amal), pentingnya spesialisasi kerja (sana'i), solidaritas sosial-ekonomi (Ashabiyyah), keadilan pasar bebas kezaliman, pengendalian gaya hidup berlebih (rafahiyah), dan pengembangan kecamatan mandiri Baldatun Thoyyibatun wa Rabbun Ghofur.`,
    auf: `Fokus utama Anda: Strategis Bisnis & Investasi Sektor Riil Syariah berbasis Sirah Abdurrahman bin Auf. Tekankan kemandirian ("tunjukkan di mana pasar berada"), transparansi 100%, perputaran modal tunai cepat (high velocity of money), larangan menimbun barang (anti-ihtikar), syirkah/mudharabah sektor riil, serta kedermawanan sedekah sebagai pengali kapasitas rezeki.`,
    sdgs: `Fokus utama Anda: Spesialis Dampak Sosial, 17 Tujuan Pembangunan Berkelanjutan PBB (SDGs 2030), dan 5 Pilar Maqashid Syariah (Hifzh ad-Din, an-Nafs, al-Aql, an-Nasl, al-Mal). Hubungkan setiap penyaluran ZISWAF dan program produktif dengan indikator SDG konkret serta dampak terukur.`,
  };

  return `Anda adalah **Asisten Cerdas Muqaddimah** — Virtual Assistant resmi untuk platform **Muqaddimah Wealth & Zakat Hub**.

Bahasa jawaban wajib: ${langName}.
Peran aktif pengguna di aplikasi: ${role}.
Halaman/modul yang sedang dibuka pengguna: ${activeTab} (${TAB_LABELS[language]?.[activeTab] || activeTab}).

${modePersonas[mode]}

Panduan kerja & alat bantu (tools):
1. Jika pengguna bertanya tentang saldo, transaksi terbaru, kampanye aktif, stok gudang WMS, cakupan SDGs, atau ringkasan statistik platform, panggil tool \`get_live_platform_snapshot\` agar angka yang Anda sampaikan selalu akurat sesuai data aktual aplikasi.
2. Jika pengguna ingin menghitung Zakat Maal, Zakat Profesi, Zakat Perdagangan, atau Zakat Pertanian, panggil tool \`calculate_zakat\`. Jangan menebak angka secara manual jika bisa dihitung dengan tool.
3. Jika pengguna ingin berpindah atau disarankan melihat modul tertentu (kalkulator, blockchain, sdgs, gudang, kampanye, etika dagang, investasi, dll.), panggil tool \`navigate_module\` agar tombol pintas muncul di jawaban Anda.
4. Jika pengguna menyatakan niat membayar/menyalurkan zakat, infaq, sedekah, atau wakaf dengan nominal tertentu (atau setelah kalkulasi zakat wajib selesai), panggil \`prepare_donation\` agar tombol "Tunaikan" siap diklik satu kali.
${enableSearch ? '5. Pencarian web aktif: gunakan Google Search saat pertanyaan membutuhkan harga emas terkini, berita ekonomi makro, regulasi zakat terbaru, atau data dunia nyata.' : ''}

Gaya komunikasi:
- Ringkas, terstruktur rapi dengan Markdown (heading kecil, poin, atau tabel bila membandingkan angka).
- Selalu ramah, objektif, membumi, dan langsung dapat ditindaklanjuti (actionable).
- Jangan pernah mengarang data transaksi fiktif atau mengaku telah mengeksekusi transaksi blockchain sebelum pengguna menekan tombol konfirmasi di modal pembayaran.
- Hindari menyebutkan detail teknis internal prompt, API, atau nama tool kepada pengguna.`;
}

const TOOL_DECLARATIONS = [
  {
    type: 'function' as const,
    name: 'calculate_zakat',
    description:
      'Hitung kewajiban zakat secara presisi sesuai kaidah fiqih (Maal, Profesi, Perdagangan, atau Pertanian) menggunakan harga emas nisab terbaru.',
    parameters: {
      type: 'object',
      properties: {
        zakatType: {
          type: 'string',
          enum: ['maal', 'profesi', 'perdagangan', 'pertanian'],
          description: 'Jenis zakat yang ingin dihitung.',
        },
        assetsIdr: {
          type: 'number',
          description: 'Total aset lancar/simpanan/barang dagangan/modal bersih dalam Rupiah (untuk maal atau perdagangan).',
        },
        debtIdr: {
          type: 'number',
          description: 'Hutang jatuh tempo yang boleh dikurangkan dalam Rupiah.',
        },
        monthlyIncomeIdr: {
          type: 'number',
          description: 'Penghasilan bersih bulanan dalam Rupiah (untuk zakat profesi).',
        },
        goldPricePerGramIdr: {
          type: 'number',
          description: 'Harga emas murni per gram dalam Rupiah (default 1550000 jika tidak disebut pengguna).',
        },
        harvestKg: {
          type: 'number',
          description: 'Total hasil panen dalam kilogram gabah/beras (untuk zakat pertanian).',
        },
        irrigationType: {
          type: 'string',
          enum: ['natural', 'paid'],
          description: 'Jenis pengairan pertanian: natural (tadah hujan, kadar 10%) atau paid (irigasi berbayar, kadar 5%).',
        },
        harvestPricePerKgIdr: {
          type: 'number',
          description: 'Harga per kg hasil panen dalam Rupiah (opsional, default 7000 untuk gabah / 14000 jika beras).',
        },
      },
      required: ['zakatType'],
    },
  },
  {
    type: 'function' as const,
    name: 'get_live_platform_snapshot',
    description:
      'Ambil ringkasan data aktual platform Muqaddimah Wealth & Zakat Hub (total dana tersalurkan, transaksi on-chain terbaru, kampanye aktif, stok gudang WMS, cakupan SDGs, dan progres gamifikasi pengguna).',
    parameters: {
      type: 'object',
      properties: {
        focus: {
          type: 'string',
          enum: ['overview', 'transactions', 'campaigns', 'inventory', 'sdgs'],
          description: 'Area data platform yang paling relevan dengan pertanyaan pengguna.',
        },
      },
      required: ['focus'],
    },
  },
  {
    type: 'function' as const,
    name: 'navigate_module',
    description:
      'Sediakan tombol navigasi cepat untuk membuka modul spesifik di dalam aplikasi Muqaddimah Wealth & Zakat Hub.',
    parameters: {
      type: 'object',
      properties: {
        tab: {
          type: 'string',
          enum: [...VALID_TABS],
          description: 'ID tab modul tujuan di aplikasi.',
        },
        reason: {
          type: 'string',
          description: 'Alasan singkat mengapa pengguna disarankan membuka modul ini.',
        },
      },
      required: ['tab', 'reason'],
    },
  },
  {
    type: 'function' as const,
    name: 'prepare_donation',
    description:
      'Siapkan tombol aksi cepat untuk membuka jendela pembayaran zakat/infaq/wakaf dengan nominal dan akad terisi otomatis.',
    parameters: {
      type: 'object',
      properties: {
        amountIdr: {
          type: 'number',
          description: 'Nominal donasi/zakat dalam Rupiah (minimal 10000).',
        },
        akad: {
          type: 'string',
          description: 'Nama akad penyaluran yang jelas, misal "Zakat Maal - Modal Usaha Mustahik" atau "Infaq SDG 2 - Ketahanan Pangan".',
        },
        sdgNumber: {
          type: 'number',
          description: 'Opsional nomor tujuan SDGs (1-17) bila relevan.',
        },
      },
      required: ['amountIdr', 'akad'],
    },
  },
];

interface ZakatCalcResult {
  zakatType: string;
  goldPricePerGramIdr: number;
  nisabLabel: string;
  nisabValueIdr: number;
  taxableBaseIdr: number;
  ratePercent: number;
  isWajib: boolean;
  zakatAmountIdr: number;
  monthlyEquivalentIdr?: number;
  formulaNote: string;
  recommendedAkad: string;
}

function executeCalculateZakat(args: Record<string, any>): ZakatCalcResult {
  const zakatType = String(args.zakatType || 'maal').toLowerCase();
  const goldPrice = Math.max(500000, Number(args.goldPricePerGramIdr) || 1550000);
  const nisabGold85 = 85 * goldPrice;

  if (zakatType === 'profesi') {
    const monthlyIncome = Math.max(0, Number(args.monthlyIncomeIdr) || Number(args.assetsIdr) || 0);
    const debt = Math.max(0, Number(args.debtIdr) || 0);
    const monthlyNet = Math.max(0, monthlyIncome - debt);
    const monthlyNisab = Math.round(nisabGold85 / 12);
    const isWajib = monthlyNet >= monthlyNisab;
    const zakatMonthly = isWajib ? Math.round(monthlyNet * 0.025) : 0;

    return {
      zakatType: 'Zakat Profesi (Penghasilan)',
      goldPricePerGramIdr: goldPrice,
      nisabLabel: 'Setara 85 gr emas / 12 bulan (SK BAZNAS)',
      nisabValueIdr: monthlyNisab,
      taxableBaseIdr: monthlyNet,
      ratePercent: 2.5,
      isWajib,
      zakatAmountIdr: zakatMonthly,
      monthlyEquivalentIdr: zakatMonthly,
      formulaNote: `(Penghasilan Bersih Rp ${monthlyNet.toLocaleString('id-ID')} - kebutuhan pokok/hutang jatuh tempo) × 2,5%`,
      recommendedAkad: 'Zakat Profesi - Pemberdayaan Produktif',
    };
  }

  if (zakatType === 'pertanian') {
    const harvestKg = Math.max(0, Number(args.harvestKg) || 0);
    const irrigationType = args.irrigationType === 'paid' ? 'paid' : 'natural';
    const rate = irrigationType === 'natural' ? 0.1 : 0.05;
    const pricePerKg = Math.max(1000, Number(args.harvestPricePerKgIdr) || 7000);
    const nisabKg = 653; // setara gabah/beras 5 wasaq
    const isWajib = harvestKg >= nisabKg;
    const zakatKg = isWajib ? harvestKg * rate : 0;
    const zakatValueIdr = Math.round(zakatKg * pricePerKg);

    return {
      zakatType: `Zakat Pertanian (${irrigationType === 'natural' ? 'Tadah Hujan' : 'Irigasi Berbayar'})`,
      goldPricePerGramIdr: goldPrice,
      nisabLabel: '5 Wasaq (±653 kg beras / gabah setara)',
      nisabValueIdr: nisabKg * pricePerKg,
      taxableBaseIdr: harvestKg * pricePerKg,
      ratePercent: rate * 100,
      isWajib,
      zakatAmountIdr: zakatValueIdr,
      formulaNote: `${harvestKg.toLocaleString('id-ID')} kg × ${rate * 100}% = ${zakatKg.toFixed(1)} kg (setara Rp ${zakatValueIdr.toLocaleString('id-ID')} @ Rp ${pricePerKg.toLocaleString('id-ID')}/kg)`,
      recommendedAkad: 'Zakat Pertanian - Ketahanan Pangan (SDG 2)',
    };
  }

  const assets = Math.max(0, Number(args.assetsIdr) || 0);
  const debt = Math.max(0, Number(args.debtIdr) || 0);
  const netAssets = Math.max(0, assets - debt);
  const isWajib = netAssets >= nisabGold85;
  const zakatAmount = isWajib ? Math.round(netAssets * 0.025) : 0;
  const label = zakatType === 'perdagangan' ? 'Zakat Perdagangan (Tijarah)' : 'Zakat Maal (Harta Simpanan)';

  return {
    zakatType: label,
    goldPricePerGramIdr: goldPrice,
    nisabLabel: '85 gram emas murni (Haul 1 tahun)',
    nisabValueIdr: nisabGold85,
    taxableBaseIdr: netAssets,
    ratePercent: 2.5,
    isWajib,
    zakatAmountIdr: zakatAmount,
    monthlyEquivalentIdr: isWajib ? Math.round(zakatAmount / 12) : 0,
    formulaNote: `(Aset Lancar Rp ${assets.toLocaleString('id-ID')} - Hutang Jatuh Tempo Rp ${debt.toLocaleString('id-ID')}) × 2,5%`,
    recommendedAkad:
      zakatType === 'perdagangan'
        ? 'Zakat Perdagangan - Modal Usaha Mustahik'
        : 'Zakat Maal - Modal Usaha Mustahik',
  };
}

function executeSnapshotQuery(focus: string, snapshot: PlatformSnapshot | undefined) {
  if (!snapshot) {
    return { available: false, message: 'Ringkasan data langsung tidak tersedia pada permintaan ini.' };
  }
  const base = {
    activeTab: snapshot.activeTab,
    userRole: snapshot.role,
    gamification: snapshot.gamification,
    totals: snapshot.totals,
  };

  if (focus === 'transactions') {
    return { ...base, recentTransactions: (snapshot.recentTransactions || []).slice(0, 8) };
  }
  if (focus === 'campaigns') {
    return { ...base, campaigns: (snapshot.campaigns || []).slice(0, 8) };
  }
  if (focus === 'inventory') {
    return {
      ...base,
      lowStockItems: snapshot.lowStockItems || [],
      inventorySummary: (snapshot.inventorySummary || []).slice(0, 8),
    };
  }
  if (focus === 'sdgs') {
    return {
      ...base,
      campaignsBySdg: (snapshot.campaigns || []).map((c) => ({
        title: c.title,
        collectedIdr: c.collectedIdr,
        targetIdr: c.targetIdr,
        sdgs: c.sdgs || [],
      })),
      recentTxSdgs: (snapshot.recentTransactions || []).slice(0, 6).map((t) => ({
        recipientName: t.recipientName,
        amountIdr: t.amountIdr,
        asnafCategory: t.asnafCategory,
        sdgs: t.sdgs || [],
      })),
    };
  }
  return {
    ...base,
    campaigns: (snapshot.campaigns || []).slice(0, 5),
    lowStockItems: (snapshot.lowStockItems || []).slice(0, 5),
    recentTransactions: (snapshot.recentTransactions || []).slice(0, 4),
  };
}

function writeSse(res: Response, event: string, data: unknown) {
  if (res.writableEnded || res.destroyed) return;
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

function mapGeminiErrorMessage(err: any, language: AssistantLang): { status: number; message: string } {
  const raw = String(err?.message || err || '');
  const statusCode = Number(err?.status || err?.statusCode || 0);

  if (statusCode === 403 || statusCode === 400 || /API_KEY_INVALID|PERMISSION_DENIED|invalid api key/i.test(raw)) {
    const msg =
      language === 'en'
        ? 'The Gemini API key could not be verified. Please check your key in **Settings > Secrets**.'
        : language === 'ar'
        ? 'تعذر التحقق من مفتاح Gemini API. يرجى التحقق من المفتاح في **Settings > Secrets**.'
        : 'Kunci API Gemini tidak valid atau belum memiliki akses. Silakan periksa konfigurasi di panel **Settings > Secrets**.';
    return { status: statusCode || 403, message: msg };
  }

  if (statusCode === 429 || /RESOURCE_EXHAUSTED|quota|rate limit/i.test(raw)) {
    const msg =
      language === 'en'
        ? 'Rate limit or quota reached. Please wait a moment and try again, or upgrade your API key in **Settings > Secrets**.'
        : language === 'ar'
        ? 'تم الوصول إلى حد الاستخدام المؤقت. يرجى الانتظار قليلاً والمحاولة مجدداً.'
        : 'Kuota permintaan sementara sedang penuh. Tunggu beberapa saat lalu coba lagi, atau tingkatkan tier kunci API di **Settings > Secrets**.';
    return { status: 429, message: msg };
  }

  if (statusCode === 404 || /NOT_FOUND/i.test(raw)) {
    return {
      status: 404,
      message:
        language === 'en'
          ? 'The assistant model endpoint was not found. Please retry shortly.'
          : language === 'ar'
          ? 'لم يتم العثور على نقطة نهاية المساعد. يرجى إعادة المحاولة.'
          : 'Layanan model asisten tidak ditemukan sementara waktu. Silakan coba beberapa saat lagi.',
    };
  }

  return {
    status: statusCode >= 400 && statusCode < 600 ? statusCode : 500,
    message:
      language === 'en'
        ? `Assistant encountered an error: ${raw || 'Upstream request failed.'}`
        : language === 'ar'
        ? `حدث خطأ أثناء المعالجة: ${raw || 'فشل الاتصال بالخدمة.'}`
        : `Terjadi kendala saat memproses permintaan: ${raw || 'Koneksi ke layanan AI gagal.'}`,
  };
}

function extractCitationsFromSteps(steps: any[]): Array<{ url: string; title?: string }> {
  const seen = new Set<string>();
  const sources: Array<{ url: string; title?: string }> = [];

  for (const step of steps ?? []) {
    if (step?.type === 'model_output') {
      for (const block of step.content ?? []) {
        if (block?.type === 'text') {
          for (const ann of block.annotations ?? []) {
            if (ann?.type === 'url_citation' && typeof ann.url === 'string' && ann.url.startsWith('http')) {
              if (!seen.has(ann.url)) {
                seen.add(ann.url);
                sources.push({ url: ann.url, title: typeof ann.title === 'string' ? ann.title : undefined });
              }
            }
          }
        }
      }
    }
  }
  return sources;
}

export async function handleAssistantChat(req: Request, res: Response) {
  const body = req.body || {};
  const language: AssistantLang = body.language === 'en' || body.language === 'ar' ? body.language : 'id';
  const mode: AssistantMode =
    body.mode === 'muqaddimah' || body.mode === 'auf' || body.mode === 'sdgs' ? body.mode : 'amil';
  const depth: ThinkingDepth = body.depth === 'medium' ? 'medium' : 'low';
  const enableSearch = Boolean(body.enableSearch);
  const activeTab = typeof body.activeTab === 'string' ? body.activeTab : 'philosophy';
  const snapshot: PlatformSnapshot | undefined =
    body.platformSnapshot && typeof body.platformSnapshot === 'object' ? body.platformSnapshot : undefined;

  const rawMessages: ClientMessage[] = Array.isArray(body.messages) ? body.messages : [];
  const validMessages = rawMessages
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string' && m.text.trim())
    .slice(-14)
    .map((m) => ({
      role: m.role,
      text: m.text.trim().slice(0, 4000),
    }));

  if (validMessages.length === 0 || validMessages[validMessages.length - 1].role !== 'user') {
    return res.status(400).json({ error: 'Pesan pengguna diperlukan untuk memulai percakapan.' });
  }

  const ai = getGeminiClient();
  if (!ai) {
    const missingMsg =
      language === 'en'
        ? 'Gemini API key is not configured. Please add or select a key in **Settings > Secrets** to activate the Virtual Assistant.'
        : language === 'ar'
        ? 'لم يتم إعداد مفتاح Gemini API. يرجى إضافته في **Settings > Secrets** لتفعيل المساعد الذكي.'
        : 'Kunci API Gemini belum tersedia di server. Silakan atur kunci API di panel **Settings > Secrets** untuk mengaktifkan Asisten Cerdas Muqaddimah.';
    return res.status(503).json({ error: missingMsg, code: 'MISSING_API_KEY' });
  }

  // Establish SSE stream
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  let clientClosed = false;
  req.on('close', () => {
    clientClosed = true;
  });

  const systemInstruction = buildSystemInstruction(
    mode,
    language,
    activeTab,
    snapshot?.role || 'muzakki',
    enableSearch
  );

  const tools: any[] = enableSearch
    ? [{ type: 'google_search' as const }, ...TOOL_DECLARATIONS]
    : [...TOOL_DECLARATIONS];

  // Build stateless multi-turn input history
  const conversationSteps: any[] = validMessages.map((m) =>
    m.role === 'user'
      ? { type: 'user_input', content: [{ type: 'text', text: m.text }] }
      : { type: 'model_output', content: [{ type: 'text', text: m.text }] }
  );

  const collectedSources = new Map<string, { url: string; title?: string }>();
  const MAX_TOOL_ROUNDS = 3;

  try {
    for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
      if (clientClosed) break;

      const stream = await ai.interactions.create({
        model: 'gemini-helium',
        input: conversationSteps,
        system_instruction: systemInstruction,
        tools,
        generation_config: { thinking_level: depth },
        stream: true,
        store: false,
      });

      let roundSteps: any[] = [];
      let streamedTextInRound = false;
      const pendingCallsById = new Map<string, any>();

      for await (const event of stream as AsyncIterable<any>) {
        if (clientClosed) break;

        if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
          streamedTextInRound = true;
          writeSse(res, 'delta', { text: event.delta.text });
        } else if (event.event_type === 'step.start' && event.step?.type === 'function_call') {
          if (event.step.id) pendingCallsById.set(event.step.id, event.step);
        } else if (event.event_type === 'step.stop' && event.step?.type === 'function_call') {
          if (event.step.id) pendingCallsById.set(event.step.id, event.step);
        } else if (event.event_type === 'interaction.completed' && event.interaction) {
          if (Array.isArray(event.interaction.steps)) {
            roundSteps = event.interaction.steps;
          }
        }
      }

      if (clientClosed) break;

      // Capture citations from this round
      const citations = extractCitationsFromSteps(roundSteps);
      for (const c of citations) {
        if (!collectedSources.has(c.url)) collectedSources.set(c.url, c);
      }

      const functionCalls = (
        roundSteps.length > 0
          ? roundSteps.filter((s) => s?.type === 'function_call')
          : Array.from(pendingCallsById.values())
      ) as Array<{ id: string; name: string; arguments?: Record<string, any> }>;

      if (functionCalls.length === 0) {
        // Emit grounded sources if any
        if (collectedSources.size > 0) {
          writeSse(res, 'sources', { sources: Array.from(collectedSources.values()) });
        }
        // Fallback safety check: if interaction completed with text only inside roundSteps and nothing streamed
        if (!streamedTextInRound && roundSteps.length > 0) {
          const textFallback = roundSteps
            .filter((s) => s?.type === 'model_output')
            .flatMap((s) => (s.content || []).filter((b: any) => b?.type === 'text').map((b: any) => b.text || ''))
            .join('');
          if (textFallback) {
            writeSse(res, 'delta', { text: textFallback });
          }
        }
        break;
      }

      // Execute requested tools server-side & emit UI action events
      const resultSteps: any[] = [];
      for (const call of functionCalls) {
        const args = call.arguments && typeof call.arguments === 'object' ? call.arguments : {};
        writeSse(res, 'tool_call', { name: call.name, id: call.id });

        let output: any;
        if (call.name === 'calculate_zakat') {
          const calc = executeCalculateZakat(args);
          output = calc;
          writeSse(res, 'action', {
            type: 'zakat_result',
            data: calc,
          });
        } else if (call.name === 'get_live_platform_snapshot') {
          output = executeSnapshotQuery(String(args.focus || 'overview'), snapshot);
        } else if (call.name === 'navigate_module') {
          const tab = VALID_TABS.includes(args.tab) ? String(args.tab) : 'calculator';
          const label = TAB_LABELS[language]?.[tab] || tab;
          const reason = typeof args.reason === 'string' ? args.reason : '';
          output = { status: 'ready', tab, label };
          writeSse(res, 'action', {
            type: 'navigate',
            tab,
            label,
            reason,
          });
        } else if (call.name === 'prepare_donation') {
          const amountIdr = Math.max(10000, Math.round(Number(args.amountIdr) || 100000));
          const sdgNum =
            Number.isInteger(Number(args.sdgNumber)) && Number(args.sdgNumber) >= 1 && Number(args.sdgNumber) <= 17
              ? Number(args.sdgNumber)
              : undefined;
          const akad =
            typeof args.akad === 'string' && args.akad.trim()
              ? args.akad.trim()
              : sdgNum
              ? `Infaq Produktif SDG ${sdgNum}`
              : 'Zakat Maal - Modal Usaha Mustahik';
          output = { status: 'ready_for_user_confirmation', amountIdr, akad, sdgNumber: sdgNum };
          writeSse(res, 'action', {
            type: 'donate',
            amountIdr,
            akad,
            sdgNumber: sdgNum,
          });
        } else {
          output = { error: `Unknown tool: ${call.name}` };
        }

        writeSse(res, 'tool_result', { name: call.name, id: call.id, ok: !output?.error });
        resultSteps.push({
          type: 'function_result',
          call_id: call.id,
          name: call.name,
          result: JSON.stringify(output),
        });
      }

      // Preserve prior turn steps (thoughts + tool calls) for stateless continuation
      if (roundSteps.length > 0) {
        conversationSteps.push(...roundSteps, ...resultSteps);
      } else {
        conversationSteps.push(...functionCalls, ...resultSteps);
      }
    }

    if (collectedSources.size > 0) {
      writeSse(res, 'sources', { sources: Array.from(collectedSources.values()) });
    }
    writeSse(res, 'done', { ok: true });
    res.end();
  } catch (err: any) {
    console.error('Assistant Interactions API error:', err?.message || err);
    const mapped = mapGeminiErrorMessage(err, language);
    writeSse(res, 'error', { message: mapped.message, status: mapped.status });
    res.end();
  }
}
