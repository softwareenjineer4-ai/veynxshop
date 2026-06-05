import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut as fbSignOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDocs, 
  getDoc,
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where,
  orderBy
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { Watch, Order, Review } from './types';

// Check if credentials are placeholders or real
const isMockConfig = 
  !firebaseConfig.apiKey || 
  firebaseConfig.apiKey.includes('FakeKey') || 
  firebaseConfig.apiKey === '';

let app: any = null;
let db: any = null;
let auth: any = null;

if (!isMockConfig) {
  try {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    auth = getAuth(app);
  } catch (error) {
    console.warn("Firebase initialization failed. Falling back to local data storage.", error);
  }
}

// Default initial premium watches collection
const DEFAULT_WATCHES: Watch[] = [
  {
    id: "vyn-submariner",
    name: "VEYN-X Chrono Submariner",
    description: "The ultimate reference in luxury diving watches. Crafted in 18ct yellow gold with a deep obsidian black bezel and dial. Features a unidirectional rotatable bezel and a solid-link Oyster bracelet.",
    price: 34500,
    imageUrl: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=1200&q=80",
    category: "Premium Collection",
    isNewArrival: false,
    isBestSeller: true,
    stock: 5,
    movement: "Calibre 3235 Automatic",
    caseSize: "41mm",
    waterResistance: "300m / 1000 ft",
    strapMaterial: "18ct Yellow Gold"
  },
  {
    id: "vyn-royal-oak",
    name: "VEYN-X Royal Oak Skeleton",
    description: "An elegant showcase of Haute Horlogerie. Encased in fine brushed titanium with a striking open-work skeleton dial that allows you to witness the intricate double balance wheel mechanism.",
    price: 52000,
    imageUrl: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=1200&q=80",
    category: "Premium Collection",
    isNewArrival: true,
    isBestSeller: true,
    stock: 3,
    movement: "Calibre 3132 Selfwinding",
    caseSize: "41mm",
    waterResistance: "50m",
    strapMaterial: "Titanium Bracelet"
  },
  {
    id: "vyn-nautilus",
    name: "VEYN-X Nautilus Imperial Blue",
    description: "With its rounded octagonal bezel and horizontally embossed dial, this timepiece epitomizes the elegant sports watch. Embellished with custom gold-tinted hands.",
    price: 78000,
    imageUrl: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=1200&q=80",
    category: "Premium Collection",
    isNewArrival: false,
    isBestSeller: true,
    stock: 2,
    movement: "Calibre 26-330 S C Automatic",
    caseSize: "40mm",
    waterResistance: "120m",
    strapMaterial: "Oystersteel and Rose Gold"
  },
  {
    id: "vyn-classic-mens",
    name: "VEYN-X Grand Classique",
    description: "A timeless masterpiece designed for the refined gentleman. Deep obsidian dark dial set in a polished oystersteel frame with a custom genuine black alligator leather strap.",
    price: 12500,
    imageUrl: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1200&q=80",
    category: "Men's Watches",
    isNewArrival: true,
    isBestSeller: false,
    stock: 12,
    movement: "Swiss Quartz Chronograph",
    caseSize: "42mm",
    waterResistance: "50m",
    strapMaterial: "Sator alligator leather"
  },
  {
    id: "vyn-empress-gold",
    name: "VEYN-X Empress Gold Diamond",
    description: "For the woman of true substance. Exquisite rose gold dial with standard hand-set conflict-free diamond index markers around the bezel. Unrivaled luxury meets modern design.",
    price: 18900,
    imageUrl: "https://images.unsplash.com/photo-1539874754764-5a96559165b0?auto=format&fit=crop&w=1200&q=80",
    category: "Women's Watches",
    isNewArrival: false,
    isBestSeller: true,
    stock: 8,
    movement: "Automatic Mechanical",
    caseSize: "34mm",
    waterResistance: "100m",
    strapMaterial: "18ct Rose Gold & Diamonds"
  },
  {
    id: "vyn-ballon-bleu",
    name: "VEYN-X Ballon Bleu Celeste",
    description: "Float like a balloon, blue as the sapphire crown nestled in its side. Refined steel casing structure featuring silver flinqué sunray dial with Roman numerals.",
    price: 9800,
    imageUrl: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=1200&q=80",
    category: "Women's Watches",
    isNewArrival: true,
    isBestSeller: false,
    stock: 15,
    movement: "Calibre 076 Automatic",
    caseSize: "36mm",
    waterResistance: "30m",
    strapMaterial: "Polished Steel Link"
  },
  {
    id: "vyn-couple-olympus",
    name: "VEYN-X Olympus Dual Set",
    description: "The ultimate pair for matching life's greatest moments. Contains both a Refined 41mm Men's edition and a gorgeous 31mm Women's edition. Crafted with polished gold details.",
    price: 24000,
    imageUrl: "https://images.unsplash.com/photo-1612817288484-6f916006741a?auto=format&fit=crop&w=1200&q=80",
    category: "Couple Watches",
    isNewArrival: false,
    isBestSeller: true,
    stock: 4,
    movement: "Synchronized Swiss Quartz",
    caseSize: "41mm / 31mm Set",
    waterResistance: "50m",
    strapMaterial: "Two-Tone Gold & Steel"
  },
  {
    id: "vyn-couple-eternity",
    name: "VEYN-X Eternity Romance Set",
    description: "A celebration of love and luxury. Features classic deep midnight black dials with a high-durability sapphire glass crystal casing and matching high-end mesh bracelets.",
    price: 19500,
    imageUrl: "https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?auto=format&fit=crop&w=1200&q=80",
    category: "Couple Watches",
    isNewArrival: true,
    isBestSeller: false,
    stock: 6,
    movement: "Co-Axial Mechanical",
    caseSize: "39mm / 29mm Set",
    waterResistance: "50m",
    strapMaterial: "Interwoven Mesh Gold & Platinum"
  }
];

