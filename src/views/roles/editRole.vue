<template>
    <el-card style="margin-bottom: 10px">
        <template #header>
            <div class="my_refresh">
                <el-space>
                    <span>角色信息</span>
                </el-space>
                <el-space>
                    <el-button type="primary" :icon="Refresh" @click="onRefresh" :loading="loading">刷新</el-button>
                </el-space>
            </div>
        </template>
        <el-descriptions :column="2">
            <el-descriptions-item width="50%" label="角色名称"> {{ rolrInfo.name }} </el-descriptions-item>
            <el-descriptions-item label="角色ID"> {{ rolrInfo.id }} </el-descriptions-item>
            <el-descriptions-item label="描述"> {{ rolrInfo.description }} </el-descriptions-item>
            <el-descriptions-item label="创建时间"> {{ formatDate(rolrInfo.create_time) }} </el-descriptions-item>
        </el-descriptions>
    </el-card>
    <el-card>
        <el-tabs v-model="activeName" @tab-change="tabChange">
            <el-tab-pane label="用户管理" name="first">
                <div>
                    <el-button type="primary" @click="onRoleBindUser">添加用户</el-button>
                    <el-button
                        type="primary"
                        :disabled="removeUserMore"
                        :loading="unbindUserMoreLoading"
                        @click="onUnbindUserMore">
                        移除用户
                    </el-button>
                    <el-button type="primary" :loading="usersLoading" @click="onRefreshUserFromRole">刷新</el-button>
                </div>
                <div>
                    <el-table :data="users" @selection-change="handleSelectionChangeUser" v-loading="usersLoading">
                        <el-table-column type="selection" width="55" :selectable="userSelected" />
                        <el-table-column prop="account" label="账号名称">
                            <template #default="scope">
                                <el-link
                                    type="primary"
                                    :href="`${routerPrefix}/#/users/settings/${scope.row.id}`"
                                    target="_blank">
                                    {{ scope.row.account }}
                                </el-link>
                            </template>
                        </el-table-column>
                        <el-table-column prop="username" label="用户名" />
                        <el-table-column prop="description" label="描述" show-overflow-tooltip />
                        <el-table-column label="操作">
                            <template #default="scope">
                                <el-button
                                    link
                                    type="primary"
                                    :disabled="!scope.row.editable"
                                    :loading="unbindUserId === scope.row.id"
                                    @click="onUnbindRoleAndUser(scope.row.id)">
                                    移除
                                </el-button>
                            </template>
                        </el-table-column>
                    </el-table>
                </div>
                <div class="pagination">
                    <Pagination
                        :pageTotal="userPageTotal"
                        :pageSize="userPageSize"
                        @CurrentChange="onUserCurrentChange"
                        @SizeChange="onUserSizeChange" />
                </div>
            </el-tab-pane>
            <el-tab-pane label="策略管理" name="second">
                <div>
                    <el-button type="primary" :disabled="!rolrInfo.editable" @click="onRoleBindPolices"
                        >添加策略</el-button
                    >
                    <el-button
                        type="primary"
                        :disabled="removePolicyMore"
                        :loading="unbindPolicyMoreLoading"
                        @click="onUnbindPoliciesMore">
                        移除策略
                    </el-button>
                    <el-button type="primary" :loading="policiesLoading" @click="onRefreshPoliciesFromRole"
                        >刷新</el-button
                    >
                </div>
                <div>
                    <el-table
                        :data="policies"
                        @selection-change="handleSelectionChangePolicies"
                        v-loading="policiesLoading">
                        <el-table-column type="selection" width="55" :selectable="selected" />
                        <el-table-column prop="name" label="策略名称">
                            <template #default="scope">
                                <el-link
                                    type="primary"
                                    :href="`${routerPrefix}/#/policies/${scope.row.id}`"
                                    target="_blank">
                                    {{ scope.row.name }}
                                </el-link>
                            </template>
                        </el-table-column>
                        <el-table-column prop="description" label="描述" show-overflow-tooltip />
                        <el-table-column label="操作">
                            <template #default="scope">
                                <el-button
                                    link
                                    type="primary"
                                    :disabled="!rolrInfo.editable"
                                    :loading="unbindPolicyId === scope.row.id"
                                    @click="onUnbindPolicies(scope.row.id)">
                                    移除
                                </el-button>
                            </template>
                        </el-table-column>
                    </el-table>
                </div>
                <div class="pagination">
                    <Pagination
                        :pageTotal="policyPageTotal"
                        :pageSize="policyPageSize"
                        @CurrentChange="onPolicyCurrentChange"
                        @SizeChange="onPolicySizeChange" />
                </div>
            </el-tab-pane>
        </el-tabs>
    </el-card>
    <!-- 角色绑定用户开始 -->
    <el-dialog v-model="dialogFormVisible" title="角色管理" width="1500">
        <el-table :data="allUsers">
            <el-table-column property="account" label="账号名称" />
            <el-table-column property="username" label="用户名" />
            <el-table-column property="description" label="描述" />
        </el-table>
    </el-dialog>
    <!-- 角色绑定用户结束 -->
