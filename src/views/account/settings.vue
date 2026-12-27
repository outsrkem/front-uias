<template>
    <el-card v-loading="userLoading">
        <template #header>
            <div class="card-header">
                <div class="my_refresh">
                    <div>
                        <span>用户信息</span>
                    </div>
                    <div>
                        <el-button type="primary" :icon="Refresh" :loading="loading" @click="onRefresh"> 刷新 </el-button>
                    </div>
                </div>
            </div>
        </template>

        <el-descriptions>
            <el-descriptions-item label="账号名称">{{ basicInfo.account }}</el-descriptions-item>
            <el-descriptions-item label="用户ID">{{ basicInfo.id }}</el-descriptions-item>
            <el-descriptions-item label="状态">
                <el-text v-if="basicInfo.enabled">
                    <span class="table-icon-enabled">
                        <el-icon class="table-icon-line">
                            <SuccessFilled />
                        </el-icon>
                    </span>
                    <span>启用</span>
                </el-text>

                <el-text v-else>
                    <span class="table-icon-disabled">
                        <el-icon class="table-icon-line"><RemoveFilled /></el-icon>
                    </span>
                    <span>禁用</span>
                </el-text>
            </el-descriptions-item>
            <el-descriptions-item label="用户名">{{ basicInfo.username }}</el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ formatDate(basicInfo.create_time) }}</el-descriptions-item>
            <el-descriptions-item label="描述">{{ basicInfo.description || "--" }}</el-descriptions-item>
        </el-descriptions>
    </el-card>

    <div style="margin-bottom: 10px" />
    <el-card>
        <el-tabs v-model="activeName" @tab-change="tabChange">
            <!-- Security Settings -->
            <el-tab-pane label="安全设置" name="first">
                <div v-loading="safetyLoading">
                    <SafetySet :vmodel="basicInfo" @updated="onSafetyUpdated" />
                </div>
            </el-tab-pane>

            <!-- Assigned Roles -->
            <el-tab-pane label="所属角色" name="second">
                <div style="margin-bottom: 12px">
                    <el-button type="success" :disabled="!basicInfo.editable" @click="onUserBindRole"> 加入角色 </el-button>
                    <el-button type="primary" style="margin-left: 8px" :loading="rolesLoading" @click="onRefreshRole"> 刷新 </el-button>
                </div>

                <el-table :data="roles" style="width: 100%" v-loading="rolesLoading">
                    <el-table-column prop="name" label="角色名称" min-width="300">
                        <template #default="scope">
                            <el-link type="primary" :href="`${routerPrefix}/#/roles/edit?rid=${scope.row.id}`" target="_blank">
                                {{ scope.row.name }}
                            </el-link>
                        </template>
                    </el-table-column>
                    <el-table-column prop="description" label="描述" min-width="400" show-overflow-tooltip />
                    <el-table-column label="操作" min-width="200">
                        <template #default="scope">
                            <el-button
                                link
                                type="primary"
                                :disabled="!basicInfo.editable"
                                :loading="removeLoadingId === scope.row.id"
                                @click="onRemoveRoleFromUser(scope.row)">
                                移除
                            </el-button>
                        </template>
                    </el-table-column>
                </el-table>

                <div class="pagination">
                    <Pagination :pageTotal="rolePageTotal" :pageSize="rolePageSize" @CurrentChange="onRoleCurrentChange" @SizeChange="onRoleSizeChange" />
                </div>
            </el-tab-pane>

            <!-- Access Credential -->
            <el-tab-pane label="访问凭据" name="credential">
                <CredentialTab ref="credentialTab" :vdata="user" />
            </el-tab-pane>

            <!-- Tag Management -->
            <el-tab-pane label="标签管理" name="annotation">
                <AnnotationTab ref="annotationTab" :vdata="user" />
            </el-tab-pane>

            <!-- Authorization Record -->
            <el-tab-pane label="授权记录" name="third">
                <div style="margin-bottom: 12px">
                    <el-button type="primary" :loading="policiesLoading" @click="onRefreshPolicies"> 刷新 </el-button>
                </div>

                <el-table :data="policies" style="width: 100%" v-loading="policiesLoading">
                    <el-table-column prop="name" label="策略名称">
                        <template #default="scope">
                            <el-link type="primary" :href="`${routerPrefix}/#/policies/${scope.row.id}`" target="_blank">
                                {{ scope.row.name }}
                            </el-link>
                        </template>
                    </el-table-column>
                    <el-table-column prop="description" label="描述" show-overflow-tooltip />
                    <el-table-column prop="sName" label="授权主体" show-overflow-tooltip />
                    <el-table-column prop="sDesc" label="主体描述" show-overflow-tooltip />
                </el-table>
            </el-tab-pane>
        </el-tabs>
    </el-card>
