import type { Metadata } from "next";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: { absolute: "Admin Login | Makrana Premium" }, robots: "noindex, nofollow" };

const Page = () => {
  return (
    <div>
      <LoginForm />
    </div>
  );
};

export default Page;
