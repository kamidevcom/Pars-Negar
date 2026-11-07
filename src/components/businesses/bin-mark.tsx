import Image from "next/image";
import { cn } from "@/lib/utils";

const BIN_MARK_SRC = "/brand/bin-mark.jpg";

export function BinMark({
  size = 28,
  className,
  priority = false,
}: {
  size?: number;
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={BIN_MARK_SRC}
      alt="BIN"
      width={size}
      height={size}
      priority={priority}
      className={cn("shrink-0 rounded-[22%]", className)}
    />
  );
}
