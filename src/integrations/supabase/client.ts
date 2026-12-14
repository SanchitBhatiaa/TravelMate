import type { Database } from './types';

// Seed destinations from the migration SQL
const mockDestinations = [
  {
    id: "d1",
    name: "Jaipur - Pink City",
    country: "India",
    city: "Jaipur",
    description: "Royal palaces and forts in the heart of Rajasthan",
    category: "heritage",
    price_range: "moderate",
    best_season: ["October", "November", "December", "January", "February", "March"],
    rating: 4.6,
    tags: ["heritage", "architecture", "culture", "photography"],
    popular_activities: ["Visit Amber Fort", "Hawa Mahal tour", "City Palace", "Local bazaars"],
    image_url: "https://images.unsplash.com/photo-1599661046289-e31897846e41"
  },
  {
    id: "d2",
    name: "Goa Beaches",
    country: "India",
    city: "Goa",
    description: "Tropical paradise with beaches, nightlife and Portuguese heritage",
    category: "beach",
    price_range: "moderate",
    best_season: ["November", "December", "January", "February"],
    rating: 4.7,
    tags: ["beach", "nightlife", "water-sports", "relaxation"],
    popular_activities: ["Beach hopping", "Water sports", "Night markets", "Fort visits"],
    image_url: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2"
  },
  {
    id: "d3",
    name: "Manali Hill Station",
    country: "India",
    city: "Manali",
    description: "Scenic mountain town perfect for adventure and nature lovers",
    category: "mountain",
    price_range: "moderate",
    best_season: ["March", "April", "May", "June", "September", "October"],
    rating: 4.5,
    tags: ["adventure", "nature", "trekking", "snow"],
    popular_activities: ["Trekking", "River rafting", "Paragliding", "Rohtang Pass"],
    image_url: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23"
  },
  {
    id: "d4",
    name: "Udaipur - Venice of East",
    country: "India",
    city: "Udaipur",
    description: "City of lakes with romantic palaces and sunset views",
    category: "romantic",
    price_range: "luxury",
    best_season: ["September", "October", "November", "December", "January", "February", "March"],
    rating: 4.8,
    tags: ["romantic", "heritage", "lakes", "luxury"],
    popular_activities: ["Lake Pichola boat ride", "City Palace", "Sunset views", "Cultural shows"],
    image_url: "https://images.unsplash.com/photo-1609137144813-7d9921338f24"
  },
  {
    id: "d5",
    name: "Kerala Backwaters",
    country: "India",
    city: "Alleppey",
    description: "Tranquil waterways with houseboat stays and lush greenery",
    category: "nature",
    price_range: "moderate",
    best_season: ["September", "October", "November", "December", "January", "February", "March"],
    rating: 4.7,
    tags: ["nature", "relaxation", "houseboat", "ayurveda"],
    popular_activities: ["Houseboat cruise", "Ayurvedic spa", "Village tours", "Kerala cuisine"],
    image_url: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944"
  },
  {
    id: "d6",
    name: "Rishikesh Yoga Capital",
    country: "India",
    city: "Rishikesh",
    description: "Spiritual hub on Ganges river for yoga and adventure",
    category: "spiritual",
    price_range: "budget",
    best_season: ["February", "March", "April", "May", "September", "October", "November"],
    rating: 4.6,
    tags: ["spiritual", "yoga", "adventure", "rafting"],
    popular_activities: ["River rafting", "Yoga retreats", "Bungee jumping", "Ganga Aarti"],
    image_url: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23"
  },
  {
    id: "d7",
    name: "Agra Taj Mahal",
    country: "India",
    city: "Agra",
    description: "Home to the magnificent Taj Mahal and Mughal heritage",
    category: "heritage",
    price_range: "moderate",
    best_season: ["October", "November", "December", "January", "February", "March"],
    rating: 4.9,
    tags: ["heritage", "architecture", "wonder-of-world"],
    popular_activities: ["Taj Mahal sunrise", "Agra Fort", "Fatehpur Sikri", "Photography"],
    image_url: "https://images.unsplash.com/photo-1564507592333-c60657eea523"
  },
  {
    id: "d8",
    name: "Mumbai Gateway of India",
    country: "India",
    city: "Mumbai",
    description: "Bustling metropolitan city with colonial architecture and Bollywood",
    category: "urban",
    price_range: "moderate",
    best_season: ["November", "December", "January", "February"],
    rating: 4.5,
    tags: ["urban", "nightlife", "culture", "food"],
    popular_activities: ["Marine Drive", "Gateway of India", "Street food tours", "Bollywood tours"],
    image_url: "https://images.unsplash.com/photo-1566552881560-0be862a7c445"
  },
  {
    id: "d9",
    name: "Varanasi Spiritual Capital",
    country: "India",
    city: "Varanasi",
    description: "Ancient city on Ganges with profound spiritual significance",
    category: "spiritual",
    price_range: "budget",
    best_season: ["October", "November", "December", "January", "February", "March"],
    rating: 4.7,
    tags: ["spiritual", "heritage", "culture", "photography"],
    popular_activities: ["Ganga Aarti", "Boat rides", "Temple visits", "Street walks"],
    image_url: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc"
  },
  {
    id: "d10",
    name: "Shimla Queen of Hills",
    country: "India",
    city: "Shimla",
    description: "Colonial hill station with scenic beauty and pleasant weather",
    category: "mountain",
    price_range: "moderate",
    best_season: ["March", "April", "May", "June", "September", "October"],
    rating: 4.4,
    tags: ["mountain", "nature", "colonial", "honeymoon"],
    popular_activities: ["Mall Road", "Jakhu Temple", "Toy train", "Ridge walks"],
    image_url: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23"
  },
  {
    id: "d11",
    name: "Paris Eiffel Tower",
    country: "France",
    city: "Paris",
    description: "City of lights with iconic landmarks and romantic ambiance",
    category: "romantic",
    price_range: "luxury",
    best_season: ["April", "May", "June", "September", "October"],
    rating: 4.9,
    tags: ["romantic", "heritage", "art", "cuisine"],
    popular_activities: ["Eiffel Tower", "Louvre Museum", "Seine cruise", "French cuisine"],
    image_url: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34"
  },
  {
    id: "d12",
    name: "Dubai Modern Marvel",
    country: "UAE",
    city: "Dubai",
    description: "Futuristic city with luxury shopping and modern architecture",
    category: "urban",
    price_range: "luxury",
    best_season: ["November", "December", "January", "February", "March"],
    rating: 4.7,
    tags: ["urban", "luxury", "shopping", "adventure"],
    popular_activities: ["Burj Khalifa", "Desert safari", "Luxury shopping", "Indoor skiing"],
    image_url: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c"
  },
  {
    id: "d13",
    name: "Bali Island Paradise",
    country: "Indonesia",
    city: "Bali",
    description: "Tropical island with beaches, temples and wellness retreats",
    category: "beach",
    price_range: "moderate",
    best_season: ["April", "May", "June", "September", "October"],
    rating: 4.8,
    tags: ["beach", "spiritual", "nature", "wellness"],
    popular_activities: ["Temple visits", "Rice terraces", "Surfing", "Yoga retreats"],
    image_url: "https://images.unsplash.com/photo-1537996194471-e657df975ab4"
  },
  {
    id: "d14",
    name: "Singapore Urban Garden",
    country: "Singapore",
    city: "Singapore",
    description: "Modern city-state blending nature, culture and innovation",
    category: "urban",
    price_range: "luxury",
    best_season: ["February", "March", "April", "July", "August"],
    rating: 4.7,
    tags: ["urban", "food", "shopping", "family"],
    popular_activities: ["Gardens by the Bay", "Universal Studios", "Food courts", "Marina Bay"],
    image_url: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd"
  },
  {
    id: "d15",
    name: "Maldives Water Villas",
    country: "Maldives",
    city: "Male",
    description: "Luxury island resort destination with crystal clear waters",
    category: "beach",
    price_range: "premium",
    best_season: ["November", "December", "January", "February", "March", "April"],
    rating: 4.9,
    tags: ["beach", "luxury", "honeymoon", "diving"],
    popular_activities: ["Snorkeling", "Diving", "Water villas", "Spa treatments"],
    image_url: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8"
  }
];

