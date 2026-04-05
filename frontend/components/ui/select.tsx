import * as React from "react"
import { cn } from "@/lib/utils"

export function Select({ value, onValueChange, children }: any) {
  let items: any[] = [];
  React.Children.forEach(children, (child: any) => {
    if (child?.type?.displayName === "SelectContent") {
      items = React.Children.toArray(child.props.children);
    }
  });

  return (
    <select 
      value={value} 
      onChange={(e) => onValueChange(e.target.value)}
      className="flex h-10 w-full items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:border-slate-800 dark:bg-slate-950"
    >
      <option value="" disabled>Select an option</option>
      {items.map((item: any, i: number) => {
         if (item?.type?.name === "SelectItem") {
            return <option key={i} value={item.props.value}>{item.props.children}</option>;
         }
         return null;
      })}
    </select>
  )
}
export const SelectTrigger = ({ children }: any) => <>{children}</>;
export const SelectContent = ({ children }: any) => <>{children}</>;
export const SelectItem = ({ value, children }: any) => null;
SelectContent.displayName = "SelectContent";
export const SelectValue = ({ placeholder }: any) => null;
