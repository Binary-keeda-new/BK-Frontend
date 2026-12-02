import type { Metadata } from "next";
import CareerPathsHome from "@/features/user/resources/pages/CareerPathsHome";
export const metadata: Metadata = {
  title: "Career Paths | Emple",
  description: "Explore tech career paths with the skills and resources needed for each.",
};


export default function CareerPathsPage() {
  return <CareerPathsHome />;
}