// Seed initial localStorage keys if empty
if (!localStorage.getItem('veyn_watches')) {
  localStorage.setItem('veyn_watches', JSON.stringify(DEFAULT_WATCHES));
}
if (!localStorage.getItem('veyn_orders')) {
  localStorage.setItem('veyn_orders', JSON.stringify([]));
}
if (!localStorage.getItem('veyn_reviews')) {
  localStorage.setItem('veyn_reviews', JSON.stringify([
    {
      id: "rev1",
      watchId: "vyn-submariner",
      watchName: "VEYN-X Chrono Submariner",
      userName: "Alexander Vance",
      rating: 5,
      comment: "Absolutely breathtaking watch. The 18ct gold luster is incomparable. Smooth sweep of the hands, excellent delivery service.",
      screenshotUrl: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=600&q=80",
      createdAt: new Date().toISOString()
    },
    {
      id: "rev2",
      watchId: "vyn-royal-oak",
      watchName: "VEYN-X Royal Oak Skeleton",
      userName: "Sophia Loren",
      rating: 5,
      comment: "A magnificent collector's piece. The skeleton dial receives compliments everywhere. VEYN-X support was highly professional.",
      screenshotUrl: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=600&q=80",
      createdAt: new Date(Date.now() - 86400000).toISOString()
    },
    {
      id: "rev3",
      watchId: "",
      watchName: "General Service Inquiry",
      userName: "Dimitri Rascalov",
      rating: 5,
      comment: "Purchased through the WhatsApp concierge directly. Transparent communication, armored shipping, and absolute perfection in verification.",
      screenshotUrl: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=600&q=80",
      createdAt: new Date(Date.now() - 172800000).toISOString()
    }
  ]));
}

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid || 'anonymous',
      email: auth?.currentUser?.email || null,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// CRUD / Database Services Wrapper
