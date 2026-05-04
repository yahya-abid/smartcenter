import { UserButton } from "@clerk/nextjs";
import { Bell } from "lucide-react";

interface Props {
  title: string;
}

export default function DashboardHeader({ title }: Props) {
  return (
    <header className="h-16 border-b bg-white flex items-center justify-between px-6">
      <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
      <div className="flex items-center gap-3">
        <button className="p-2 rounded-lg hover:bg-gray-100 text-gray-500">
          <Bell size={18} />
        </button>
        <UserButton />
      </div>
    </header>
  );
}
