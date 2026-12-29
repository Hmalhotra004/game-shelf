import { generatePresignedGetUrl } from "@/lib/s3/s3Uploader";
import { Request, Response } from "express";

export const getAsset = async (req: Request, res: Response) => {
  const key = req.query.key as string;

  if (!key) return res.status(400).json({ message: "missing key" });

  res.redirect(302, await generatePresignedGetUrl(key));
};