export const dbService = {
  // Watch CRUD
  async getWatches(): Promise<Watch[]> {
    if (db) {
      try {
        const querySnapshot = await getDocs(collection(db, "watches"));
        const watchesList: Watch[] = [];
        querySnapshot.forEach((doc) => {
          watchesList.push({ id: doc.id, ...doc.data() } as Watch);
        });
        if (watchesList.length === 0) {
          // Seed the online Firestore database with our gorgeous default collection!
          for (const w of DEFAULT_WATCHES) {
            const { id, ...watchData } = w;
            await setDoc(doc(db, "watches", id), watchData);
            watchesList.push(w);
          }
        }
        return watchesList;
      } catch (error) {
        return handleFirestoreError(error, OperationType.GET, "watches");
      }
    } else {
      // Local fallback
      const data = localStorage.getItem('veyn_watches');
      return data ? JSON.parse(data) : DEFAULT_WATCHES;
    }
  },

  async addWatch(watch: Omit<Watch, 'id'> & { id?: string }): Promise<Watch> {
    const finalId = watch.id || "watch_" + Math.random().toString(36).substr(2, 9);
    const newWatch: Watch = { ...watch, id: finalId };

    if (db) {
      try {
        await setDoc(doc(db, "watches", finalId), watch);
        return newWatch;
      } catch (error) {
        return handleFirestoreError(error, OperationType.CREATE, `watches/${finalId}`);
      }
    } else {
      const data = localStorage.getItem('veyn_watches');
      const watches: Watch[] = data ? JSON.parse(data) : [];
      if (watches.some(w => w.id === finalId)) {
        throw new Error("A watch with this ID already exists.");
      }
      watches.push(newWatch);
      localStorage.setItem('veyn_watches', JSON.stringify(watches));
      return newWatch;
    }
  },

  async updateWatch(id: string, updatedFields: Partial<Watch>): Promise<void> {
    if (db) {
      try {
        await updateDoc(doc(db, "watches", id), updatedFields);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `watches/${id}`);
      }
    } else {
      const data = localStorage.getItem('veyn_watches');
      let watches: Watch[] = data ? JSON.parse(data) : [];
      watches = watches.map(w => w.id === id ? { ...w, ...updatedFields } : w);
      localStorage.setItem('veyn_watches', JSON.stringify(watches));
    }
  },

  async deleteWatch(id: string): Promise<void> {
    if (db) {
      try {
        await deleteDoc(doc(db, "watches", id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `watches/${id}`);
      }
    } else {
      const data = localStorage.getItem('veyn_watches');
      let watches: Watch[] = data ? JSON.parse(data) : [];
      watches = watches.filter(w => w.id !== id);
      localStorage.setItem('veyn_watches', JSON.stringify(watches));
    }
  },

  // Orders CRUD
  async getOrders(): Promise<Order[]> {
    if (db) {
      try {
        const querySnapshot = await getDocs(collection(db, "orders"));
        const ordersList: Order[] = [];
        querySnapshot.forEach((doc) => {
          ordersList.push({ id: doc.id, ...doc.data() } as Order);
        });
        return ordersList;
      } catch (error) {
        return handleFirestoreError(error, OperationType.GET, "orders");
      }
    } else {
      const data = localStorage.getItem('veyn_orders');
      return data ? JSON.parse(data) : [];
    }
  },

  async createOrder(order: Omit<Order, 'id'>): Promise<Order> {
    const finalId = "VYN-ORD-" + Math.floor(100000 + Math.random() * 900000);
    const newOrder: Order = { ...order, id: finalId };

    if (db) {
      try {
        await setDoc(doc(db, "orders", finalId), order);
        return newOrder;
      } catch (error) {
        return handleFirestoreError(error, OperationType.CREATE, `orders/${finalId}`);
      }
    } else {
      const data = localStorage.getItem('veyn_orders');
      const orders: Order[] = data ? JSON.parse(data) : [];
      orders.unshift(newOrder); // Add most recent first
      localStorage.setItem('veyn_orders', JSON.stringify(orders));
      return newOrder;
    }
  },

  async updateOrderStatus(id: string, status: Order['status']): Promise<void> {
    if (db) {
      try {
        await updateDoc(doc(db, "orders", id), { status });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `orders/${id}`);
      }
    } else {
      const data = localStorage.getItem('veyn_orders');
      let orders: Order[] = data ? JSON.parse(data) : [];
      orders = orders.map(o => o.id === id ? { ...o, status } : o);
      localStorage.setItem('veyn_orders', JSON.stringify(orders));
    }
  },

  async deleteOrder(id: string): Promise<void> {
    if (db) {
      try {
        await deleteDoc(doc(db, "orders", id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `orders/${id}`);
      }
    } else {
      const data = localStorage.getItem('veyn_orders');
      let orders: Order[] = data ? JSON.parse(data) : [];
      orders = orders.filter(o => o.id !== id);
      localStorage.setItem('veyn_orders', JSON.stringify(orders));
    }
  },

  // Reviews CRUD
  async getReviews(watchId?: string): Promise<Review[]> {
    if (db) {
      try {
        const querySnapshot = await getDocs(collection(db, "reviews"));
        const reviewsList: Review[] = [];
        querySnapshot.forEach((doc) => {
          reviewsList.push({ id: doc.id, ...doc.data() } as Review);
        });
        if (reviewsList.length === 0) {
          const seeds = [
            {
              watchId: "vyn-submariner",
              watchName: "VEYN-X Chrono Submariner",
              userName: "Alexander Vance",
              rating: 5,
              comment: "Absolutely breathtaking watch. The 18ct gold luster is incomparable. Smooth sweep of the hands, excellent delivery service.",
              screenshotUrl: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=600&q=80",
              createdAt: new Date().toISOString()
            },
            {
              watchId: "vyn-royal-oak",
              watchName: "VEYN-X Royal Oak Skeleton",
              userName: "Sophia Loren",
              rating: 5,
              comment: "A magnificent collector's piece. The skeleton dial receives compliments everywhere. VEYN-X support was highly professional.",
              screenshotUrl: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=600&q=80",
              createdAt: new Date(Date.now() - 86400000).toISOString()
            },
            {
              watchId: "",
              watchName: "General Service Inquiry",
              userName: "Dimitri Rascalov",
              rating: 5,
              comment: "Purchased through the WhatsApp concierge directly. Transparent communication, armored shipping, and absolute perfection in verification.",
              screenshotUrl: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=600&q=80",
              createdAt: new Date(Date.now() - 172800000).toISOString()
            }
          ];
          for (const s of seeds) {
            const seedId = "rev_" + Math.random().toString(36).substr(2, 9);
            await setDoc(doc(db, "reviews", seedId), s);
            reviewsList.push({ id: seedId, ...s });
          }
        }
        if (watchId) {
          return reviewsList.filter(r => r.watchId === watchId);
        }
        return reviewsList;
      } catch (error) {
        return handleFirestoreError(error, OperationType.GET, "reviews");
      }
    } else {
      const data = localStorage.getItem('veyn_reviews');
      const reviews: Review[] = data ? JSON.parse(data) : [];
      if (watchId) {
        return reviews.filter(r => r.watchId === watchId);
      }
      return reviews;
    }
  },

  async addReview(review: Omit<Review, 'id'>): Promise<Review> {
    const finalId = "rev_" + Math.random().toString(36).substr(2, 9);
    const newReview: Review = { ...review, id: finalId };

    if (db) {
      try {
        await setDoc(doc(db, "reviews", finalId), review);
        return newReview;
      } catch (error) {
        return handleFirestoreError(error, OperationType.CREATE, `reviews/${finalId}`);
      }
    } else {
      const data = localStorage.getItem('veyn_reviews');
      const reviews: Review[] = data ? JSON.parse(data) : [];
      reviews.push(newReview);
      localStorage.setItem('veyn_reviews', JSON.stringify(reviews));
      return newReview;
    }
  },

  async updateReview(id: string, updatedFields: Partial<Review>): Promise<void> {
    if (db) {
      try {
        await updateDoc(doc(db, "reviews", id), updatedFields);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `reviews/${id}`);
      }
    } else {
      const data = localStorage.getItem('veyn_reviews');
      let reviews: Review[] = data ? JSON.parse(data) : [];
      reviews = reviews.map(r => r.id === id ? { ...r, ...updatedFields } : r);
      localStorage.setItem('veyn_reviews', JSON.stringify(reviews));
    }
  },

  async deleteReview(id: string): Promise<void> {
    if (db) {
      try {
        await deleteDoc(doc(db, "reviews", id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `reviews/${id}`);
      }
    } else {
      const data = localStorage.getItem('veyn_reviews');
      let reviews: Review[] = data ? JSON.parse(data) : [];
      reviews = reviews.filter(r => r.id !== id);
      localStorage.setItem('veyn_reviews', JSON.stringify(reviews));
    }
  }
};

