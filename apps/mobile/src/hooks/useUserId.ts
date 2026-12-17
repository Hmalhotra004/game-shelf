import { authClient } from "@/lib/authClient";

export const useUserId = () => {
  const { data } = authClient.useSession();
  return data?.user.id;
};
