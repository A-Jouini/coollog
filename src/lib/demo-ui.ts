import type { Role } from "./pilot";

export type Tone = "emerald" | "cyan" | "amber" | "indigo" | "violet" | "slate" | "rose";
export type StateTone = "success" | "warning" | "danger" | "neutral";
export type ActionTone = "primary" | "danger" | "secondary";

export const roleTones: Record<Role, Tone> = {
  grower: "emerald",
  store: "cyan",
  factory: "amber",
  carrier: "indigo",
  driver: "violet",
  admin: "slate",
};

export const kindTones: Record<string, Tone> = {
  lot: "emerald",
  room: "cyan",
  booking: "cyan",
  window: "amber",
  appointment: "amber",
  vehicle: "indigo",
  job: "indigo",
  quote: "violet",
  extension: "violet",
  case: "rose",
  bulletin: "slate",
};

export function stateTone(state: string): StateTone {
  if (
    [
      "approved",
      "confirmed",
      "stored",
      "accepted",
      "completed",
      "delivered",
      "open",
    ].includes(state)
  ) {
    return "success";
  }
  if (
    [
      "rejected",
      "suspended",
      "cancelled",
      "declined",
      "overdue",
      "interrupted",
      "missing",
    ].includes(state)
  ) {
    return "danger";
  }
  if (state === "closed") return "neutral";
  return "warning";
}

export function actionTone(action: string): ActionTone {
  if (
    [
      "confirm",
      "accept",
      "approve",
      "allow",
      "next",
      "publish",
      "checkin",
      "receive",
      "intake",
      "assign",
      "resolve",
      "book",
      "reserve",
      "quote",
    ].includes(action)
  ) {
    return "primary";
  }
  if (["cancel", "decline", "reject", "suspend", "deny", "withdraw"].includes(action)) {
    return "danger";
  }
  return "secondary";
}

export function isDestructiveAction(action: string): boolean {
  return ["cancel", "decline", "reject", "suspend", "deny", "withdraw"].includes(action);
}