// Social and Email/Password Authentications
export const apiAuth = {
  get currentUser() {
    if (isMockConfig) {
      const savedUser = localStorage.getItem('veyn_mock_user');
      return savedUser ? JSON.parse(savedUser) : null;
    }
    const current = auth?.currentUser;
    if (current) {
      return {
        ...current,
        isAdmin: current.email === "uk707357@gmail.com" || current.email === "softwareenjineer4@gmail.com"
      };
    }
    return null;
  },

  onStateChange(callback: (user: any) => void) {
    if (isMockConfig) {
      const trigger = () => {
        const savedUser = localStorage.getItem('veyn_mock_user');
        callback(savedUser ? JSON.parse(savedUser) : null);
      };
      trigger();
      window.addEventListener('veyn_auth_change', trigger);
      return () => window.removeEventListener('veyn_auth_change', trigger);
    } else if (auth) {
      return auth.onAuthStateChanged((user: any) => {
        if (user) {
          callback({
            ...user,
            isAdmin: user.email === "uk707357@gmail.com" || user.email === "softwareenjineer4@gmail.com"
          });
        } else {
          callback(null);
        }
      });
    }
    return () => {};
  },

  async loginWithEmailAndPassword(email: string, password: string): Promise<any> {
    if (isMockConfig) {
      const mockAdmins = JSON.parse(localStorage.getItem('veyn_mock_admins') || '[]');
      const found = mockAdmins.find((admin: any) => admin.email === email && admin.password === password);
      
      // Allow softwareenjineer4@gmail.com with Admin123! as default mock credential if not yet created
      if (found || (email === "softwareenjineer4@gmail.com" && password === "Admin123!")) {
        const adminUser = {
          uid: found?.uid || "mock_admin_uid",
          displayName: "Authorized Admin",
          email: email,
          photoURL: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80",
          isAdmin: true
        };
        localStorage.setItem('veyn_mock_user', JSON.stringify(adminUser));
        window.dispatchEvent(new Event('veyn_auth_change'));
        return adminUser;
      }
      throw new Error("Invalid administrative email or password.");
    } else if (auth) {
      try {
        const result = await signInWithEmailAndPassword(auth, email, password);
        const user = result.user;
        const isAdminUser = user.email === "uk707357@gmail.com" || user.email === "softwareenjineer4@gmail.com";
        const userWithAdminProps = {
          uid: user.uid,
          displayName: user.displayName || "Authorized Admin",
          email: user.email,
          photoURL: user.photoURL,
          isAdmin: isAdminUser
        };
        if (!isAdminUser) {
          // If they aren't the registered admin, sign them out immediately
          await fbSignOut(auth);
          throw new Error("Access Denied: This account is not authorized as an Administrator.");
        }
        return userWithAdminProps;
      } catch (error: any) {
        console.error("Email authentication failed:", error);
        throw error;
      }
    } else {
      throw new Error("Firebase Service is currently unavailable.");
    }
  },

  async registerAdmin(email: string, password: string): Promise<any> {
    const isAuthorizedEmail = email === "uk707357@gmail.com" || email === "softwareenjineer4@gmail.com";
    if (!isAuthorizedEmail) {
      throw new Error("Access Denied: Only designated admin email addresses can set up admin accounts.");
    }

    if (isMockConfig) {
      const mockAdmins = JSON.parse(localStorage.getItem('veyn_mock_admins') || '[]');
      if (mockAdmins.some((admin: any) => admin.email === email)) {
        throw new Error("This admin account email is already registered.");
      }
      const newAdmin = { uid: "mock_ad_" + Math.random().toString(36).substr(2, 9), email, password };
      mockAdmins.push(newAdmin);
      localStorage.setItem('veyn_mock_admins', JSON.stringify(mockAdmins));
      
      const adminUser = {
        uid: newAdmin.uid,
        displayName: "Store Administrator",
        email: email,
        photoURL: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80",
        isAdmin: true
      };
      localStorage.setItem('veyn_mock_user', JSON.stringify(adminUser));
      window.dispatchEvent(new Event('veyn_auth_change'));
      return adminUser;
    } else if (auth) {
      try {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        const user = result.user;
        const userWithAdminProps = {
          uid: user.uid,
          displayName: user.displayName || "Store Administrator",
          email: user.email,
          photoURL: user.photoURL,
          isAdmin: true
        };
        return userWithAdminProps;
      } catch (error: any) {
        console.error("Admin registration failed:", error);
        throw error;
      }
    } else {
      throw new Error("Firebase Service is currently unavailable.");
    }
  },

  async loginWithGoogle(): Promise<any> {
    if (isMockConfig) {
      const mockAdmin = {
        uid: "mock_admin_uid",
        displayName: "Admin VEYN-X",
        email: "uk707357@gmail.com",
        photoURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
        isAdmin: true
      };
      localStorage.setItem('veyn_mock_user', JSON.stringify(mockAdmin));
      window.dispatchEvent(new Event('veyn_auth_change'));
      return mockAdmin;
    } else if (auth) {
      const provider = new GoogleAuthProvider();
      try {
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        const userWithAdminProps = {
          uid: user.uid,
          displayName: user.displayName,
          email: user.email,
          photoURL: user.photoURL,
          isAdmin: user.email === "uk707357@gmail.com" || user.email === "softwareenjineer4@gmail.com"
        };
        return userWithAdminProps;
      } catch (error) {
        console.error("Auth popup failed", error);
        throw error;
      }
    }
  },

  loginAsCustomer(email = "buyer@giggle.com"): any {
    const customer = {
      uid: "mock_cust_uid",
      displayName: "Luxury Collector",
      email: email,
      photoURL: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
      isAdmin: false
    };
    localStorage.setItem('veyn_mock_user', JSON.stringify(customer));
    window.dispatchEvent(new Event('veyn_auth_change'));
    return customer;
  },

  loginAsAdmin(): any {
    const mockAdmin = {
      uid: "mock_admin_uid",
      displayName: "Designated Admin",
      email: "uk707357@gmail.com",
      photoURL: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80",
      isAdmin: true
    };
    localStorage.setItem('veyn_mock_user', JSON.stringify(mockAdmin));
    window.dispatchEvent(new Event('veyn_auth_change'));
    return mockAdmin;
  },

  async logout(): Promise<void> {
    if (isMockConfig) {
      localStorage.removeItem('veyn_mock_user');
      window.dispatchEvent(new Event('veyn_auth_change'));
    } else if (auth) {
      await fbSignOut(auth);
    }
  }
};
