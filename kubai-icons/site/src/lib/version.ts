// The version of the npm packages, read at build time. The site depends on the exact release
// (changesets raises it with each one), and the Swift package's versions follow it.
import site from "../../package.json";

// A range (^0.21.0) would not be valid in Package.swift, so only the version is kept.
export const PACKAGE_VERSION: string = site.dependencies["kubai-icons"].replace(/^[^0-9]*/, "");
