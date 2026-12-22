// src/router/index.js

import { createRouter, createWebHashHistory } from "vue-router";

const routes = [
    {
        path: "/",
        component: () => import("../views/layout/index.vue"),
        meta: { title: "UIAS" },
        redirect: "/users",
        children: [
            {
                meta: { title: "用户管理", am: "/users" },
                path: "/users",
                name: "users",
                component: () => import("../views/account/index.vue"),
            },
            {
                meta: { title: "创建用户", am: "/users" },
                path: "/users/create",
                name: "create",
                component: () => import("../views/account/create.vue"),
            },
            {
                meta: { title: "用户设置", am: "/users" },
                path: "/users/settings/:user_id",
                name: "settings",
                component: () => import("../views/account/settings.vue"),
            },
            {
                meta: { title: "用户设置", am: "/users" },
                path: "/users/settings/:user_id/addRole",
                name: "userAddRole",
                component: () => import("../views/account/addRole.vue"),
            },
            {
                meta: { title: "角色管理", am: "/roles" },
                path: "/roles",
                name: "roles",
                component: () => import("../views/roles/index.vue"),
            },
            {
                meta: { title: "创建角色", am: "/roles" },
                path: "/roles/create",
                name: "createRoles",
                component: () => import("../views/roles/createRole.vue"),
            },
            {
                meta: { title: "角色详情", am: "/roles" },
                path: "/roles/edit",
                name: "editRoles",
                component: () => import("../views/roles/editRole.vue"),
            },
            {
                meta: { title: "角色绑定用户", am: "/roles" },
                path: "/roles/addUser",
                name: "roleaddUser",
                component: () => import("../views/roles/addUsers.vue"),
            },
            {
                meta: { title: "角色绑定策略", am: "/roles" },
                path: "/roles/addPolices",
                name: "roleAddPolices",
                component: () => import("../views/roles/addPolices.vue"),
            },
            {
                meta: { title: "策略管理", am: "/policies" },
                path: "/policies",
                name: "policies",
                component: () => import("../views/policies/index.vue"),
            },
            {
                meta: { title: "新建策略", am: "/policies" },
                path: "/policies/create",
                name: "createPolicy",
                component: () => import("../views/policies/createPolicy.vue"),
            },
            {
                meta: { title: "策略详情", am: "/policies" },
                path: "/policies/edit/:policyId",
                name: "editPolicy",
                component: () => import("../views/policies/editPolicy.vue"),
            },
            {
                meta: { title: "策略信息", am: "/policies" },
                path: "/policies/:policy_id",
                name: "policyInfo",
                component: () => import("../views/policies/policyInfo.vue"),
            },
            {
                meta: { title: "系统配置", am: "/options" },
                path: "/options",
                name: "options",
                component: () => import("../views/options/index.vue"),
            },
        ],
    },
];

const router = createRouter({
    history: createWebHashHistory("/uias/"),
    routes,
});

router.beforeEach((to, from, next) => {
    if (to.meta && to.meta.title) {
        document.title = to.meta.title;
    }
    next();
});

export default router;
