import { redirect } from "next/navigation";

// Redirect /booking to /klinik (clinic selection is the first step)
export default function BookingRedirect() {
    redirect("/klinik");
}
