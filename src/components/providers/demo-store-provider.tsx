"use client";

import * as React from "react";
import {
  DEMO_BUSINESSES,
  DEMO_CATEGORIES,
  DEMO_COUNTRIES,
  DEMO_JOBS,
  DEMO_USERS,
  INITIAL_NDAS,
  INITIAL_OFFERS,
  type DemoBusiness,
  type DemoCategory,
  type DemoCountry,
  type DemoJob,
  type DemoJobApplication,
  type DemoNdaRequest,
  type DemoOffer,
  type DemoRole,
  type DemoUser,
} from "@/lib/demo-data";

export interface DemoNotification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  actionUrl?: string;
  read: boolean;
  createdAt: string;
}

export interface DemoAuditEntry {
  id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  targetType: string;
  createdAt: string;
}

interface DemoStoreState {
  currentUser: DemoUser | null;
  users: DemoUser[];
  countries: DemoCountry[];
  categories: DemoCategory[];
  businesses: DemoBusiness[];
  jobs: DemoJob[];
  ndas: DemoNdaRequest[];
  offers: DemoOffer[];
  applications: DemoJobApplication[];
  shortlistIds: string[];
  notifications: DemoNotification[];
  auditLogs: DemoAuditEntry[];
}

const DEFAULT_STATE: DemoStoreState = {
  currentUser: null,
  users: DEMO_USERS,
  countries: DEMO_COUNTRIES,
  categories: DEMO_CATEGORIES,
  businesses: DEMO_BUSINESSES,
  jobs: DEMO_JOBS,
  ndas: INITIAL_NDAS,
  offers: INITIAL_OFFERS,
  applications: [],
  shortlistIds: ["lst-zuripay", "lst-paynest"],
  notifications: [
    {
      id: "notif-1",
      userId: "user-buyer-1",
      type: "NDA",
      title: "NDA pending seller review: Zuri Pay",
      message: "Your confidentiality request for Zuri Pay is awaiting seller approval.",
      actionUrl: "/dashboard/buyer/ndas",
      read: false,
      createdAt: "2026-12-06",
    },
  ],
  auditLogs: [
    {
      id: "audit-1",
      actorEmail: "admin@charterly.africa",
      actorRole: "ADMIN",
      action: "PLATFORM_DEMO_INITIALIZED",
      targetType: "System",
      createdAt: "2026-12-01",
    },
  ],
};

interface DemoStoreContextValue extends DemoStoreState {
  loginDemo: (email: string) => DemoUser | null;
  registerDemo: (input: { fullName: string; email: string; role: DemoRole; companyName: string }) => DemoUser;
  logout: () => void;
  toggleShortlist: (listingId: string) => boolean;
  requestNda: (input: Omit<DemoNdaRequest, "id" | "status" | "createdAt">) => DemoNdaRequest;
  reviewNda: (ndaId: string, decision: "APPROVE" | "REJECT" | "REVOKE", notes?: string) => void;
  executeNda: (ndaId: string, signerFullName: string) => void;
  submitOffer: (input: Omit<DemoOffer, "id" | "status" | "messages" | "createdAt">) => DemoOffer;
  respondOffer: (offerId: string, newStatus: DemoOffer["status"], notes: string, counterAmountUsd?: number) => void;
  sendOfferMessage: (offerId: string, body: string) => void;
  createBusiness: (biz: DemoBusiness) => void;
  verifyBusiness: (businessId: string, decision: DemoBusiness["verificationStatus"], summary: string) => void;
  toggleFeatured: (businessId: string) => void;
  toggleListingPause: (businessId: string) => void;
  createJob: (job: DemoJob) => void;
  toggleJobStatus: (jobId: string) => void;
  applyJob: (app: Omit<DemoJobApplication, "id" | "status" | "createdAt">) => void;
  updateApplicationStatus: (appId: string, status: DemoJobApplication["status"]) => void;
  addCountry: (c: DemoCountry) => void;
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;
}

const DemoStoreContext = React.createContext<DemoStoreContextValue | null>(null);
const STORAGE_KEY = "charterly-demo-store-v1";

