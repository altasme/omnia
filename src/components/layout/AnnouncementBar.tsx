import { Link } from "react-router-dom";
export function AnnouncementBar() {
  return (
    <div className="on-dark bg-emerald text-[0.8125rem] text-mint">
      <div className="container-x flex min-h-9 items-center justify-center gap-x-6 gap-y-0 py-2 text-center">
        <span>Only verified products are listed</span>
        <span className="hidden h-3 w-px bg-mint/40 sm:block" aria-hidden="true" />
        <span className="hidden sm:inline">Order online. Omnia confirms your total and delivery</span>
        <Link to="/quality" className="hidden underline underline-offset-4 hover:text-white md:inline">How we verify</Link>
      </div>
    </div>
  );
}
