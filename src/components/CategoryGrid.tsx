import Link from "next/link";
import {
  Activity,
  Apple,
  Baby,
  Brain,
  Cross,
  Droplets,
  Heart,
  HeartHandshake,
  ShieldPlus,
  Stethoscope,
} from "lucide-react";
import type { HealthCategory } from "@/types/health";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  droplets: Droplets,
  activity: Activity,
  heart: Heart,
  brain: Brain,
  apple: Apple,
  shield_plus: ShieldPlus,
  heart_handshake: HeartHandshake,
  baby: Baby,
  cross: Cross,
  stethoscope: Stethoscope,
};

interface CategoryGridProps {
  categories: HealthCategory[];
  videoCountsBySlug?: Record<string, number>;
}

export function CategoryGrid({
  categories,
  videoCountsBySlug = {},
}: CategoryGridProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {categories.map((category) => {
        const IconComponent = ICON_MAP[category.icon_name] ?? Stethoscope;
        const count = videoCountsBySlug[category.slug] ?? 0;

        return (
          <Link
            key={category.id}
            href={`/explore?category=${category.slug}`}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:border-medical-500 hover:shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-medical-50 text-medical-700 group-hover:bg-medical-600 group-hover:text-white transition-colors">
                  <IconComponent className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 group-hover:bg-medical-50 group-hover:text-medical-700">
                  {count} {count === 1 ? "video" : "videos"}
                </span>
              </div>
              <h3 className="mt-3 text-sm font-bold text-navy-900 group-hover:text-medical-700 transition-colors">
                {category.name}
              </h3>
              <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                {category.description}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
