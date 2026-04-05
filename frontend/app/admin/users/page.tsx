import { requireAdmin } from "@/lib/auth";
import { 
  CreditCard, 
  Search, 
  ShieldCheck, 
  UserPlus, 
  Users, 
  Zap 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default async function AdminUsersPage() {
  const session = await requireAdmin();
  const token = (session as any).accessToken || "";
  
  // Real app: fetch from /api/admin/users
  const users = [
    { id: "1", name: "Rahul Sharma", email: "rahul@example.com", role: "USER", plan: "PRO", queries: 45, date: "2024-03-24" },
    { id: "2", name: "Ananya Iyer", email: "ananya@example.com", role: "USER", plan: "FREE", queries: 2, date: "2024-03-23" },
    { id: "3", name: "Admin User", email: "admin@pyq.com", role: "ADMIN", plan: "PRO", queries: 0, date: "2024-03-21" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
             <Users className="w-8 h-8 text-indigo-600" />
             User Directory
          </h1>
          <p className="text-gray-500 font-medium">Manage memberships and account access.</p>
        </div>
        
        <div className="w-full md:w-64 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input className="pl-10 h-11 rounded-xl" placeholder="Search by email..." />
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800/50 text-[10px] font-black uppercase tracking-widest text-gray-400 border-b border-gray-100 dark:border-gray-800">
                <th className="px-6 py-4">User Info</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Current Plan</th>
                <th className="px-6 py-4 text-center">AI Usage</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800/50">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-gray-900 dark:text-white">{u.name}</div>
                    <div className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">{u.email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={u.role === 'ADMIN' ? 'default' : 'outline'} className={`text-[10px] font-black ${u.role === 'ADMIN' ? 'bg-purple-600' : 'text-gray-500'}`}>
                       {u.role}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                     <div className="flex items-center gap-2">
                        {u.plan === 'PRO' ? (
                          <div className="flex items-center gap-1 text-amber-500 font-black text-xs">
                             <Zap className="w-3.5 h-3.5 fill-amber-500" />
                             PRO ELITE
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-gray-400 font-black text-xs">
                             <ShieldCheck className="w-3.5 h-3.5" />
                             FREE MEMBER
                          </div>
                        )}
                     </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                     <span className="text-sm font-bold text-gray-600 dark:text-gray-400">{u.queries} solutions</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                     <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" className="h-8 text-xs font-black border-indigo-100 text-indigo-600">
                           <CreditCard className="w-3.5 h-3.5 mr-2" />
                           UPGRADE
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400">
                           <UserPlus className="w-4 h-4" />
                        </Button>
                     </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
