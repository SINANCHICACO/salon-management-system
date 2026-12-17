
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { getMyBusinesses } from "../services/businessService";
import { getSettings } from "../services/settingsService";
import api from "../services/api";

const ActiveBusinessContext = createContext(null);

const STORAGE_KEY = "salon_active_business";
const OVERALL_MODE_KEY = "salon_overall_mode";

export const OVERALL_BUSINESS_ID = "overall";

// ==========================================
// RESOLVE BACKEND IMAGE URL
// ==========================================

const resolveImageUrl = (imagePath) => {
  if (!imagePath || typeof imagePath !== "string") {
    return "";
  }

  if (/^https?:\/\//i.test(imagePath)) {
    return imagePath;
  }

  const apiBaseUrl =
    api.defaults.baseURL ||
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api";

  const serverOrigin = apiBaseUrl
    .replace(/\/api\/?$/, "")
    .replace(/\/$/, "");

  const normalizedPath = imagePath.startsWith("/")
    ? imagePath
    : `/${imagePath}`;

  return `${serverOrigin}${normalizedPath}`;
};

// ==========================================
// EXTRACT OWNER BUSINESS LOGO
// ==========================================

const extractBusinessLogo = (response) => {
  const logoPath = response?.settings?.business?.logo;

  return resolveImageUrl(logoPath);
};

// ==========================================
// OWNER ACTIVE BUSINESS PROVIDER
// ==========================================

export function ActiveBusinessProvider({ children }) {
  const [businesses, setBusinesses] = useState([]);
  const [activeBusiness, setActiveBusinessState] = useState(null);
  const [businessLogos, setBusinessLogos] = useState({});
  const [isOverall, setIsOverall] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // LOAD BUSINESSES AND THEIR LOGOS
  // ==========================================

  const refreshBusinesses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyBusinesses();
      const allBusinesses = response.businesses || [];

      setBusinesses(allBusinesses);

      const approvedBusinesses = allBusinesses.filter(
        (business) => business.status === "active"
      );

      const savedOverallMode =
        localStorage.getItem(OVERALL_MODE_KEY) === "true";

      const savedBusinessId =
        localStorage.getItem(STORAGE_KEY);

      if (savedOverallMode && approvedBusinesses.length > 0) {
        setIsOverall(true);
        setActiveBusinessState(null);
      } else {
        const savedBusiness = approvedBusinesses.find(
          (business) => business._id === savedBusinessId
        );

        const selectedBusiness =
          savedBusiness || approvedBusinesses[0] || null;

        setIsOverall(false);
        setActiveBusinessState(selectedBusiness);

        if (selectedBusiness) {
          localStorage.setItem(
            STORAGE_KEY,
            selectedBusiness._id
          );
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }

        localStorage.removeItem(OVERALL_MODE_KEY);
      }

      // ==========================================
      // LOAD EACH BUSINESS'S SAVED PROFILE LOGO
      // ==========================================

      const logoResults = await Promise.allSettled(
        approvedBusinesses.map(async (business) => {
          const settingsResponse = await getSettings(
            business._id
          );

          const logo = extractBusinessLogo(settingsResponse);

          return {
            businessId: business._id,
            logo,
          };
        })
      );

      const nextLogos = {};

      logoResults.forEach((result) => {
        if (result.status === "fulfilled") {
          const { businessId, logo } = result.value;

          if (logo) {
            nextLogos[businessId] = logo;
          }
        } else {
          console.error(
            "Unable to load business logo:",
            result.reason
          );
        }
      });

      setBusinessLogos(nextLogos);
    } catch (err) {
      console.error("Refresh businesses error:", err);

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

  // ==========================================
  // CHANGE ACTIVE BUSINESS OR OVERALL MODE
  // ==========================================

  const setActiveBusiness = useCallback(
    (businessId) => {
      if (businessId === OVERALL_BUSINESS_ID) {
        setActiveBusinessState(null);
        setIsOverall(true);

        localStorage.removeItem(STORAGE_KEY);
        localStorage.setItem(OVERALL_MODE_KEY, "true");

        return;
      }

      const selectedBusiness = businesses.find(
        (business) =>
          business._id === businessId &&
          business.status === "active"
      );

      if (!selectedBusiness) return;

      setActiveBusinessState(selectedBusiness);
      setIsOverall(false);

      localStorage.setItem(
        STORAGE_KEY,
        selectedBusiness._id
      );

      localStorage.removeItem(OVERALL_MODE_KEY);
    },
    [businesses]
  );

  // ==========================================
  // CONTEXT VALUE
  // ==========================================

  const approvedBusinesses = businesses.filter(
    (business) => business.status === "active"
  );

  const pendingBusinesses = businesses.filter(
    (business) => business.status === "pending"
  );

  const rejectedBusinesses = businesses.filter(
    (business) => business.status === "rejected"
  );

  const value = {
    businesses,
    approvedBusinesses,
    pendingBusinesses,
    rejectedBusinesses,

    activeBusiness,
    businessLogos,
    isOverall,

    selectedBusinessId: isOverall
      ? OVERALL_BUSINESS_ID
      : activeBusiness?._id || null,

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

// ==========================================
// CUSTOM HOOK
// ==========================================

export function useActiveBusiness() {
  const context = useContext(ActiveBusinessContext);

  if (!context) {
    throw new Error(
      "useActiveBusiness must be used inside ActiveBusinessProvider"
    );
  }

  return context;
}

// ==========================================
// EMPLOYEE-ONLY BUSINESS CONTEXT
// ==========================================

export function EmployeeActiveBusinessProvider({ children }) {
  const [activeBusiness, setActiveBusinessState] = useState(null);
  const [businessLogos, setBusinessLogos] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // LOAD ASSIGNED BUSINESS
  // ==========================================

  const refreshBusinesses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      // Backend determines the employee's assigned business.
      const response = await api.get("/employee-dashboard");

      const business = response.data?.business;

      if (!business?.id) {
        throw new Error(
          "Assigned business information not found."
        );
      }

      // Resolve the actual salon logo URL.
      const logo = resolveImageUrl(business.logo);

      const normalizedBusiness = {
        _id: business.id,
        name: business.name || "",
        businessType: business.businessType || "",
        city: business.city || "",
        state: business.state || "",
        logo,
      };

      setActiveBusinessState(normalizedBusiness);

      // Make logo available to Sidebar and other components.
      setBusinessLogos(
        logo
          ? {
              [business.id]: logo,
            }
          : {}
      );
    } catch (err) {
      console.error(
        "Employee business loading error:",
        err
      );

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load assigned business."
      );

      setActiveBusinessState(null);
      setBusinessLogos({});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshBusinesses();
  }, [refreshBusinesses]);

  // ==========================================
  // EMPLOYEE CONTEXT VALUE
  // ==========================================

  const value = {
    businesses: activeBusiness ? [activeBusiness] : [],

    approvedBusinesses: activeBusiness
      ? [activeBusiness]
      : [],

    pendingBusinesses: [],
    rejectedBusinesses: [],

    activeBusiness,

    businessLogos,

    isOverall: false,

    selectedBusinessId: activeBusiness?._id || null,

    // Employees cannot change their assigned business.
    setActiveBusiness: () => {},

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