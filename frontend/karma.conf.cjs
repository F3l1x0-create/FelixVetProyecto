
module.exports = function (config) {
  config.set({
    basePath: "",

    frameworks: ["jasmine"],

    files: ["src/**/*.spec.jsx"],

    preprocessors: {
      "src/**/*.spec.jsx": ["webpack"]
    },

    webpack: {
      mode: "development",
      devtool: "inline-source-map",
      module: {
        rules: [
          {
            test: /\.jsx?$/,
            exclude: /node_modules/,
            use: {
              loader: "babel-loader",
              options: {
                presets: [
                  "@babel/preset-env",
                  ["@babel/preset-react", { runtime: "automatic" }]
                ],
                plugins: ["istanbul"]
              }
            }
          }
        ]
      }
    },

    reporters: ["progress", "coverage"],

    coverageReporter: {
      dir: "coverage",
      reporters: [
        { type: "html" },
        { type: "text-summary" },
        { type: "lcovonly", subdir: ".", file: "lcov.info" }
      ]
    },

    browsers: ["ChromeHeadless"],

    singleRun: true,

    restartOnFileChange: false
  });
};
