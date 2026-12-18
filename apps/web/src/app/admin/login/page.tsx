import type { Metadata } from "next";
import AuthExperience from "../../../components/AuthExperience";

export const metadata: Metadata = {
  title: "Admin sign in | GymOS",
  description: "Secure GymOS platform administration sign in."
};

export default function AdminLoginPage() {
  return <AuthExperience route="admin-login" />;
}
