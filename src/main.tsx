import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "@/App";
import { ChatProvider } from "@/lib/chatStore";
import { PulseProvider } from "@/lib/pulseContext";
import "@/styles.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <PulseProvider>
      <ChatProvider>
        <App />
      </ChatProvider>
    </PulseProvider>
  </React.StrictMode>,
);
