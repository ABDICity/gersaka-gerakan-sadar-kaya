import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Calculator,
  Check,
  Copy,
  Globe,
  HeartHandshake,
  Loader2,
  Maximize2,
  MessageSquareText,
  Mic,
  MicOff,
  Minimize2,
  RotateCcw,
  Scale,
  Send,
  Square,
  Target,
  Trash2,
  X,
  AlertCircle,
  ExternalLink,
  SlidersHorizontal,
} from 'lucide-react';
import {
  BlockchainTransaction,
  DonationCampaign,
  GamificationState,
  InventoryItem,
  Language,
  MustahikRecord,
  Role,
} from '../types';
import { getCampaignSdgs, inferTxSdgs, computeSdgFinancials } from '../data/sdgsData';
import { AssistantMarkdown } from './AssistantMarkdown';

type AssistantMode = 'amil' | 'muqaddimah' | 'auf' | 'sdgs';
type ThinkingDepth = 'low' | 'medium';

interface ZakatActionData {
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

type AssistantAction =
  | { type: 'zakat_result'; data: ZakatActionData }
  | { type: 'navigate'; tab: string; label: string; reason: string }
  | { type: 'donate'; amountIdr: number; akad: string; sdgNumber?: number };

interface SourceCitation {
  url: string;
  title?: string;
}

interface ToolTrace {
  id: string;
  name: string;
  done: boolean;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  mode?: AssistantMode;
  actions?: AssistantAction[];
  sources?: SourceCitation[];
  toolTraces?: ToolTrace[];
  error?: string;
}

export interface VirtualAssistantProps {
  currentLang: Language;
  currentTab: string;
  currentRole: Role;
  transactions: BlockchainTransaction[];
  campaigns: DonationCampaign[];
  inventory: InventoryItem[];
  mustahikList: MustahikRecord[];
  gamification: GamificationState;
  onNavigateTab: (tab: string) => void;
  onOpenDonatePrefilled: (amount: number, akad: string) => void;
}

const STORAGE_KEY = 'muqaddimah_virtual_assistant_history_v1';

const COPY = {
  id: {
    launcherLabel: 'Asisten Muqaddimah',
    title: 'Asisten Cerdas Muqaddimah',
    subtitle: 'Fiqih Zakat · Al-Muqaddimah · Bin Auf · SDGs',
    placeholder: 'Tanya hitung zakat, analisis data platform, atau strategi usaha...',
    welcomeTitle: 'Assalamu\'alaikum, siap membantu mengelola rezeki dan dampak.',
    welcomeDesc:
      'Saya terhubung langsung dengan data transaksi, kampanye, inventaris gudang, dan tujuan SDGs platform. Anda dapat menghitung zakat presisi, meminta rekomendasi strategi usaha, atau membuka modul terkait langsung dari sini.',
    modeAmil: 'Amil Zakat',
    modeMuqaddimah: 'Al-Muqaddimah',
    modeAuf: 'Bin Auf',
    modeSdgs: 'SDGs',
    searchToggle: 'Cari Web',
    depthFast: 'Cepat',
    depthDeep: 'Mendalam',
    voiceStart: 'Bicara',
    voiceStop: 'Berhenti',
    voiceUnsupported: 'Browser ini belum mendukung input suara.',
    clearHistory: 'Hapus Riwayat',
    expand: 'Perluas Panel',
    compact: 'Perkecil Panel',
    close: 'Tutup',
    stop: 'Hentikan',
    retry: 'Coba Lagi',
    copy: 'Salin',
    copied: 'Tersalin',
    sourcesTitle: 'Sumber Referensi Web',
    openModuleBtn: 'Buka Modul',
    donateBtn: 'Tunaikan Sekarang',
    wajibBadge: 'Wajib Zakat',
    belowNisabBadge: 'Belum Nisab',
    nisabLabel: 'Nisab',
    taxableLabel: 'Dasar Hitung',
    zakatDueLabel: 'Kewajiban Zakat',
    contextBadge: 'Konteks aktif',
    shortcutHint: 'Ctrl+K untuk membuka kapan saja',
    toolLabels: {
      calculate_zakat: 'Menghitung zakat sesuai nisab',
      get_live_platform_snapshot: 'Membaca data aktual platform',
      navigate_module: 'Menyiapkan tautan modul',
      prepare_donation: 'Menyiapkan akad penyaluran',
    } as Record<string, string>,
  },
  en: {
    launcherLabel: 'Muqaddimah Assistant',
    title: 'Muqaddimah Smart Assistant',
    subtitle: 'Zakat Fiqh · Al-Muqaddimah · Ibn Auf · SDGs',
    placeholder: 'Ask to calculate zakat, inspect live data, or plan productive wealth...',
    welcomeTitle: 'Assalamu\'alaikum, ready to guide your wealth and impact.',
    welcomeDesc:
      'Connected directly to live platform transactions, campaigns, warehouse stock, and SDG coverage. Run precise zakat calculations, explore trade strategies, or jump straight to any module.',
    modeAmil: 'Zakat Amil',
    modeMuqaddimah: 'Al-Muqaddimah',
    modeAuf: 'Ibn Auf',
    modeSdgs: 'SDGs',
    searchToggle: 'Web Search',
    depthFast: 'Fast',
    depthDeep: 'Deep',
    voiceStart: 'Voice',
    voiceStop: 'Stop',
    voiceUnsupported: 'Speech recognition is not supported in this browser.',
    clearHistory: 'Clear History',
    expand: 'Expand Panel',
    compact: 'Compact Panel',
    close: 'Close',
    stop: 'Stop',
    retry: 'Retry',
    copy: 'Copy',
    copied: 'Copied',
    sourcesTitle: 'Web Grounding Sources',
    openModuleBtn: 'Open Module',
    donateBtn: 'Contribute Now',
    wajibBadge: 'Zakat Obligatory',
    belowNisabBadge: 'Below Nisab',
    nisabLabel: 'Nisab Threshold',
    taxableLabel: 'Taxable Base',
    zakatDueLabel: 'Zakat Due',
    contextBadge: 'Active view',
    shortcutHint: 'Ctrl+K anytime',
    toolLabels: {
      calculate_zakat: 'Calculating zakat & nisab',
      get_live_platform_snapshot: 'Reading live platform data',
      navigate_module: 'Preparing module shortcut',
      prepare_donation: 'Preparing donation contract',
    } as Record<string, string>,
  },
  ar: {
    launcherLabel: 'مساعد المقدمة',
    title: 'مساعد المقدمة الذكي',
    subtitle: 'فقه الزكاة · المقدمة · ابن عوف · التنمية المستدامة',
    placeholder: 'اسأل عن حساب الزكاة أو بيانات المنصة أو استراتيجيات الأعمال...',
    welcomeTitle: 'السلام عليكم، جاهز لمساعدتك في إدارة الثروة والأثر.',
    welcomeDesc:
      'متصل مباشرة ببيانات المعاملات والحملات والمستودع وأهداف التنمية المستدامة. يمكنك حساب الزكاة بدقة واستعراض استراتيجيات ابن خلدون وابن عوف والانتقال السريع لأي وحدة.',
    modeAmil: 'أمين الزكاة',
    modeMuqaddimah: 'المقدمة',
    modeAuf: 'ابن عوف',
    modeSdgs: 'التنمية',
    searchToggle: 'بحث ويب',
    depthFast: 'سريع',
    depthDeep: 'معمّق',
    voiceStart: 'صوت',
    voiceStop: 'إيقاف',
    voiceUnsupported: 'المتصفح لا يدعم الإدخال الصوتي حالياً.',
    clearHistory: 'مسح السجل',
    expand: 'توسيع اللوحة',
    compact: 'تصغير اللوحة',
    close: 'إغلاق',
    stop: 'إيقاف',
    retry: 'إعادة المحاولة',
    copy: 'نسخ',
    copied: 'تم النسخ',
    sourcesTitle: 'مصادر الويب الموثقة',
    openModuleBtn: 'فتح الوحدة',
    donateBtn: 'ساهم الآن',
    wajibBadge: 'واجبة الزكاة',
    belowNisabBadge: 'دون النصاب',
    nisabLabel: 'النصاب',
    taxableLabel: 'الوعاء الزكوي',
    zakatDueLabel: 'الزكاة المستحقة',
    contextBadge: 'السياق النشط',
    shortcutHint: 'Ctrl+K في أي وقت',
    toolLabels: {
      calculate_zakat: 'حساب الزكاة والنصاب',
      get_live_platform_snapshot: 'قراءة بيانات المنصة الحية',
      navigate_module: 'إعداد اختصار الوحدة',
      prepare_donation: 'إعداد عقد المساهمة',
    } as Record<string, string>,
  },
};

function getStarterPrompts(mode: AssistantMode, lang: Language, activeTab: string): string[] {
  if (lang === 'en') {
    if (activeTab === 'sdgs' || mode === 'sdgs') {
      return [
        'Summarize our live SDG coverage and active campaign funds',
        'How does Zakat Maal map to SDG 1, SDG 2, and Maqashid Sharia?',
        'Prepare an Infaq of Rp 500,000 for SDG 2 food security',
      ];
    }
    if (mode === 'muqaddimah') {
      return [
        'Explain Ibn Khaldun\'s concept of rizq as labor value (amal)',
        'How can Ashabiyyah accelerate a self-reliant district economy?',
        'Which live campaigns best embody anti-rafahiyah productive wealth?',
      ];
    }
    if (mode === 'auf') {
      return [
        'Apply Abdurrahman bin Auf\'s high-velocity cash strategy to MSMEs',
        'Check my low-stock warehouse items that need restocking first',
        'Suggest real-sector sharia allocations for Rp 50,000,000 surplus',
      ];
    }
    return [
      'Calculate Zakat Maal for Rp 250M savings and Rp 20M short-term debt',
      'Calculate monthly Zakat Profesi for Rp 18M income',
      'Summarize our latest on-chain disbursements and low-stock alerts',
    ];
  }

  if (lang === 'ar') {
    if (activeTab === 'sdgs' || mode === 'sdgs') {
      return [
        'لخص تغطية أهداف التنمية المستدامة الحالية وتمويل الحملات',
        'كيف ترتبط الزكاة بأهداف القضاء على الفقر ومقاصد الشريعة؟',
        'جهز إنفاقاً بقيمة 500,000 روبية لدعم الأمن الغذائي SDG 2',
      ];
    }
    if (mode === 'muqaddimah') {
      return [
        'اشرح مفهوم الرزق بوصفه قيمة العمل في مقدمة ابن خلدون',
        'كيف تعزز العصبية اقتصاد البلدة الطيبة؟',
      ];
    }
    if (mode === 'auf') {
      return [
        'طبق استراتيجية سرعة دوران رأس المال لابن عوف على المشاريع الصغيرة',
        'اعرض أصناف المستودع التي وصلت للحد الأدنى',
      ];
    }
    return [
      'احسب زكاة المال لمدخرات 250 مليون وديون 20 مليون روبية',
      'احسب زكاة الراتب الشهري لدخل 18 مليون روبية',
      'اعرض ملخص المنصرف على السلسلة والحملات النشطة',
    ];
  }

  // Indonesian (default)
  if (activeTab === 'sdgs' || mode === 'sdgs') {
    return [
      'Ringkas cakupan SDGs & dana kampanye aktif platform saat ini',
      'Bagaimana kaitan Zakat Produktif dengan SDG 1, SDG 2, dan Maqashid Syariah?',
      'Siapkan infaq Rp 500.000 untuk SDG 2 ketahanan pangan',
    ];
  }
  if (activeTab === 'warehouse') {
    return [
      'Barang gudang mana yang stoknya menipis dan perlu segera restok?',
      'Rekomendasikan distribusi bantuan berdasarkan data platform terkini',
      'Buka kalkulator zakat atau laporan transparansi',
    ];
  }
  if (mode === 'muqaddimah') {
    return [
      'Jelaskan konsep rezeki sebagai nilai usaha (amal) dalam Al-Muqaddimah',
      'Bagaimana Ashabiyyah memperkuat ekonomi kecamatan Baldatun Thoyyibatun?',
      'Analisis transaksi terbaru platform dari sudut pandang produktivitas Ibnu Khaldun',
    ];
  }
  if (mode === 'auf') {
    return [
      'Terapkan strategi perputaran cepat & anti-ihtikar Abdurrahman bin Auf untuk UMKM',
      'Bagaimana mengalokasikan surplus Rp 50.000.000 ke sektor riil syariah?',
      'Cek kampanye aktif yang paling cocok untuk modal produktif',
    ];
  }
  return [
    'Hitung zakat maal aset Rp 250 juta & hutang jatuh tempo Rp 20 juta',
    'Hitung zakat profesi gaji Rp 18 juta per bulan',
    'Ringkas data transaksi terbaru, kampanye aktif & stok gudang menipis',
  ];
}

function formatIdr(value: number): string {
  return `Rp ${Math.round(value).toLocaleString('id-ID')}`;
}

function safeDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function loadSavedMessages(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(-30) : [];
  } catch {
    return [];
  }
}

