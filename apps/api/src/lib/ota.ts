import { PROD_URL } from "@/constants";
import { Request, Response } from "express";
import FormData from "form-data";

export type OtaAsset = {
  key: string;
  hash: string;
  s3Key: string;
  contentType: string;
  fileExtension: string;
};

export function assetUrl(req: Request, s3Key: string) {
  return `${PROD_URL}/api/mobile/updates/asset?key=${encodeURIComponent(s3Key)}`;
}

export function sendMultipart(
  res: Response,
  part: { name: "manifest" | "directive"; body: object },
  protocolVersion: number,
) {
  const form = new FormData();
  form.append(part.name, JSON.stringify(part.body), {
    contentType: "application/json",
  });

  res.statusCode = 200;
  res.setHeader("expo-protocol-version", String(protocolVersion));
  res.setHeader("expo-sfv-version", "0");
  res.setHeader("cache-control", "private, max-age=0");
  res.setHeader(
    "content-type",
    `multipart/mixed; boundary=${form.getBoundary()}`,
  );
  form.pipe(res);
}
