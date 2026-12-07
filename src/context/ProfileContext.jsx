import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getProfile } from "../services/publicService";

const ProfileContext = createContext({
  profile: null, members: [], loading: true, refresh: () => {},
});

export function ProfileProvider({ children }) {
  const [state, setState] = useState({ profile: null, members: [], loading: true });

  const load = useCallback(() => {
    return getProfile()
      .then((res) => {
        setState({ profile: res.profile, members: res.members, loading: false });
        if (res.profile?.name) document.title = res.profile.name;
      })
      .catch(() => setState({ profile: null, members: [], loading: false }));
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <ProfileContext.Provider value={{ ...state, refresh: load }}>
      {children}
    </ProfileContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useProfile = () => useContext(ProfileContext);