export function formatFriendlyDate(raw: string, locale: string): string {
  if (!raw) return "";
  try {
    const hasTime = raw.includes("T");
    const d = new Date(hasTime ? raw : raw + "T12:00:00");
    if (Number.isNaN(d.getTime())) return raw.replace("T", " ");
    if (hasTime) {
      return new Intl.DateTimeFormat(locale, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(d);
    }
    return new Intl.DateTimeFormat(locale, {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(d);
  } catch {
    return raw.replace("T", " ");
  }
}

const uiCopy: Record<string, [string, string, string]> = {
  demoBadge: ["Interactive Demo", "Démo interactive", "عرض تفاعلي"],
  pilotBadge: ["Pilot Workspace", "Espace pilote", "مساحة التجربة"],
  switchRole: ["1. Choose who you are", "1. Choisissez votre rôle", "1. اختر دورك"],
  flowTitle: ["How Cap Bon Logistics Works", "Comment fonctionne la logistique Cap Bon", "كيف يعمل مسار اللوجستيك بالوطن القبلي"],
  flowHide: ["Hide guide", "Masquer le guide", "إخفاء الدليل"],
  flowShow: ["Show guide", "Afficher le guide", "إظهار الدليل"],
  step1: ["1. Harvest Lot", "1. Lot récolté", "1. دفعة المحصول"],
  step2: ["2. Cold Room / Factory", "2. Froid / Usine", "2. التبريد / المصنع"],
  step3: ["3. Transport Quote", "3. Devis transport", "3. عرض النقل"],
  step4: ["4. Driver Delivery", "4. Livraison chauffeur", "4. تسليم السائق"],
  step5: ["5. Receipt & Review", "5. Règlement & Avis", "5. الدفع والتقييم"],
  roleHint_grower: [
    "Create harvest lots, book cold storage or factory intake slots, and request transport.",
    "Créez des lots agricoles, réservez le stockage ou l'usine et demandez un transport.",
    "أنشئ دفعات المحصول، احجز غرف التبريد أو مواعيد المصنع، واطلب النقل.",
  ],
  roleHint_store: [
    "Publish cold rooms, confirm storage requests, and log intake, releases & temperature.",
    "Publiez vos chambres froides, confirmez les réservations et suivez entrées/sorties.",
    "انشر غرف التبريد، أكّد الحجوزات، وسجّل الإدخال والإخراج ودرجة الحرارة.",
  ],
  roleHint_factory: [
    "Publish factory intake windows, check in arriving trucks, and record accepted tonnage.",
    "Publiez les créneaux de réception, enregistrez les arrivées et la quantité acceptée.",
    "انشر مواعيد الاستلام، سجّل وصول الشاحنات، وحدد الكمية المقبولة.",
  ],
  roleHint_carrier: [
    "Register vehicles, quote open transport requests, assign drivers, and log receipts.",
    "Ajoutez vos véhicules, proposez des devis, affectez les chauffeurs et suivez les paiements.",
    "أضف المركبات، قدّم عروض النقل، عيّن السائقين، وسجّل المدفوعات.",
  ],
  roleHint_driver: [
    "Advance assigned trips step-by-step from departure to delivery proof.",
    "Faites avancer les trajets étape par étape jusqu'à la preuve de livraison.",
    "حدّث مراحل الرحلة خطوة بخطوة من الانطلاق حتى إثبات التسليم.",
  ],
  roleHint_admin: [
    "Verify participants, configure platform commission, resolve disputes, and post bulletins.",
    "Validez les participants, réglez la commission, résolvez les litiges et publiez les annonces.",
    "تحقق من المشاركين، اضبط العمولة، عالج النزاعات، وانشر الإعلانات.",
  ],
  clearSearch: ["Clear search", "Effacer la recherche", "مسح البحث"],
  clearFilters: ["Show all items", "Tout afficher", "عرض الكل"],
  stageProgress: ["Trip progress", "Avancement du trajet", "تقدم الرحلة"],
  by: ["Owner", "Titulaire", "المالك"],
  partner: ["Partner", "Partenaire", "الشريك"],
  schedule: ["Schedule", "Calendrier", "الجدول"],
  financials: ["Price & Payment", "Montants", "السعر والدفع"],
  linkedLot: ["Linked lot", "Lot associé", "الدفعة المرتبطة"],
  activityLog: ["Activity history", "Historique d'activité", "سجل النشاط"],
  noAlerts: ["All clear — nothing needs your attention right now.", "Tout est en ordre — rien à traiter pour le moment.", "كل شيء على ما يرام — لا توجد تنبيهات حالياً."],
  saving: ["Saving...", "Enregistrement...", "جاري الحفظ..."],
  goBack: ["Go back", "Retour", "رجوع"],
  confirmWarn: [
    "Please confirm: this action cannot be undone.",
    "Veuillez confirmer : cette action est irréversible.",
    "يرجى التأكيد: لا يمكن التراجع عن هذا الإجراء.",
  ],
  confirmProceed: ["Yes, confirm", "Oui, confirmer", "نعم، تأكيد"],
  attentionBanner: [
    "items need your attention",
    "élément(s) à traiter",
    "عناصر تحتاج إلى انتباهك",
  ],
  viewAlerts: ["Review now", "Voir maintenant", "مراجعة الآن"],
  backToTop: ["Back to top", "Haut de page", "العودة للأعلى"],
  chooseOption: ["Choose one option:", "Choisissez une option :", "اختر خياراً واحداً:"],
  optionalField: ["Optional", "Facultatif", "اختياري"],
  hint_kg: ["Enter weight in kilograms (e.g. 2000)", "Saisissez le poids en kg (ex. 2000)", "أدخل الوزن بالكيلوغرام (مثال: 2000)"],
  hint_price: ["Amount in Tunisian Dinars (e.g. 9.000)", "Montant en dinars tunisiens (ex. 9.000)", "المبلغ بالدينار التونسي (مثال: 9.000)"],
  hint_stars: ["Choose a rating from 1 (low) to 5 (best)", "Note de 1 (faible) à 5 (excellent)", "اختر تقييماً من 1 إلى 5"],
  hint_note: ["Write a short, clear note for the other party", "Ajoutez une note claire et courte", "أضف ملاحظة قصيرة وواضحة"],
  exportCsv: ["Download table (CSV)", "Télécharger le tableau (CSV)", "تنزيل الجدول (CSV)"],
  refCode: ["Reference", "Référence", "المرجع"],
  filterByType: ["Filter by type", "Filtrer par type", "تصفية حسب النوع"],
  allTypes: ["All types", "Tous les types", "جميع الأنواع"],
  reportsAndLogs: ["Reports & Logs", "Rapports & Journaux", "التقارير والسجلات"],
};

export const uiLabel = (locale: string) => (key: string) =>
  uiCopy[key]?.[locale === "ar" ? 2 : locale === "fr" ? 1 : 0] ?? key;
