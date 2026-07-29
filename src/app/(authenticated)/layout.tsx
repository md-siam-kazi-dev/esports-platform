export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="flex-1 container mx-auto px-4 py-6 md:py-8">{children}</main>
  );
}