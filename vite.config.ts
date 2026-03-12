import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import federation from "@originjs/vite-plugin-federation";
import appSetting from "./package.json";
import path from "path";
import fs from "fs";
import AdmZip from "adm-zip";
import { ViteManifestPlugin, ViteZipBuildPlugin } from "@canes/mfe-app-core";

const name = `${appSetting.name}_${appSetting.version}`;
const port = 4013;

// https://vite.dev/config/
export default defineConfig({
  base: "/",
  server: {
    port: port,
  },
  preview: {
    port: port,
  },
  build: {
    target: "esnext", // Set the target to 'esnext' to support top-level await
    assetsInlineLimit: 10000000,
  },
  plugins: [
    react(),
    ViteManifestPlugin(path, fs),
    ViteZipBuildPlugin(path, fs, new AdmZip()),
    federation({
      filename: "index.js",
      name: name,
      exposes: {
        ReactModuleApp: "./src/App.tsx",
      },
      shared: ["react", "react-dom", "react-router-dom"],
    }),
  ],
});
