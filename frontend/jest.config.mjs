import nextJest from "next/jest.js";

const createJestConfig = nextJest({
  dir: "./"
});

const customJestConfig = {
  testEnvironment: "jsdom",
  testMatch: ["<rootDir>/__tests__/**/*.(test|spec).?(c|m)[jt]s?(x)"],
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
  moduleNameMapper: {
    "\\.(css|less|scss|sass)$": "<rootDir>/test-utils/styleMock.js"
  }
};

export default createJestConfig(customJestConfig);
