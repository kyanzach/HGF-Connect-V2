import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import StageRaffle3D from "@/components/raffle/StageRaffle3D";

export const metadata = {
  title: "Thanksgiving Raffle — HGF Church",
  description: "Full-screen 3D interactive Thanksgiving Raffle for active House of Grace Fellowship members.",
};

export default async function StageRafflePage() {
  const session = await auth();
  if (!session || !["admin", "moderator", "multimedia"].includes(session.user?.role || "")) {
    redirect("/login");
  }

  return <StageRaffle3D />;
}