type AuthChangeListener = (event: string, session: any) => void;
const authChangeListeners = new Set<AuthChangeListener>();

function notifyAuthChange(event: string, session: any) {
  authChangeListeners.forEach(listener => {
    try {
      listener(event, session);
    } catch (e) {
      console.error("Auth listener error:", e);
    }
  });
}

const auth = {
  async getSession() {
    const sessionStr = localStorage.getItem('mock_user_session');
    const session = sessionStr ? JSON.parse(sessionStr) : null;
    return { data: { session }, error: null };
  },
  async getUser() {
    const sessionStr = localStorage.getItem('mock_user_session');
    const session = sessionStr ? JSON.parse(sessionStr) : null;
    const user = session ? session.user : null;
    return { data: { user }, error: null };
  },
  onAuthStateChange(callback: AuthChangeListener) {
    authChangeListeners.add(callback);
    // Retrieve current session and trigger initially
    const sessionStr = localStorage.getItem('mock_user_session');
    const session = sessionStr ? JSON.parse(sessionStr) : null;
    setTimeout(() => {
      callback('INITIAL_SESSION', session);
    }, 0);
    return {
      data: {
        subscription: {
          unsubscribe() {
            authChangeListeners.delete(callback);
          }
        }
      }
    };
  },
  async signUp({ email, password, options }: any) {
    const userId = Math.random().toString(36).substring(2, 9) + '-' + Math.random().toString(36).substring(2, 9);
    const user = {
      id: userId,
      email,
      user_metadata: options?.data || {}
    };
    const session = {
      user,
      access_token: 'mock-access-token',
      expires_in: 3600
    };
    localStorage.setItem('mock_user_session', JSON.stringify(session));

    // Seed profile in profiles table
    const profilesStr = localStorage.getItem('mock_db_profiles');
    const profiles = profilesStr ? JSON.parse(profilesStr) : [];
    profiles.push({
      id: Math.random().toString(36).substring(2, 9),
      user_id: userId,
      full_name: options?.data?.full_name || email.split('@')[0],
      username: email.split('@')[0],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    localStorage.setItem('mock_db_profiles', JSON.stringify(profiles));

    notifyAuthChange('SIGNED_IN', session);
    return { data: { user, session }, error: null };
  },
  async signInWithPassword({ email, password }: any) {
    const profilesStr = localStorage.getItem('mock_db_profiles');
    const profiles = profilesStr ? JSON.parse(profilesStr) : [];
    let existingProfile = profiles.find((p: any) => p.username === email.split('@')[0]);

    let userId = existingProfile ? existingProfile.user_id : null;
    if (!userId) {
      userId = Math.random().toString(36).substring(2, 9) + '-' + Math.random().toString(36).substring(2, 9);
      profiles.push({
        id: Math.random().toString(36).substring(2, 9),
        user_id: userId,
        full_name: email.split('@')[0],
        username: email.split('@')[0],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
      localStorage.setItem('mock_db_profiles', JSON.stringify(profiles));
    }

    const user = {
      id: userId,
      email,
      user_metadata: { full_name: email.split('@')[0] }
    };
    const session = {
      user,
      access_token: 'mock-access-token',
      expires_in: 3600
    };
    localStorage.setItem('mock_user_session', JSON.stringify(session));
    notifyAuthChange('SIGNED_IN', session);
    return { data: { user, session }, error: null };
  },
  async signOut() {
    localStorage.removeItem('mock_user_session');
    notifyAuthChange('SIGNED_OUT', null);
    return { error: null };
  }
};

class MockQueryBuilder {
  private tableName: string;
  private filters: Array<(item: any) => boolean> = [];
  private limitCount: number | null = null;
  private orderByCol: string | null = null;
  private orderAscending: boolean = true;
  private selectCols: string | null = null;
  private isHead: boolean = false;
  private isSingle: boolean = false;
  private isMaybeSingle: boolean = false;

  constructor(tableName: string) {
    this.tableName = tableName;
  }

  private getItems(): any[] {
    if (this.tableName === 'destinations') {
      return [...mockDestinations];
    }
    const saved = localStorage.getItem(`mock_db_${this.tableName}`);
    return saved ? JSON.parse(saved) : [];
  }

  private saveItems(items: any[]) {
    localStorage.setItem(`mock_db_${this.tableName}`, JSON.stringify(items));
  }

  select(columns: string = "*", options?: { count?: string; head?: boolean }) {
    this.selectCols = columns;
    if (options?.head) {
      this.isHead = true;
    }
    return this;
  }

  eq(column: string, value: any) {
    this.filters.push((item) => {
      return item[column] === value;
    });
    return this;
  }

  order(column: string, options?: { ascending?: boolean }) {
    this.orderByCol = column;
    this.orderAscending = options?.ascending !== false;
    return this;
  }

  limit(count: number) {
    this.limitCount = count;
    return this;
  }

  single() {
    this.isSingle = true;
    return this;
  }

  maybeSingle() {
    this.isMaybeSingle = true;
    return this;
  }

  async then(resolve: any, reject: any) {
    try {
      let items = this.getItems();

      // Apply filters
      for (const filter of this.filters) {
        items = items.filter(filter);
      }

      // Apply sorting
      if (this.orderByCol) {
        items.sort((a, b) => {
          const valA = a[this.orderByCol!];
          const valB = b[this.orderByCol!];
          if (valA < valB) return this.orderAscending ? -1 : 1;
          if (valA > valB) return this.orderAscending ? 1 : -1;
          return 0;
        });
      }

      // Resolve joins if columns has nested select (like `destinations(...)` for saved_trips)
      if (this.tableName === 'saved_trips' && this.selectCols?.includes('destinations')) {
        items = items.map(item => {
          const dest = mockDestinations.find(d => d.id === item.destination_id);
          return {
            ...item,
            destinations: dest || null
          };
        });
      }

      const count = items.length;

      // Apply limit
      if (this.limitCount !== null) {
        items = items.slice(0, this.limitCount);
      }

      let result: any = items;
      if (this.isSingle) {
        result = items[0] || null;
      } else if (this.isMaybeSingle) {
        result = items[0] || null;
      }

      resolve({ data: result, error: null, count });
    } catch (e: any) {
      resolve({ data: null, error: e, count: 0 });
    }
  }

  async insert(data: any | any[]) {
    const items = this.getItems();
    const rows = Array.isArray(data) ? data : [data];
    const insertedRows = rows.map(row => {
      const newRow = {
        id: row.id || Math.random().toString(36).substring(2, 9),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ...row
      };
      items.push(newRow);
      return newRow;
    });
    this.saveItems(items);

    const nextBuilder = new MockQueryBuilder(this.tableName);
    nextBuilder.getItems = () => insertedRows;
    return nextBuilder;
  }

  async update(data: any) {
    let items = this.getItems();
    let affectedCount = 0;
    items = items.map(item => {
      let matches = true;
      for (const filter of this.filters) {
        if (!filter(item)) {
          matches = false;
          break;
        }
      }
      if (matches) {
        affectedCount++;
        return {
          ...item,
          ...data,
          updated_at: new Date().toISOString()
        };
      }
      return item;
    });
    this.saveItems(items);
    return { data: null, error: null, count: affectedCount };
  }

  async delete() {
    let items = this.getItems();
    let affectedCount = 0;
    const remainingItems = items.filter(item => {
      let matches = true;
      for (const filter of this.filters) {
        if (!filter(item)) {
          matches = false;
          break;
        }
      }
      if (matches) {
        affectedCount++;
        return false;
      }
      return true;
    });
    this.saveItems(remainingItems);
    return { data: null, error: null, count: affectedCount };
  }
}

export const supabase = {
  auth,
  from(tableName: string) {
    return new MockQueryBuilder(tableName);
  }
} as any;