</template>

<script>
import { Refresh, SuccessFilled, RemoveFilled } from "@element-plus/icons-vue";
import Pagination from "../../components/pagination/pagination.vue";
import SafetySet from "./safetyset.vue";
import CredentialTab from "./credential.vue";
import AnnotationTab from "./annotation.vue";
import { formatTime } from "../../utils/date.js";
import { msg } from "../../utils/message.ts";
import { withDelay, convertToLimitOffset } from "../../utils/common.js";
import { AccountDetail, SelectRoleFromUser, SelectPoliciesFromRole, UnbindRoleAndUser } from "../../api/index.js";

export default {
    name: "SettingsIndex",
    components: {
        Pagination,
        SafetySet,
        CredentialTab,
        AnnotationTab,
        SuccessFilled,
        RemoveFilled,
    },
    setup() {
        return { Refresh };
    },
    data() {
        return {
            userId: "",
            basicInfo: {},
            activeName: "first",
            roles: [],
            policies: [],
            // 顶部刷新按钮 loading
            loading: false,
            // 顶部用户信息卡片 loading
            userLoading: false,
            // 安全设置 tab loading（与其它 tab 视觉一致）
            safetyLoading: false,
            // Tab 级 loading
            rolesLoading: false,
            policiesLoading: false,
            // 所属角色分页
            rolePageTotal: 0,
            rolePageSize: 10,
            rolePage: 1,
            user: { id: "", editable: false },
            routerPrefix: "/uias",
            // Remove role submit protection
            removeLoadingId: "",
            removeSubmitFlag: 1, // 1=submittable, 0=submitting
        };
    },
    methods: {
        /** Date formatting utility */
        formatDate: formatTime,

        /** Load user detail information
         *  @param {string} user_id
         *  @param {object} opts
         *  @param {boolean} opts.withSafety   是否驱动安全设置区 loading（默认 false）
         *  @param {boolean} opts.withUserCard 是否驱动顶部用户信息卡片 loading（默认 true）
         */
        async loadAccountDetail(user_id, { withSafety = false, withUserCard = true } = {}) {
            if (withUserCard) this.userLoading = true;
            if (withSafety) this.safetyLoading = true;
            try {
                const res = await withDelay(() => AccountDetail({ user_id }));
                this.basicInfo = res.payload?.user || {};
                this.user = {
                    ...this.user,
                    id: user_id,
                    editable: !!this.basicInfo.editable,
                };
            } catch (err) {
                msg.error(err?.message);
            } finally {
                if (withUserCard) this.userLoading = false;
                if (withSafety) this.safetyLoading = false;
            }
        },

        /** Load roles associated with the user（分页） */
        async loadSelectRoleFromUser(uid) {
            this.rolesLoading = true;
            try {
                const res = await withDelay(() => SelectRoleFromUser({ uid }, { ...convertToLimitOffset(this.rolePage, this.rolePageSize) }));
                this.roles = res.payload?.roles || [];
                this.rolePageTotal = res.payload?.page_info?.total || 0;
            } catch (err) {
                msg.error(err?.message);
                this.roles = [];
                this.rolePageTotal = 0;
            } finally {
                this.rolesLoading = false;
            }
        },

        /** Batch load policies linked to roles (safe concurrency) */
        async loadSelectPoliciesFromRole() {
            this.policiesLoading = true;
            this.policies = [];
            if (!this.roles.length) {
                this.policiesLoading = false;
                return;
            }

            try {
                const promises = this.roles.map((role) => SelectPoliciesFromRole({ rid: role.id }));
                const results = await Promise.allSettled(promises);

                results.forEach((result, index) => {
                    if (result.status !== "fulfilled") return;
                    const role = this.roles[index];
                    const list = result.value?.payload?.policies || [];

                    this.policies.push(
                        ...list.map((item) => ({
                            ...item,
                            sId: role.id,
                            sName: role.name,
                            sDesc: role.description,
                        })),
                    );
                });
            } catch (err) {
                msg.error(err?.message);
            } finally {
                this.policiesLoading = false;
            }
        },

        /** Unbind user from role */
        async loadUnbindRoleAndUser(roleId, userId) {
            try {
                await UnbindRoleAndUser({
                    roles: [roleId],
                    users: [userId],
                });
                msg.success("移除成功");
                this.onRefreshRole();
            } catch (err) {
                msg.warning(err);
            } finally {
                this.removeLoadingId = "";
                this.removeSubmitFlag = 1;
            }
        },

        /** Refresh role list */
        onRefreshRole() {
            return this.loadSelectRoleFromUser(this.userId);
        },

        /** Refresh policy list */
        onRefreshPolicies() {
            return this.loadSelectPoliciesFromRole();
        },

        /** 所属角色分页切换 */
        onRoleCurrentChange(p) {
            this.rolePage = p;
            this.onRefreshRole();
        },

        /** 所属角色每页条数切换 */
        onRoleSizeChange(s) {
            this.rolePageSize = s;
            this.rolePage = 1;
            this.onRefreshRole();
        },

        /** SafetySet 修改成功：只驱动安全设置区 loading，不联动顶部用户信息卡片 */
        onSafetyUpdated() {
            this.loadAccountDetail(this.userId, { withSafety: true, withUserCard: false });
        },

        /** 刷新当前激活的 tab 数据 */
        async refreshCurrentTab() {
            switch (this.activeName) {
                case "first":
                    // 安全设置：只让安全设置区转圈，不联动顶部用户信息卡片
                    await this.loadAccountDetail(this.userId, { withSafety: true, withUserCard: false });
                    break;
                case "second":
                    await this.loadSelectRoleFromUser(this.userId);
                    break;
                case "credential":
                    await this.$refs.credentialTab?.onRefresh?.();
                    break;
                case "annotation":
                    await this.$refs.annotationTab?.onRefresh?.();
                    break;
                case "third":
                    // policies 依赖 roles：先用现有 roles 立即拉一次，同时刷 roles，roles 回来后再校准重拉
                    this.loadSelectPoliciesFromRole();
                    await this.loadSelectRoleFromUser(this.userId);
                    await this.loadSelectPoliciesFromRole();
                    break;
                default:
                    break;
            }
        },

        /** Switch tab + save status to router + 切换即刷新当前 tab 数据 */
        async tabChange(val) {
            this.activeName = val;
            this.$router.push({
                query: { ...this.$route.query, pane: val },
            });
            await this.refreshCurrentTab();
        },

        /** Remove role from user */
        onRemoveRoleFromUser(row) {
            if (this.removeSubmitFlag === 0) return;
            this.removeSubmitFlag = 0;
            this.removeLoadingId = row.id;
            this.loadUnbindRoleAndUser(row.id, this.userId);
        },

        /** Navigate to role binding page */
        onUserBindRole() {
            this.$router.push(`/users/settings/${this.userId}/addRole`);
        },

        /** 顶部刷新：始终刷新用户信息，再按当前卡片刷新对应内容 */
        async onRefresh() {
            if (this.loading) return;
            this.loading = true;
            try {
                // 顶部刷新：始终驱动顶部用户信息卡片 loading；若当前在安全设置，同时驱动安全设置区
                const userPromise = this.loadAccountDetail(this.userId, {
                    withSafety: this.activeName === "first",
                    withUserCard: true,
                });

                switch (this.activeName) {
                    case "first":
                        await userPromise;
                        break;
                    case "second":
                        await Promise.all([userPromise, this.loadSelectRoleFromUser(this.userId)]);
                        break;
                    case "credential":
                        await Promise.all([userPromise, this.$refs.credentialTab?.onRefresh?.()]);
                        break;
                    case "annotation":
                        await Promise.all([userPromise, this.$refs.annotationTab?.onRefresh?.()]);
                        break;
                    case "third":
                        await Promise.all([userPromise, this.loadSelectRoleFromUser(this.userId)]);
                        await this.loadSelectPoliciesFromRole();
                        break;
                    default:
                        await userPromise;
                        break;
                }
            } finally {
                this.loading = false;
            }
        },
    },
    created() {
        // Get user ID from route params
        this.userId = this.$route.params.user_id || "";
        this.user.id = this.userId;

        // Restore tab status from route query
        const pane = this.$route.query.pane;
        if (pane) this.activeName = pane;

        // 初始加载：顶部卡片正常 loading；若初始就在安全设置，安全设置区单独 loading
        this.loadAccountDetail(this.userId, {
            withSafety: this.activeName === "first",
            withUserCard: true,
        });
        this.loadSelectRoleFromUser(this.userId).then(() => {
            if (this.activeName === "third") {
                this.loadSelectPoliciesFromRole();
            }
        });

        this.$nextTick(() => {
            if (this.activeName !== "first") {
                this.refreshCurrentTab();
            }
        });
    },
};
</script>
