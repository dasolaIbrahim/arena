import { Suspense } from "react";
import { TilesPage } from "./TilesPage";

export default function Tiles() {
  return (
    <Suspense>
      <TilesPage />
    </Suspense>
  );
}
