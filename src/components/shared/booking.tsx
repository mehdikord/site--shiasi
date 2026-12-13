import { Suspense } from "react";
import { connection } from "next/server";
import { BookingWidget } from "@/components/shared/booking-widget";
import { getBookingAvailability } from "@/lib/server/booking-availability";
import { cn } from "@/lib/utils";

type Props = { className?: string; defaultMode?: "حضوری" | "آنلاین" };

async function BookingLoader(props: Props) {
  // Live data (clock + current bookings): rendered per request.
  await connection();
  const availability = await getBookingAvailability();
  return <BookingWidget availability={availability} {...props} />;
}

function BookingSkeleton({ className }: { className?: string }) {
  return (
    <div aria-busy="true" aria-label="در حال بارگذاری نوبت‌ها" className={cn("flex flex-col gap-5 rounded-[2rem] bg-white p-5 ring-1 ring-sage-100 md:p-7", className)}>
      <div className="h-11 w-40 animate-pulse rounded-2xl bg-sand-100" />
      <div className="h-14 animate-pulse rounded-2xl bg-sand-100" />
      <div className="flex gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className="h-[68px] w-[84px] shrink-0 animate-pulse rounded-2xl bg-sand-100" />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className="h-10 animate-pulse rounded-xl bg-sand-100" />
        ))}
      </div>
      <div className="h-12 animate-pulse rounded-2xl bg-sand-100" />
    </div>
  );
}

/** Booking widget with live availability (streams in behind Suspense). */
export function Booking(props: Props) {
  return (
    <Suspense fallback={<BookingSkeleton className={props.className} />}>
      <BookingLoader {...props} />
    </Suspense>
  );
}
