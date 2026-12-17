import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { id: "/", name: "Enclave — U.S. National Debt", short_name: "Enclave", description: "Official debt tracking, calculator and scenario forecaster.", start_url: "/", scope: "/", display: "standalone", background_color: "#070b12", theme_color: "#070b12", icons: [{src:"/icon-192.png", sizes:"192x192",type:"image/png",purpose:"any"},{src:"/icon-512.png",sizes:"512x512",type:"image/png",purpose:"any"},{src:"/icon-maskable.png",sizes:"512x512",type:"image/png",purpose:"maskable"}] };
}
