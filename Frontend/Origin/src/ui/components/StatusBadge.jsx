const STATUS_STYLES = {
  confirmed: "bg-[#e6f4ec] text-[#1f7a4d] border-[#9fd9b8]",
  free: "bg-[#e6f4ec] text-[#1f7a4d] border-[#9fd9b8]",
  pending: "bg-[#fef6e4] text-[#9b6a12] border-[#f3d48c]",
  booked: "bg-[#fef6e4] text-[#9b6a12] border-[#f3d48c]",
  cancelled: "bg-[#f3f1ec] text-[#6b675c] border-[#d6d0c1]",
  expired: "bg-[#f3f1ec] text-[#6b675c] border-[#d6d0c1]",
  failed: "bg-[#fdecea] text-[#a8352a] border-[#f4b7b0]",
};

export function StatusBadge({ status = "pending", label }) {
  const key = String(status).toLowerCase();
  const classes = STATUS_STYLES[key] ?? STATUS_STYLES.pending;
  const text = label ?? key.charAt(0).toUpperCase() + key.slice(1);

  return (
    <span
      className={`inline-flex items-center rounded-[9999px] border border-solid px-2.5 py-0.5 font-['Manrope'] text-[12px] font-[700] leading-[16px] ${classes}`}
    >
      {text}
    </span>
  );
}
