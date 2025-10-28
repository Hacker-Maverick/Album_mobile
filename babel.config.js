// ...existing code...
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo', require.resolve('nativewind/babel')],
    plugins: [
      ["module:react-native-dotenv", {
        "moduleName": "@env",
        "path": ".env"
      }]
    ]
  };
};
// ...existing code...