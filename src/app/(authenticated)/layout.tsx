import { Navbar } from "@/components/navbar";

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      
      <main className="flex-1 container py-6">{children}</main>
    </>
  );
}