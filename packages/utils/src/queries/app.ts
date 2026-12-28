import { ReleaseInfo } from "@repo/schemas/types/index";
import { REPO } from "@repo/utils/constants";
import { queryOptions } from "@tanstack/react-query";
import axios, { AxiosInstance } from "axios";

export const AppQueryKeys = {
  all: ["App"] as const,

  getMobileVersion: () => [...AppQueryKeys.all, "getMobileVersion"],

  getGithubRelease: () => [...AppQueryKeys.all, "getGithubRelease"],

  getGithubReleaseByVersion: (version?: string) => [
    ...AppQueryKeys.all,
    "getGithubReleaseByVersion",
    version,
  ],
};

export const getMobileVersionQueryOptions = (api: AxiosInstance) =>
  queryOptions({
    queryKey: AppQueryKeys.getMobileVersion(),
    queryFn: async () => {
      const response = await api.get<{
        LATEST_VERSION: string;
        MIN_VERSION: string;
      }>(`/mobile/getVersion`);

      return response.data;
    },
  });

export const getReleaseByVersionQueryOptions = (
  version: string | undefined,
  enabled: boolean,
) =>
  queryOptions({
    queryKey: AppQueryKeys.getGithubReleaseByVersion(version),
    queryFn: async (): Promise<ReleaseInfo | null> => {
      const clean = String(version).replace(/^v/i, "");
      const base = `https://api.github.com/repos/${REPO}/releases/tags`;
      const opts = { validateStatus: (s: number) => s === 200 || s === 404 };

      // Tags are usually "v0.6.0"; fall back to "0.6.0"
      let res = await axios.get(`${base}/v${clean}`, opts);
      if (res.status === 404) res = await axios.get(`${base}/${clean}`, opts);
      if (res.status === 404) return null;

      const rel = res.data;
      if (rel.draft) return null;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const apk = rel.assets?.find((a: any) => a.name.endsWith(".apk"));
      if (!apk) return null;

      return {
        version: String(rel.tag_name).replace(/^v/i, ""),
        notes: rel.body ?? "",
        apkUrl: apk.browser_download_url,
        pageUrl: rel.html_url,
      };
    },
    enabled: enabled && !!version,
    staleTime: 1000 * 60 * 5,
  });

export const getLatestReleaseQueryOptions = (enabled: boolean) =>
  queryOptions({
    queryKey: AppQueryKeys.getGithubRelease(),
    queryFn: async (): Promise<ReleaseInfo | null> => {
      const response = await axios.get(
        `https://api.github.com/repos/${REPO}/releases?per_page=10`,
      );

      if (response.status !== 200) throw new Error(`GitHub ${response.status}`);

      const releases = await response.data;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rel = releases.find((r: any) => !r.draft); // newest first
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const apk = rel?.assets?.find((a: any) => a.name.endsWith(".apk"));
      if (!rel || !apk) return null;

      return {
        version: String(rel.tag_name).replace(/^v/, ""),
        notes: rel.body ?? "",
        apkUrl: apk.browser_download_url,
        pageUrl: rel.html_url,
      };
    },
    enabled,
    staleTime: 1000 * 60 * 5,
  });
