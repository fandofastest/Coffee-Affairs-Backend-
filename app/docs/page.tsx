"use client";

import Script from "next/script";

type SwaggerUIBundleFn = (opts: {
  url: string;
  dom_id: string;
  deepLinking?: boolean;
  persistAuthorization?: boolean;
  displayRequestDuration?: boolean;
}) => void;

export default function DocsPage() {
  return (
    <div style={{ width: "100%", minHeight: "100vh" }}>
      <link
        rel="stylesheet"
        href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css"
      />

      <div id="swagger-ui" />

      <Script
        src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"
        strategy="afterInteractive"
        onLoad={() => {
          const w = window as unknown as { SwaggerUIBundle?: SwaggerUIBundleFn };
          const bundle = w.SwaggerUIBundle;
          if (!bundle) return;
          bundle({
            url: "/api/openapi.json",
            dom_id: "#swagger-ui",
            deepLinking: true,
            persistAuthorization: true,
            displayRequestDuration: true,
          });
        }}
      />
    </div>
  );
}
