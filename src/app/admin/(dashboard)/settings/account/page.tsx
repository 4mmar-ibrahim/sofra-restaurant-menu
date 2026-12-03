import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminPasswordForm } from "@/components/admin/AdminPasswordForm";

export default function AdminAccountSettingsPage() {
  return (
    <div className="space-y-4">
      <AdminPageHeader title="تغيير كلمة المرور" description="حدّث كلمة مرور الحساب اللي سجلت بيه دخول لوحة الإدارة." />
      <AdminPasswordForm />
    </div>
  );
}