</template>

<script>
import { Refresh } from "@element-plus/icons-vue";
import Pagination from "../../components/pagination/pagination.vue";
import { formatTime } from "../../utils/date.js";
import { msg } from "../../utils/message.ts";
import { withDelay, convertToLimitOffset } from "../../utils/common.js";
import {
    SelectRoleInfo,
    SelectUserFromRole,
    SelectPoliciesFromRole,
    UnbindRoleAndUser,
    UnbindRoleAndPolicies,
} from "../../api/index.js";

export default {
    name: "EditRoleIndex",
    setup() {
        return {
            Refresh,
            Pagination,
        };
    },
    data() {
        return {
            rolrInfo: {},
            activeName: "first",
            users: [],
            allUsers: [],
            newUser: [],
            policies: [],
            dialogFormVisible: false,
            ChoosingUser: [],
            ChoosingPolicies: [],
            removeUserMore: true, // 批量移除用户的按钮状态,禁用/启用
            removePolicyMore: true, // 控制策略按钮禁用,禁用/启用
            loading: true,
            routerPrefix: "/uias",
            // Tab 级 loading
            usersLoading: false,
            policiesLoading: false,
            // 用户分页
            userPageTotal: 0,
            userPageSize: 10,
            userPage: 1,
            // 策略分页
            policyPageTotal: 0,
            policyPageSize: 10,
            policyPage: 1,
            // Submit protection
            unbindUserSubmitFlag: 1, // 单用户移除
            unbindUserMoreSubmitFlag: 1, // 批量移除用户
            unbindPolicySubmitFlag: 1, // 单策略移除
            unbindPolicyMoreSubmitFlag: 1, // 批量移除策略
            unbindUserId: "", // 单用户移除时的行 loading 标识
            unbindPolicyId: "", // 单策略移除时的行 loading 标识
            unbindUserMoreLoading: false,
            unbindPolicyMoreLoading: false,
        };
    },
    methods: {
        // 所有角色都可以添加或移除用户；管理员用户应为账号不可编辑，所有不能修改他的角色
        // 账号可编辑，就可以为其修改角色，可以被任何角色关联或解绑
        // 角色可编辑，就可为其修改策略；角色不可编辑：角色本身属性不可改且不可增删关连的策略
        // 策略可编辑，就可以修改其内容，名称或描述
        formatDate(time) {
            return formatTime(time);
        },
        async loadSelectRoleInfo(role_id) {
            const paths = { rid: role_id };
            const res = await withDelay(() => SelectRoleInfo(paths));
            this.rolrInfo = res.payload.role;
        },
        async loadSelectUserFromRole(role_id) {
            this.usersLoading = true;
            try {
                const res = await withDelay(() =>
                    SelectUserFromRole({ rid: role_id }, { ...convertToLimitOffset(this.userPage, this.userPageSize) }),
                );
                this.users = res.payload.users || [];
                this.userPageTotal = res.payload.page_info?.total || 0;
            } catch (err) {
                msg.error(err?.message);
                this.users = [];
                this.userPageTotal = 0;
            } finally {
                this.usersLoading = false;
            }
        },
        async loadSelectPoliciesFromRole(role_id) {
            this.policiesLoading = true;
            try {
                const res = await withDelay(() =>
                    SelectPoliciesFromRole(
                        { rid: role_id },
                        { ...convertToLimitOffset(this.policyPage, this.policyPageSize) },
                    ),
                );
                this.policies = res.payload.policies || [];
                this.policyPageTotal = res.payload.page_info?.total || 0;
            } catch (err) {
                msg.error(err?.message);
                this.policies = [];
                this.policyPageTotal = 0;
            } finally {
                this.policiesLoading = false;
            }
        },
        onRefresh() {
            this.loading = true;
            const role_id = this.roleId;
            Promise.all([
                this.loadSelectRoleInfo(role_id),
                this.loadSelectUserFromRole(role_id),
                this.loadSelectPoliciesFromRole(role_id),
            ]).finally(() => {
                this.loading = false;
            });
        },
        async loadUnbindRoleAndUser(rid, uid) {
            const data = { roles: rid, users: uid };
            try {
                await withDelay(() => UnbindRoleAndUser(data));
                msg.success("移除成功");
                this.onRefreshUserFromRole();
            } catch (err) {
                msg.error(err?.message);
            } finally {
                this.loading = false;
            }
        },
        // 角色和策略解绑
        async loadUnbindRoleAndPolicies(roles, policies) {
            const data = { roles: roles, policies: policies };
            try {
                await withDelay(() => UnbindRoleAndPolicies(data));
                msg.success("移除成功");
                this.onRefreshPoliciesFromRole();
            } catch (err) {
                msg.warning(err.data.metadata.message);
            } finally {
                this.loading = false;
            }
        },
        // 角色和用户解绑(单个)
        onUnbindRoleAndUser(user_id) {
            if (this.unbindUserSubmitFlag === 0) return;
            this.unbindUserSubmitFlag = 0;
            this.unbindUserId = user_id;
            this.loading = true;
            const role_id = this.$route.query.rid;
            this.loadUnbindRoleAndUser(role_id.split(), user_id.split()).finally(() => {
                this.loading = false;
                this.unbindUserId = "";
                this.unbindUserSubmitFlag = 1;
            });
        },
        // 角色和用户解绑(批量)
        onUnbindUserMore() {
            if (this.unbindUserMoreSubmitFlag === 0) return;
            const role_id = this.$route.query.rid;
            if (this.ChoosingUser.length === 0) {
                msg.warning("没有选择要移除的用户");
                return;
            }
            this.unbindUserMoreSubmitFlag = 0;
            this.unbindUserMoreLoading = true;
            this.loading = true;
            this.loadUnbindRoleAndUser(role_id.split(), this.ChoosingUser).finally(() => {
                this.loading = false;
                this.unbindUserMoreLoading = false;
                this.unbindUserMoreSubmitFlag = 1;
            });
        },
        // 角色和策略解绑(单个)
        onUnbindPolicies(policy_id) {
            if (this.unbindPolicySubmitFlag === 0) return;
            this.unbindPolicySubmitFlag = 0;
            this.unbindPolicyId = policy_id;
            this.loading = true;
            const role_id = this.$route.query.rid;
            this.loadUnbindRoleAndPolicies(role_id.split(), policy_id.split()).finally(() => {
                this.loading = false;
                this.unbindPolicyId = "";
                this.unbindPolicySubmitFlag = 1;
            });
        },
        // 角色和策略解绑(批量)
        onUnbindPoliciesMore() {
            if (this.unbindPolicyMoreSubmitFlag === 0) return;
            const role_id = this.$route.query.rid;
            if (this.ChoosingPolicies.length === 0) {
                msg.warning("没有选择要移除的策略");
                return;
            }
            this.unbindPolicyMoreSubmitFlag = 0;
            this.unbindPolicyMoreLoading = true;
            this.loading = true;
            this.loadUnbindRoleAndPolicies(role_id.split(), this.ChoosingPolicies).finally(() => {
                this.loading = false;
                this.unbindPolicyMoreLoading = false;
                this.unbindPolicyMoreSubmitFlag = 1;
            });
        },
        // 刷新角色绑定的策略
        onRefreshPoliciesFromRole() {
            const role_id = this.$route.query.rid;
            return this.loadSelectPoliciesFromRole(role_id);
        },
        // 刷新角色绑定的用户
        onRefreshUserFromRole() {
            const role_id = this.$route.query.rid;
            return this.loadSelectUserFromRole(role_id);
        },
        // 用户分页切换
        onUserCurrentChange(p) {
            this.userPage = p;
            this.onRefreshUserFromRole();
        },
        // 用户每页条数切换
        onUserSizeChange(s) {
            this.userPageSize = s;
            this.userPage = 1;
            this.onRefreshUserFromRole();
        },
        // 策略分页切换
        onPolicyCurrentChange(p) {
            this.policyPage = p;
            this.onRefreshPoliciesFromRole();
        },
        // 策略每页条数切换
        onPolicySizeChange(s) {
            this.policyPageSize = s;
            this.policyPage = 1;
            this.onRefreshPoliciesFromRole();
        },
        onRoleBindUser() {
            const role_id = this.$route.query.rid;
            this.$router.push({ path: "/roles/addUser", query: { rid: role_id } });
        },
        onRoleBindPolices() {
            const role_id = this.$route.query.rid;
            this.$router.push({ path: "/roles/addPolices", query: { rid: role_id } });
        },
        // 用户不能编辑则设置为不可选择
        userSelected(row) {
            return row.editable;
        },
        // 内置角色不能编辑则策略不能被移除，设置为不可选择
        selected() {
            return this.rolrInfo.editable;
        },
        // tabs标签切换：保存状态 + 切换即刷新当前 tab
        tabChange(val) {
            this.$router.push({ query: { ...this.$route.query, pane: val } });
            if (val === "first") {
                this.onRefreshUserFromRole();
            } else if (val === "second") {
                this.onRefreshPoliciesFromRole();
            }
        },
        handleSelectionChangeUser(val) {
            this.ChoosingUser = val.map((item) => item.id);
            this.removeUserMore = this.ChoosingUser.length === 0;
        },
        handleSelectionChangePolicies(val) {
            this.ChoosingPolicies = val.map((item) => item.id);
            this.removePolicyMore = this.ChoosingPolicies.length === 0;
        },
    },
    created() {
        const tabPane = this.$route.query.pane;
        if (tabPane) {
            this.activeName = tabPane;
        }
        this.roleId = this.$route.query.rid;
        this.onRefresh();
    },
};
</script>
