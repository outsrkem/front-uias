import { createApp } from "vue";

import "element-plus/dist/index.css";

import "./styles/normalize.css";
import "./styles/index.less";

import router from "./router";

import vueCookies from "vue-cookies";

import App from "./App.vue";
const app = createApp(App);

app.use(router);
app.use(vueCookies);

app.mount("#app");
