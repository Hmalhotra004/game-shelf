import { getAsset } from "@/controllers/mobile/getAsset";
import { getAppVersion } from "@/controllers/mobile/getVersion";
import { manifest } from "@/controllers/mobile/manifest";
import { Router } from "express";

export default (baseUrl: string, app: Router) => {
  const router = Router();

  router.get("/updates/manifest", manifest);

  router.get("/updates/asset", getAsset);

  router.get("/getVersion", getAppVersion);

  app.use(baseUrl, router);
};
