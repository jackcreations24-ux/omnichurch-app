import { DeveloperLegalConfig, Language } from '../../types';
import { sanitizeLegalConfig } from '../../utils/legalRoutes';

export interface LegalSectionItem {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface LegalLocaleContent {
  brand: string;
  title: string;
  lastUpdatedLabel: string;
  lastUpdatedDate: string;
  effectiveLabel: string;
  backLabel: string;
  otherDocLinkLabel: string;
  printLabel: string;
  intro: string;
  sections: LegalSectionItem[];
  footerNote: string;
}

export const PRIVACY_DEFAULT_CONTENT: Record<Language, LegalLocaleContent> = {
  ht: {
    brand: 'OmniChurch Pro',
    title: 'Politik Konfidansyalite',
    lastUpdatedLabel: 'Dènye mizajou :',
    lastUpdatedDate: '17 Novanm 2026',
    effectiveLabel: 'Aplikab pou sit entènèt, aplikasyon mobil Android ak aplikasyon biwo OmniChurch Pro.',
    backLabel: '← Retounen nan aplikasyon an',
    otherDocLinkLabel: 'Li Kondisyon Itilizasyon yo',
    printLabel: 'Enprime paj la',
    intro:
      'Politik Konfidansyalite sa a eksplike kijan OmniChurch Pro (« Platfòm lan », « nou ») kolekte, itilize, estoke ak pwoteje enfòmasyon pèsonèl manm legliz yo, administratè legliz yo ak vizitè yo lè yo itilize sèvis dijital nou yo (Sit Web, PWA, Android ak Desktop).',
    sections: [
      {
        title: '1. Enfòmasyon Nou Kolekte',
        paragraphs: [
          'Nou kolekte sèlman enfòmasyon ki nesesè pou jesyon administratif, swivi prezans ak kominikasyon legliz ki anrejistre sou platfòm lan :',
        ],
        bullets: [
          'Enfòmasyon manm yo : non konplè, nimewo ID Manm (Matrikil), nimewo telefòn, adrès imèl, dat nesans, dat batèm, depatman oswa wòl nan legliz la, foto pwofil (si manm lan oswa administratè a chwazi mete l), ak pyès idantite legal (CIN/NIF) sèlman lè yo soumèt li pou verifikasyon ofisyèl.',
          'Enfòmasyon legliz ak administratè yo : non legliz la, kòd idantifikasyon, adrès fizik, non pastè responsab la, dokiman legal RNC pou verifikasyon, siyati dijital otorize, ak adrès imèl Google / Firebase ki itilize pou otantifikasyon administratè a.',
          'Done aktivite ak prezans : orè sèvis/kilt yo, dosye prezans pa kòd QR, vizit manm nan lòt legliz patnè (cross-church visitor check-in), anons, kòmantè ak reyaksyon nan espas legliz la.',
          'Done teknik ak sekirite : estati senkronizasyon san fil (offline queue), jounal sekirite ak idantifyan aparèy lokal pou fonksyon deblokaj byometrik.',
        ],
      },
      {
        title: '2. Kijan Nou Itilize Enfòmasyon Yo',
        bullets: [
          'Pèmèt chak legliz jere anyè manm li yo, kat idantifikasyon QR yo ak prezans nan sèvis yo an tan reyèl.',
          'Otantifye administratè yo, operatè resepsyon yo ak manm yo an sekirite.',
          'Verifye otantisite kat manm yo atravè pòtay verifikasyon ofisyèl la lè yon otorite oswa resepsyon eskane kòd QR la.',
          'Senkronize done ant aparèy mobil, tablèt ak òdinatè legliz la, menm lè koneksyon entènèt la koupe tanporèman.',
          'Pwoteje platfòm lan kont fwod, aksè san otorizasyon, abi oswa kòmantè ki vyole règ kominote a.',
        ],
      },
      {
        title: '3. Baz Pataj ak Izolasyon Done Ant Legliz yo',
        paragraphs: [
          'OmniChurch Pro pa janm vann, lwe oswa komèsyalize done pèsonèl manm oswa legliz yo bay okenn twazyèm pati pou rezon maketing oswa piblisite sible.',
          'Chak legliz gen yon espas done izole ak pwòp ID pa li. Done manm yon legliz pa aksesib pou lòt legliz, eksepte nan de ka presi itilizatè a deklanche tèt li :',
        ],
        bullets: [
          'Lè yon manm vizite yon lòt legliz sou platfòm lan epi prezante kat QR li pou anrejistre prezans li kòm vizitè.',
          'Lè yon kat manm gen yon lyen verifikasyon piblik ki eskane sou pòtay verifikasyon ofisyèl la (kote sèlman enfòmasyon estati verifikasyon ki otorize yo parèt).',
        ],
      },
      {
        title: '4. Founisè Enfrastrikti ak Sèvis Twazyèm Pati',
        paragraphs: [
          'Pou fonksyone ak fyab ak sekirite mondyal, OmniChurch Pro itilize enfrastrikti sa yo :',
        ],
        bullets: [
          'Google Firebase (Authentication ak Cloud Firestore) pou otantifikasyon ak estokaj sekirize nan nwaj la.',
          'WebAuthn / Biyometri Aparèy : done anprent oswa rekonesans vizaj (Face ID) rete estoke sèlman nan chip sekirite aparèy itilizatè a; sèvè nou yo pa janm resevwa ni estoke imaj byometrik ou.',
          'Google AdMob : sou kont legliz ki nan vèsyon gratis san lisans komèsyal aktif, platfòm lan ka afiche anons estanda AdMob. Legliz ki gen lisans aktif yo pa gen piblisite.',
        ],
      },
      {
        title: '5. Sekirite ak Konsèvasyon Done',
        paragraphs: [
          'Tout kominikasyon ant aparèy itilizatè yo ak sèvè yo chifre anba pwotokòl HTTPS/TLS. Kòd PIN administratè yo ak aksè sansib yo pwoteje ak chifreman kriptografik (hachage). Nou aplike règ aksè strik sou baz wòl (Administratè Sistèm, Administratè Legliz, Resepsyon, Manm).',
          'Done yo konsève toutotan kont legliz la oswa manm lan aktif. Lè yon administratè oswa itilizatè efase yon dosye (manm, sèvis, anons oswa prezans), sistèm lan propaje sipresyon an nan baz done a pou anpeche dosye efase yo retounen.',
        ],
      },
      {
        title: '6. Dwa Itilizatè yo (Aksè, Koreksyon ak Sipresyon)',
        paragraphs: ['Chak manm ak administratè gen dwa pou :'],
        bullets: [
          'Konsilte ak verifye enfòmasyon pèsonèl ki sou pwofil li.',
          'Mande koreksyon nenpòt enfòmasyon ki pa egzak atravè pwofil li oswa sekretarya legliz li.',
          'Mande sipresyon konplè kont li ak tout done ki asosye ak li nan men administratè legliz li oswa dirèkteman nan ekip administrasyon platfòm lan.',
        ],
      },
      {
        title: '7. Pwoteksyon Minè',
        paragraphs: [
          'Enfòmasyon sou timoun oswa minè ki anrejistre nan kad aktivite legliz (tankou lekòl dimanch oswa jèn) dwe antre ak konsantman paran oswa responsab legal yo sou responsablite dirèk administrasyon legliz la.',
        ],
      },
      {
        title: '8. Chanjman nan Politik sa a ak Kontak',
        paragraphs: [
          'Nou ka mete Politik Konfidansyalite sa a ajou nenpòt lè pou reflete amelyorasyon teknik oswa egzijans legal. Dat dènye mizajou a toujou parèt anlè paj la.',
          'Pou tout kesyon, demann sipresyon done oswa verifikasyon konfidansyalite, kontakte responsab platfòm lan : Jackson Charles — Imèl : charlesjj3186@gmail.com | Sit ofisyèl : https://omnichurch.download',
        ],
      },
    ],
    footerNote: 'OmniChurch Pro — Tout dwa rezève.',
  },
  fr: {
    brand: 'OmniChurch Pro',
    title: 'Politique de Confidentialité',
    lastUpdatedLabel: 'Dernière mise à jour :',
    lastUpdatedDate: '17 novembre 2026',
    effectiveLabel: 'Applicable au site web, à l’application mobile Android et à l’application bureau OmniChurch Pro.',
    backLabel: '← Retour à l’application',
    otherDocLinkLabel: 'Consulter les Conditions d’Utilisation',
    printLabel: 'Imprimer',
    intro:
      'La présente Politique de Confidentialité décrit la manière dont OmniChurch Pro (« la Plateforme », « nous ») collecte, utilise, stocke et protège les données personnelles des membres, administrateurs d’église et visiteurs utilisant nos services numériques.',
    sections: [
      {
        title: '1. Données Collectées',
        paragraphs: [
          'Nous collectons uniquement les données nécessaires à la gestion administrative, au suivi des présences et à la communication interne des églises enregistrées :',
        ],
        bullets: [
          'Données des membres : nom complet, identifiant membre (Matricule), numéro de téléphone, adresse e-mail, date de naissance, date de baptême, département ou rôle ministériel, photo de profil facultative et pièce d’identité officielle (CIN/NIF) uniquement lorsqu’elle est fournie à des fins de vérification.',
          'Données des églises et administrateurs : nom de l’église, code court, adresse physique, nom du pasteur responsable, justificatif légal RNC pour vérification, signature numérique autorisée et e-mail Google/Firebase d’administration.',
          'Données d’activité et de présence : horaires des cultes, enregistrements de présence par code QR, visites inter-églises, annonces, commentaires et réactions.',
          'Données techniques : file d’attente de synchronisation hors ligne, journaux d’audit de sécurité et jetons locaux de déverrouillage biométrique.',
        ],
      },
      {
        title: '2. Utilisation des Données',
        bullets: [
          'Permettre à chaque église de gérer son annuaire de membres, ses cartes d’identification QR et ses relevés de présence en temps réel.',
          'Authentifier de façon sécurisée les administrateurs, agents d’accueil et membres.',
          'Vérifier l’authenticité d’une carte de membre lors du scan d’un code QR via le portail officiel de vérification.',
          'Assurer la synchronisation multi-appareils (mobile, tablette, ordinateur), y compris après une coupure réseau temporaire.',
          'Prévenir la fraude, les accès non autorisés et les abus contraires au règlement communautaire.',
        ],
      },
      {
        title: '3. Partage et Isolation des Données',
        paragraphs: [
          'OmniChurch Pro ne vend, ne loue et ne cède jamais les données personnelles des membres ou des églises à des tiers à des fins commerciales ou publicitaires.',
          'Chaque église dispose d’un espace isolé identifié par son propre ID. Les données d’une église ne sont accessibles à aucune autre église, sauf dans deux cas initiés volontairement :',
        ],
        bullets: [
          'Lorsqu’un membre visite une autre église partenaire et présente son code QR pour enregistrer sa présence en tant que visiteur.',
          'Lorsqu’un lien public de vérification de badge est consulté ou scanné (seuls les champs publics autorisés pour l’attestation sont affichés).',
        ],
      },
      {
        title: '4. Services Tiers et Infrastructure',
        bullets: [
          'Google Firebase (Authentication et Cloud Firestore) pour l’authentification sécurisée et l’hébergement cloud des données.',
          'WebAuthn / Biométrie de l’appareil : les empreintes digitales ou données Face ID restent strictement confinées dans la puce sécurisée de votre appareil et ne sont jamais transmises à nos serveurs.',
          'Google AdMob : sur les espaces gratuits sans licence commerciale active, des bannières ou annonces standard AdMob peuvent être affichées. Les églises disposant d’une licence active sont exemptes de publicités.',
        ],
      },
      {
        title: '5. Sécurité et Conservation',
        paragraphs: [
          'Toutes les communications réseau sont chiffrées via HTTPS/TLS. Les codes PIN d’administration sont protégés par hachage cryptographique et l’accès aux opérations sensibles est contrôlé par des règles serveur basées sur les rôles.',
          'Les données sont conservées tant que le compte est actif. Lorsqu’un administrateur supprime un membre, un culte, une annonce ou une présence, la suppression est propagée en temps réel afin d’éviter toute réapparition.',
        ],
      },
      {
        title: '6. Vos Droits',
        bullets: [
          'Droit d’accès et de consultation de vos informations personnelles.',
          'Droit de rectification des données inexactes via votre profil ou l’administration de votre église.',
          'Droit à l’effacement complet de votre dossier auprès de l’administrateur de votre église ou de l’équipe OmniChurch Pro.',
        ],
      },
      {
        title: '7. Mineurs',
        paragraphs: [
          'L’enregistrement d’informations concernant des mineurs dans le cadre des activités paroissiales relève de la responsabilité de l’administration de l’église locale, avec le consentement des parents ou tuteurs légaux.',
        ],
      },
      {
        title: '8. Modifications et Contact',
        paragraphs: [
          'Cette politique peut être mise à jour périodiquement. La date de révision affichée en haut de cette page indique la version en vigueur.',
          'Pour toute question ou demande relative à la confidentialité et à la suppression de données : Jackson Charles — E-mail : charlesjj3186@gmail.com | Site web : https://omnichurch.download',
        ],
      },
    ],
    footerNote: 'OmniChurch Pro — Tous droits réservés.',
  },
  en: {
    brand: 'OmniChurch Pro',
    title: 'Privacy Policy',
    lastUpdatedLabel: 'Last updated:',
    lastUpdatedDate: 'November 17, 2026',
    effectiveLabel: 'Applies to the OmniChurch Pro web platform, Android mobile app, and desktop application.',
    backLabel: '← Back to Application',
    otherDocLinkLabel: 'Read Terms of Service',
    printLabel: 'Print',
    intro:
      'This Privacy Policy explains how OmniChurch Pro ("the Platform", "we", "our") collects, uses, stores, and safeguards personal information provided by church administrators, church members, and visitors using our web, mobile, and desktop services.',
    sections: [
      {
        title: '1. Information We Collect',
        paragraphs: [
          'We collect only the information required for church membership administration, service attendance tracking, and internal community communication:',
        ],
        bullets: [
          'Member Information: full name, Member ID, phone number, email address, date of birth, baptism date, ministry department or role, optional profile photo, and optional government ID (CIN/NIF) strictly when submitted for identity verification.',
          'Church & Administrator Information: church name, short code, physical location, lead pastor name, legal RNC documentation for verification, authorized digital signature, and the administrator’s Google/Firebase authentication email.',
          'Operational & Attendance Data: worship service schedules, QR attendance check-ins, voluntary cross-church visitor check-ins, announcements, comments, and reactions.',
          'Technical & Security Data: offline synchronization queue records, security audit logs, and local device biometric enrollment identifiers.',
        ],
      },
      {
        title: '2. How We Use Information',
        bullets: [
          'Enable churches to maintain their member directory, digital/printed QR ID cards, and real-time service attendance.',
          'Authenticate church administrators, reception operators, and members securely.',
          'Verify member card authenticity when a QR code is scanned via the official public verification portal.',
          'Synchronize records reliably across mobile, tablet, and desktop devices, including recovery from offline mode.',
          'Protect platform integrity against unauthorized access, fraud, or abusive behavior.',
        ],
      },
      {
        title: '3. Data Sharing & Tenant Isolation',
        paragraphs: [
          'OmniChurch Pro never sells, rents, or trades member or church data to third parties for advertising or brokerage purposes.',
          'Each church workspace is logically isolated under its unique Church ID. Data belonging to one church is not visible to other churches except in two user-initiated scenarios:',
        ],
        bullets: [
          'When a member visits another participating church and scans their QR card for cross-church visitor attendance.',
          'When an official public QR verification URL is accessed to confirm badge validity (displaying only authorized verification fields).',
        ],
      },
      {
        title: '4. Third-Party Infrastructure & Services',
        bullets: [
          'Google Firebase (Authentication and Cloud Firestore) for user authentication and encrypted cloud database persistence.',
          'Device Biometrics (WebAuthn / Fingerprint / Face ID): biometric verification happens strictly inside your device’s secure hardware enclave; biometric scans are never transmitted to or stored on our servers.',
          'Google AdMob: standard AdMob advertisements may be displayed on free-tier church workspaces without an active commercial license. Licensed churches operate ad-free.',
        ],
      },
      {
        title: '5. Security & Data Retention',
        paragraphs: [
          'All data in transit is encrypted using HTTPS/TLS. Administrative passcodes are cryptographically hashed, and server-side security rules enforce strict role-based access control.',
          'Records are retained while an account remains active. Deletions of members, services, announcements, or attendance records propagate across synchronized clients to prevent deleted items from reappearing.',
        ],
      },
      {
        title: '6. User Rights (Access, Correction & Deletion)',
        bullets: [
          'Access and review your personal profile information at any time.',
          'Request correction of inaccurate records through your profile settings or local church administration.',
          'Request complete deletion of your account and associated records through your church administrator or directly via platform support.',
        ],
      },
      {
        title: '7. Children’s Privacy',
        paragraphs: [
          'Any records involving minors within church youth or Sunday school ministries must be entered and managed by authorized church leadership with appropriate parental or legal guardian consent.',
        ],
      },
      {
        title: '8. Policy Updates & Contact Information',
        paragraphs: [
          'We may update this Privacy Policy from time to time to reflect operational or legal requirements. The effective date at the top indicates the latest revision.',
          'For privacy inquiries, compliance questions, or data deletion requests, contact: Jackson Charles — Email: charlesjj3186@gmail.com | Website: https://omnichurch.download',
        ],
      },
    ],
    footerNote: 'OmniChurch Pro — All rights reserved.',
  },
  es: {
    brand: 'OmniChurch Pro',
    title: 'Política de Privacidad',
    lastUpdatedLabel: 'Última actualización:',
    lastUpdatedDate: '17 de noviembre de 2026',
    effectiveLabel: 'Aplicable al sitio web, aplicación móvil Android y aplicación de escritorio OmniChurch Pro.',
    backLabel: '← Volver a la aplicación',
    otherDocLinkLabel: 'Ver Términos de Servicio',
    printLabel: 'Imprimir',
    intro:
      'Esta Política de Privacidad describe cómo OmniChurch Pro ("la Plataforma", "nosotros") recopila, utiliza, almacena y protege la información personal de administradores, miembros de iglesias y visitantes que utilizan nuestros servicios digitales.',
    sections: [
      {
        title: '1. Información que Recopilamos',
        paragraphs: [
          'Recopilamos únicamente la información necesaria para la administración eclesiástica, el registro de asistencias y la comunicación interna de cada congregación:',
        ],
        bullets: [
          'Datos de miembros: nombre completo, ID de Miembro, número de teléfono, correo electrónico, fecha de nacimiento, fecha de bautismo, ministerio o rol, fotografía de perfil opcional y documento de identidad (CIN/NIF) únicamente cuando se aporta para verificación.',
          'Datos de iglesias y administradores: nombre de la iglesia, código identificador, dirección física, pastor responsable, documentación legal RNC para verificación, firma digital autorizada y correo Google/Firebase de administración.',
          'Datos de actividad y asistencia: horarios de cultos, registros de asistencia por código QR, visitas entre iglesias, anuncios, comentarios y reacciones.',
          'Datos técnicos: cola de sincronización sin conexión, registros de auditoría de seguridad e identificadores locales de biometría del dispositivo.',
        ],
      },
      {
        title: '2. Uso de la Información',
        bullets: [
          'Permitir a cada iglesia gestionar su directorio de miembros, carnés QR y asistencias en tiempo real.',
          'Autenticar de forma segura a administradores, operadores de recepción y miembros.',
          'Verificar la autenticidad de los carnés de miembros al escanear el código QR en el portal oficial de verificación.',
          'Sincronizar registros entre dispositivos móviles y computadoras, incluso tras desconexiones temporales.',
          'Proteger la plataforma contra accesos no autorizados, fraude o conductas indebidas.',
        ],
      },
      {
        title: '3. Compartición y Aislamiento de Datos',
        paragraphs: [
          'OmniChurch Pro nunca vende, alquila ni comercializa datos personales de miembros o iglesias a terceros.',
          'Cada iglesia opera en un entorno aislado bajo su propio ID único. Los datos no se comparten con otras iglesias salvo en dos situaciones iniciadas voluntariamente:',
        ],
        bullets: [
          'Cuando un miembro visita otra iglesia participante y presenta su código QR para registrar asistencia como visitante.',
          'Cuando se consulta un enlace oficial de verificación pública de carné (mostrando exclusivamente los campos autorizados).',
        ],
      },
      {
        title: '4. Servicios de Terceros e Infraestructura',
        bullets: [
          'Google Firebase (Authentication y Cloud Firestore) para autenticación y almacenamiento seguro en la nube.',
          'Biometría del dispositivo (WebAuthn / Huella / Face ID): los datos biométricos permanecen exclusivamente en el hardware seguro de su dispositivo y nunca se envían a nuestros servidores.',
          'Google AdMob: en espacios gratuitos sin licencia comercial activa pueden mostrarse anuncios estándar de AdMob. Las iglesias con licencia activa operan sin publicidad.',
        ],
      },
      {
        title: '5. Seguridad y Conservación',
        paragraphs: [
          'Todas las comunicaciones están cifradas mediante HTTPS/TLS. Los códigos PIN administrativos se protegen mediante hash criptográfico y las reglas del servidor aplican control de acceso por roles.',
          'Los datos se conservan mientras la cuenta permanezca activa. Las eliminaciones de miembros, servicios, anuncios o asistencias se propagan en tiempo real para evitar su reaparición.',
        ],
      },
      {
        title: '6. Derechos del Usuario',
        bullets: [
          'Acceder y revisar su información personal en cualquier momento.',
          'Solicitar la corrección de datos inexactos desde su perfil o mediante la administración de su iglesia.',
          'Solicitar la eliminación definitiva de su cuenta y registros asociados ante el administrador de su iglesia o el equipo de la plataforma.',
        ],
      },
      {
        title: '7. Privacidad de Menores',
        paragraphs: [
          'El registro de información sobre menores en ministerios infantiles o juveniles debe realizarse bajo responsabilidad de la iglesia local con el consentimiento de padres o tutores legales.',
        ],
      },
      {
        title: '8. Cambios y Contacto',
        paragraphs: [
          'Podemos actualizar esta política periódicamente. La fecha superior indica la versión vigente.',
          'Para consultas de privacidad o solicitudes de eliminación de datos: Jackson Charles — Correo: charlesjj3186@gmail.com | Sitio web: https://omnichurch.download',
        ],
      },
    ],
    footerNote: 'OmniChurch Pro — Todos los derechos reservados.',
  },
};

export const TERMS_DEFAULT_CONTENT: Record<Language, LegalLocaleContent> = {
  ht: {
    brand: 'OmniChurch Pro',
    title: 'Kondisyon Itilizasyon',
    lastUpdatedLabel: 'Dènye mizajou :',
    lastUpdatedDate: '17 Novanm 2026',
    effectiveLabel: 'Aplikab pou sit entènèt, aplikasyon mobil Android ak aplikasyon biwo OmniChurch Pro.',
    backLabel: '← Retounen nan aplikasyon an',
    otherDocLinkLabel: 'Li Politik Konfidansyalite a',
    printLabel: 'Enprime paj la',
    intro:
      'Lè w kreye yon espas legliz, konekte kòm administratè, resepsyonis oswa manm, oswa itilize nenpòt sèvis OmniChurch Pro (« Platfòm lan »), ou dakò respekte Kondisyon Itilizasyon sa yo ak Politik Konfidansyalite platfòm lan.',
    sections: [
      {
        title: '1. Akseptasyon ak Objektif Platfòm lan',
        paragraphs: [
          'OmniChurch Pro se yon sistèm dijital jesyon legliz ki pèmèt kongregasyon yo òganize anyè manm yo, kat idantifikasyon QR yo, swivi prezans nan sèvis yo, anons ak kominikasyon entèn.',
          'Itilizasyon platfòm lan rezève pou aktivite legliz, òganizasyon kominotè kretyen ak sèvis pastoral lejitim.',
        ],
      },
      {
        title: '2. Responsablite Administratè Legliz yo',
        paragraphs: [
          'Chak administratè legliz ki anrejistre yon kongregasyon sou OmniChurch Pro sètifye e responsab pou :',
        ],
        bullets: [
          'Kenbe enfòmasyon legliz la (non, adrès, pastè responsab ak dokiman RNC si y ap mande verifikasyon) egzak ak otantik.',
          'Pwoteje kòd PIN administrasyon an, koneksyon Google li ak aparèy resepsyon ki otorize pou eskane prezans yo.',
          'Asire li gen konsantman manm yo (ak konsantman paran yo pou minè yo) anvan li anrejistre done pèsonèl yo nan anyè legliz la.',
          'Jere modération anons ak kòmantè nan legliz li an konfòmite ak lwa lokal yo ak prensip respè kretyen.',
        ],
      },
      {
        title: '3. Règ Itilizasyon Akseptab ak Konduit Manm yo',
        paragraphs: ['Tout itilizatè (administratè, resepsyon ak manm) entèdi pou :'],
        bullets: [
          'Itilize platfòm lan pou voye mesaj arasman, diskou rayisman, menas, fwod, espyonaj oswa kontni ilegal.',
          'Fòje oswa manipile kòd QR, kat manm, dokiman RNC oswa pyès idantite ofisyèl sou pòtay verifikasyon an.',
          'Eseye kontourne izolasyon sekirite ant legliz yo, rale done san otorizasyon (scraping), oswa deranje fonksyònman sèvè ak baz done platfòm lan.',
        ],
      },
      {
        title: '4. Pwopriyete Done ak Pwopriyete Entelektyèl',
        paragraphs: [
          'Chak legliz rete pwopriyetè total tout done manm li yo, istwa prezans li ak anons li kreye sou platfòm lan. OmniChurch Pro aji sèlman kòm founisè enfrastrikti teknik.',
          'Tout kòd sous, konsepsyon sistèm, mak OmniChurch Pro, modèl kat ak motè senkronizasyon yo rete pwopriyete eksklizif kreyatè platfòm lan. Pa gen okenn itilizatè ki gen dwa kopye, revann oswa rekonstwi platfòm lan san otorizasyon ekri.',
        ],
      },
      {
        title: '5. Lisans, Piblisite ak Vèsyon Gratis',
        paragraphs: [
          'Platfòm lan ka ofri toude espas gratis (ki kapab gen anons estanda AdMob oswa sponsò verifye pou sipòte depans sèvè yo) ak espas sou lisans ofisyèl san piblisite.',
          'Administrasyon platfòm lan gen dwa verifye validite kle lisans yo ak estati RNC legliz yo pou garanti sekirite tout rezo a.',
        ],
      },
      {
        title: '6. Disponibilite Sèvis ak Senkronizasyon Offline',
        paragraphs: [
          'Nou fè tout efò teknik pou sèvis nwaj la disponib 24/24 epi pèmèt anrejistreman prezans menm san entènèt. Sepandan, nou pa ka garanti yon disponibilite san entèripsyon nan ka pann rezo entènèt jeneral, antretyen pwograme oswa fòs majè.',
        ],
      },
      {
        title: '7. Sispansyon oswa Fèmti Kont',
        paragraphs: [
          'Ekip administrasyon OmniChurch Pro gen dwa sispann oswa fèmen aksè nenpòt kont oswa legliz ki vyole Kondisyon Itilizasyon sa yo, ki soumèt fo dokiman verifikasyon, oswa ki reprezante yon risk sekirite pou lòt itilizatè yo.',
        ],
      },
      {
        title: '8. Limitasyon Responsablite ak Kontak',
        paragraphs: [
          'Platfòm lan founi « jan li ye a » (as is). Nan limit lwa pèmèt, OmniChurch Pro pa responsab pou okenn pèt endirèk ki sòti nan move itilizasyon kòd aksè pèsonèl oswa nan kontni legliz endepandan yo pibliye.',
          'Pou nenpòt kesyon legal, sipò teknik oswa reklamasyon : Jackson Charles — Imèl : charlesjj3186@gmail.com | Sit ofisyèl : https://omnichurch.download',
        ],
      },
    ],
    footerNote: 'OmniChurch Pro — Kondisyon Itilizasyon Ofisyèl.',
  },
  fr: {
    brand: 'OmniChurch Pro',
    title: 'Conditions d’Utilisation',
    lastUpdatedLabel: 'Dernière mise à jour :',
    lastUpdatedDate: '17 novembre 2026',
    effectiveLabel: 'Applicable au site web, à l’application mobile Android et à l’application bureau OmniChurch Pro.',
    backLabel: '← Retour à l’application',
    otherDocLinkLabel: 'Consulter la Politique de Confidentialité',
    printLabel: 'Imprimer',
    intro:
      'En créant un espace d’église, en vous connectant en tant qu’administrateur, agent d’accueil ou membre, ou en utilisant tout service d’OmniChurch Pro (« la Plateforme »), vous acceptez sans réserve les présentes Conditions d’Utilisation ainsi que notre Politique de Confidentialité.',
    sections: [
      {
        title: '1. Objet et Champ d’Application',
        paragraphs: [
          'OmniChurch Pro est une solution numérique de gestion ecclésiale permettant aux congrégations de gérer leur annuaire de membres, cartes QR, suivi des présences, annonces et communications internes.',
        ],
      },
      {
        title: '2. Responsabilités des Administrateurs d’Église',
        bullets: [
          'Fournir des informations exactes et authentiques concernant l’église (nom, coordonnées, pasteur responsable et justificatifs RNC en cas de demande de vérification).',
          'Protéger la confidentialité du code PIN administrateur, du compte Google d’administration et des appareils d’accueil autorisés.',
          'Recueillir le consentement approprié des membres (et des tuteurs légaux pour les mineurs) avant d’enregistrer leurs données personnelles.',
          'Veiller au respect de la légalité et de la bienséance communautaire dans les annonces et commentaires publiés.',
        ],
      },
      {
        title: '3. Règles d’Usage Acceptable',
        bullets: [
          'Ne pas publier de contenu illégal, diffamatoire, haineux, frauduleux ou portant atteinte à la vie privée d’autrui.',
          'Ne pas falsifier de codes QR, cartes de membres, certificats RNC ou données affichées sur le portail de vérification.',
          'Ne pas tenter de contourner l’isolation des données entre églises, d’extraire massivement des données ou de perturber l’infrastructure technique.',
        ],
      },
      {
        title: '4. Propriété des Données et Propriété Intellectuelle',
        paragraphs: [
          'Chaque église conserve l’entière propriété de sa base de membres, de ses historiques de présence et de ses publications.',
          'La plateforme OmniChurch Pro, son code source, ses interfaces et ses marques demeurent la propriété exclusive de son éditeur. Toute reproduction, revente ou rétro-ingénierie non autorisée est interdite.',
        ],
      },
      {
        title: '5. Licences et Publicités',
        paragraphs: [
          'Les espaces gratuits peuvent afficher des annonces standard (AdMob) ou des partenaires vérifiés pour financer l’infrastructure. Les espaces disposant d’une licence commerciale active fonctionnent sans publicité.',
        ],
      },
      {
        title: '6. Disponibilité et Synchronisation Hors Ligne',
        paragraphs: [
          'Nous mettons tout en œuvre pour assurer une disponibilité continue et une prise en charge hors ligne fiable, sans toutefois garantir l’absence d’interruptions liées aux opérateurs réseau, à la maintenance ou aux cas de force majeure.',
        ],
      },
      {
        title: '7. Suspension et Résiliation',
        paragraphs: [
          'L’administration de la plateforme se réserve le droit de suspendre ou fermer tout compte ou espace d’église en cas de violation grave des présentes conditions, de fraude documentaire ou de menace à la sécurité du service.',
        ],
      },
      {
        title: '8. Limitation de Responsabilité et Contact',
        paragraphs: [
          'Le service est fourni « en l’état ». OmniChurch Pro ne saurait être tenu responsable des dommages indirects résultant d’une négligence dans la garde des identifiants ou des contenus publiés par des églises tierces.',
          'Contact officiel : Jackson Charles — E-mail : charlesjj3186@gmail.com | Site web : https://omnichurch.download',
        ],
      },
    ],
    footerNote: 'OmniChurch Pro — Conditions d’Utilisation Officielles.',
  },
  en: {
    brand: 'OmniChurch Pro',
    title: 'Terms of Service',
    lastUpdatedLabel: 'Last updated:',
    lastUpdatedDate: 'November 17, 2026',
    effectiveLabel: 'Applies to the OmniChurch Pro web platform, Android mobile app, and desktop application.',
    backLabel: '← Back to Application',
    otherDocLinkLabel: 'Read Privacy Policy',
    printLabel: 'Print',
    intro:
      'By creating a church workspace, signing in as an administrator, reception operator, or member, or using any OmniChurch Pro service ("the Platform"), you agree to be bound by these Terms of Service and our Privacy Policy.',
    sections: [
      {
        title: '1. Acceptance & Purpose of the Platform',
        paragraphs: [
          'OmniChurch Pro is a church management platform designed to help congregations administer member directories, QR identification badges, worship service attendance tracking, announcements, and internal communications.',
        ],
      },
      {
        title: '2. Church Administrator Responsibilities',
        bullets: [
          'Provide accurate, truthful church information (name, address, lead pastor, and authentic legal RNC documents when requesting verification).',
          'Safeguard administrative PIN codes, Google authentication credentials, and authorized reception scanning devices.',
          'Obtain appropriate consent from members (and parents/legal guardians for minors) before storing personal records.',
          'Moderate church announcements and community comments in accordance with applicable laws and respectful standards.',
        ],
      },
      {
        title: '3. Acceptable Use & Prohibited Conduct',
        bullets: [
          'Do not post unlawful, harassing, defamatory, fraudulent, or abusive material.',
          'Do not forge, tamper with, or misrepresent QR badges, member profiles, RNC certificates, or public verification results.',
          'Do not attempt to bypass church data isolation, scrape records, or interfere with servers, APIs, or security controls.',
        ],
      },
      {
        title: '4. Data Ownership & Intellectual Property',
        paragraphs: [
          'Each participating church retains sole ownership of its member directory, attendance history, and internal announcements.',
          'The OmniChurch Pro software, source code, trademarks, and system architecture remain the exclusive intellectual property of its creator. Unauthorized copying, resale, or reverse engineering is strictly prohibited.',
        ],
      },
      {
        title: '5. Licensing & Free-Tier Disclosures',
        paragraphs: [
          'Free-tier church workspaces may display standard advertisements (such as Google AdMob) or verified sponsors to support infrastructure operations. Workspaces covered by an active license operate free of advertisements.',
        ],
      },
      {
        title: '6. Service Availability & Offline Synchronization',
        paragraphs: [
          'While we strive for high availability and resilient offline synchronization, uninterrupted operation cannot be guaranteed in the event of external network outages, scheduled maintenance, or force majeure.',
        ],
      },
      {
        title: '7. Suspension & Termination',
        paragraphs: [
          'Platform administration reserves the right to suspend or terminate access for any account or church workspace that violates these Terms, submits falsified verification records, or poses a security risk.',
        ],
      },
      {
        title: '8. Limitation of Liability & Contact',
        paragraphs: [
          'The Platform is provided on an "as is" and "as available" basis. To the fullest extent permitted by law, OmniChurch Pro disclaims liability for indirect damages arising from compromised user credentials or third-party congregation content.',
          'Official Contact: Jackson Charles — Email: charlesjj3186@gmail.com | Website: https://omnichurch.download',
        ],
      },
    ],
    footerNote: 'OmniChurch Pro — Official Terms of Service.',
  },
  es: {
    brand: 'OmniChurch Pro',
    title: 'Términos de Servicio',
    lastUpdatedLabel: 'Última actualización:',
    lastUpdatedDate: '17 de noviembre de 2026',
    effectiveLabel: 'Aplicable al sitio web, aplicación móvil Android y aplicación de escritorio OmniChurch Pro.',
    backLabel: '← Volver a la aplicación',
    otherDocLinkLabel: 'Ver Política de Privacidad',
    printLabel: 'Imprimir',
    intro:
      'Al crear un espacio de iglesia, iniciar sesión como administrador, operador de recepción o miembro, o utilizar cualquier servicio de OmniChurch Pro ("la Plataforma"), usted acepta estos Términos de Servicio y nuestra Política de Privacidad.',
    sections: [
      {
        title: '1. Objeto de la Plataforma',
        paragraphs: [
          'OmniChurch Pro es una plataforma digital de gestión eclesiástica destinada a administrar directorios de miembros, carnés QR, control de asistencia a cultos, anuncios y comunicación interna.',
        ],
      },
      {
        title: '2. Responsabilidades de los Administradores',
        bullets: [
          'Mantener información veraz y actualizada de la iglesia (nombre, dirección, pastor responsable y documentos RNC válidos en caso de verificación).',
          'Resguardar la confidencialidad del PIN administrativo, cuenta Google autorizada y dispositivos de recepción.',
          'Contar con el consentimiento correspondiente de los miembros (y tutores legales en el caso de menores) antes de registrar sus datos.',
          'Supervisar los anuncios y comentarios publicados dentro de su congregación.',
        ],
      },
      {
        title: '3. Uso Aceptable y Conductas Prohibidas',
        bullets: [
          'No publicar contenido ilegal, difamatorio, fraudulento u ofensivo.',
          'No falsificar ni manipular códigos QR, carnés de miembros, documentos RNC ni resultados del portal de verificación.',
          'No intentar vulnerar el aislamiento entre iglesias, extraer datos sin permiso ni interferir con la infraestructura técnica.',
        ],
      },
      {
        title: '4. Propiedad de los Datos y Propiedad Intelectual',
        paragraphs: [
          'Cada iglesia conserva la plena titularidad de sus registros de miembros, asistencias y publicaciones.',
          'El software OmniChurch Pro, su código fuente, diseño y marcas son propiedad exclusiva de su creador. Queda prohibida la reproducción, reventa o ingeniería inversa no autorizada.',
        ],
      },
      {
        title: '5. Licencias y Publicidad',
        paragraphs: [
          'Los espacios gratuitos pueden mostrar anuncios estándar (Google AdMob) o patrocinadores verificados para sostener el servicio. Las iglesias con licencia activa operan sin publicidad.',
        ],
      },
      {
        title: '6. Disponibilidad y Modo Sin Conexión',
        paragraphs: [
          'Procuramos máxima disponibilidad y sincronización confiable sin conexión, pero no garantizamos funcionamiento ininterrumpido ante fallas de red externas, mantenimiento o fuerza mayor.',
        ],
      },
      {
        title: '7. Suspensión y Terminación',
        paragraphs: [
          'La administración de la plataforma podrá suspender o cancelar cualquier cuenta o espacio que infrinja estos Términos, aporte documentación falsa o comprometa la seguridad del sistema.',
        ],
      },
      {
        title: '8. Limitación de Responsabilidad y Contacto',
        paragraphs: [
          'La plataforma se ofrece "tal cual". En la medida permitida por la ley, OmniChurch Pro no será responsable por daños indirectos derivados del descuido de credenciales o contenidos publicados por terceros.',
          'Contacto oficial: Jackson Charles — Correo: charlesjj3186@gmail.com | Sitio web: https://omnichurch.download',
        ],
      },
    ],
    footerNote: 'OmniChurch Pro — Términos de Servicio Oficiales.',
  },
};

export const formatLegalLocaleToPlainText = (locale: LegalLocaleContent): string => {
  const parts: string[] = [locale.intro];
  for (const sec of locale.sections) {
    parts.push(`## ${sec.title}`);
    if (sec.paragraphs && sec.paragraphs.length > 0) {
      parts.push(...sec.paragraphs);
    }
    if (sec.bullets && sec.bullets.length > 0) {
      parts.push(sec.bullets.map((b) => `- ${b}`).join('\n'));
    }
  }
  return parts.join('\n\n');
};

export interface LegalFaqItem {
  question: string;
  answer: string;
}

export interface LegalTrustCenterLocale {
  navPrivacy: string;
  navTerms: string;
  navFaq: string;
  navSupport: string;
  tocTitle: string;
  tocOverview: string;
  tocClauses: string;
  tocFaq: string;
  tocSupport: string;
  searchPlaceholder: string;
  clearSearch: string;
  noSearchResults: string;
  humanSummaryHeading: string;
  humanSummarySub: string;
  privacyHumanPoints: string[];
  termsHumanPoints: string[];
  faqHeading: string;
  faqSubtitlePrivacy: string;
  faqSubtitleTerms: string;
  expandAllLabel: string;
  collapseAllLabel: string;
  privacyFaqs: LegalFaqItem[];
  termsFaqs: LegalFaqItem[];
  supportHeading: string;
  supportSubtitle: string;
  supportDirectTitle: string;
  supportDirectDesc: string;
  supportLeadLabel: string;
  supportEmailBtn: string;
  supportCopyEmailBtn: string;
  supportCopiedEmailLabel: string;
  supportDataRightsTitle: string;
  supportDataRightsDesc: string;
  supportDataRightsSteps: string[];
  supportDataRequestBtn: string;
  supportResponseTimeTitle: string;
  supportResponseTimeDesc: string;
  supportPortalLabel: string;
}

export const LEGAL_TRUST_CENTER_EXTRA: Record<Language, LegalTrustCenterLocale> = {
  ht: {
    navPrivacy: 'Politik Konfidansyalite',
    navTerms: 'Kondisyon Itilizasyon',
    navFaq: 'Kesyon Souvan (FAQ)',
    navSupport: 'Sipò & Asistans',
    tocTitle: 'Plan Dokiman an',
    tocOverview: 'Rezime an Mo Senp',
    tocClauses: 'Atik Ofisyèl yo',
    tocFaq: '9. Kesyon yo Poze Souvan (FAQ)',
    tocSupport: '10. Sant Sipò & Dwa Done',
    searchPlaceholder: 'Chèche yon sijè, règ oswa kesyon...',
    clearSearch: 'Efase rechèch la',
    noSearchResults: 'Pa gen okenn seksyon oswa kesyon ki koresponn ak rechèch ou a.',
    humanSummaryHeading: 'An Mo Senp : Angajman Nou Anvè Legliz Ou ak Manm Ou yo',
    humanSummarySub:
      'Nou ekri dokiman sa a nan yon langaj klè e onèt pou chak pastè, sekretè, dyak, operatè resepsyon ak fidèl konprann egzakteman kijan nou pwoteje kominote w la :',
    privacyHumanPoints: [
      'Done legliz ou se pou legliz ou sèlman : Nou pa janm vann, lwe oswa pataje lis manm ou, nimewo telefòn yo oswa prezans yo bay okenn konpayi komèsyal.',
      'Izolasyon strik ant chak kongregasyon : Yon lòt legliz sou platfòm lan pa ka janm wè anyè manm ou. Sèl lè yon manm montre kat QR li volontèman kòm vizitè nan yon lòt legliz, yo anrejistre prezans vizit li.',
      'Kontwòl total nan men ou : Ou ka korije pwofil ou, retire foto w, oswa mande sipresyon definitif kont ou nenpòt lè san okenn konplikasyon.',
    ],
    termsHumanPoints: [
      'Yon zouti ki fèt pou sèvis pastoral ak lòd nan legliz la : OmniChurch Pro ede legliz yo jere kat manm QR, prezans nan kilt ak anons ofisyèl nan respè ak transparans.',
      'Chak legliz dirije pwòp espas pa li : Pastè a ak administratè legliz la responsab pou jere aksè ekip yo (resepsyon, dyak) epi verifye enfòmasyon manm yo.',
      'Respè ak sekirite pou tout moun : Fòje kat QR, soumèt fo dokiman RNC oswa pibliye mesaj ki manke respè nan espas kominotè a entèdi pou pwoteje diyite chak asanble.',
    ],
    faqHeading: '9. Kesyon yo Poze Souvan (FAQ)',
    faqSubtitlePrivacy:
      'Repons klè ak dirèk sou fason nou pwoteje enfòmasyon pèsonèl manm yo, biometri aparèy la ak sekirite baz done legliz ou a.',
    faqSubtitleTerms:
      'Repons pratik sou fonksyònman espas legliz yo, wòl administratè ak dyak yo, verifikasyon RNC ak règ kominote a.',
    expandAllLabel: 'Ouvri tout repons yo',
    collapseAllLabel: 'Fèmen tout',
    privacyFaqs: [
      {
        question: 'Èske yon lòt legliz sou OmniChurch Pro ka wè lis manm legliz pa nou an ?',
        answer:
          'Non, jamè. Chak legliz fonksyone nan yon espas done ki totalman izole ak pwòp kle idantifikasyon pa li. Okenn lòt pastè oswa administratè lòt legliz pa gen aksè ak lis manm ou, nimewo telefòn yo oswa istwa prezans yo.',
      },
      {
        question: 'Kisa k ap pase ak anprent dwèt mwen oswa Face ID mwen lè m aktive koneksyon byometrik ?',
        answer:
          'Anprent dwèt ou oswa vizaj ou pa janm kite telefòn ou. Sistèm nan itilize pwotokòl sekirite ofisyèl telefòn ou an (WebAuthn / Android Biometrics) ki verifye idantite w anndan chip sekirite aparèy la menm. Sèvè OmniChurch Pro yo pa janm resevwa ni anrejistre okenn imaj byometrik.',
      },
      {
        question: 'Kisa yon moun wè lè li eskane kòd QR ki sou kat manm mwen an ?',
        answer:
          'Lè yo eskane kòd QR ou nan pòtay verifikasyon piblik la, sistèm nan montre sèlman enfòmasyon ki konfime kat la valab (non manm lan, matrikil li, legliz li ak estati aktif/verifye li). Kòd PIN sekrè w ak enfòmasyon prive sansib ou yo pa janm parèt sou kat la ni sou paj verifikasyon an.',
      },
      {
        question: 'Ki jan prezans yo anrejistre lè legliz la pa gen entènèt pandan sèvis la ?',
        answer:
          'Aplikasyon an anrejistre prezans yo an sekirite nan memwa telefòn oswa òdinatè resepsyon an (offline queue). Dèske aparèy la rekonekte sou entènèt, li voye prezans yo otomatikman nan baz done nwaj legliz la san pèdi okenn enfòmasyon.',
      },
      {
        question: 'Kijan yon manm oswa yon pastè ka mande pou yo efase kont li ak tout done l yo nèt ?',
        answer:
          'Yon manm ka mande administratè legliz li efase dosye l nan anyè a, kote sipresyon an aplike touswit sou tout aparèy. Ou kapab tou ekri ekip sipò nou an dirèkteman nan charlesjj3186@gmail.com pou mande sipresyon konplè yon kont manm oswa yon espas legliz antye.',
      },
      {
        question: 'Poukisa yo mande dokiman RNC oswa pyès idantite (CIN/NIF) nan sèten ka ?',
        answer:
          'Dokiman RNC a sèvi sèlman pou verifye ke yon legliz egziste legalman anvan nou ba li badj « Legliz Verifye Ofisyèl » la. Menm jan an tou, CIN/NIF yon manm se yon opsyon volontè pou manm ki vle gen badj idantite verifye sou pwofil yo. Dokiman sa yo konsilte sèlman pou verifikasyon epi yo pa janm pibliye piblikman.',
      },
    ],
    termsFaqs: [
      {
        question: 'Kiyès ki mèt done manm yo ak istwa prezans ki anrejistre nan aplikasyon an ?',
        answer:
          'Se legliz lokal la ki rete sèl mèt tout done manm li yo, rapò prezans li yo ak anons li pibliye yo. OmniChurch Pro bay sèlman platfòm teknolojik la pou ede legliz la jere yo an sekirite.',
      },
      {
        question: 'Ki diferans ki genyen ant wòl Administratè, Dyak ak Operatè Resepsyon ?',
        answer:
          'Administratè a (pastè oswa sekretè jeneral) gen kontwòl total sou paramèt legliz la, manm yo ak kat yo. Wòl Dyak la pèmèt kreye sèvis/kilt epi pibliye anons san li pa ka modifye paramèt sansib legliz la. Operatè Resepsyon an gen aksè sèlman pou eskane kat QR epi pran prezans nan pòt legliz la.',
      },
      {
        question: 'Ki diferans ki genyen ant espas gratis la ak yon legliz ki gen lisans aktif ?',
        answer:
          'Espas gratis la bay aksè ak zouti esansyèl yo epi li ka afiche kèk anons estanda (AdMob oswa patnè) pou ede peye sèvè yo. Yon legliz ki aktive yon kle lisans ofisyèl jwenn yon espas 100% san piblisite ak sipò priyoritè.',
      },
      {
        question: 'Kisa k ap pase si yon administratè bliye kòd PIN administrasyon legliz la ?',
        answer:
          'Administratè prensipal la ka rekonekte avèk kont Google oswa imèl mèt legliz ki te kreye espas la pou debloke konsòl la, oswa kontakte sèvis sipò ofisyèl la pou verifikasyon idantite ak reyinisyalizasyon.',
      },
      {
        question: 'Kijan sistèm modération kòmantè a fonksyone anba anons legliz yo ?',
        answer:
          'Pou kenbe yon anbyans respè kretyen, sistèm nan bloke mo ki pa kòrèk otomatikman epi li pèmèt administratè legliz la efase nenpòt kòmantè ki deplase. Yon kont ki kontinye vyole règ respè kominote a apre avètisman ka pèdi dwa pou fè kòmantè.',
      },
      {
        question: 'Èske nou ka itilize OmniChurch Pro sou telefòn Android, iPhone ak òdinatè Windows an menm tan ?',
        answer:
          'Wi. Tout chanjman ki fèt sou aplikasyon PC Windows la, sou aplikasyon Android la oswa sou navigatè Web la senkronize an tan reyèl sou menm kont legliz la.',
      },
    ],
    supportHeading: '10. Sant Sipò, Asistans & Dwa sou Done Pèsonèl',
    supportSubtitle:
      'Ekip nou an la pou reponn tout kesyon teknik, demann verifikasyon legliz (RNC), oswa demann konsènan konfidansyalite ak sipresyon done.',
    supportDirectTitle: 'Asistans Dirèk & Sipò Teknik',
    supportDirectDesc:
      'Ou se yon pastè, sekretè legliz oswa manm ki bezwen èd ak espas legliz ou a ? Ekri nou dirèkteman; se yon moun reyèl nan ekip enjenyè nou an k ap reponn ou.',
    supportLeadLabel: 'Responsab Platfòm & Konfidansyalite : Jackson Charles',
    supportEmailBtn: 'Ekri Ekip Sipò a (Imèl)',
    supportCopyEmailBtn: 'Kopye Adrès Imèl la',
    supportCopiedEmailLabel: 'Adrès kopye : charlesjj3186@gmail.com',
    supportDataRightsTitle: 'Guichet Dwa sou Done (Koreksyon, Ekspòtasyon oswa Sipresyon)',
    supportDataRightsDesc:
      'Dapre prensip pwoteksyon done pèsonèl yo, ou gen dwa mande yon kopi enfòmasyon w yo, korije yo, oswa mande pou nou efase kont ou nèt :',
    supportDataRightsSteps: [
      'Endike non konplè w, non legliz ou a, ak ID Manm ou (oswa imèl administratè w la).',
      'Presize si w vle yon koreksyon, yon ekspòtasyon dosye w, oswa sipresyon definitif kont lan.',
      'Ekip nou an ap trete demann ou an epi voye yon konfimasyon ekri ba ou nan 24 a 48 èdtan ouvrab.',
    ],
    supportDataRequestBtn: 'Soumèt yon Demann Done Pèsonèl',
    supportResponseTimeTitle: 'Delè Repons Garanti',
    supportResponseTimeDesc:
      'Nou reponn tout demann sipò ak konfidansyalite nan yon delè mwayen 24 a 48 èdtan ouvrab (Lendi pou rive Samdi).',
    supportPortalLabel: 'Sit Ofisyèl & Telechajman :',
  },
  fr: {
    navPrivacy: 'Politique de Confidentialité',
    navTerms: 'Conditions d’Utilisation',
    navFaq: 'Foire Aux Questions (FAQ)',
    navSupport: 'Support & Assistance',
    tocTitle: 'Sommaire du Document',
    tocOverview: 'Résumé en Langage Clair',
    tocClauses: 'Articles Officiels',
    tocFaq: '9. Foire Aux Questions (FAQ)',
    tocSupport: '10. Centre de Support & Droits',
    searchPlaceholder: 'Rechercher un sujet, une clause ou une question...',
    clearSearch: 'Effacer la recherche',
    noSearchResults: 'Aucune clause ni question ne correspond à votre recherche.',
    humanSummaryHeading: 'En Termes Simples : Nos Engagements Envers Votre Église',
    humanSummarySub:
      'Nous avons rédigé ce document dans un langage humain, clair et transparent afin que chaque pasteur, secrétaire, diacre et fidèle comprenne exactement comment ses données sont protégées :',
    privacyHumanPoints: [
      'Vos données appartiennent à votre église : Nous ne vendons, ne louons ni ne cédons jamais l’annuaire de vos membres, leurs numéros de téléphone ou leurs présences à des tiers commerciaux.',
      'Cloisonnement strict entre assemblées : Aucune autre église inscrite sur la plateforme ne peut consulter votre liste de membres. Seul un scan volontaire en tant que visiteur inter-églises enregistre une visite ponctuelle.',
      'Maîtrise totale de votre dossier : Chaque membre ou administrateur peut modifier ses informations ou demander la suppression définitive de son compte à tout moment.',
    ],
    termsHumanPoints: [
      'Un outil dédié à la vie ecclésiale : OmniChurch Pro accompagne les congrégations dans la gestion des cartes QR, le suivi des présences aux cultes et la diffusion d’annonces officielles.',
      'Autonomie de chaque administration locale : Le pasteur et les administrateurs gèrent les accès de leur équipe (accueil, diaconat) et veillent à l’exactitude des informations enregistrées.',
      'Respect et intégrité : Toute falsification de carte QR, de certificat RNC ou publication contraire à la bienséance chrétienne et aux lois en vigueur est strictement interdite.',
    ],
    faqHeading: '9. Foire Aux Questions (FAQ)',
    faqSubtitlePrivacy:
      'Réponses concrètes aux questions les plus fréquentes concernant la confidentialité des membres, la biométrie et la sécurité cloud.',
    faqSubtitleTerms:
      'Explications pratiques sur la gouvernance des espaces d’église, les rôles (Admin, Diacre, Accueil), la vérification RNC et les licences.',
    expandAllLabel: 'Tout développer',
    collapseAllLabel: 'Tout réduire',
    privacyFaqs: [
      {
        question: 'Une autre église utilisant OmniChurch Pro peut-elle voir la liste de nos membres ?',
        answer:
          'Non, en aucun cas. Chaque église dispose d’un environnement de données strictement isolé par son identifiant unique. Aucun administrateur d’une autre assemblée ne peut accéder à votre annuaire, vos coordonnées ou vos statistiques de présence.',
      },
      {
        question: 'Où sont stockées mes empreintes digitales ou mon Face ID lors de la connexion biométrique ?',
        answer:
          'Vos données biométriques ne quittent jamais votre téléphone ou votre ordinateur. La vérification s’effectue exclusivement dans l’enclave matérielle sécurisée de votre appareil (WebAuthn / Android Biometrics). Nos serveurs ne reçoivent ni ne stockent jamais votre empreinte ou votre visage.',
      },
      {
        question: 'Quelles informations sont visibles lorsqu’on scanne le code QR d’une carte de membre ?',
        answer:
          'Le portail public de vérification affiche uniquement les éléments nécessaires pour attester la validité du badge (nom du membre, matricule, église d’appartenance et statut de vérification). Le code PIN personnel et les données privées sensibles ne sont jamais exposés.',
      },
      {
        question: 'Comment fonctionne le pointage des présences si l’église n’a pas de connexion Internet ?',
        answer:
          'Les présences scannées hors ligne sont enregistrées localement dans une file sécurisée sur l’appareil d’accueil. Dès le rétablissement de la connexion Internet, elles sont synchronisées automatiquement avec la base cloud de l’église.',
      },
      {
        question: 'Comment demander la suppression complète de mon profil membre ou de notre espace d’église ?',
        answer:
          'Un membre peut demander la suppression immédiate de sa fiche auprès de l’administrateur de son église, ou contacter directement notre bureau de protection des données à charlesjj3186@gmail.com pour un effacement définitif sous 24 à 48 heures ouvrées.',
      },
      {
        question: 'Pourquoi un document RNC ou une pièce d’identité (CIN/NIF) peut-il être demandé ?',
        answer:
          'Le certificat RNC permet uniquement de vérifier l’existence officielle d’une église afin d’accorder le badge « Église Vérifiée ». De même, la pièce d’identité d’un membre est facultative et sert uniquement à valider son badge officiel. Ces justificatifs ne sont jamais rendus publics.',
      },
    ],
    termsFaqs: [
      {
        question: 'Qui est propriétaire des données des membres enregistrées sur la plateforme ?',
        answer:
          'Chaque église locale demeure l’unique propriétaire de son fichier de membres, de ses historiques de présence et de ses publications. OmniChurch Pro agit exclusivement en tant qu’hébergeur et prestataire technique.',
      },
      {
        question: 'Quelle est la différence entre les rôles Administrateur, Diacre et Accueil (Réception) ?',
        answer:
          'L’Administrateur gère l’ensemble des paramètres, des membres et des cartes. Le Diacre est habilité à programmer des cultes et publier des annonces officielles sans accéder aux données confidentielles des membres. L’agent d’Accueil dispose uniquement du scanner de présence.',
      },
      {
        question: 'Quelle est la différence entre l’espace gratuit et une licence commerciale active ?',
        answer:
          'L’espace gratuit offre les fonctionnalités essentielles de gestion et peut afficher des bannières standard (AdMob ou partenaires) pour couvrir les frais serveurs. Une clé de licence active supprime toute publicité et offre un support prioritaire.',
      },
      {
        question: 'Que faire en cas d’oubli du code PIN administrateur de l’église ?',
        answer:
          'Le propriétaire de l’espace peut déverrouiller la console via le compte Google ou l’adresse e-mail officielle associée à la création de l’église, ou contacter notre support pour une procédure de vérification et de récupération.',
      },
      {
        question: 'Comment sont modérés les commentaires sous les annonces de l’église ?',
        answer:
          'Un filtre automatique bloque les termes inappropriés et l’administrateur de l’église peut supprimer tout commentaire à tout moment. En cas de récidive contraire à l’éthique communautaire, la publication de commentaires est suspendue pour le compte concerné.',
      },
      {
        question: 'Puis-je utiliser simultanément la version PC Windows, l’application Android et le site Web ?',
        answer:
          'Oui. Toutes les opérations effectuées sur ordinateur, smartphone ou tablette sont synchronisées en temps réel au sein de l’espace sécurisé de votre église.',
      },
    ],
    supportHeading: '10. Centre de Support, Assistance & Exercice de Vos Droits',
    supportSubtitle:
      'Notre équipe d’ingénieurs accompagne les pasteurs, administrateurs et membres pour toute question technique, vérification RNC ou demande liée aux données personnelles.',
    supportDirectTitle: 'Assistance Directe & Support Technique',
    supportDirectDesc:
      'Besoin d’accompagnement pour configurer votre église, vérifier votre dossier RNC ou résoudre un problème de synchronisation ? Contactez directement notre équipe.',
    supportLeadLabel: 'Responsable Plateforme & Protection des Données : Jackson Charles',
    supportEmailBtn: 'Contacter le Support par E-mail',
    supportCopyEmailBtn: 'Copier l’Adresse E-mail',
    supportCopiedEmailLabel: 'Adresse copiée : charlesjj3186@gmail.com',
    supportDataRightsTitle: 'Guichet Droits des Données (Accès, Rectification & Suppression)',
    supportDataRightsDesc:
      'Vous pouvez exercer à tout moment votre droit d’accès, de rectification, d’exportation ou d’effacement définitif de vos données personnelles :',
    supportDataRightsSteps: [
      'Indiquez votre nom complet, le nom de votre église et votre Matricule membre (ou e-mail administrateur).',
      'Précisez la nature de votre demande (rectification, exportation ou suppression définitive du compte).',
      'Notre équipe traite chaque demande manuellement et vous adresse une confirmation écrite sous 24 à 48 heures ouvrées.',
    ],
    supportDataRequestBtn: 'Envoyer une Demande de Données Personnelles',
    supportResponseTimeTitle: 'Délai de Traitement Garanti',
    supportResponseTimeDesc:
      'Toutes les demandes d’assistance technique et de confidentialité reçoivent une réponse humaine sous 24 à 48 heures ouvrées (lundi au samedi).',
    supportPortalLabel: 'Portail Officiel & Téléchargements :',
  },
  en: {
    navPrivacy: 'Privacy Policy',
    navTerms: 'Terms of Service',
    navFaq: 'Frequently Asked Questions',
    navSupport: 'Support & Trust Desk',
    tocTitle: 'Document Contents',
    tocOverview: 'Plain-Language Summary',
    tocClauses: 'Official Clauses',
    tocFaq: '9. Frequently Asked Questions (FAQ)',
    tocSupport: '10. Support & Data Rights Desk',
    searchPlaceholder: 'Search clauses, topics, or questions...',
    clearSearch: 'Clear search',
    noSearchResults: 'No sections or FAQ items match your search query.',
    humanSummaryHeading: 'In Plain English: Our Commitments to Your Church & Members',
    humanSummarySub:
      'We wrote this document in clear, human language so every pastor, church secretary, deacon, reception volunteer, and member knows exactly where we stand:',
    privacyHumanPoints: [
      'Your church records belong strictly to your church: We never sell, rent, or trade your member directory, phone numbers, or attendance logs to advertisers or data brokers.',
      'Strict multi-church isolation: Other congregations on OmniChurch Pro can never browse or view your members. Cross-church records only occur when a member voluntarily scans their QR badge as a visitor at another church.',
      'Full control over your data: Any member or church administrator can update their information or request permanent account and record deletion at any time.',
    ],
    termsHumanPoints: [
      'Built specifically for church ministry and order: OmniChurch Pro helps congregations manage QR member ID cards, live service attendance, and official announcements transparently.',
      'Local church leadership autonomy: Pastors and church administrators control their workspace, authorize staff roles (reception, deacons), and ensure member consent.',
      'Community integrity & safety: Forging QR badges, submitting falsified RNC documents, or posting abusive content is strictly prohibited to protect every congregation.',
    ],
    faqHeading: '9. Frequently Asked Questions (FAQ)',
    faqSubtitlePrivacy:
      'Straightforward answers about how member data, device biometrics, QR verification, and cloud security work in practice.',
    faqSubtitleTerms:
      'Practical answers regarding church workspace ownership, staff permissions (Admin, Deacon, Reception), RNC verification, and licensing.',
    expandAllLabel: 'Expand all answers',
    collapseAllLabel: 'Collapse all',
    privacyFaqs: [
      {
        question: 'Can another church on OmniChurch Pro see our congregation’s member list?',
        answer:
          'No, never. Every church operates inside an isolated data partition tied to its unique Church ID. Administrators and members from other churches cannot view your member directory, contact details, or attendance history.',
      },
      {
        question: 'Where are my fingerprint or Face ID scans stored when I enable biometric sign-in?',
        answer:
          'Your fingerprint or facial scan never leaves your phone or computer. Biometric authentication happens entirely inside your device’s secure hardware enclave (WebAuthn / Android Biometrics). Our servers never receive or store biometric images.',
      },
      {
        question: 'What information is shown when someone scans a member’s QR ID card?',
        answer:
          'Scanning a QR badge on the official verification portal displays only the fields needed to confirm badge authenticity (member name, member ID code, church name, and active/verified status). Secret PIN codes and private sensitive records are never displayed.',
      },
      {
        question: 'How does attendance scanning work if the church loses internet connection during a service?',
        answer:
          'Offline scans are safely stored in an encrypted local queue on the reception device. As soon as internet connectivity returns, all queued attendance records automatically sync to your church’s cloud database without data loss.',
      },
      {
        question: 'How can a member or pastor request permanent deletion of their account and data?',
        answer:
          'Members can ask their church administrator to delete their profile (which immediately propagates across all synced devices) or email our Data Protection Desk directly at charlesjj3186@gmail.com for permanent removal within 24 to 48 business hours.',
      },
      {
        question: 'Why are RNC church documents or government IDs (CIN/NIF) requested for verification?',
        answer:
          'RNC documentation is used solely to confirm that a congregation is a legitimate registered organization before issuing the "Verified Church" badge. Similarly, member government ID verification is optional and used strictly for identity confirmation—never published publicly.',
      },
    ],
    termsFaqs: [
      {
        question: 'Who owns the member directory and attendance records stored in OmniChurch Pro?',
        answer:
          'Your local church retains 100% ownership of its member records, attendance history, and announcements. OmniChurch Pro acts solely as the technology infrastructure provider.',
      },
      {
        question: 'What is the difference between Administrator, Deacon, and Reception roles?',
        answer:
          'The Administrator (pastor or general secretary) manages church settings, members, and ID cards. Deacons can schedule worship services and publish announcements without accessing private member PII. Reception operators are authorized strictly to scan QR badges and record service attendance.',
      },
      {
        question: 'What is the difference between a free workspace and an active commercial license?',
        answer:
          'Free workspaces provide core church management features and may display standard advertisements (AdMob or verified sponsors) to help cover cloud hosting costs. Activating an official license removes all advertisements and unlocks priority support.',
      },
      {
        question: 'What happens if a church administrator forgets their admin console PIN?',
        answer:
          'The registered church owner can unlock or reset access using the verified Google account or owner email linked to the church workspace, or contact our support desk for identity verification and recovery.',
      },
      {
        question: 'How does comment moderation work on church announcements?',
        answer:
          'Automated filters block inappropriate language, and church administrators can remove any comment immediately. Accounts that repeatedly violate community standards after warnings are restricted from posting comments.',
      },
      {
        question: 'Can our team use the Windows desktop app, Android mobile app, and Web portal at the same time?',
        answer:
          'Yes. Changes made on the Windows PC application, Android app, or web browser synchronize in real time across your church workspace.',
      },
    ],
    supportHeading: '10. Support Center, Assistance & Personal Data Rights Desk',
    supportSubtitle:
      'Our engineering and privacy team is available to assist pastors, church administrators, and members with technical questions, RNC church verification, or data privacy requests.',
    supportDirectTitle: 'Direct Human Support & Technical Assistance',
    supportDirectDesc:
      'Need help setting up your church workspace, verifying your RNC documentation, or resolving an account question? Reach out directly to our engineering team.',
    supportLeadLabel: 'Platform Lead & Data Protection Officer: Jackson Charles',
    supportEmailBtn: 'Email Support Team',
    supportCopyEmailBtn: 'Copy Email Address',
    supportCopiedEmailLabel: 'Copied: charlesjj3186@gmail.com',
    supportDataRightsTitle: 'Personal Data Rights Desk (Access, Correction & Deletion)',
    supportDataRightsDesc:
      'You may exercise your right to inspect, correct, export, or permanently delete your personal data or church workspace at any time:',
    supportDataRightsSteps: [
      'Include your full name, church name, and Member ID (or administrator email address).',
      'Specify whether you are requesting a record correction, data export, or complete account deletion.',
      'Our team reviews every request personally and sends written confirmation within 24 to 48 business hours.',
    ],
    supportDataRequestBtn: 'Submit a Personal Data Request',
    supportResponseTimeTitle: 'Guaranteed Response Window',
    supportResponseTimeDesc:
      'All technical support and privacy requests receive a direct human response within 24 to 48 business hours (Monday through Saturday).',
    supportPortalLabel: 'Official Portal & Downloads:',
  },
  es: {
    navPrivacy: 'Política de Privacidad',
    navTerms: 'Términos de Servicio',
    navFaq: 'Preguntas Frecuentes (FAQ)',
    navSupport: 'Soporte y Asistencia',
    tocTitle: 'Contenido del Documento',
    tocOverview: 'Resumen en Lenguaje Claro',
    tocClauses: 'Cláusulas Oficiales',
    tocFaq: '9. Preguntas Frecuentes (FAQ)',
    tocSupport: '10. Centro de Soporte y Derechos',
    searchPlaceholder: 'Buscar un tema, cláusula o pregunta...',
    clearSearch: 'Limpiar búsqueda',
    noSearchResults: 'Ninguna sección o pregunta coincide con su búsqueda.',
    humanSummaryHeading: 'En Palabras Sencillas: Nuestro Compromiso con su Iglesia',
    humanSummarySub:
      'Hemos redactado este documento con un lenguaje humano, directo y transparente para que cada pastor, secretario, diácono y miembro comprenda cómo protegemos a su congregación:',
    privacyHumanPoints: [
      'Los datos de su iglesia pertenecen exclusivamente a su iglesia: Nunca vendemos, alquilamos ni compartimos su directorio de miembros, teléfonos ni asistencias con empresas publicitarias.',
      'Aislamiento estricto entre congregaciones: Ninguna otra iglesia en la plataforma puede ver su lista de miembros. Solo cuando un miembro presenta voluntariamente su carné QR como visitante en otra iglesia se registra su visita.',
      'Control total sobre su información: Cualquier miembro o administrador puede corregir sus datos o solicitar la eliminación definitiva de su cuenta en cualquier momento.',
    ],
    termsHumanPoints: [
      'Diseñado para el servicio pastoral y el orden eclesiástico: OmniChurch Pro facilita la gestión de carnés QR, asistencias a cultos y anuncios oficiales con total transparencia.',
      'Autonomía de cada liderazgo local: El pastor y los administradores gestionan los permisos de su equipo (recepción, diáconos) y velan por la veracidad de los registros.',
      'Respeto y seguridad comunitaria: Queda prohibida la falsificación de carnés QR, documentos RNC o la publicación de mensajes ofensivos dentro de la plataforma.',
    ],
    faqHeading: '9. Preguntas Frecuentes (FAQ)',
    faqSubtitlePrivacy:
      'Respuestas claras sobre cómo protegemos los datos personales de los miembros, la biometría del dispositivo y la seguridad en la nube.',
    faqSubtitleTerms:
      'Respuestas prácticas sobre la administración de iglesias, los roles de usuario (Admin, Diácono, Recepción), la verificación RNC y las licencias.',
    expandAllLabel: 'Expandir todas las respuestas',
    collapseAllLabel: 'Contraer todo',
    privacyFaqs: [
      {
        question: '¿Puede otra iglesia registrada en OmniChurch Pro ver la lista de miembros de nuestra congregación?',
        answer:
          'No, jamás. Cada iglesia opera en un espacio de datos completamente aislado bajo su propio código identificador. Ningún administrador ni miembro de otra iglesia tiene acceso a su directorio, teléfonos ni historial de asistencia.',
      },
      {
        question: '¿Dónde se guarda mi huella digital o Face ID cuando activo el acceso biométrico?',
        answer:
          'Su huella o rostro nunca sale de su teléfono o computadora. La validación biométrica se realiza exclusivamente dentro del chip de seguridad de su propio dispositivo (WebAuthn / Android Biometrics). Nuestros servidores nunca reciben ni almacenan imágenes biométricas.',
      },
      {
        question: '¿Qué información aparece cuando alguien escanea el código QR de mi carné de miembro?',
        answer:
          'El portal público de verificación muestra únicamente los datos necesarios para confirmar la validez del carné (nombre del miembro, matrícula, iglesia y estado activo/verificado). Su código PIN secreto y sus datos privados sensibles nunca se muestran.',
      },
      {
        question: '¿Cómo se registran las asistencias si la iglesia no tiene internet durante el culto?',
        answer:
          'La aplicación guarda los escaneos en una cola local segura dentro del dispositivo de recepción. Tan pronto como el dispositivo recupera la conexión a internet, todas las asistencias se sincronizan automáticamente con la nube de la iglesia.',
      },
      {
        question: '¿Cómo puedo solicitar la eliminación definitiva de mi cuenta o de los datos de mi iglesia?',
        answer:
          'Un miembro puede solicitar la eliminación inmediata de su ficha al administrador de su iglesia, o escribir directamente a nuestro equipo de privacidad en charlesjj3186@gmail.com para la eliminación total en un plazo de 24 a 48 horas hábiles.',
      },
      {
        question: '¿Por qué se solicita documentación RNC o documento de identidad (CIN/NIF) para la verificación?',
        answer:
          'El documento RNC se utiliza exclusivamente para confirmar el registro legal de una congregación antes de otorgar la insignia de «Iglesia Verificada». Del mismo modo, el documento de identidad del miembro es opcional y solo se revisa para validar su insignia oficial; nunca se publica.',
      },
    ],
    termsFaqs: [
      {
        question: '¿Quién es el propietario de los registros de miembros y asistencias guardados en la aplicación?',
        answer:
          'Cada iglesia local conserva la propiedad absoluta de su directorio de miembros, historial de asistencias y anuncios. OmniChurch Pro actúa únicamente como proveedor de la infraestructura tecnológica.',
      },
      {
        question: '¿Cuál es la diferencia entre los roles de Administrador, Diácono y Recepción?',
        answer:
          'El Administrador (pastor o secretario general) controla la configuración, miembros y carnés. El Diácono puede programar cultos y publicar anuncios sin acceder a datos privados sensibles. El operador de Recepción solo tiene acceso al escáner de asistencia.',
      },
      {
        question: '¿Cuál es la diferencia entre el espacio gratuito y una licencia comercial activa?',
        answer:
          'El espacio gratuito incluye las herramientas esenciales y puede mostrar anuncios estándar (AdMob o patrocinadores) para sostener los servidores. Una iglesia con licencia activa opera 100% libre de publicidad y cuenta con soporte prioritario.',
      },
      {
        question: '¿Qué sucede si el administrador olvida el código PIN de administración de la iglesia?',
        answer:
          'El propietario registrado puede recuperar el acceso iniciando sesión con la cuenta de Google o el correo electrónico del propietario vinculado a la iglesia, o contactando a nuestro equipo de soporte para verificación.',
      },
      {
        question: '¿Cómo funciona la moderación de comentarios en los anuncios de la iglesia?',
        answer:
          'El sistema filtra automáticamente lenguaje inapropiado y permite al administrador eliminar cualquier comentario al instante. Las cuentas que incumplan reiteradamente las normas de respeto pierden el permiso para comentar.',
      },
      {
        question: '¿Podemos usar la aplicación de Windows, la app móvil Android y la versión Web al mismo tiempo?',
        answer:
          'Sí. Todos los cambios realizados desde la computadora Windows, dispositivos Android o el navegador web se sincronizan en tiempo real con la base de datos de su iglesia.',
      },
    ],
    supportHeading: '10. Centro de Soporte, Asistencia y Derechos sobre Datos Personales',
    supportSubtitle:
      'Nuestro equipo de ingeniería y privacidad atiende consultas técnicas, verificación RNC de iglesias y solicitudes de acceso, corrección o eliminación de datos personales.',
    supportDirectTitle: 'Atención Directa y Soporte Técnico',
    supportDirectDesc:
      '¿Necesita ayuda con la configuración de su iglesia, validación RNC o sincronización? Escríbanos directamente y un ingeniero de nuestro equipo le atenderá personalmente.',
    supportLeadLabel: 'Director de Plataforma y Privacidad de Datos: Jackson Charles',
    supportEmailBtn: 'Escribir al Equipo de Soporte',
    supportCopyEmailBtn: 'Copiar Correo Electrónico',
    supportCopiedEmailLabel: 'Correo copiado: charlesjj3186@gmail.com',
    supportDataRightsTitle: 'Ventanilla de Derechos de Datos (Corrección, Exportación o Eliminación)',
    supportDataRightsDesc:
      'En cualquier momento puede ejercer su derecho a consultar, corregir, exportar o eliminar definitivamente su perfil o espacio de iglesia:',
    supportDataRightsSteps: [
      'Indique su nombre completo, el nombre de su iglesia y su ID de Miembro (o correo de administrador).',
      'Especifique si solicita una corrección de datos, copia de su expediente o eliminación definitiva de la cuenta.',
      'Nuestro equipo procesa cada solicitud personalmente y envía confirmación escrita en un plazo de 24 a 48 horas hábiles.',
    ],
    supportDataRequestBtn: 'Enviar Solicitud de Datos Personales',
    supportResponseTimeTitle: 'Tiempo de Respuesta Garantizado',
    supportResponseTimeDesc:
      'Respondemos todas las solicitudes técnicas y de privacidad en un plazo de 24 a 48 horas hábiles (de lunes a sábado).',
    supportPortalLabel: 'Sitio Oficial y Descargas:',
  },
};

export interface ResolvedLegalTrustCenterView {
  docType: 'privacy' | 'terms';
  lang: Language;
  // Navigation & Section Visibility Flags
  showStickyNavBar: boolean;
  showTableOfContents: boolean;
  showLanguageSwitcher: boolean;
  showPrintButton: boolean;
  showHumanSummary: boolean;
  showFaqSection: boolean;
  showSupportSection: boolean;
  // Document Header & Clauses
  title: string;
  lastUpdatedLabel: string;
  lastUpdatedDate: string;
  effectiveLabel: string;
  printLabel: string;
  otherDocLinkLabel: string;
  footerNote: string;
  intro: string;
  sections: LegalSectionItem[];
  customBodyText: string;
  // Plain-Language Human Commitment Box
  humanSummaryHeading: string;
  humanSummarySub: string;
  humanPoints: string[];
  // Interactive FAQ Section
  faqHeading: string;
  faqSubtitle: string;
  expandAllLabel: string;
  collapseAllLabel: string;
  faqs: LegalFaqItem[];
  // Support & Personal Data Rights Center
  supportEmail: string;
  supportLeadName: string;
  supportPortalUrl: string;
  supportHeading: string;
  supportSubtitle: string;
  supportDirectTitle: string;
  supportDirectDesc: string;
  supportLeadLabel: string;
  supportEmailBtn: string;
  supportCopyEmailBtn: string;
  supportCopiedEmailLabel: string;
  supportDataRightsTitle: string;
  supportDataRightsDesc: string;
  supportDataRightsSteps: string[];
  supportDataRequestBtn: string;
  supportResponseTimeTitle: string;
  supportResponseTimeDesc: string;
  supportPortalLabel: string;
  // Nav & TOC labels
  navPrivacy: string;
  navTerms: string;
  navFaq: string;
  navSupport: string;
  tocTitle: string;
  tocOverview: string;
  tocFaq: string;
  tocSupport: string;
  searchPlaceholder: string;
  clearSearch: string;
  noSearchResults: string;
}

export const resolveLegalTrustCenterView = (
  docType: 'privacy' | 'terms',
  language: Language = 'ht',
  rawConfig?: Partial<DeveloperLegalConfig> | null
): ResolvedLegalTrustCenterView => {
  const safeLang: Language =
    language === 'fr' || language === 'en' || language === 'es' ? language : 'ht';
  const cfg = sanitizeLegalConfig(rawConfig);

  const baseDoc =
    docType === 'privacy'
      ? PRIVACY_DEFAULT_CONTENT[safeLang] || PRIVACY_DEFAULT_CONTENT.ht
      : TERMS_DEFAULT_CONTENT[safeLang] || TERMS_DEFAULT_CONTENT.ht;
  const baseExtra = LEGAL_TRUST_CENTER_EXTRA[safeLang] || LEGAL_TRUST_CENTER_EXTRA.ht;

  const docOverride =
    docType === 'privacy' ? cfg.customPrivacy?.[safeLang] : cfg.customTerms?.[safeLang];
  const supportOverride = cfg.customSupport?.[safeLang];

  const defaultHumanPoints =
    docType === 'privacy' ? baseExtra.privacyHumanPoints : baseExtra.termsHumanPoints;
  const defaultFaqSubtitle =
    docType === 'privacy' ? baseExtra.faqSubtitlePrivacy : baseExtra.faqSubtitleTerms;
  const defaultFaqs = docType === 'privacy' ? baseExtra.privacyFaqs : baseExtra.termsFaqs;

  const supportEmail = (cfg.supportEmail || 'charlesjj3186@gmail.com').trim();
  const supportLeadName = (cfg.supportLeadName || 'Jackson Charles').trim();
  const supportPortalUrl = (cfg.supportPortalUrl || 'https://omnichurch.download').trim();

  const resolvedLeadLabel =
    safeLang === 'fr'
      ? `Responsable Plateforme & Protection des Données : ${supportLeadName}`
      : safeLang === 'en'
      ? `Platform Lead & Data Protection Officer: ${supportLeadName}`
      : safeLang === 'es'
      ? `Director de Plataforma y Privacidad de Datos: ${supportLeadName}`
      : `Responsab Platfòm & Konfidansyalite : ${supportLeadName}`;

  const resolvedCopiedLabel =
    safeLang === 'fr'
      ? `Adresse copiée : ${supportEmail}`
      : safeLang === 'en'
      ? `Copied: ${supportEmail}`
      : safeLang === 'es'
      ? `Correo copiado: ${supportEmail}`
      : `Adrès kopye : ${supportEmail}`;

  return {
    docType,
    lang: safeLang,
    showStickyNavBar: cfg.showStickyNavBar !== false,
    showTableOfContents: cfg.showTableOfContents !== false,
    showLanguageSwitcher: cfg.showLanguageSwitcher !== false,
    showPrintButton: cfg.showPrintButton !== false,
    showHumanSummary: cfg.showHumanSummary !== false,
    showFaqSection: cfg.showFaqSection !== false,
    showSupportSection: cfg.showSupportSection !== false,
    title: docOverride?.title?.trim() || baseDoc.title,
    lastUpdatedLabel: baseDoc.lastUpdatedLabel,
    lastUpdatedDate: docOverride?.lastUpdatedDate?.trim() || baseDoc.lastUpdatedDate,
    effectiveLabel: baseDoc.effectiveLabel,
    printLabel: baseDoc.printLabel,
    otherDocLinkLabel: baseDoc.otherDocLinkLabel,
    footerNote: baseDoc.footerNote,
    intro: baseDoc.intro,
    sections: baseDoc.sections,
    customBodyText: docOverride?.content?.trim() || '',
    humanSummaryHeading:
      docOverride?.humanSummaryHeading?.trim() || baseExtra.humanSummaryHeading,
    humanSummarySub: docOverride?.humanSummarySub?.trim() || baseExtra.humanSummarySub,
    humanPoints:
      docOverride?.humanPoints && docOverride.humanPoints.length > 0
        ? docOverride.humanPoints
        : defaultHumanPoints,
    faqHeading: docOverride?.faqHeading?.trim() || baseExtra.faqHeading,
    faqSubtitle: docOverride?.faqSubtitle?.trim() || defaultFaqSubtitle,
    expandAllLabel: baseExtra.expandAllLabel,
    collapseAllLabel: baseExtra.collapseAllLabel,
    faqs:
      docOverride?.faqs && docOverride.faqs.length > 0 ? docOverride.faqs : defaultFaqs,
    supportEmail,
    supportLeadName,
    supportPortalUrl,
    supportHeading: supportOverride?.supportHeading?.trim() || baseExtra.supportHeading,
    supportSubtitle: supportOverride?.supportSubtitle?.trim() || baseExtra.supportSubtitle,
    supportDirectTitle:
      supportOverride?.supportDirectTitle?.trim() || baseExtra.supportDirectTitle,
    supportDirectDesc:
      supportOverride?.supportDirectDesc?.trim() || baseExtra.supportDirectDesc,
    supportLeadLabel: resolvedLeadLabel,
    supportEmailBtn: baseExtra.supportEmailBtn,
    supportCopyEmailBtn: baseExtra.supportCopyEmailBtn,
    supportCopiedEmailLabel: resolvedCopiedLabel,
    supportDataRightsTitle:
      supportOverride?.supportDataRightsTitle?.trim() || baseExtra.supportDataRightsTitle,
    supportDataRightsDesc:
      supportOverride?.supportDataRightsDesc?.trim() || baseExtra.supportDataRightsDesc,
    supportDataRightsSteps:
      supportOverride?.supportDataRightsSteps &&
      supportOverride.supportDataRightsSteps.length > 0
        ? supportOverride.supportDataRightsSteps
        : baseExtra.supportDataRightsSteps,
    supportDataRequestBtn: baseExtra.supportDataRequestBtn,
    supportResponseTimeTitle:
      supportOverride?.supportResponseTimeTitle?.trim() || baseExtra.supportResponseTimeTitle,
    supportResponseTimeDesc:
      supportOverride?.supportResponseTimeDesc?.trim() || baseExtra.supportResponseTimeDesc,
    supportPortalLabel: baseExtra.supportPortalLabel,
    navPrivacy: baseExtra.navPrivacy,
    navTerms: baseExtra.navTerms,
    navFaq: baseExtra.navFaq,
    navSupport: baseExtra.navSupport,
    tocTitle: baseExtra.tocTitle,
    tocOverview: baseExtra.tocOverview,
    tocFaq: docOverride?.faqHeading?.trim() || baseExtra.tocFaq,
    tocSupport: supportOverride?.supportHeading?.trim() || baseExtra.tocSupport,
    searchPlaceholder: baseExtra.searchPlaceholder,
    clearSearch: baseExtra.clearSearch,
    noSearchResults: baseExtra.noSearchResults,
  };
};


