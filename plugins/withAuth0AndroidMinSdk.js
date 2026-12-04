const { withGradleProperties } = require("expo/config-plugins");

module.exports = function withAuth0AndroidMinSdk(config) {
  return withGradleProperties(config, (mod) => {
    const key = "android.minSdkVersion";
    const property = mod.modResults.find((item) => item.type === "property" && item.key === key);

    if (property) {
      property.value = "26";
    } else {
      mod.modResults.push({ type: "property", key, value: "26" });
    }

    return mod;
  });
};
