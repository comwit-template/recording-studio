import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Location from "@/services/app/page/location";

export const metadata = buildMetadata({ title: "오시는 길", description: "녹음실 위치와 주차, 운영 시간, 입장 안내를 확인하세요.", path: "/location" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Location />
    </Suspense>
  );
}
