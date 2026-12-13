import { LogOutIcon } from "lucide-react";
import { logout } from "~/app/[locale]/actions";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";

export default function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();

  return (
    <div className={className}>
      <Button
        type="submit"
        onClick={async () => {
          try {
            await logout();
            router.push("/login");
          } catch (error) {
            console.error("Logout error:", error);
          }
        }}
        variant="destructive"
      >
        <LogOutIcon className="mr-2 h-4 w-4" />
        <span>Log out</span>
      </Button>
    </div>
  );
}