export const VirtualAssistant: React.FC<VirtualAssistantProps> = ({
  currentLang,
  currentTab,
  currentRole,
  transactions,
  campaigns,
  inventory,
  mustahikList,
  gamification,
  onNavigateTab,
  onOpenDonatePrefilled,
}) => {
  const t = COPY[currentLang];
  const isRtl = currentLang === 'ar';

  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [mode, setMode] = useState<AssistantMode>('amil');
  const [enableSearch, setEnableSearch] = useState(false);
  const [depth, setDepth] = useState<ThinkingDepth>('low');
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadSavedMessages());
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const recognitionRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Save messages locally (trim errors & cap length)
  useEffect(() => {
    try {
      const toStore = messages.slice(-30).map((m) => ({
        ...m,
        toolTraces: undefined,
      }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
    } catch {
      // ignore storage quota errors
    }
  }, [messages]);

  // Keyboard shortcut Ctrl+K / Cmd+K & Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  // Auto-focus textarea on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => textareaRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Auto-scroll bottom as text streams
  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isStreaming]);

  // Stop voice recognition on unmount or close
  useEffect(() => {
    if (!isOpen && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
    }
  }, [isOpen]);

  // Build compact live platform snapshot
  const platformSnapshot = useMemo(() => {
    const sdgSummary = computeSdgFinancials(transactions, campaigns, mustahikList);
    const activeSdgCoverageCount = Object.values(sdgSummary).filter(
      (s) => s.txAmountIdr > 0 || s.campaignCollectedIdr > 0
    ).length;
    const totalDisbursedIdr = transactions.reduce((sum, tx) => sum + tx.amountIdr, 0);
    const totalCampaignCollectedIdr = campaigns.reduce((sum, c) => sum + c.collectedAmountIdr, 0);
    const totalCampaignTargetIdr = campaigns.reduce((sum, c) => sum + c.targetAmountIdr, 0);
    const lowStockItems = inventory.filter((item) => item.quantity <= item.minThreshold * 1.15);

    return {
      activeTab: currentTab,
      role: currentRole,
      gamification: {
        points: gamification.points,
        levelTitle: gamification.levelTitle,
        streakMonths: gamification.streakMonths,
      },
      totals: {
        totalDisbursedIdr,
        totalTransactions: transactions.length,
        totalCampaignCollectedIdr,
        totalCampaignTargetIdr,
        activeSdgCoverageCount,
        totalMustahikCount: mustahikList.length,
        lowStockCount: lowStockItems.length,
      },
      campaigns: campaigns.map((c) => ({
        id: c.id,
        title: c.title,
        category: c.category,
        collectedIdr: c.collectedAmountIdr,
        targetIdr: c.targetAmountIdr,
        donorsCount: c.beneficiariesCount,
        sdgs: getCampaignSdgs(c),
      })),
      recentTransactions: transactions.slice(0, 8).map((tx) => ({
        id: tx.id,
        timestamp: tx.timestamp,
        donorName: tx.donorName,
        recipientName: tx.recipientName,
        asnafCategory: tx.asnafCategory,
        amountIdr: tx.amountIdr,
        type: tx.akad,
        status: tx.status,
        sdgs: inferTxSdgs(tx),
      })),
      lowStockItems: lowStockItems.map((i) => ({
        sku: i.sku,
        name: i.name,
        category: i.category,
        stockQty: i.quantity,
        minThreshold: i.minThreshold,
        unitCostIdr: i.estimatedValuePerUnitIdr,
        warehouseLocation: i.warehouseLocation,
      })),
      inventorySummary: inventory.slice(0, 8).map((i) => ({
        sku: i.sku,
        name: i.name,
        category: i.category,
        stockQty: i.quantity,
        minThreshold: i.minThreshold,
        unitCostIdr: i.estimatedValuePerUnitIdr,
        warehouseLocation: i.warehouseLocation,
      })),
    };
  }, [transactions, campaigns, inventory, mustahikList, gamification, currentTab, currentRole]);

  const starterPrompts = useMemo(
    () => getStarterPrompts(mode, currentLang, currentTab),
    [mode, currentLang, currentTab]
  );

  const stopStreaming = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  };

  const handleClearHistory = () => {
    stopStreaming();
    setMessages([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    });
  };

  const toggleVoice = () => {
    setVoiceNotice(null);
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
      return;
    }

    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      setVoiceNotice(t.voiceUnsupported);
      setTimeout(() => setVoiceNotice(null), 3500);
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = currentLang === 'ar' ? 'ar-SA' : currentLang === 'en' ? 'en-US' : 'id-ID';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);
      recognition.onresult = (event: any) => {
        const transcript = event?.results?.[0]?.[0]?.transcript;
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
          textareaRef.current?.focus();
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceNotice(t.voiceUnsupported);
    }
  };

  const sendMessage = async (overrideText?: string, baseHistory?: ChatMessage[]) => {
    const trimmed = (overrideText ?? input).trim();
    if (!trimmed || isStreaming) return;

    const historySource = baseHistory ?? messages;
    const nowTime = new Date().toLocaleTimeString(currentLang === 'en' ? 'en-US' : 'id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: nowTime,
      mode,
    };
    const assistantId = `a-${Date.now() + 1}`;
    const placeholderAssistant: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      text: '',
      timestamp: nowTime,
      mode,
      actions: [],
      sources: [],
      toolTraces: [],
    };

    const nextHistory = [...historySource.filter((m) => !m.error), userMsg];
    setMessages([...nextHistory, placeholderAssistant]);
    if (!overrideText) setInput('');
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          language: currentLang,
          mode,
          depth,
          enableSearch,
          activeTab: currentTab,
          platformSnapshot,
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      if (!response.ok) {
        let errMessage = `HTTP ${response.status}`;
        try {
          const errJson = await response.json();
          if (errJson?.error) errMessage = errJson.error;
        } catch {
          // ignore parse error
        }
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, error: errMessage, text: '' } : m))
        );
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Streaming response body unavailable.');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      const processBlock = (rawBlock: string) => {
        const lines = rawBlock.split('\n');
        let eventName = 'message';
        const dataLines: string[] = [];

        for (const line of lines) {
          if (line.startsWith('event:')) {
            eventName = line.slice(6).trim();
          } else if (line.startsWith('data:')) {
            dataLines.push(line.slice(5).trim());
          }
        }
        if (dataLines.length === 0) return;

        let payload: any;
        try {
          payload = JSON.parse(dataLines.join('\n'));
        } catch {
          return;
        }

        if (eventName === 'delta' && typeof payload?.text === 'string') {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, text: m.text + payload.text } : m))
          );
        } else if (eventName === 'tool_call' && payload?.name) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    toolTraces: [
                      ...(m.toolTraces || []),
                      { id: String(payload.id || payload.name), name: String(payload.name), done: false },
                    ],
                  }
                : m
            )
          );
        } else if (eventName === 'tool_result' && payload?.id) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    toolTraces: (m.toolTraces || []).map((tr) =>
                      tr.id === String(payload.id) ? { ...tr, done: true } : tr
                    ),
                  }
                : m
            )
          );
        } else if (eventName === 'action' && payload?.type) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    actions: [...(m.actions || []), payload as AssistantAction],
                  }
                : m
            )
          );
        } else if (eventName === 'sources' && Array.isArray(payload?.sources)) {
          setMessages((prev) =>
            prev.map((m) => {
              if (m.id !== assistantId) return m;
              const existing = new Map((m.sources || []).map((s) => [s.url, s]));
              for (const s of payload.sources) {
                if (s?.url) existing.set(s.url, s);
              }
              return { ...m, sources: Array.from(existing.values()) };
            })
          );
        } else if (eventName === 'error' && payload?.message) {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, error: String(payload.message) } : m))
          );
        }
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split('\n\n');
        buffer = parts.pop() || '';
        for (const part of parts) {
          if (part.trim()) processBlock(part);
        }
      }
      if (buffer.trim()) {
        processBlock(buffer);
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
      const errMsg = err?.message || 'Tidak dapat terhubung ke layanan asisten.';
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantId ? { ...m, error: errMsg } : m))
      );
    } finally {
      abortRef.current = null;
      setIsStreaming(false);
    }
  };

  const handleRetry = (msgIndex: number) => {
    // Find the user message right before this assistant message
    const userMsg = [...messages.slice(0, msgIndex)].reverse().find((m) => m.role === 'user');
    if (!userMsg) return;
    const trimmedBase = messages.slice(0, msgIndex - 1);
    sendMessage(userMsg.text, trimmedBase);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const modeMeta: Array<{ id: AssistantMode; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'amil', label: t.modeAmil, icon: Calculator },
    { id: 'muqaddimah', label: t.modeMuqaddimah, icon: BookOpen },
    { id: 'auf', label: t.modeAuf, icon: Award },
    { id: 'sdgs', label: t.modeSdgs, icon: Target },
  ];

  const renderActionCard = (action: AssistantAction, key: string) => {
    if (action.type === 'zakat_result') {
      const d = action.data;
      return (
        <div
          key={key}
          className="mt-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/60 dark:bg-emerald-950/30 p-3 space-y-2"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-semibold text-emerald-900 dark:text-emerald-200">
                {d.zakatType}
              </div>
              <div className="text-[10px] text-slate-600 dark:text-slate-400">{d.nisabLabel}</div>
            </div>
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border whitespace-nowrap ${
                d.isWajib
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
              }`}
            >
              {d.isWajib ? t.wajibBadge : t.belowNisabBadge}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-2">
              <div className="text-[10px] text-slate-500 dark:text-slate-400">{t.nisabLabel}</div>
              <div className="font-semibold text-slate-900 dark:text-white tabular-nums">
                {formatIdr(d.nisabValueIdr)}
              </div>
            </div>
            <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-2">
              <div className="text-[10px] text-slate-500 dark:text-slate-400">{t.taxableLabel}</div>
              <div className="font-semibold text-slate-900 dark:text-white tabular-nums">
                {formatIdr(d.taxableBaseIdr)}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-emerald-200/70 dark:border-emerald-800/60">
            <div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                {t.zakatDueLabel} ({d.ratePercent}%)
              </div>
              <div className="text-sm font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                {formatIdr(d.zakatAmountIdr)}
              </div>
            </div>
            {d.isWajib && d.zakatAmountIdr > 0 && (
              <button
                onClick={() => onOpenDonatePrefilled(d.zakatAmountIdr, d.recommendedAkad)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold transition-colors cursor-pointer"
              >
                <HeartHandshake className="w-3.5 h-3.5" />
                <span>{t.donateBtn}</span>
              </button>
            )}
          </div>
        </div>
      );
    }

    if (action.type === 'navigate') {
      return (
        <button
          key={key}
          onClick={() => onNavigateTab(action.tab)}
          className="mt-2 w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-emerald-500 dark:hover:border-emerald-500 transition-colors text-left cursor-pointer group"
        >
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 truncate">
              {t.openModuleBtn}: {action.label}
            </div>
            {action.reason && (
              <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                {action.reason}
              </div>
            )}
          </div>
          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 shrink-0" />
        </button>
      );
    }

    if (action.type === 'donate') {
      return (
        <button
          key={key}
          onClick={() => onOpenDonatePrefilled(action.amountIdr, action.akad)}
          className="mt-2 w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition-colors text-left cursor-pointer"
        >
          <div className="min-w-0">
            <div className="text-[11px] font-semibold truncate">{action.akad}</div>
            <div className="text-[10px] text-emerald-100 tabular-nums">
              {formatIdr(action.amountIdr)}
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold shrink-0">
            <HeartHandshake className="w-3.5 h-3.5" />
            {t.donateBtn}
          </span>
        </button>
      );
    }

    return null;
  };

  return (
    <>
      {/* Global Floating Launcher Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          aria-label={t.launcherLabel}
          title={`${t.launcherLabel} (${t.shortcutHint})`}
          className={`fixed bottom-5 ${
            isRtl ? 'left-5' : 'right-5'
          } z-50 flex items-center gap-2.5 pl-3 pr-4 py-2.5 rounded-xl bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 text-white border border-slate-700/80 dark:border-emerald-500/80 shadow-lg transition-all cursor-pointer group`}
        >
          <span className="w-7 h-7 rounded-lg bg-emerald-600 dark:bg-slate-900/30 flex items-center justify-center shrink-0">
            <MessageSquareText className="w-4 h-4 text-white" />
          </span>
          <div className="text-left leading-tight">
            <div className="text-xs font-semibold tracking-tight">{t.launcherLabel}</div>
            <div className="text-[10px] text-slate-300 dark:text-emerald-100 font-mono">
              Ctrl+K
            </div>
          </div>
        </button>
      )}

      {/* Subtle Backdrop on Mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/35 backdrop-blur-[1px] sm:bg-transparent sm:backdrop-blur-none sm:pointer-events-none"
        />
      )}

      {/* Slide-Over Assistant Drawer */}
      {isOpen && (
        <aside
          role="dialog"
          aria-label={t.title}
          className={`fixed bottom-0 sm:bottom-4 ${
            isRtl ? 'left-0 sm:left-4' : 'right-0 sm:right-4'
          } z-50 flex flex-col w-full h-[88vh] sm:h-[calc(100vh-2rem)] sm:max-h-[780px] ${
            isExpanded ? 'sm:w-[680px]' : 'sm:w-[440px]'
          } bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 sm:rounded-2xl rounded-t-2xl shadow-2xl overflow-hidden transition-[width] duration-200`}
        >
          {/* Drawer Header */}
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 font-serif font-bold text-lg">
                م
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {t.title}
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {t.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  onClick={handleClearHistory}
                  title={t.clearHistory}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => setIsExpanded((p) => !p)}
                title={isExpanded ? t.compact : t.expand}
                className="hidden sm:inline-flex p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title={t.close}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mode Selector Tabs */}
          <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
              {modeMeta.map((m) => {
                const Icon = m.icon;
                const active = mode === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => setMode(m.id)}
                    className={`flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 font-semibold border border-slate-200/90 dark:border-slate-700'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Conversation Scroll Body */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    <Scale className="w-3.5 h-3.5" />
                    <span>
                      {t.contextBadge}: {currentTab}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {t.welcomeTitle}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {t.welcomeDesc}
                  </p>
                </div>

                {/* Live Snapshot Mini Strip */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-2.5">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">On-Chain</div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                      {Math.round(platformSnapshot.totals.totalDisbursedIdr / 1_000_000)} jt
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-2.5">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">SDGs</div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                      {platformSnapshot.totals.activeSdgCoverageCount}/17
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-2.5">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Mustahik</div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                      {platformSnapshot.totals.totalMustahikCount}
                    </div>
                  </div>
                </div>

                {/* Contextual Starter Prompts */}
                <div className="space-y-2">
                  {starterPrompts.map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => sendMessage(prompt)}
                      className="w-full text-left px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-500 dark:hover:border-emerald-500 text-xs text-slate-700 dark:text-slate-200 transition-colors flex items-center justify-between gap-2 cursor-pointer group"
                    >
                      <span className="leading-snug">{prompt}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m, idx) => {
                const isUser = m.role === 'user';
                const isLastStreaming =
                  !isUser && isStreaming && idx === messages.length - 1;

                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    {isUser ? (
                      <div className="max-w-[85%] rounded-2xl rounded-tr-sm px-3.5 py-2.5 bg-slate-900 dark:bg-emerald-600 text-white text-[12.5px] leading-relaxed whitespace-pre-wrap">
                        {m.text}
                      </div>
                    ) : (
                      <div className="w-full max-w-[96%] rounded-2xl rounded-tl-sm border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 px-3.5 py-3">
                        {/* Tool Proof-of-Work Trace */}
                        {m.toolTraces && m.toolTraces.length > 0 && (
                          <div className="mb-2 flex flex-wrap gap-1.5">
                            {m.toolTraces.map((tr) => (
                              <span
                                key={tr.id}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[10px] text-slate-600 dark:text-slate-300"
                              >
                                {tr.done ? (
                                  <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                ) : (
                                  <Loader2 className="w-3 h-3 animate-spin text-emerald-600" />
                                )}
                                <span>{t.toolLabels[tr.name] || tr.name}</span>
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Streaming placeholder */}
                        {!m.text && !m.error && isLastStreaming && (
                          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                            <span>
                              {currentLang === 'en'
                                ? 'Thinking...'
                                : currentLang === 'ar'
                                ? 'جارٍ التفكير...'
                                : 'Menyusun jawaban...'}
                            </span>
                          </div>
                        )}

                        {/* Markdown Body */}
                        {m.text && <AssistantMarkdown text={m.text} />}

                        {/* Error State (explicit, no fake fallback) */}
                        {m.error && (
                          <div className="mt-1 rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50 dark:bg-rose-950/30 p-3 text-xs text-rose-800 dark:text-rose-200 space-y-2">
                            <div className="flex items-start gap-2">
                              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                              <div className="leading-relaxed">
                                <AssistantMarkdown text={m.error} />
                              </div>
                            </div>
                            <button
                              onClick={() => handleRetry(idx)}
                              disabled={isStreaming}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-700 text-[11px] font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/40 cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>{t.retry}</span>
                            </button>
                          </div>
                        )}

                        {/* Interactive Actions */}
                        {m.actions && m.actions.length > 0 && (
                          <div className="space-y-1">
                            {m.actions.map((act, ai) => renderActionCard(act, `${m.id}-act-${ai}`))}
                          </div>
                        )}

                        {/* Grounded Web Citations */}
                        {m.sources && m.sources.length > 0 && (
                          <div className="mt-2.5 pt-2 border-t border-slate-200/80 dark:border-slate-700/80 space-y-1.5">
                            <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide flex items-center gap-1">
                              <Globe className="w-3 h-3" />
                              <span>{t.sourcesTitle}</span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {m.sources.map((src, si) => (
                                <a
                                  key={si}
                                  href={src.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[10px] text-slate-700 dark:text-slate-300 hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-400 max-w-full"
                                >
                                  <span className="truncate max-w-[180px]">
                                    {src.title || safeDomain(src.url)}
                                  </span>
                                  <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                                </a>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Message Footer */}
                        {!isLastStreaming && (m.text || m.error) && (
                          <div className="mt-2 pt-1.5 flex items-center justify-between text-[10px] text-slate-400">
                            <span>{m.timestamp}</span>
                            {m.text && (
                              <button
                                onClick={() => handleCopy(m.id, m.text)}
                                className="inline-flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                              >
                                {copiedId === m.id ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-500" />
                                    <span className="text-emerald-600 dark:text-emerald-400">
                                      {t.copied}
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" />
                                    <span>{t.copy}</span>
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                    {isUser && (
                      <span className="text-[10px] text-slate-400 mt-1 px-1">{m.timestamp}</span>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Input Dock */}
          <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 pt-2.5 pb-3 space-y-2">
            {/* Utility Controls Row */}
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setEnableSearch((p) => !p)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border transition-colors cursor-pointer ${
                    enableSearch
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-semibold'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-400'
                  }`}
                >
                  <Globe className="w-3 h-3" />
                  <span>{t.searchToggle}</span>
                </button>

                <button
                  onClick={() => setDepth((p) => (p === 'low' ? 'medium' : 'low'))}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border transition-colors cursor-pointer ${
                    depth === 'medium'
                      ? 'bg-slate-900 dark:bg-slate-100 border-slate-900 dark:border-slate-100 text-white dark:text-slate-900 font-semibold'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-400'
                  }`}
                >
                  <SlidersHorizontal className="w-3 h-3" />
                  <span>{depth === 'medium' ? t.depthDeep : t.depthFast}</span>
                </button>
              </div>

              {voiceNotice ? (
                <span className="text-[10px] text-amber-600 dark:text-amber-400 truncate">
                  {voiceNotice}
                </span>
              ) : (
                <span className="text-[10px] text-slate-400 hidden sm:inline">
                  {t.shortcutHint}
                </span>
              )}
            </div>

            {/* Composer */}
            <div className="flex items-end gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-1.5 focus-within:border-emerald-500 transition-colors">
              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t.placeholder}
                className="flex-1 max-h-28 resize-none bg-transparent px-2 py-1.5 text-[12.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none leading-relaxed"
              />

              <button
                onClick={toggleVoice}
                title={isListening ? t.voiceStop : t.voiceStart}
                className={`p-2 rounded-lg transition-colors cursor-pointer shrink-0 ${
                  isListening
                    ? 'bg-rose-600 text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-700'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              {isStreaming ? (
                <button
                  onClick={stopStreaming}
                  title={t.stop}
                  className="p-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90 transition-opacity cursor-pointer shrink-0"
                >
                  <Square className="w-4 h-4 fill-current" />
                </button>
              ) : (
                <button
                  onClick={() => sendMessage()}
                  disabled={!input.trim()}
                  aria-label="Send"
                  className="p-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-colors cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </aside>
      )}
    </>
  );
};
