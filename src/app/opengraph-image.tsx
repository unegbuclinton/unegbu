import { ImageResponse } from "next/og";

export const alt = "Clinton Unegbu — Software Engineer, Forward Deployed Engineer & AI Systems Builder";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#0a0a0b",
          color: "#f2efe9",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          fontFamily: "sans-serif",
          border: "1px solid rgba(242,239,233,0.12)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid rgba(242,239,233,0.14)",
            paddingBottom: "24px",
            fontSize: "18px",
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#a6a29a",
          }}
        >
          <span style={{ color: "#f2efe9", fontWeight: 600 }}>CLINTON UNEGBU</span>
          <span>LAGOS, NIGERIA · WAT</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "18px",
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: "#df6d2d",
            }}
          >
            Software Engineer · Forward Deployed Engineer · AI Systems Builder
          </div>
          <div
            style={{
              fontSize: "68px",
              lineHeight: 1.03,
              letterSpacing: "-0.03em",
              fontWeight: 500,
              color: "#f2efe9",
            }}
          >
            I turn complex problems into working software.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(242,239,233,0.14)",
            paddingTop: "24px",
            fontSize: "18px",
            color: "#848179",
          }}
        >
          <span>Engineering · Problem-Solving · Execution</span>
          <span style={{ color: "#df6d2d" }}>github.com/unegbuclinton</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
