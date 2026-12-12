
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { getMyBusinesses } from "../services/businessService";

const ActiveBusinessContext = createContext(null);

const STORAGE_KEY = "salon_active_business";

export function ActiveBusinessProvider({ children }) {
  const [businesses, setBusinesses] = useState([]);
  const [activeBusiness, setActiveBusinessState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshBusinesses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyBusinesses();
      const allBusinesses = response.businesses || [];

      setBusinesses(allBusinesses);

      // Only approved businesses can be selected.
      const approvedBusinesses = allBusinesses.filter(
        (business) => business.status === "active"
      );

      const savedBusinessId = localStorage.getItem(STORAGE_KEY);

      const savedBusiness = approvedBusinesses.find(
        (business) => business._id === savedBusinessId
      );

      const selectedBusiness =
        savedBusiness || approvedBusinesses[0] || null;

      setActiveBusinessState(selectedBusiness);

      if (selectedBusiness) {
        localStorage.setItem(STORAGE_KEY, selectedBusiness._id);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your businesses."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshBusinesses();
  }, [refreshBusinesses]);

  const setActiveBusiness = (businessId) => {
    const selectedBusiness = businesses.find(
      (business) =>
        business._id === businessId &&
        business.status === "active"
    );

    if (!selectedBusiness) return;

    setActiveBusinessState(selectedBusiness);

    localStorage.setItem(
      STORAGE_KEY,
      selectedBusiness._id
    );
  };

  const value = {
    businesses,
    approvedBusinesses: businesses.filter(
      (business) => business.status === "active"
    ),
    activeBusiness,
    setActiveBusiness,
    refreshBusinesses,
    loading,
    error,
  };

  return (
    <ActiveBusinessContext.Provider value={value}>
      {children}
    </ActiveBusinessContext.Provider>
  );
}

export function useActiveBusiness() {
  const context = useContext(ActiveBusinessContext);

  if (!context) {
    throw new Error(
      "useActiveBusiness must be used inside ActiveBusinessProvider"
    );
  }

  return context;
}
