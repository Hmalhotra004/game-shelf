// import path from "node:path";
// import nodemailer from "nodemailer";

// const transporter = nodemailer.createTransport({
//   host: process.env.SMTP_HOST,
//   port: Number(process.env.SMTP_PORT),
//   secure: false,
//   auth: {
//     user: process.env.SMTP_USER,
//     pass: process.env.SMTP_PASS,
//   },
// });

// export async function sendEmail(
//   to: string,
//   subject: string,
//   text: string,
//   html?: string,
// ) {
//   await transporter.sendMail({
//     from: `"Game Shelf" <${process.env.SMTP_USER}>`,
//     to,
//     subject,
//     text,
//     html,

//     attachments: [
//       {
//         filename: "game-shelf-logo.png",
//         path: path.join(process.cwd(), "src/assets/icon.png"),
//         cid: "game-shelf-logo",
//       },
//     ],
//   });
// }

import { redis } from "@/lib/redis";
import axios from "axios";
import path from "node:path";
import { ACCESS_TOKEN_KEY, composer, getAccessToken } from "./googleEmail";

export async function sendEmail(
  to: string,
  subject: string,
  text: string,
  html?: string,
) {
  const { message } = await composer.sendMail({
    from: `"Game Shelf" <${process.env.GMAIL_USER}>`,
    to,
    subject,
    text,
    html,
    attachments: [
      {
        filename: "game-shelf-logo.png",
        path: path.join(process.cwd(), "src/assets/icon.png"),
        cid: "game-shelf-logo",
      },
    ],
  });

  const raw = (message as Buffer).toString("base64url");
  const accessToken = await getAccessToken();

  try {
    await axios.post(
      "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
      { raw },
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
  } catch (err) {
    if (axios.isAxiosError(err)) {
      // Cached token was rejected (e.g. revoked early): drop it so the next send refreshes
      if (err.response?.status === 401) {
        await redis.del(ACCESS_TOKEN_KEY).catch(() => {});
      }
      throw new Error(
        `Gmail send failed: ${err.response?.status} ${JSON.stringify(err.response?.data ?? err.message)}`,
        { cause: err },
      );
    }
    throw err;
  }
}