export function DemoStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<DemoStoreState>(DEFAULT_STATE);

  React.useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<DemoStoreState>;
          setState({ ...DEFAULT_STATE, ...parsed });
        }
      } catch {
        // Ignore storage errors
      }
    });
  }, []);

  const updateState = React.useCallback((updater: (prev: DemoStoreState) => DemoStoreState) => {
    setState((prev) => {
      const next = updater(prev);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  }, []);

  const loginDemo = React.useCallback(
    (email: string): DemoUser | null => {
      const found = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase()) ?? state.users[0];
      if (!found) return null;
      updateState((prev) => ({ ...prev, currentUser: found }));
      return found;
    },
    [state.users, updateState]
  );

  const registerDemo = React.useCallback(
    (input: { fullName: string; email: string; role: DemoRole; companyName: string }): DemoUser => {
      const newUser: DemoUser = {
        id: `user-${Date.now()}`,
        email: input.email.toLowerCase(),
        fullName: input.fullName,
        role: input.role,
        companyName: input.companyName,
        status: "ACTIVE",
        kycStatus: "VERIFIED",
        createdAt: new Date().toISOString().slice(0, 10),
      };
      updateState((prev) => ({
        ...prev,
        users: [newUser, ...prev.users],
        currentUser: newUser,
      }));
      return newUser;
    },
    [updateState]
  );

  const logout = React.useCallback(() => {
    updateState((prev) => ({ ...prev, currentUser: null }));
  }, [updateState]);

  const toggleShortlist = React.useCallback(
    (listingId: string) => {
      let added = false;
      updateState((prev) => {
        const exists = prev.shortlistIds.includes(listingId);
        added = !exists;
        return {
          ...prev,
          shortlistIds: exists
            ? prev.shortlistIds.filter((id) => id !== listingId)
            : [listingId, ...prev.shortlistIds],
        };
      });
      return added;
    },
    [updateState]
  );

  const requestNda = React.useCallback(
    (input: Omit<DemoNdaRequest, "id" | "status" | "createdAt">): DemoNdaRequest => {
      const nda: DemoNdaRequest = {
        ...input,
        id: `nda-${Date.now()}`,
        status: "PENDING_SELLER_REVIEW",
        createdAt: new Date().toISOString().slice(0, 10),
      };
      updateState((prev) => ({
        ...prev,
        ndas: [nda, ...prev.ndas.filter((n) => !(n.listingId === input.listingId && n.buyerId === input.buyerId))],
        auditLogs: [
          {
            id: `audit-${Date.now()}`,
            actorEmail: input.buyerEmail,
            actorRole: "BUYER",
            action: "NDA_REQUEST_SUBMITTED",
            targetType: "NdaRequest",
            createdAt: new Date().toISOString().slice(0, 10),
          },
          ...prev.auditLogs,
        ],
      }));
      return nda;
    },
    [updateState]
  );

  const reviewNda = React.useCallback(
    (ndaId: string, decision: "APPROVE" | "REJECT" | "REVOKE", notes?: string) => {
      updateState((prev) => ({
        ...prev,
        ndas: prev.ndas.map((n) =>
          n.id === ndaId
            ? {
                ...n,
                status:
                  decision === "APPROVE"
                    ? "APPROVED_AWAITING_SIGNATURE"
                    : decision === "REJECT"
                      ? "REJECTED"
                      : "REVOKED",
                sellerNotes: notes ?? n.sellerNotes,
              }
            : n
        ),
      }));
    },
    [updateState]
  );

  const executeNda = React.useCallback(
    (ndaId: string, signerFullName: string) => {
      updateState((prev) => ({
        ...prev,
        ndas: prev.ndas.map((n) =>
          n.id === ndaId
            ? {
                ...n,
                status: "SIGNED_ACTIVE",
                signedBy: signerFullName,
                signedAt: new Date().toISOString().slice(0, 10),
              }
            : n
        ),
      }));
    },
    [updateState]
  );

  const submitOffer = React.useCallback(
    (input: Omit<DemoOffer, "id" | "status" | "messages" | "createdAt">): DemoOffer => {
      const offer: DemoOffer = {
        ...input,
        id: `offer-${Date.now()}`,
        status: "SUBMITTED",
        messages: [
          {
            id: `msg-${Date.now()}`,
            senderName: input.buyerName,
            senderRole: "BUYER",
            body: input.messageToSeller,
            createdAt: new Date().toISOString().slice(0, 10),
          },
        ],
        createdAt: new Date().toISOString().slice(0, 10),
      };
      updateState((prev) => ({ ...prev, offers: [offer, ...prev.offers] }));
      return offer;
    },
    [updateState]
  );

  const respondOffer = React.useCallback(
    (offerId: string, newStatus: DemoOffer["status"], notes: string, counterAmountUsd?: number) => {
      updateState((prev) => ({
        ...prev,
        offers: prev.offers.map((o) =>
          o.id === offerId
            ? {
                ...o,
                status: newStatus,
                offerAmountUsd: counterAmountUsd ?? o.offerAmountUsd,
                sellerNotes: notes,
                messages: [
                  ...o.messages,
                  {
                    id: `msg-${Date.now()}`,
                    senderName: prev.currentUser?.fullName ?? "Counterparty",
                    senderRole: prev.currentUser?.role ?? "SELLER",
                    body: notes,
                    createdAt: new Date().toISOString().slice(0, 10),
                  },
                ],
              }
            : o
        ),
      }));
    },
    [updateState]
  );

  const sendOfferMessage = React.useCallback(
    (offerId: string, body: string) => {
      updateState((prev) => ({
        ...prev,
        offers: prev.offers.map((o) =>
          o.id === offerId
            ? {
                ...o,
                messages: [
                  ...o.messages,
                  {
                    id: `msg-${Date.now()}`,
                    senderName: prev.currentUser?.fullName ?? "Participant",
                    senderRole: prev.currentUser?.role ?? "BUYER",
                    body,
                    createdAt: new Date().toISOString().slice(0, 10),
                  },
                ],
              }
            : o
        ),
      }));
    },
    [updateState]
  );

  const createBusiness = React.useCallback(
    (biz: DemoBusiness) => {
      updateState((prev) => ({ ...prev, businesses: [biz, ...prev.businesses] }));
    },
    [updateState]
  );

  const verifyBusiness = React.useCallback(
    (businessId: string, decision: DemoBusiness["verificationStatus"], summary: string) => {
      updateState((prev) => ({
        ...prev,
        businesses: prev.businesses.map((b) =>
          b.id === businessId
            ? {
                ...b,
                verificationStatus: decision,
                verificationSummary: summary,
                verificationTier: decision === "VERIFIED" ? "ADMIN_REVIEWED" : b.verificationTier,
              }
            : b
        ),
      }));
    },
    [updateState]
  );

  const toggleFeatured = React.useCallback(
    (businessId: string) => {
      updateState((prev) => ({
        ...prev,
        businesses: prev.businesses.map((b) =>
          b.id === businessId ? { ...b, featured: !b.featured } : b
        ),
      }));
    },
    [updateState]
  );

  const toggleListingPause = React.useCallback(
    (businessId: string) => {
      updateState((prev) => ({
        ...prev,
        businesses: prev.businesses.map((b) =>
          b.id === businessId
            ? { ...b, listingStatus: b.listingStatus === "ACTIVE" ? "PAUSED" : "ACTIVE" }
            : b
        ),
      }));
    },
    [updateState]
  );

  const createJob = React.useCallback(
    (job: DemoJob) => {
      updateState((prev) => ({ ...prev, jobs: [job, ...prev.jobs] }));
    },
    [updateState]
  );

  const toggleJobStatus = React.useCallback(
    (jobId: string) => {
      updateState((prev) => ({
        ...prev,
        jobs: prev.jobs.map((j) =>
          j.id === jobId ? { ...j, status: j.status === "OPEN" ? "CLOSED" : "OPEN" } : j
        ),
      }));
    },
    [updateState]
  );

  const applyJob = React.useCallback(
    (app: Omit<DemoJobApplication, "id" | "status" | "createdAt">) => {
      const created: DemoJobApplication = {
        ...app,
        id: `app-${Date.now()}`,
        status: "SUBMITTED",
        createdAt: new Date().toISOString().slice(0, 10),
      };
      updateState((prev) => ({ ...prev, applications: [created, ...prev.applications] }));
    },
    [updateState]
  );

  const updateApplicationStatus = React.useCallback(
    (appId: string, status: DemoJobApplication["status"]) => {
      updateState((prev) => ({
        ...prev,
        applications: prev.applications.map((a) => (a.id === appId ? { ...a, status } : a)),
      }));
    },
    [updateState]
  );

  const addCountry = React.useCallback(
    (c: DemoCountry) => {
      updateState((prev) => ({ ...prev, countries: [...prev.countries, c] }));
    },
    [updateState]
  );

  const markAllNotificationsRead = React.useCallback(() => {
    updateState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, [updateState]);

  const resetDemoData = React.useCallback(() => {
    setState(DEFAULT_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return (
    <DemoStoreContext.Provider
      value={{
        ...state,
        loginDemo,
        registerDemo,
        logout,
        toggleShortlist,
        requestNda,
        reviewNda,
        executeNda,
        submitOffer,
        respondOffer,
        sendOfferMessage,
        createBusiness,
        verifyBusiness,
        toggleFeatured,
        toggleListingPause,
        createJob,
        toggleJobStatus,
        applyJob,
        updateApplicationStatus,
        addCountry,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </DemoStoreContext.Provider>
  );
}

export function useDemoStore() {
  const ctx = React.useContext(DemoStoreContext);
  if (!ctx) throw new Error("useDemoStore must be used inside DemoStoreProvider");
  return ctx;
}
