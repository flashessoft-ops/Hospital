#!/usr/bin/env node

/**
 * Reset project script for Windows.
 * Moves or deletes old directories and creates a new /app folder with index.tsx and _layout.tsx.
 * Secrets are loaded from .env file using dotenv.
 */

const fs = require("fs");
const path = require("path");
const readline = require("readline");
require("dotenv").config(); // Load secrets from .env

const root = process.cwd();
const oldDirs = ["app", "components", "hooks", "constants", "scripts"];
const exampleDir = "app-example";
const newAppDir = "app";
const exampleDirPath = path.join(root, exampleDir);

// Load any secrets safely (example: GITHUB_PERSONAL_TOKEN)
const GITHUB_PERSONAL_TOKEN = process.env.GITHUB_PERSONAL_TOKEN || "";

const indexContent = `import { Text, View } from "react-native";

export default function Index() {
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Edit app/index.tsx to edit this screen.</Text>
    </View>
  );
}
`;

const layoutContent = `import { Stack } from "expo-router";

export default function RootLayout() {
  return <Stack />;
}
`;

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const moveDirectories = async (userInput) => {
  try {
    if (userInput === "y") {
      await fs.promises.mkdir(exampleDirPath, { recursive: true });
      console.log(`📁 /${exampleDir} created.`);
    }

    for (const dir of oldDirs) {
      const oldDirPath = path.join(root, dir);
      if (fs.existsSync(oldDirPath)) {
        if (userInput === "y") {
          const newDirPath = path.join(exampleDirPath, dir);
          await fs.promises.rename(oldDirPath, newDirPath);
          console.log(`➡️ /${dir} moved to /${exampleDir}/${dir}.`);
        } else {
          await fs.promises.rm(oldDirPath, { recursive: true, force: true });
          console.log(`❌ /${dir} deleted.`);
        }
      } else {
        console.log(`➡️ /${dir} does not exist, skipping.`);
      }
    }

    // Create new /app directory
    const newAppDirPath = path.join(root, newAppDir);
    await fs.promises.mkdir(newAppDirPath, { recursive: true });
    console.log("\n📁 New /app directory created.");

    // Create index.tsx
    await fs.promises.writeFile(path.join(newAppDirPath, "index.tsx"), indexContent);
    console.log("📄 app/index.tsx created.");

    // Create _layout.tsx
    await fs.promises.writeFile(path.join(newAppDirPath, "_layout.tsx"), layoutContent);
    console.log("📄 app/_layout.tsx created.");

    console.log("\n✅ Project reset complete.");
    console.log(
      `1. Run \`npx expo start\` to start development.\n2. Edit app/index.tsx to customize the main screen.${
        userInput === "y" ? `\n3. Delete /${exampleDir} when done referencing it.` : ""
      }`
    );

    if (GITHUB_PERSONAL_TOKEN) {
      console.log("🔒 GitHub token loaded safely from .env (not committed).");
    }
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
  }
};

rl.question(
  "Move existing files to /app-example instead of deleting? (Y/n): ",
  (answer) => {
    const userInput = answer.trim().toLowerCase() || "y";
    if (["y", "n"].includes(userInput)) {
      moveDirectories(userInput).finally(() => rl.close());
    } else {
      console.log("❌ Invalid input. Please enter 'Y' or 'N'.");
      rl.close();
    }
  }
);
