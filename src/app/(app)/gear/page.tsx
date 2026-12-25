import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import GearPage from "@/services/app/page/gear";

export const metadata = buildMetadata({ title: "장비", description: "방마다 들어 있는 마이크와 헤드폰, 카메라를 보고 한 대 더할 때의 값을 확인하세요.", path: "/gear" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <GearPage />
    </Suspense>
  );
}
