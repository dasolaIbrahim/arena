import { Offside } from "@/features/site/shell";

// A page under / that calls notFound() (a help guide that doesn't exist) shows the offside page in the frame.
export default function WebsiteNotFound() {
  return <Offside />;
}
