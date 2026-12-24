import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Kairos Realty Development Limited: the right moment to own the earth";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const toDataUri = (buf: Buffer, mime: string) => `data:${mime};base64,${buf.toString("base64")}`;

/** Built from the hero: navy, the round hero photo and the headline. */
export default async function OpengraphImage() {
  const [font, heroBuf, logoBuf] = await Promise.all([
    readFile(join(process.cwd(), "assets", "FamiljenGrotesk-Bold.ttf")),
    readFile(join(process.cwd(), "public", "images", "hero.jpg")),
    readFile(join(process.cwd(), "public", "images", "logo-white.png")),
  ]);
  const photo = toDataUri(heroBuf, "image/jpeg");
  const logo = toDataUri(logoBuf, "image/png");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#022276",
          fontFamily: "Familjen Grotesk",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 640,
            top: 35,
            width: 620,
            height: 620,
            borderRadius: 9999,
            overflow: "hidden",
            display: "flex",
            background: "linear-gradient(#E5BB63, #BB8A2F 55%, #936013)",
          }}
        >
          <img src={photo} width={620} height={620} alt="" style={{ objectFit: "cover" }} />
        </div>
        <div
          style={{
            position: "absolute",
            left: 72,
            top: 72,
            display: "flex",
            flexDirection: "column",
            gap: 120,
          }}
        >
          <img src={logo} width={256} height={80} alt="" />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              color: "#FFFFFF",
              fontSize: 84,
              lineHeight: 1,
              letterSpacing: "-0.035em",
            }}
          >
            <span>The right moment</span>
            <span>to own the earth</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Familjen Grotesk", data: font, style: "normal", weight: 700 }],
    },
  );
}
