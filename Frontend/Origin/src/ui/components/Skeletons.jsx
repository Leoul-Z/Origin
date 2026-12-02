export function Spinner({ className = "h-4 w-4 border-[#ffffff]" }) {
  return (
    <span
      className={`inline-block animate-spin rounded-full border-2 border-solid border-t-transparent ${className}`}
      aria-hidden="true"
    />
  );
}

function Pulse({ className = "" }) {
  return <div className={`animate-pulse rounded-[8px] bg-[#e9e2d2] ${className}`} />;
}

export function HotelCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-[14px] border border-solid border-[#e2dccd] bg-[#ffffff]">
      <Pulse className="h-52 w-full rounded-none" />
      <div className="flex flex-col gap-3 p-5">
        <Pulse className="h-6 w-2/3" />
        <Pulse className="h-4 w-1/2" />
        <div className="flex gap-2 pt-1">
          <Pulse className="h-6 w-28" />
          <Pulse className="h-6 w-16" />
        </div>
        <div className="flex items-center justify-between border-t border-solid border-[#ede7da] pt-4">
          <Pulse className="h-7 w-24" />
          <Pulse className="h-9 w-24 rounded-[10px]" />
        </div>
      </div>
    </div>
  );
}

export function RoomCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-[14px] border border-solid border-[#e2dccd] bg-[#ffffff]">
      <Pulse className="h-48 w-full rounded-none" />
      <div className="flex flex-col gap-3 p-5">
        <div className="flex items-center justify-between">
          <Pulse className="h-6 w-28" />
          <Pulse className="h-5 w-16" />
        </div>
        <Pulse className="h-4 w-24" />
        <div className="flex flex-col gap-2 border-t border-solid border-[#ede7da] pt-4">
          <div className="flex items-baseline justify-between">
            <Pulse className="h-7 w-24" />
            <Pulse className="h-4 w-20" />
          </div>
          <Pulse className="h-3 w-36" />
          <Pulse className="mt-1 h-10 w-full rounded-[10px]" />
        </div>
      </div>
    </div>
  );
}

export function FlightCardSkeleton() {
  return (
    <div className="flex w-full items-center justify-between gap-6 rounded-[14px] border border-solid border-[#e2dccd] bg-[#ffffff] px-6 py-5 mobile:flex-col mobile:items-stretch">
      <div className="flex w-44 flex-col gap-2 mobile:w-full">
        <Pulse className="h-5 w-32" />
        <Pulse className="h-3.5 w-20" />
        <Pulse className="h-5 w-20" />
      </div>
      <div className="flex grow items-center justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <Pulse className="h-7 w-16" />
          <Pulse className="h-4 w-10" />
        </div>
        <Pulse className="h-3 w-28" />
        <div className="flex flex-col items-end gap-1.5">
          <Pulse className="h-7 w-16" />
          <Pulse className="h-4 w-10" />
        </div>
      </div>
      <div className="flex w-36 flex-col items-end gap-2 border-l border-solid border-[#ede7da] pl-5 mobile:w-full mobile:flex-row mobile:items-center mobile:justify-between mobile:border-l-0 mobile:border-t mobile:pl-0 mobile:pt-4">
        <Pulse className="h-7 w-20" />
        <Pulse className="h-10 w-full rounded-[10px] mobile:w-24" />
      </div>
    </div>
  );
}

export function TripCardSkeleton() {
  return (
    <div className="flex w-full flex-col gap-5 rounded-[14px] border border-solid border-[#e2dccd] bg-[#ffffff] p-6 mobile:p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Pulse className="h-6 w-44" />
          <Pulse className="h-4 w-28" />
        </div>
        <Pulse className="h-6 w-24 rounded-full" />
      </div>
      <div className="flex w-full gap-3 mobile:flex-col">
        <Pulse className="h-28 grow rounded-[10px]" />
        <Pulse className="h-28 grow rounded-[10px]" />
      </div>
      <div className="flex items-center justify-between border-t border-solid border-[#ede7da] pt-4">
        <Pulse className="h-7 w-24" />
        <Pulse className="h-10 w-32 rounded-[10px]" />
      </div>
    </div>
  );
}

export function PortalRoomSkeleton() {
  return (
    <div className="flex flex-col gap-3 rounded-[14px] border border-solid border-[#e2dccd] bg-[#ffffff] p-4">
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1.5">
          <Pulse className="h-6 w-12" />
          <Pulse className="h-3.5 w-14" />
        </div>
        <Pulse className="h-5 w-14 rounded-full" />
      </div>
      <Pulse className="h-3.5 w-24" />
    </div>
  );
}
