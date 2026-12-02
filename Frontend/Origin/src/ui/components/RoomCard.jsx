export function RoomCard({
  className = "",
  image,
  roomNumber,
  roomType,
  guests,
  pricePerNight,
  stayTotal,
  stayDetail,
  selected = false,
  onSelect,
}) {
  return (
    <div
      className={`flex flex-col items-start overflow-hidden rounded-[14px] border border-solid bg-[#ffffff] transition-shadow ${
        selected
          ? "border-[#1f7a4d] ring-2 ring-[#34c77b]"
          : "border-[#e2dccd] hover:shadow-[0px_12px_30px_-18px_#0b3d2e66]"
      } ${className}`}
    >
      <div className="flex h-48 w-full flex-none items-start overflow-hidden bg-[#e6f4ec]">
        <img
          className="h-full w-full object-cover"
          src={
            image ||
            "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1000&q=80"
          }
          alt={roomNumber}
        />
      </div>
      <div className="flex w-full grow flex-col items-start justify-between gap-4 px-5 py-5">
        <div className="flex w-full flex-col items-start gap-2">
          <div className="flex w-full items-center justify-between gap-2">
            <span className="font-['Funnel_Display'] text-[20px] font-[700] leading-[26px] text-[#0b3d2e]">
              {roomNumber}
            </span>
            <span className="rounded-[6px] bg-[#e6f4ec] px-2 py-0.5 font-['Manrope'] text-[11px] font-[800] uppercase tracking-wide text-[#0b3d2e]">
              {roomType}
            </span>
          </div>
          <span className="font-['Manrope'] text-[13px] font-[600] leading-[18px] text-[#6b675c]">
            {guests}
          </span>
        </div>

        <div className="flex w-full flex-col items-start gap-3 border-t border-solid border-[#ede7da] pt-4">
          <div className="flex w-full items-baseline justify-between gap-2">
            <span className="font-['Funnel_Display'] text-[22px] font-[700] leading-[28px] text-[#0b3d2e]">
              {pricePerNight}
            </span>
            {stayTotal && (
              <span className="font-['Manrope'] text-[13px] font-[700] text-[#1f7a4d]">
                {stayTotal}
              </span>
            )}
          </div>
          {stayDetail && (
            <span className="font-['Manrope'] text-[12px] font-[500] leading-[16px] text-[#6b675c]">
              {stayDetail}
            </span>
          )}
          <button
            type="button"
            onClick={onSelect}
            className={`flex h-10 w-full cursor-pointer items-center justify-center rounded-[10px] font-['Manrope'] text-[14px] font-[700] transition-colors ${
              selected
                ? "bg-[#0b3d2e] text-[#ffffff]"
                : "bg-[#1f7a4d] text-[#ffffff] hover:bg-[#0b3d2e]"
            }`}
          >
            {selected ? "Selected for trip" : "Book room"}
          </button>
        </div>
      </div>
    </div>
  );
}
