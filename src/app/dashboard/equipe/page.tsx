import { requireStaff } from "@/lib/session/staff";
import { getStaffList } from "./_data-access/get-staff";
import { StaffContent } from "./_components/content";

export const instant = false;

export default async function StaffPage() {
  const session = await requireStaff();
  const staffList = await getStaffList();
  return (
    <StaffContent staffList={staffList} currentStaffId={session.staff.id} />
  );
}
