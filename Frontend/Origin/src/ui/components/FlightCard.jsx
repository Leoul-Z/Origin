export function FlightCard({
  airline,
  flightNumber,
  tripType,
  departTime,
  fromCode,
  fromCity,
  arriveTime,
  toCode,
  toCity,
  duration,
  stops,
  price,
  selected = false,
  onSelect,
}) {
  return (
    <div
      className={`flex w-full items-center justify-between gap-6 rounded-[14px] border border-solid bg-[#ffffff] px-6 py-5 transition-shadow mobile:flex-col mobile:items-stretch mobile:gap-4 mobile:px-4 ${
        selected
          ? "border-[#1f7a4d] ring-2 ring-[#34c77b]"
          : "border-[#e2dccd] hover:shadow-[0px_12px_30px_-18px_#0b3d2e66]"
      }`}
    >
      <div className="flex w-44 flex-none flex-col items-start gap-1 mobile:w-full">
        <span className="font-['Funnel_Display'] text-[18px] font-[700] leading-[24px] text-[#0b3d2e]">
          {airline}
        </span>
        <span className="font-['Manrope'] text-[12px] font-[600] leading-[16px] text-[#6b675c]">
          {flightNumber}
        </span>
        <span className="mt-1 rounded-[6px] bg-[#e6f4ec] px-2 py-0.5 font-['Manrope'] text-[11px] font-[700] uppercase text-[#1f7a4d]">
          {tripType === "round-trip" ? "Round trip" : "One way"}
        </span>
      </div>

      <div className="flex grow items-center justify-center gap-5 mobile:justify-between">
        <div className="flex flex-col items-start">
          <span className="font-['Funnel_Display'] text-[24px] font-[700] leading-[28px] text-[#0b3d2e]">
            {departTime}
          </span>
          <span className="font-['Manrope'] text-[13px] font-[700] text-[#0b3d2e]">
            {fromCode}
          </span>
          {fromCity && (
            <span className="font-['Manrope'] text-[12px] font-[500] text-[#6b675c] mobile:hidden">
              {fromCity}
            </span>
          )}
        </div>

        <div className="flex min-w-[110px] flex-col items-center gap-1">
          <span className="font-['Manrope'] text-[12px] font-[600] text-[#6b675c]">
            {duration}
          </span>
          <div className="flex w-full items-center gap-1">
            <div className="h-1.5 w-1.5 rounded-full bg-[#1f7a4d]" />
            <div className="h-px grow bg-[#cfc8b6]" />
            <div className="h-1.5 w-1.5 rounded-full bg-[#1f7a4d]" />
          </div>
          <span className="font-['Manrope'] text-[12px] font-[700] text-[#1f7a4d]">
            {stops}
          </span>
        </div>

        <div className="flex flex-col items-end">
          <span className="font-['Funnel_Display'] text-[24px] font-[700] leading-[28px] text-[#0b3d2e]">
            {arriveTime}
          </span>
          <span className="font-['Manrope'] text-[13px] font-[700] text-[#0b3d2e]">
            {toCode}
          </span>
          {toCity && (
            <span className="font-['Manrope'] text-[12px] font-[500] text-[#6b675c] mobile:hidden">
              {toCity}
            </span>
          )}
        </div>
      </div>

      <div className="flex w-36 flex-none flex-col items-end gap-2 border-l border-solid border-[#ede7da] pl-5 mobile:w-full mobile:flex-row mobile:items-center mobile:justify-between mobile:border-l-0 mobile:border-t mobile:pl-0 mobile:pt-4">
        <span className="font-['Funnel_Display'] text-[26px] font-[700] leading-[30px] text-[#0b3d2e]">
          {price}
        </span>
        <button
          type="button"
          onClick={onSelect}
          className={`flex h-10 w-full cursor-pointer items-center justify-center rounded-[10px] px-4 font-['Manrope'] text-[14px] font-[700] transition-colors mobile:w-auto ${
            selected
              ? "bg-[#0b3d2e] text-[#ffffff]"
              : "bg-[#1f7a4d] text-[#ffffff] hover:bg-[#0b3d2e]"
          }`}
        >
          {selected ? "Selected" : "Select"}
        </button>
      </div>
    </div>
  );
}
