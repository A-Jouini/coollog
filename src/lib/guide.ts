import { actions } from "./forms";
import { active, stages, type Data, type Item, type Role } from "./pilot";

/** Who sees which pages, what needs doing next, and the plain-language copy that goes with it. */

// English, French, Arabic.
const copy: Record<string, [string, string, string]> = {
  who: ["Who are you?", "Qui êtes-vous ?", "من أنت؟"],
  whoHint: [
    "Pick a profile. You will only see what concerns you.",
    "Choisissez un profil. Vous ne verrez que ce qui vous concerne.",
    "اختر ملفك. لن ترى إلا ما يخصك.",
  ],
  who_grower: ["I grow crops", "Je suis agriculteur", "أنا فلاح"],
  who_grower_d: [
    "Store, deliver or move a harvest",
    "Stocker, livrer ou transporter une récolte",
    "تخزين المحصول أو تسليمه أو نقله",
  ],
  who_store: ["I own a cold room", "J’ai une chambre froide", "أملك غرفة تبريد"],
  who_store_d: ["Rent out free space", "Louer l’espace disponible", "تأجير المساحة المتوفرة"],
  who_factory: ["I run a factory", "Je dirige une usine", "أدير مصنعاً"],
  who_factory_d: ["Plan incoming deliveries", "Planifier les réceptions", "تنظيم استلام المحاصيل"],
  who_transport: ["I work in transport", "Je suis transporteur", "أعمل في النقل"],
  who_transport_d: [
    "Find loads or follow a trip",
    "Trouver des chargements ou suivre un trajet",
    "إيجاد حمولات أو متابعة رحلة",
  ],
  who_carrier: ["I manage trucks", "Je gère des camions", "أدير شاحنات"],
  who_carrier_d: [
    "Find loads, send quotes, assign drivers",
    "Trouver des chargements, proposer un prix, affecter un chauffeur",
    "إيجاد حمولات وتقديم الأسعار وتعيين السائقين",
  ],
  who_driver: ["I drive", "Je conduis", "أنا سائق"],
  who_driver_d: ["See my trip, step by step", "Voir mon trajet, étape par étape", "متابعة رحلتي خطوة بخطوة"],
  team: ["COOLOG team access", "Accès équipe COOLOG", "دخول فريق COOLOG"],
  transportQ: ["What do you do?", "Quel est votre rôle ?", "ما هو دورك؟"],
  needQ: ["What do you need?", "De quoi avez-vous besoin ?", "ماذا تحتاج؟"],
  need_storage: ["Store my harvest", "Stocker ma récolte", "تخزين محصولي"],
  need_storage_d: ["Find a cold room", "Trouver une chambre froide", "إيجاد غرفة تبريد"],
  need_factory: ["Deliver to a factory", "Livrer à une usine", "التسليم إلى مصنع"],
  need_factory_d: ["Book a delivery slot", "Réserver un créneau de réception", "حجز موعد استلام"],
  need_transport: ["Find transport", "Trouver un transport", "إيجاد نقل"],
  need_transport_d: ["Get quotes from carriers", "Recevoir des devis", "الحصول على عروض أسعار"],
  back: ["Back", "Retour", "رجوع"],
  menu: ["Main menu", "Menu principal", "القائمة الرئيسية"],
  home: ["Home", "Accueil", "الرئيسية"],
  more: ["More", "Plus", "المزيد"],
  harvest: ["Harvests", "Récoltes", "المحاصيل"],
  activity: ["Tracking", "Suivi", "المتابعة"],
  rooms: ["My rooms", "Mes chambres", "غرفي"],
  stock: ["Storage", "Stockage", "التخزين"],
  windows: ["Slots", "Créneaux", "المواعيد"],
  deliveries: ["Deliveries", "Réceptions", "الاستلام"],
  loads: ["Loads", "Chargements", "الحمولات"],
  trips: ["Trips", "Trajets", "الرحلات"],
  fleet: ["Trucks", "Camions", "الشاحنات"],
  people: ["Members", "Membres", "الأعضاء"],
  operations: ["Operations", "Opérations", "العمليات"],
  platform: ["Settings", "Réglages", "الإعدادات"],
  harvest_h: ["My harvests", "Mes récoltes", "محاصيلي"],
  activity_h: ["My bookings and trips", "Mes réservations et trajets", "حجوزاتي ورحلاتي"],
  rooms_h: ["My cold rooms", "Mes chambres froides", "غرف التبريد"],
  stock_h: ["Storage bookings", "Réservations de stockage", "حجوزات التخزين"],
  windows_h: ["Delivery slots", "Créneaux de réception", "مواعيد الاستلام"],
  deliveries_h: ["Deliveries", "Réceptions", "عمليات الاستلام"],
  loads_h: ["Loads looking for a truck", "Chargements à transporter", "حمولات تبحث عن شاحنة"],
  trips_h: ["My trips and quotes", "Mes trajets et devis", "رحلاتي وعروضي"],
  driver_h: ["My trips", "Mes trajets", "رحلاتي"],
  fleet_h: ["My trucks", "Mes camions", "شاحناتي"],
  people_h: ["Members", "Membres", "الأعضاء"],
  operations_h: ["All operations", "Toutes les opérations", "جميع العمليات"],
  platform_h: ["Settings and announcements", "Réglages et annonces", "الإعدادات والإعلانات"],
  add_lot: ["Add a harvest", "Ajouter une récolte", "إضافة محصول"],
  add_room: ["Add a cold room", "Ajouter une chambre froide", "إضافة غرفة تبريد"],
  add_window: ["Open a slot", "Ouvrir un créneau", "فتح موعد"],
  add_vehicle: ["Add a truck", "Ajouter un camion", "إضافة شاحنة"],
  add_job: ["Request transport", "Demander un transport", "طلب نقل"],
  add_bulletin: ["Publish an announcement", "Publier une annonce", "نشر إعلان"],
  tasks: ["To do now", "À faire maintenant", "للإنجاز الآن"],
  ongoing: ["In progress", "En cours", "قيد التنفيذ"],
  past: ["Finished", "Terminé", "منتهٍ"],
  clear: ["Nothing to do right now.", "Rien à faire pour le moment.", "لا شيء للإنجاز حالياً."],
  nothing: ["Nothing here yet.", "Rien ici pour le moment.", "لا يوجد شيء هنا بعد."],
  noTrip: [
    "No trip assigned. Your next trip will appear here.",
    "Aucun trajet affecté. Le prochain apparaîtra ici.",
    "لا توجد رحلة معيّنة. ستظهر رحلتك القادمة هنا.",
  ],
  noLot: [
    "Start by adding your harvest: crop, weight and location.",
    "Commencez par ajouter votre récolte : culture, poids et lieu.",
    "ابدأ بإضافة محصولك: النوع والوزن والمكان.",
  ],
  noOffer: [
    "No offer for this crop right now.",
    "Aucune offre pour cette culture pour le moment.",
    "لا يوجد عرض لهذا المحصول حالياً.",
  ],
  whichLot: ["Which harvest?", "Quelle récolte ?", "أي محصول؟"],
  offers_storage: ["Available cold rooms", "Chambres froides disponibles", "غرف التبريد المتوفرة"],
  offers_factory: ["Available slots", "Créneaux disponibles", "المواعيد المتوفرة"],
  mine_storage: ["My storage bookings", "Mes réservations de stockage", "حجوزات التخزين الخاصة بي"],
  mine_factory: ["My factory deliveries", "Mes livraisons en usine", "تسليماتي إلى المصنع"],
  mine_transport: ["My transport requests", "Mes demandes de transport", "طلبات النقل الخاصة بي"],
  toMove: ["Booked, but no transport yet", "Réservé, mais sans transport", "محجوز دون نقل"],
  arrange: ["Arrange transport", "Organiser le transport", "تنظيم النقل"],
  choose: ["Choose", "Choisir", "اختيار"],
  task_confirm: ["New request to answer", "Nouvelle demande à traiter", "طلب جديد بانتظار ردك"],
  task_accept: ["Quote received", "Devis reçu", "وصلك عرض سعر"],
  task_allow: ["Extension to approve", "Prolongation à valider", "تمديد بانتظار موافقتك"],
  task_assign: ["Choose a driver", "Choisir un chauffeur", "اختيار سائق"],
  task_checkin: ["Delivery expected", "Livraison attendue", "تسليم منتظر"],
  task_receive: ["Weigh the delivery", "Peser la livraison", "وزن البضاعة"],
  task_intake: ["Goods expected today", "Marchandise attendue", "بضاعة منتظرة"],
  task_release: ["Storage period is over", "Période de stockage terminée", "انتهت فترة التخزين"],
  task_payment: ["Payment to record", "Règlement à enregistrer", "دفعة للتسجيل"],
  task_next: ["Trip to update", "Trajet à mettre à jour", "رحلة للتحديث"],
  task_received: ["Confirm you received it", "Confirmer la livraison", "تأكيد التسليم"],
  task_resolve: ["Dispute to resolve", "Litige à résoudre", "نزاع للحل"],
  task_arrange: ["Transport missing", "Transport à organiser", "النقل غير منظم"],
  task_member: ["New member to verify", "Nouveau membre à vérifier", "عضو جديد للتحقق"],
  // What the driver (and finally the grower) declares at each step.
  go_departing: ["I’m leaving", "Je pars", "أنطلق الآن"],
  go_arrived: ["I’m at the pickup", "Je suis au chargement", "وصلت إلى التحميل"],
  go_loaded: ["It’s loaded", "C’est chargé", "تم التحميل"],
  go_transit: ["I’m on the road", "Je prends la route", "أنا في الطريق"],
  go_destination: ["I’ve arrived", "Je suis arrivé", "وصلت"],
  go_delivered: ["Delivery done", "Livraison faite", "تم التسليم"],
  go_completed: ["Confirm the delivery", "Confirmer la livraison", "تأكيد التسليم"],
  waiting: ["Waiting for", "En attente de", "في انتظار"],
  continueAs: ["Continue the demo as", "Continuer la démo côté", "متابعة العرض بصفة"],
  step: ["Step", "Étape", "المرحلة"],
  otherActions: ["Other actions", "Autres actions", "إجراءات أخرى"],
  history: ["History", "Historique", "السجل"],
  quotes: ["Quotes received", "Devis reçus", "العروض المستلمة"],
  from: ["With", "Avec", "مع"],
  when: ["When", "Quand", "التاريخ"],
  price: ["Price", "Prix", "السعر"],
  left: ["still to pay", "restant à payer", "متبقٍ للدفع"],
  where: ["Where and how", "Lieu et conditions", "المكان والشروط"],
  perTonne_daily: ["per tonne, per day", "par tonne et par jour", "للطن في اليوم"],
  perTonne_monthly: ["per tonne, per month", "par tonne et par mois", "للطن في الشهر"],
  free: ["free", "disponibles", "متوفرة"],
  trucks: ["trucks max.", "camions max.", "شاحنات كحد أقصى"],
  harvestOf: ["Harvest", "Récolte", "المحصول"],
  destinationOf: ["Destination", "Destination", "الوجهة"],
  estimate: ["Estimated total", "Total estimé", "المجموع التقديري"],
  estimateHint: [
    "Based on the owner’s price. Paid directly to the owner.",
    "Selon le prix du propriétaire. Réglé directement avec lui.",
    "حسب سعر المالك. يُدفع له مباشرة.",
  ],
  crop: ["Crop", "Culture", "المحصول"],
  plate: ["Truck registration", "Immatriculation", "رقم التسجيل"],
  maxKg: ["Maximum load (kg)", "Charge maximale (kg)", "الحمولة القصوى (كغ)"],
  capacityKg: ["Capacity (kg)", "Capacité (kg)", "السعة (كغ)"],
  titleOf: ["Title", "Titre", "العنوان"],
  startDay: ["From", "À partir du", "من"],
  endDay: ["Until", "Jusqu’au", "إلى غاية"],
  endHint: ["The day the goods leave", "Le jour de sortie de la marchandise", "يوم خروج البضاعة"],
  opens: ["Opens", "Ouverture", "البداية"],
  closes: ["Closes", "Fermeture", "النهاية"],
  routeL: ["Route", "Trajet", "المسار"],
  routeHint: ["Example: Korba to Nabeul", "Exemple : Korba vers Nabeul", "مثال: قربة إلى نابل"],
  message: ["Your message", "Votre message", "رسالتك"],
  reason: ["Reason", "Motif", "السبب"],
  noteOpt: ["Note", "Remarque", "ملاحظة"],
  proofL: ["What was delivered?", "Qu’avez-vous livré ?", "ماذا سلّمت؟"],
  proofHint: ["Quantity and who received it", "Quantité et personne qui a réceptionné", "الكمية ومن استلمها"],
  diffHint: [
    "Required if the weight differs from the booking",
    "Obligatoire si le poids diffère de la réservation",
    "إلزامي إذا اختلف الوزن عن الحجز",
  ],
  whereHint: [
    "Example: Nabeul, 12 to 15 °C",
    "Exemple : Nabeul, 12 à 15 °C",
    "مثال: نابل، من 12 إلى 15 درجة",
  ],
  sure: [
    "The other party will be informed. This cannot be undone.",
    "L’autre partie en sera informée. Cette action est définitive.",
    "سيتم إعلام الطرف الآخر. لا يمكن التراجع.",
  ],
  noDriver: [
    "No approved driver yet.",
    "Aucun chauffeur approuvé pour le moment.",
    "لا يوجد سائق معتمد بعد.",
  ],
  noVehicle: [
    "No truck large enough. Add one first.",
    "Aucun camion assez grand. Ajoutez-en un d’abord.",
    "لا توجد شاحنة كافية. أضف واحدة أولاً.",
  ],
  noLotCrop: [
    "You have no harvest of this crop. Add one first.",
    "Vous n’avez pas de récolte de cette culture. Ajoutez-en une d’abord.",
    "ليس لديك محصول من هذا النوع. أضف واحداً أولاً.",
  ],
  optional: ["optional", "facultatif", "اختياري"],
  showPassword: ["Show password", "Afficher le mot de passe", "إظهار كلمة المرور"],
  savedOk: ["Done.", "C’est fait.", "تم."],
  demoLine: ["Demo, fictional data", "Démo, données fictives", "عرض تجريبي ببيانات خيالية"],
  change: ["Change profile", "Changer de profil", "تغيير الملف"],
  restart: ["Start over", "Recommencer", "البدء من جديد"],
  gone: [
    "This page is not available for this profile.",
    "Cette page n’est pas accessible avec ce profil.",
    "هذه الصفحة غير متاحة لهذا الملف.",
  ],
  reports_d: [
    "Totals, payments and commission",
    "Totaux, règlements et commission",
    "المجاميع والمدفوعات والعمولة",
  ],
  journeys_d: [
    "Each harvest from field to delivery",
    "Chaque récolte, du champ à la livraison",
    "كل محصول من الحقل إلى التسليم",
  ],
  records_d: ["Everything that was recorded", "Tout ce qui a été enregistré", "كل ما تم تسجيله"],
  commissionNow: ["Current commission", "Commission actuelle", "العمولة الحالية"],
};
export const guide = (locale: string) => (key: string) =>
  copy[key]?.[locale === "ar" ? 2 : locale === "fr" ? 1 : 0] ?? key;

