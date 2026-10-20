import { Suspense } from "react";
import SignupPage from "@/features/auth/pages/SignupPage";

export default function Page(){
  return (
    <Suspense fallback={null}>
      <SignupPage />
    </Suspense>
  );
}