import Link from "next/link";
import { Utensils, Home, Compass } from "lucide-react";

export function NotFoundContent() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6">
      <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-6 shadow-sm">
        <Utensils className="w-8 h-8" />
      </div>

      <span className="text-amber-600 dark:text-amber-400 text-sm font-bold tracking-widest uppercase mb-2">
        خطأ 404
      </span>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-stone-100 mb-3">
        عفواً.. هذه الصفحة غير موجودة في المنيو!
      </h1>

      <p className="text-sm text-stone-600 dark:text-stone-400 max-w-md mb-8 leading-relaxed">
        يبدو أن الرابط الذي حاولت الوصول إليه غير صحيح أو تم نقل الصنف إلى تصنيف آخر.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 text-white hover:bg-amber-700 text-sm font-medium transition-colors shadow-sm"
        >
          <Home className="w-4 h-4" />
          <span>الرئيسية</span>
        </Link>

        <Link
          href="/menu"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200 text-sm font-medium transition-colors"
        >
          <Compass className="w-4 h-4" />
          <span>تصفح قائمة الطعام</span>
        </Link>
      </div>
    </div>
  );
}
