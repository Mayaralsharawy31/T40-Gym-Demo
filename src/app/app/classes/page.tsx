import { Suspense } from "react";
import { Loading } from "../ui";
import { ClassesScreen } from "./ClassesScreen";

export default function ClassesPage() {
  return (
    <Suspense fallback={<Loading />}>
      <ClassesScreen />
    </Suspense>
  );
}
