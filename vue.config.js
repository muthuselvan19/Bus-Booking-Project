module.exports = {
  transpileDependencies: ["vuetify"],
  productionSourceMap: false,
  css: {
    extract: {
      ignoreOrder: true,
    },
  },
  devServer: {
    proxy: {
      "/api": {
        target: "http://localhost:29020",
        changeOrigin: true,
      },
    },
  },
};
