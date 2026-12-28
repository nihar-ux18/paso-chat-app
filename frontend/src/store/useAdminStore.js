import { create } from "zustand";
import { axiosInstance } from "../lib/axios";

let analysisEpoch = 0;
const reportAnalysisTokens = new Map();

const getNextReportToken = (reportId) => {
  const next = (reportAnalysisTokens.get(reportId) || 0) + 1;
  reportAnalysisTokens.set(reportId, next);
  return next;
};

const getAnalysisErrorMessage = (error) => {
  const status = error.response?.status;
  const serverMessage = error.response?.data?.message;

  switch (status) {
    case 429:
      return (
        serverMessage ||
        "Too many analysis requests. Please wait a moment and try again."
      );
    case 502:
      return "AI moderation service is currently unavailable. Please try again later.";
    case 401:
    case 403:
      return "You are not authorized to analyze reports.";
    case 404:
      return "This report could not be found.";
    case 400:
      return serverMessage || "Invalid report ID.";
    default:
      return serverMessage || "Failed to analyze report. Please try again.";
  }
};

const omitKey = (record, key) => {
  if (!(key in record)) return record;
  const next = { ...record };
  delete next[key];
  return next;
};

export const useAdminStore = create((set, get) => ({
  users: [],
  reports: [],
  reportAnalyses: {},
  analysisLoading: {},
  analysisErrors: {},
  dashboardStats: null,
  loading: false,
  error: null,

  getDashboardStats: async () => {
    try {
      set({ loading: true, error: null });

      const res = await axiosInstance.get("/admin/dashboard");

      set({ dashboardStats: res.data, loading: false });
    } catch (error) {
      set({
        error: error.response?.data?.message || "Error fetching stats",
        loading: false,
      });
    }
  },

  getUsers: async (page = 1, search = "", role = "") => {
    try {
      set({ loading: true, error: null });

      const res = await axiosInstance.get(
        `/admin/users?page=${page}&search=${search}&role=${role}`
      );

      set({ users: res.data.users, loading: false });
    } catch (error) {
      set({
        error: error.response?.data?.message || "Error fetching users",
        loading: false,
      });
    }
  },

  toggleBanUser: async (userId) => {
    try {
      await axiosInstance.patch(`/admin/users/${userId}/ban`);

      // optional: refresh users
      get().getUsers();
    } catch (error) {
      console.error("Ban user error:", error);
    }
  },

  deleteUser: async (userId) => {
    try {
      await axiosInstance.delete(`/admin/users/${userId}`);

      set((state) => ({
        users: state.users.filter((u) => u._id !== userId),
      }));
    } catch (error) {
      console.error("Delete user error:", error);
    }
  },

  getReports: async (status = "") => {
    try {
      set({ loading: true, error: null });

      const url = status
        ? `/reports?status=${status}`
        : "/reports";

      const res = await axiosInstance.get(url);

      set({ reports: res.data, loading: false });
    } catch (error) {
      set({
        error: error.response?.data?.message || "Error fetching reports",
        loading: false,
      });
    }
  },

  clearReportAnalysis: (reportId) => {
    getNextReportToken(reportId);
    set((state) => ({
      reportAnalyses: omitKey(state.reportAnalyses, reportId),
      analysisLoading: omitKey(state.analysisLoading, reportId),
      analysisErrors: omitKey(state.analysisErrors, reportId),
    }));
  },

  clearAllReportAnalyses: () => {
    analysisEpoch += 1;
    reportAnalysisTokens.clear();
    set({
      reportAnalyses: {},
      analysisLoading: {},
      analysisErrors: {},
    });
  },

  analyzeReport: async (reportId) => {
    if (get().analysisLoading[reportId]) {
      return;
    }

    const requestEpoch = analysisEpoch;
    const requestToken = getNextReportToken(reportId);
    const isStale = () =>
      requestEpoch !== analysisEpoch ||
      reportAnalysisTokens.get(reportId) !== requestToken;

    set((state) => ({
      reportAnalyses: omitKey(state.reportAnalyses, reportId),
      analysisErrors: omitKey(state.analysisErrors, reportId),
      analysisLoading: {
        ...state.analysisLoading,
        [reportId]: true,
      },
    }));

    try {
      const res = await axiosInstance.post(`/reports/${reportId}/analyze`);

      if (isStale()) {
        return;
      }

      set((state) => ({
        reportAnalyses: {
          ...state.reportAnalyses,
          [reportId]: res.data,
        },
        analysisLoading: {
          ...state.analysisLoading,
          [reportId]: false,
        },
      }));
    } catch (error) {
      if (isStale()) {
        return;
      }

      set((state) => ({
        analysisErrors: {
          ...state.analysisErrors,
          [reportId]: {
            status: error.response?.status ?? null,
            message: getAnalysisErrorMessage(error),
          },
        },
        analysisLoading: {
          ...state.analysisLoading,
          [reportId]: false,
        },
      }));
    }
  },

  updateReportStatus: async (reportId, status) => {
    try {
      await axiosInstance.patch(`/reports/${reportId}/status`, { status });

      get().clearReportAnalysis(reportId);
      get().getReports();
    } catch (error) {
      console.error("Update report error:", error);
    }
  },

  deleteReportedMessage: async (reportId) => {
    try {
      await axiosInstance.patch(
        `/reports/${reportId}/delete-message`
      );

      get().clearAllReportAnalyses();
      get().getReports();
    } catch (error) {
      console.error("Delete message error:", error);
    }
  },

  banUserFromReport: async (reportId) => {
    try {
      await axiosInstance.patch(`/reports/${reportId}/ban-user`);

      get().clearAllReportAnalyses();
      get().getReports();
    } catch (error) {
      console.error("Ban from report error:", error);
    }
  },

  deleteReport: async (reportId) => {
    try {
      await axiosInstance.delete(`/reports/${reportId}`);

      get().clearReportAnalysis(reportId);
      set((state) => ({
        reports: state.reports.filter((r) => r._id !== reportId),
      }));
    } catch (error) {
      console.error("Delete report error:", error);
    }
  },
}));