// Stored in French, shown in the reader's language. Any other crop can still be typed.
const crops: Record<string, [string, string]> = {
  Tomate: ["Tomato", "طماطم"],
  Piment: ["Pepper", "فلفل"],
  "Pomme de terre": ["Potato", "بطاطا"],
  Agrumes: ["Citrus", "قوارص"],
  Fraise: ["Strawberry", "فراولة"],
  Oignon: ["Onion", "بصل"],
  Dattes: ["Dates", "تمور"],
  Raisin: ["Grapes", "عنب"],
};
export const cropNames = Object.keys(crops);
export const cropName = (name: string, locale: string) =>
  (locale === "fr" ? undefined : crops[name]?.[locale === "ar" ? 1 : 0]) ?? name;

export type Section = { kinds: string[]; create?: string; mine?: boolean };
/** Pages in the menu, per role. "home" and "more" are always there. */
export const menu: Record<Role, string[]> = {
  grower: ["home", "harvest", "activity", "more"],
  store: ["home", "stock", "rooms", "more"],
  factory: ["home", "deliveries", "windows", "more"],
  carrier: ["home", "loads", "trips", "fleet", "more"],
  driver: ["home", "trips", "more"],
  admin: ["home", "people", "operations", "platform", "more"],
};
export const sections: Record<string, Section> = {
  harvest: { kinds: ["lot"], create: "lot" },
  activity: { kinds: ["booking", "appointment", "job", "extension", "case"], mine: true },
  rooms: { kinds: ["room"], create: "room" },
  stock: { kinds: ["booking", "extension", "case"] },
  windows: { kinds: ["window"], create: "window" },
  deliveries: { kinds: ["appointment", "case"] },
  loads: { kinds: ["job"] },
  trips: { kinds: ["job", "quote", "case"], mine: true },
  fleet: { kinds: ["vehicle"], create: "vehicle" },
  operations: {
    kinds: [
      "lot",
      "room",
      "window",
      "vehicle",
      "booking",
      "appointment",
      "job",
      "quote",
      "extension",
      "case",
    ],
  },
};
export const needs = ["storage", "factory", "transport"] as const;
export const createFor: Partial<Record<Role, string>> = {
  store: "room",
  factory: "window",
  carrier: "vehicle",
};

