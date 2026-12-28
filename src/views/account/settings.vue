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

        <el-empty v-if="userNotFound" description="该用户不存在或已被删除，请返回用户列表" />
        <el-descriptions v-else>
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
    <el-card v-if="!userNotFound">
        <el-tabs v-model="activeName" @tab-change="tabChange">
            <!-- Security Settings -->
            <el-tab-pane label="安全设置" name="first">
                <div v-loading="safetyLoading">
                    <SafetySet :vmodel="basicInfo" @updated="onSafetyUpdated" />
                </div>
            </el-tab-pane>

            <!-- Assigned Roles -->
            <el-tab-pane label="所属角色" name="second" lazy>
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
            <el-tab-pane label="访问凭据" name="credential" lazy>
                <CredentialTab ref="credentialTab" :vdata="user" />
            </el-tab-pane>

            <!-- Tag Management -->
            <el-tab-pane label="标签管理" name="annotation" lazy>
                <AnnotationTab ref="annotationTab" :vdata="user" />
            </el-tab-pane>

            <!-- Authorization Record -->
            <el-tab-pane label="授权记录" name="third" lazy>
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

/**
 * 从 request.js reject 出来的对象中提取 HTTP 状态码
 */
function getHttpStatus(err) {
    if (typeof err?.status === "number") return err.status;
    return 0;
}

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
            removeSubmitFlag: 1,
            userNotFound: false,
        };
    },
    methods: {
        formatDate: formatTime,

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
                this.userNotFound = false;
            } catch (err) {
                const status = getHttpStatus(err);
                if (status === 404) {
                    this.userNotFound = true;
                    this.basicInfo = {};
                    this.roles = [];
                    this.policies = [];
                    this.rolePageTotal = 0;
                    this.user = { ...this.user, id: user_id, editable: false };
                    msg.warning("该用户不存在或已被删除，请返回用户列表");
                } else {
                    msg.error(err?.message || "加载用户信息失败");
                }
            } finally {
                if (withUserCard) this.userLoading = false;
                if (withSafety) this.safetyLoading = false;
            }
        },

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

        onRefreshRole() {
            if (this.userNotFound) return;
            return this.loadSelectRoleFromUser(this.userId);
        },

        onRefreshPolicies() {
            if (this.userNotFound) return;
            return this.loadSelectPoliciesFromRole();
        },

        onRoleCurrentChange(p) {
            this.rolePage = p;
            this.onRefreshRole();
        },

        onRoleSizeChange(s) {
            this.rolePageSize = s;
            this.rolePage = 1;
            this.onRefreshRole();
        },

        onSafetyUpdated() {
            this.loadAccountDetail(this.userId, { withSafety: true, withUserCard: false });
        },

        /**
         * 刷新当前激活的 tab 数据
         * 注意：lazy 模式下子组件首次挂载要等 DOM 更新，调用其 onRefresh 前需 nextTick
         */
        async refreshCurrentTab() {
            if (this.userNotFound) return;
            switch (this.activeName) {
                case "first":
                    await this.loadAccountDetail(this.userId, { withSafety: true, withUserCard: false });
                    break;
                case "second":
                    await this.loadSelectRoleFromUser(this.userId);
                    break;
                case "credential":
                    await this.$nextTick();
                    await this.$refs.credentialTab.onRefresh();
                    break;
                case "annotation":
                    await this.$nextTick();
                    await this.$refs.annotationTab.onRefresh();
                    break;
                case "third":
                    this.loadSelectPoliciesFromRole();
                    await this.loadSelectRoleFromUser(this.userId);
                    await this.loadSelectPoliciesFromRole();
                    break;
                default:
                    break;
            }
        },

        async tabChange(val) {
            this.activeName = val;
            this.$router.push({
                query: { ...this.$route.query, pane: val },
            });
            await this.refreshCurrentTab();
        },

        onRemoveRoleFromUser(row) {
            if (this.removeSubmitFlag === 0) return;
            this.removeSubmitFlag = 0;
            this.removeLoadingId = row.id;
            this.loadUnbindRoleAndUser(row.id, this.userId);
        },

        onUserBindRole() {
            this.$router.push(`/users/settings/${this.userId}/addRole`);
        },

        async onRefresh() {
            if (this.loading) return;
            this.loading = true;
            try {
                await this.loadAccountDetail(this.userId, {
                    withSafety: this.activeName === "first",
                    withUserCard: true,
                });

                if (this.userNotFound) return;

                switch (this.activeName) {
                    case "first":
                        break;
                    case "second":
                        await this.loadSelectRoleFromUser(this.userId);
                        break;
                    case "credential":
                        await this.$nextTick();
                        await this.$refs.credentialTab.onRefresh();
                        break;
                    case "annotation":
                        await this.$nextTick();
                        await this.$refs.annotationTab.onRefresh();
                        break;
                    case "third":
                        await this.loadSelectRoleFromUser(this.userId);
                        await this.loadSelectPoliciesFromRole();
                        break;
                    default:
                        break;
                }
            } finally {
                this.loading = false;
            }
        },
    },
    created() {
        this.userId = this.$route.params.user_id || "";
        this.user.id = this.userId;

        const pane = this.$route.query.pane;
        if (pane) this.activeName = pane;

        // 先确认用户是否存在，再加载关联数据 / 刷新当前 tab，避免 404 后误触发子组件请求
        this.loadAccountDetail(this.userId, {
            withSafety: this.activeName === "first",
            withUserCard: true,
        }).then(() => {
            if (this.userNotFound) return;

            this.loadSelectRoleFromUser(this.userId).then(() => {
                if (this.userNotFound) return;
                if (this.activeName === "third") {
                    this.loadSelectPoliciesFromRole();
                }
            });

            this.$nextTick(() => {
                if (this.activeName !== "first") {
                    this.refreshCurrentTab();
                }
            });
        });
    },
};
</script>
