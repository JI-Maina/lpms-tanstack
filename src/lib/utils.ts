export { cn } from "cn";

export function normalizePath(pathname: string) {
  if (pathname === "/") return "/";
  return pathname.replace(/\/$/, "");
}
