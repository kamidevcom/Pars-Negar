import AdminDashboard from "@/components/admin/admin-dashboard";

export const metadata = {
  title: "داشبورد مدیریت | پارس نگار",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminDashboard />;
}