/** The menu page an item belongs to, used for "Back" and to highlight the menu. */
export function homeOf(i: Item, role: Role): string {
  if (role === "carrier" && i.kind === "job" && i.state === "open") return "loads";
  if (role === "grower" && i.kind === "room") return "storage";
  if (role === "grower" && i.kind === "window") return "factory";
  return menu[role].find((s) => sections[s]?.kinds.includes(i.kind)) ?? "home";
}

const isOver = (i: Item) => !active(i) || ["accepted", "closed"].includes(i.state);
export const finished = (i: Item) =>
  isOver(i) && !(i.price > i.paid && i.state === "completed" && i.kind !== "quote");

export function needsTransport(i: Item, items: Item[], actor: string) {
  return (
    ["appointment", "booking"].includes(i.kind) &&
    i.owner === actor &&
    i.state === "confirmed" &&
    !items.some((j) => j.kind === "job" && j.destination === i.id && j.state !== "cancelled")
  );
}

/** Actions that would succeed now. `actions` lists what the role may do; this removes what the data rules out. */
export function usable(i: Item, data: Data, actor: string, role: Role, today: string): string[] {
  const reviewed = data.events.some((e) => e.ref === i.id && e.action === "review" && e.actor === actor);
  const extending = data.items.some(
    (j) => j.kind === "extension" && j.resource === i.id && j.state === "pending",
  );
  return actions(i, actor, role).filter(
    (a) =>
      !(a === "intake" && (today < i.start || today >= i.end)) &&
      !(a === "cancel" && i.paid > 0) &&
      !(a === "review" && reviewed) &&
      !(a === "extend" && extending) &&
      !(a === "reserve" && i.start.slice(0, 10) < today),
  );
}

