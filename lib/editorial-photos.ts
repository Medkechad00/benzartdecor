import natural from "@/supabase/demo/photos/bords-naturels.webp";
import clear from "@/supabase/demo/photos/rive-transparente.webp";
import edge from "@/supabase/demo/photos/rive-detail.webp";
import dining from "@/supabase/demo/photos/rive-face.webp";
import coffee from "@/supabase/demo/photos/ronde-fumee.webp";

export const editorialPhotos = { natural, clear, edge, dining, coffee };

export const workshopPhotos = {
  bandsaw: "/photos/sections/workshop-bandsaw.webp",
  finishing: "/photos/sections/workshop-finishing.webp",
  greenTable: "/photos/sections/workshop-green-table.webp",
} as const;

export const deliveryPhoto = "/photos/sections/delivery.webp";
