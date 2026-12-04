import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  getDocFromServer,
  collection,
  setDoc,
  getDocs,
  writeBatch,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import firebaseConfig from "../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const CLIENT_ID_STORAGE_KEY = "zerowaste_player_client_id";

export function getOrCreatePlayerClientId(): string {
  try {
    const existing = window.localStorage.getItem(CLIENT_ID_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{6,64}$/.test(existing)) {
      return existing;
    }
    const generated = `pl_${Date.now().toString(36)}_${Math.random()
      .toString(36)
      .slice(2, 10)}`;
    window.localStorage.setItem(CLIENT_ID_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `pl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }
}

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup Firestore connection validation
async function testConnection() {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
testConnection();

export interface BanquetRecordDoc {
  id: string;
  ownerUid: string;
  playerName: string;
  persona: "agong" | "caishen";
  badgeTitle: string;
  householdSize: number;
  itemCount: number;
  categoriesCovered: number;
  filialScore: number;
  ecoScore: number;
  harmonyScore: number;
  totalCarbonKg: number;
  carbonSavedPercent: number;
  totalPm25Grams: number;
  pm25SavedPercent: number;
  estimatedWasteKg: number;
  wasteSavedPercent: number;
  createdAtMs: number;
}

export interface NewBanquetRecordInput {
  playerName: string;
  persona: "agong" | "caishen";
  badgeTitle: string;
  householdSize: number;
  itemCount: number;
  categoriesCovered: number;
  filialScore: number;
  ecoScore: number;
  harmonyScore: number;
  totalCarbonKg: number;
  carbonSavedPercent: number;
  totalPm25Grams: number;
  pm25SavedPercent: number;
  estimatedWasteKg: number;
  wasteSavedPercent: number;
}

export async function saveBanquetRecord(input: NewBanquetRecordInput): Promise<string> {
  const clientId = getOrCreatePlayerClientId();
  const recordId = `rec_${clientId.slice(0, 20)}_${Date.now()}`;
  const path = `banquetRecords/${recordId}`;

  const clampInt = (n: number, min: number, max: number) =>
    Math.max(min, Math.min(max, Math.round(n)));

  const payload = {
    ownerUid: clientId,
    playerName: (input.playerName.trim() || "ผู้เล่นสายรักษ์โลก").slice(0, 40),
    persona: input.persona === "caishen" ? "caishen" : "agong",
    badgeTitle: (input.badgeTitle.trim() || "ทายาทโต๊ะไหว้ 4.0").slice(0, 80),
    householdSize: clampInt(input.householdSize, 1, 50),
    itemCount: clampInt(input.itemCount, 1, 20),
    categoriesCovered: clampInt(input.categoriesCovered, 0, 5),
    filialScore: clampInt(input.filialScore, 0, 100),
    ecoScore: clampInt(input.ecoScore, 0, 100),
    harmonyScore: clampInt(input.harmonyScore, 0, 100),
    totalCarbonKg: Number(Math.max(-5, Math.min(200, input.totalCarbonKg)).toFixed(2)),
    carbonSavedPercent: clampInt(input.carbonSavedPercent, 0, 110),
    totalPm25Grams: Number(Math.max(0, Math.min(200, input.totalPm25Grams)).toFixed(1)),
    pm25SavedPercent: clampInt(input.pm25SavedPercent, 0, 100),
    estimatedWasteKg: Number(Math.max(0, Math.min(100, input.estimatedWasteKg)).toFixed(2)),
    wasteSavedPercent: clampInt(input.wasteSavedPercent, 0, 100),
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, "banquetRecords", recordId), payload);
    return recordId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeLeaderboard(
  onData: (records: BanquetRecordDoc[]) => void,
  onError: (errMsg: string) => void
): () => void {
  const collectionPath = "banquetRecords";
  const q = query(
    collection(db, collectionPath),
    where("harmonyScore", ">=", 0),
    where("harmonyScore", "<=", 100),
    orderBy("harmonyScore", "desc"),
    limit(30)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const rows: BanquetRecordDoc[] = snapshot.docs.map((d) => {
        const data = d.data();
        const ts = data.createdAt as Timestamp | undefined;
        return {
          id: d.id,
          ownerUid: String(data.ownerUid ?? ""),
          playerName: String(data.playerName ?? "ผู้เล่น"),
          persona: data.persona === "caishen" ? "caishen" : "agong",
          badgeTitle: String(data.badgeTitle ?? ""),
          householdSize: Number(data.householdSize ?? 4),
          itemCount: Number(data.itemCount ?? 0),
          categoriesCovered: Number(data.categoriesCovered ?? 0),
          filialScore: Number(data.filialScore ?? 0),
          ecoScore: Number(data.ecoScore ?? 0),
          harmonyScore: Number(data.harmonyScore ?? 0),
          totalCarbonKg: Number(data.totalCarbonKg ?? 0),
          carbonSavedPercent: Number(data.carbonSavedPercent ?? 0),
          totalPm25Grams: Number(data.totalPm25Grams ?? 0),
          pm25SavedPercent: Number(data.pm25SavedPercent ?? 0),
          estimatedWasteKg: Number(data.estimatedWasteKg ?? 0),
          wasteSavedPercent: Number(data.wasteSavedPercent ?? 0),
          createdAtMs: ts?.toMillis ? ts.toMillis() : Date.now(),
        };
      });
      onData(rows);
    },
    (error) => {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes("Quota exceeded")) {
        onError("ขณะนี้โควตาการอ่านข้อมูล Firestore เต็มชั่วคราว กรุณาลองใหม่ในวันถัดไป");
      } else {
        onError("ไม่สามารถโหลดสถิติผู้เล่นได้ในขณะนี้");
      }
      try {
        handleFirestoreError(error, OperationType.LIST, collectionPath);
      } catch {
        // Error already logged and surfaced via onError
      }
    }
  );
}

export const HOST_ADMIN_EMAIL = "atittaya.m@bu.ac.th";

export function isHostAdminUser(user: User | null): boolean {
  return Boolean(
    user &&
      user.emailVerified &&
      user.email?.toLowerCase() === HOST_ADMIN_EMAIL.toLowerCase()
  );
}

export function subscribeHostAuth(onChange: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, onChange);
}

export async function signInHostAdmin(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

export async function signOutHostAdmin(): Promise<void> {
  await signOut(auth);
}

export async function clearAllBanquetRecords(): Promise<number> {
  const collectionPath = "banquetRecords";
  try {
    const q = query(
      collection(db, collectionPath),
      where("harmonyScore", ">=", 0),
      where("harmonyScore", "<=", 100)
    );
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      return 0;
    }

    const docs = snapshot.docs;
    const chunkSize = 400;
    for (let i = 0; i < docs.length; i += chunkSize) {
      const batch = writeBatch(db);
      for (const d of docs.slice(i, i + chunkSize)) {
        batch.delete(d.ref);
      }
      await batch.commit();
    }

    return docs.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, collectionPath);
  }
}
