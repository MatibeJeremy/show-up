import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

export type Profile = { name: string; age: number; location: string };

const KEY = "showup.profile";

const ProfileContext = createContext({
  profile: null as Profile | null,
  loading: true,
  saveProfile: async (_: Profile) => {},
});

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && setProfile(JSON.parse(raw)))
      .catch(console.warn)
      .finally(() => setLoading(false));
  }, []);

  const saveProfile = async (p: Profile) => {
    await AsyncStorage.setItem(KEY, JSON.stringify(p));
    setProfile(p);
  };

  return (
    <ProfileContext.Provider value={{ profile, loading, saveProfile }}>
      {children}
    </ProfileContext.Provider>
  );
}

export const useProfile = () => useContext(ProfileContext);