const urgent = ["resolve", "accept", "allow", "confirm", "assign", "checkin", "receive", "next"];
/** The one thing this person should do about this item, if any. */
export function task(i: Item, data: Data, actor: string, role: Role, today: string): string {
  const can = usable(i, data, actor, role, today);
  const first = urgent.find((a) => can.includes(a));
  if (first) return first;
  if (can.includes("intake") && i.stock === 0) return "intake";
  if (can.includes("release") && i.end <= today) return "release";
  if (can.includes("payment") && ["completed", "delivered"].includes(i.state)) return "payment";
  if (role === "grower" && i.kind === "appointment" && needsTransport(i, data.items, actor)) return "arrange";
  return "";
}
/** The main button on an item's page. */
export function mainAction(i: Item, data: Data, actor: string, role: Role, today: string): string {
  const now = task(i, data, actor, role, today);
  if (now) return now;
  const can = usable(i, data, actor, role, today);
  return ["book", "reserve", "quote", "publish", "intake", "release"].find((a) => can.includes(a)) ?? "";
}

export const steps: Record<string, string[]> = {
  booking: ["requested", "confirmed", "stored", "completed"],
  appointment: ["requested", "confirmed", "receiving", "completed"],
  job: ["open", "dispatch", ...stages],
};

/** Who has to act next: a member id, or a role when nobody is chosen yet. */
export function whoseTurn(i: Item): string {
  if (i.kind === "job") {
    if (i.state === "open") return "carrier";
    if (i.state === "dispatch") return i.partner ?? "";
    if (i.state === "delivered") return i.owner;
    return stages.slice(0, 6).includes(i.state) ? (i.driver ?? "") : "";
  }
  if (i.kind === "case") return i.state === "pending" ? "admin" : "";
  return ["requested", "confirmed", "receiving", "offered", "pending"].includes(i.state)
    ? (i.partner ?? "")
    : "";
}

/** Destructive or final actions go through a page that explains the consequence. */
export const needsPage = (a: string, fields: string[]) =>
  fields.length > 0 || ["deny", "withdraw"].includes(a);
export const tunisDay = (offset = 0) =>
  new Date(Date.now() + 3600000 + offset * 86400000).toISOString().slice(0, 10);
