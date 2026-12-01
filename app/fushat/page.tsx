import DesktopNavbar from "../components/layout/DesktopNavbar";
import MobileNavbar from "../components/layout/MobileNavbar";
import FieldsSection from "../components/Fields/FieldSection";
import { fields } from "../../lib/data/fields";

<FieldsSection fields={fields} />

export default function Field() {
  return (
    <main>
      <MobileNavbar />
      <DesktopNavbar />

      <FieldsSection fields={fields} />

    </main>
  );
}