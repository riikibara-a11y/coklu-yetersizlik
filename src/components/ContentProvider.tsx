"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  defaultSiteContent,
  syncLiveGameData,
  type SiteContent,
} from "@/data/site-content";
import {
  fetchRemoteSiteContent,
  readCachedContent,
  saveRemoteSiteContent,
  writeCachedContent,
  type CmsRemoteStatus,
} from "@/lib/cms";

type ContentContextValue = {
  content: SiteContent;
  remoteStatus: CmsRemoteStatus;
  lastUpdatedAt: number | null;
  saveContent: (
    next: SiteContent,
    adminPassword: string,
  ) => Promise<{ ok: boolean; status: CmsRemoteStatus; message: string; updatedAt: number }>;
  applyLocalPreview: (next: SiteContent) => void;
  refreshRemote: () => Promise<void>;
};

const ContentContext = createContext<ContentContextValue>({
  content: defaultSiteContent,
  remoteStatus: "checking",
  lastUpdatedAt: null,
  saveContent: async () => ({ ok: false, status: "offline", message: "", updatedAt: Date.now() }),
  applyLocalPreview: () => {},
  refreshRemote: async () => {},
});

export function ContentProvider({ children }: { children: React.ReactNode }) {
  const [content, setContent] = useState<SiteContent>(defaultSiteContent);
  const [remoteStatus, setRemoteStatus] = useState<CmsRemoteStatus>("checking");
  const [lastUpdatedAt, setLastUpdatedAt] = useState<number | null>(null);

  const applyContent = useCallback((next: SiteContent) => {
    syncLiveGameData(next);
    setContent(next);
  }, []);

  const refreshRemote = useCallback(async () => {
    const res = await fetchRemoteSiteContent();
    setRemoteStatus(res.status);
    if (res.updatedAt) setLastUpdatedAt(res.updatedAt);
    if (res.content) {
      writeCachedContent(res.content);
      applyContent(res.content);
    }
  }, [applyContent]);

  useEffect(() => {
    const cached = readCachedContent();
    if (cached) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- ilk istemci yüklemesinde önbellekten hızlı okuma
      applyContent(cached);
    }
    void refreshRemote();
  }, [applyContent, refreshRemote]);

  const saveContent = useCallback(
    async (next: SiteContent, adminPassword: string) => {
      applyContent(next);
      const res = await saveRemoteSiteContent(next, adminPassword);
      setRemoteStatus(res.status);
      setLastUpdatedAt(res.updatedAt);
      return res;
    },
    [applyContent],
  );

  const applyLocalPreview = useCallback(
    (next: SiteContent) => {
      writeCachedContent(next);
      applyContent(next);
    },
    [applyContent],
  );

  return (
    <ContentContext.Provider
      value={{
        content,
        remoteStatus,
        lastUpdatedAt,
        saveContent,
        applyLocalPreview,
        refreshRemote,
      }}
    >
      {children}
    </ContentContext.Provider>
  );
}

export function useSiteContent() {
  return useContext(ContentContext);
}
