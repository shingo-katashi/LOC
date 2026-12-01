import { existsSync, readFileSync } from "node:fs";
import { copyFile, mkdir, mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { loadEnvFile } from "node:process";
import { Reader } from "maxmind";
import * as tar from "tar";

const optional = process.argv.includes("--optional");
const localEnvPath = path.join(process.cwd(), ".env.local");

if (
  (!process.env.MAXMIND_LICENSE_KEY || !process.env.MAXMIND_ACCOUNT_ID) &&
  existsSync(localEnvPath)
) {
  loadEnvFile(localEnvPath);
}

const accountId = process.env.MAXMIND_ACCOUNT_ID?.trim();
const licenseKey = process.env.MAXMIND_LICENSE_KEY?.trim();

function maxmindConfigured() {
  return Boolean(accountId && licenseKey);
}

function missingMaxmindMessage() {
  const missing = [];
  if (!accountId) missing.push("MAXMIND_ACCOUNT_ID");
  if (!licenseKey) missing.push("MAXMIND_LICENSE_KEY");
  return `${missing.join(", ")}가 없어 GeoLite2 DB 갱신을 건너뜁니다.`;
}

if (!maxmindConfigured()) {
  const message = missingMaxmindMessage();
  if (optional) {
    console.log(message);
    process.exit(0);
  }
  console.error(`${message} .env.local에 MaxMind 계정 ID와 라이선스 키를 입력해 주세요.`);
  process.exit(1);
}

function authorizationHeader() {
  return `Basic ${Buffer.from(`${accountId}:${licenseKey}`, "utf8").toString("base64")}`;
}

const tempDirectory = await mkdtemp(path.join(tmpdir(), "loc-maxmind-"));

try {
  const url = new URL("https://download.maxmind.com/geoip/databases/GeoLite2-City/download");
  url.searchParams.set("suffix", "tar.gz");

  console.log("MaxMind GeoLite2 City DB를 내받는 중...");
  const response = await fetch(url, {
    headers: { Authorization: authorizationHeader() },
    redirect: "follow",
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        "MaxMind 다운로드 HTTP 401 — MAXMIND_ACCOUNT_ID(계정 ID)와 MAXMIND_LICENSE_KEY가 맞는지 확인하세요.",
      );
    }
    throw new Error(`MaxMind 다운로드 HTTP ${response.status} 오류`);
  }

  const archivePath = path.join(tempDirectory, "geolite-city.tar.gz");
  await writeFile(archivePath, Buffer.from(await response.arrayBuffer()));

  await tar.x({
    file: archivePath,
    cwd: tempDirectory,
    strict: true,
    preservePaths: false,
    filter: (entryPath, entry) =>
      entry.type === "File" && entryPath.endsWith("/GeoLite2-City.mmdb"),
  });

  const entries = await readdir(tempDirectory, { recursive: true });
  const databaseEntry = entries.find(
    (entry) => typeof entry === "string" && entry.endsWith("GeoLite2-City.mmdb"),
  );
  if (!databaseEntry) throw new Error("압축 파일에서 GeoLite2-City.mmdb를 찾지 못했습니다.");

  const downloadedDatabase = path.join(tempDirectory, databaseEntry);
  const reader = new Reader(readFileSync(downloadedDatabase));
  if (!reader.metadata.databaseType.includes("City")) {
    throw new Error("내받은 파일이 GeoLite2 City DB가 아닙니다.");
  }

  const dataDirectory = path.join(process.cwd(), "data");
  await mkdir(dataDirectory, { recursive: true });
  const destination = path.join(dataDirectory, "GeoLite2-City.mmdb");
  await copyFile(downloadedDatabase, destination);
  console.log(`GeoLite2 DB 갱신 완료: ${path.relative(process.cwd(), destination)}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await rm(tempDirectory, { recursive: true, force: true });
}