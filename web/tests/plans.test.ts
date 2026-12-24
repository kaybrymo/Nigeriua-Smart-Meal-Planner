import { check, CRAYFISH, foods, GROUNDNUT, home } from "./household";

check("Hausa/Fulani household", () => home("Hausa/Fulani"), null);
check("Igbo household that avoids crayfish", () => home("Igbo", foods("Crayfish and shellfish")), CRAYFISH);
check("household with a groundnut allergy", () => home("Hausa/Fulani", foods("Groundnut")), GROUNDNUT);
