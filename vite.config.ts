import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import fs from "fs";
import path from "path";

// https://vite.dev/config/
/**
 * WhatsApp reads a link's title and picture without running any JavaScript, so
 * the New Year page gets its own copy of index.html, served at /2027.
 */
function newYearPage(): Plugin {
  const title = "Happy New Year 2027 from PropertyLoop";
  const text =
    "Join PropertyLoop today. New Year promo: agents pay ₦5,000 a month instead of ₦50,000.";
  const url = "https://propertyloop.ng/2027";
  const image = "https://propertyloop.ng/new-year/2027.jpg";
  let out = "dist";
  return {
    name: "new-year-page",
    apply: "build",
    configResolved: (config) => {
      out = path.resolve(config.root, config.build.outDir);
    },
    closeBundle: () => {
      const page = path.join(out, "index.html");
      if (!fs.existsSync(page)) return;
      const meta = (html: string, name: string, value: string) => {
        const tag = new RegExp(`(<meta\\s+(?:name|property)="${name}"\\s+content=")[^"]*`);
        if (!tag.test(html)) throw new Error(`index.html has no ${name} tag`);
        return html.replace(tag, (_, start: string) => start + value);
      };
      let html = fs
        .readFileSync(page, "utf8")
        .replace(/<title>[^<]*/, `<title>${title}`)
        .replace(/(rel="canonical" href=")[^"]*/, (_, start: string) => start + url);
      for (const [name, value] of [
        ["description", text],
        ["og:title", title],
        ["og:description", text],
        ["og:url", url],
        ["og:image", image],
        ["og:image:width", "1200"],
        ["og:image:height", "630"],
        ["twitter:title", title],
        ["twitter:description", text],
        ["twitter:image", image],
      ])
        html = meta(html, name, value);
      fs.writeFileSync(path.join(out, "2027.html"), html);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), newYearPage()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
